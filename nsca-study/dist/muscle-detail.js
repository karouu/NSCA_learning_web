(() => {
  'use strict';

  // Zoom-adaptive muscle mesh refinement.
  //
  // BodyParts3D muscle meshes average ~3 cm triangle edges (≈0.031 model units), which expose
  // polygonal silhouettes and coarse triangle facets once zoomed in. When an on-screen muscle exceeds
  // TARGET_EDGE_PX pixels per edge, this module subdivides it on demand (1:4 curved PN split +
  // volume-preserving Taubin λ/μ surface fairing + recomputed C¹-smooth Float32 normals) in idle
  // slices and caches the resulting WebGL buffers with LRU eviction.

  const FLOATS = 10; // position(3) normal(3) phase belly ao tendon — matches the renderer layout.
  const FLAT_SHEETS = new Set(['external oblique', 'platysma', 'iliotibial tract']);
  const TARGET_EDGE_PX = 8.0;
  const MAX_LEVEL = 3;

  function meanEdge(geometry, range) {
    if (range.meanEdge) return range.meanEdge;
    const { points, elements } = geometry;
    const base = range.pointStart;
    let total = 0, edges = 0;
    const step = Math.max(3, Math.floor(range.count / 3 / 400) * 3);
    for (let t = range.first; t < range.first + range.count; t += step) {
      for (let k = 0; k < 3; k++) {
        const a = base + elements[t + k] * 6;
        const b = base + elements[t + (k + 1) % 3] * 6;
        total += Math.hypot(points[a] - points[b], points[a + 1] - points[b + 1], points[a + 2] - points[b + 2]);
        edges++;
      }
    }
    range.meanEdge = edges ? total / edges : 0.03;
    return range.meanEdge;
  }

  // Predicted vertex count after `level` 1:4 splits (closed meshes keep V ≈ T / 2).
  const predictVertices = (range, level) => Math.ceil((range.count / 3) * Math.pow(4, level) * 0.56);

  function levelFor(geometry, range, pixelsPerUnit, maxVertices, maxLevel = MAX_LEVEL) {
    const edgePx = meanEdge(geometry, range) * pixelsPerUnit;
    if (edgePx < TARGET_EDGE_PX * 1.25) return 0;
    let level = Math.min(maxLevel, Math.ceil(Math.log2(edgePx / TARGET_EDGE_PX)));
    while (level > 0 && predictVertices(range, level) > maxVertices) level--;
    return level;
  }

  // One pass of volume-preserving Taubin (λ / μ) fairing on smooth interior vertices, followed by
  // Float32 area-weighted normal reconstruction + hemisphere-guarded polish to erase C⁰ coarse-facet seams.
  function fairAndSmoothNormals(pos, nrm, tris, count, flat) {
    const triCount = tris.length;
    const sumP = new Float32Array(count * 3);
    const deg = new Uint16Array(count);
    const pinned = new Uint8Array(count);

    // Pin vertices that span sharp creases or opposing two-sided rims so rims stay crisp and never shrink.
    for (let t = 0; t < triCount; t += 3) {
      const i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
      for (let e = 0; e < 3; e++) {
        const a = e === 0 ? i0 : e === 1 ? i1 : i2;
        const b = e === 0 ? i1 : e === 1 ? i2 : i0;
        const d = nrm[a * 3] * nrm[b * 3] + nrm[a * 3 + 1] * nrm[b * 3 + 1] + nrm[a * 3 + 2] * nrm[b * 3 + 2];
        if (d < 0.42) {
          pinned[a] = 1;
          pinned[b] = 1;
        }
      }
    }

    if (!flat) {
      for (const factor of [0.25, -0.26]) {
        sumP.fill(0);
        deg.fill(0);
        for (let t = 0; t < triCount; t += 3) {
          const a = tris[t], b = tris[t + 1], c = tris[t + 2];
          const ax = pos[a * 3], ay = pos[a * 3 + 1], az = pos[a * 3 + 2];
          const bx = pos[b * 3], by = pos[b * 3 + 1], bz = pos[b * 3 + 2];
          const cx = pos[c * 3], cy = pos[c * 3 + 1], cz = pos[c * 3 + 2];
          sumP[a * 3] += bx + cx; sumP[a * 3 + 1] += by + cy; sumP[a * 3 + 2] += bz + cz; deg[a] += 2;
          sumP[b * 3] += ax + cx; sumP[b * 3 + 1] += ay + cy; sumP[b * 3 + 2] += az + cz; deg[b] += 2;
          sumP[c * 3] += ax + bx; sumP[c * 3 + 1] += ay + by; sumP[c * 3 + 2] += az + bz; deg[c] += 2;
        }
        for (let v = 0; v < count; v++) {
          if (pinned[v] || deg[v] < 4) continue;
          const inv = 1 / deg[v];
          const o = v * 3;
          pos[o] += factor * (sumP[o] * inv - pos[o]);
          pos[o + 1] += factor * (sumP[o + 1] * inv - pos[o + 1]);
          pos[o + 2] += factor * (sumP[o + 2] * inv - pos[o + 2]);
        }
      }
    }

    // Recompute smooth area-weighted normals aligned to the current hemisphere so coarse-edge kinks vanish.
    const sumN = sumP;
    sumN.fill(0);
    for (let t = 0; t < triCount; t += 3) {
      const a = tris[t], b = tris[t + 1], c = tris[t + 2];
      const ia = a * 3, ib = b * 3, ic = c * 3;
      const ux = pos[ib] - pos[ia], uy = pos[ib + 1] - pos[ia + 1], uz = pos[ib + 2] - pos[ia + 2];
      const vx = pos[ic] - pos[ia], vy = pos[ic + 1] - pos[ia + 1], vz = pos[ic + 2] - pos[ia + 2];
      let fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
      const refX = nrm[ia] + nrm[ib] + nrm[ic];
      const refY = nrm[ia + 1] + nrm[ib + 1] + nrm[ic + 1];
      const refZ = nrm[ia + 2] + nrm[ib + 2] + nrm[ic + 2];
      if (fx * refX + fy * refY + fz * refZ < 0) { fx = -fx; fy = -fy; fz = -fz; }
      sumN[ia] += fx; sumN[ia + 1] += fy; sumN[ia + 2] += fz;
      sumN[ib] += fx; sumN[ib + 1] += fy; sumN[ib + 2] += fz;
      sumN[ic] += fx; sumN[ic + 1] += fy; sumN[ic + 2] += fz;
    }
    for (let v = 0; v < count; v++) {
      const o = v * 3;
      if (pinned[v] && !flat) continue;
      const l = Math.hypot(sumN[o], sumN[o + 1], sumN[o + 2]);
      if (l > 1e-11) {
        nrm[o] = sumN[o] / l; nrm[o + 1] = sumN[o + 1] / l; nrm[o + 2] = sumN[o + 2] / l;
      }
    }

    // One hemisphere-guarded normal polish pass removes residual valence stars.
    for (let v = 0; v < count; v++) {
      const o = v * 3;
      sumN[o] = nrm[o] * 2.2; sumN[o + 1] = nrm[o + 1] * 2.2; sumN[o + 2] = nrm[o + 2] * 2.2;
    }
    for (let t = 0; t < triCount; t += 3) {
      const i0 = tris[t], i1 = tris[t + 1], i2 = tris[t + 2];
      for (let e = 0; e < 3; e++) {
        const a = (e === 0 ? i0 : e === 1 ? i1 : i2) * 3;
        const b = (e === 0 ? i1 : e === 1 ? i2 : i0) * 3;
        if (nrm[a] * nrm[b] + nrm[a + 1] * nrm[b + 1] + nrm[a + 2] * nrm[b + 2] > 0.35) {
          sumN[a] += nrm[b]; sumN[a + 1] += nrm[b + 1]; sumN[a + 2] += nrm[b + 2];
          sumN[b] += nrm[a]; sumN[b + 1] += nrm[a + 1]; sumN[b + 2] += nrm[a + 2];
        }
      }
    }
    for (let v = 0; v < count; v++) {
      const o = v * 3;
      const l = Math.hypot(sumN[o], sumN[o + 1], sumN[o + 2]);
      if (l > 1e-6) {
        nrm[o] = sumN[o] / l; nrm[o + 1] = sumN[o + 1] / l; nrm[o + 2] = sumN[o + 2] / l;
      }
    }
  }

  function refine(geometry, range, level) {
    const { points, elements, materials, muscleExtra } = geometry;
    const n = (range.pointEnd - range.pointStart) / 6;
    const base = range.pointStart / 6;
    const flat = FLAT_SHEETS.has(range.canon);

    let pos = new Float32Array(n * 3);
    let nrm = new Float32Array(n * 3);
    let ao = new Float32Array(n);
    for (let v = 0; v < n; v++) {
      const p = range.pointStart + v * 6;
      pos[v * 3] = points[p]; pos[v * 3 + 1] = points[p + 1]; pos[v * 3 + 2] = points[p + 2];
      nrm[v * 3] = points[p + 3]; nrm[v * 3 + 1] = points[p + 4]; nrm[v * 3 + 2] = points[p + 5];
      ao[v] = muscleExtra ? muscleExtra[(base + v) * 2] : 0;
    }

    let tris = new Uint32Array(range.count);
    for (let i = 0; i < range.count; i++) tris[i] = elements[range.first + i];
    let count = n;

    for (let l = 0; l < level; l++) {
      const triCount = (tris.length / 3) | 0;
      const edgeCap = triCount * 3;
      const capacity = count + edgeCap;
      const nextPos = new Float32Array(capacity * 3);
      const nextNrm = new Float32Array(capacity * 3);
      const nextAo = new Float32Array(capacity);
      nextPos.set(pos.subarray(0, count * 3));
      nextNrm.set(nrm.subarray(0, count * 3));
      nextAo.set(ao.subarray(0, count));
      const nextTris = new Uint32Array(tris.length * 4);

      // Zero-allocation Int32 open-addressed chain table for edge midpoints.
      let bucketSize = 32;
      while (bucketSize < edgeCap * 2) bucketSize <<= 1;
      const mask = bucketSize - 1;
      const head = new Int32Array(bucketSize).fill(-1);
      const next = new Int32Array(edgeCap);
      const edgeLo = new Uint32Array(edgeCap);
      const edgeHi = new Uint32Array(edgeCap);
      const edgeMid = new Uint32Array(edgeCap);
      let edgeSlots = 0;
      let added = count;

      const midpoint = (a, b) => {
        const lo = a < b ? a : b, hi = a < b ? b : a;
        const h = ((lo * 73856093) ^ (hi * 19349663)) & mask;
        let slot = head[h];
        while (slot !== -1) {
          if (edgeLo[slot] === lo && edgeHi[slot] === hi) return edgeMid[slot];
          slot = next[slot];
        }
        const ia = a * 3, ib = b * 3;
        const ax = pos[ia], ay = pos[ia + 1], az = pos[ia + 2];
        const bx = pos[ib], by = pos[ib + 1], bz = pos[ib + 2];
        const nax = nrm[ia], nay = nrm[ia + 1], naz = nrm[ia + 2];
        const nbx = nrm[ib], nby = nrm[ib + 1], nbz = nrm[ib + 2];
        const dx = bx - ax, dy = by - ay, dz = bz - az;
        const len2 = dx * dx + dy * dy + dz * dz || 1e-12;
        let mx = (ax + bx) * 0.5, my = (ay + by) * 0.5, mz = (az + bz) * 0.5;
        let sx = nax + nbx, sy = nay + nby, sz = naz + nbz;
        const agree = nax * nbx + nay * nby + naz * nbz;
        if (!flat && agree > 0.10) {
          // Curved PN edge lift (attenuated to 0.78 for natural organic rounding without over-bulging).
          const wab = dx * nax + dy * nay + dz * naz;
          const wba = -(dx * nbx + dy * nby + dz * nbz);
          let ox = -(wab * nax + wba * nbx) * 0.0975;
          let oy = -(wab * nay + wba * nby) * 0.0975;
          let oz = -(wab * naz + wba * nbz) * 0.0975;
          const olen = Math.hypot(ox, oy, oz), limit = 0.18 * Math.sqrt(len2);
          if (olen > limit) { const s = limit / olen; ox *= s; oy *= s; oz *= s; }
          mx += ox; my += oy; mz += oz;
          const vq = 2 * (dx * sx + dy * sy + dz * sz) / len2;
          sx -= vq * dx; sy -= vq * dy; sz -= vq * dz;
        }
        let sl = Math.hypot(sx, sy, sz);
        if (sl < 1e-6) { sx = nax; sy = nay; sz = naz; sl = Math.hypot(sx, sy, sz) || 1; }
        const idx = added++;
        const o = idx * 3;
        nextPos[o] = mx; nextPos[o + 1] = my; nextPos[o + 2] = mz;
        nextNrm[o] = sx / sl; nextNrm[o + 1] = sy / sl; nextNrm[o + 2] = sz / sl;
        nextAo[idx] = (ao[a] + ao[b]) * 0.5;

        const es = edgeSlots++;
        edgeLo[es] = lo; edgeHi[es] = hi; edgeMid[es] = idx;
        next[es] = head[h]; head[h] = es;
        return idx;
      };

      for (let t = 0, o = 0; t < tris.length; t += 3) {
        const a = tris[t], b = tris[t + 1], c = tris[t + 2];
        const ab = midpoint(a, b), bc = midpoint(b, c), ca = midpoint(c, a);
        nextTris[o++] = a; nextTris[o++] = ab; nextTris[o++] = ca;
        nextTris[o++] = ab; nextTris[o++] = b; nextTris[o++] = bc;
        nextTris[o++] = ca; nextTris[o++] = bc; nextTris[o++] = c;
        nextTris[o++] = ab; nextTris[o++] = bc; nextTris[o++] = ca;
      }
      fairAndSmoothNormals(nextPos, nextNrm, nextTris, added, flat);
      pos = nextPos; nrm = nextNrm; ao = nextAo; tris = nextTris; count = added;
    }

    const data = new Float32Array(count * FLOATS);
    const sample = [0, 0, 0];
    const fiberSample = window.NSCAMuscles?.fiberSample;
    for (let v = 0, o = 0; v < count; v++, o += FLOATS) {
      const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2];
      data[o] = x; data[o + 1] = y; data[o + 2] = z;
      data[o + 3] = nrm[v * 3]; data[o + 4] = nrm[v * 3 + 1]; data[o + 5] = nrm[v * 3 + 2];
      if (range.fiber && fiberSample) {
        fiberSample(range, x, y, z, sample);
        data[o + 6] = sample[0];
        data[o + 7] = sample[1];
        data[o + 9] = sample[2];
      } else if (v < n) {
        data[o + 6] = materials[(base + v) * 2];
        data[o + 7] = materials[(base + v) * 2 + 1];
        data[o + 9] = muscleExtra ? muscleExtra[(base + v) * 2 + 1] : 0;
      }
      data[o + 8] = ao[v];
    }
    const indices = count > 65535 ? tris : Uint16Array.from(tris);
    return { data, indices, vertexCount: count, triangleCount: tris.length / 3, level };
  }

  // GPU cache of refined meshes, built incrementally in idle slices and evicted least-recently-used.
  function createCache(gl, geometry, { uint32 = false, paced = false, onReady = () => {}, maxVertices } = {}) {
    const perRangeLimit = paced ? 24000 : (uint32 ? 85000 : 65535);
    const maxLevel = paced ? 2 : MAX_LEVEL;
    const budget = maxVertices || (paced ? 240000 : 950000);
    const entries = new Map(); // range.number -> Map(level -> entry)
    let queue = [];
    let queued = new Set();
    let frame = 0;
    let totalVertices = 0;
    let timer = 0;
    let disposed = false;

    function lookup(range, level, request) {
      const levels = entries.get(range.number);
      let best = null;
      if (levels) {
        for (const [l, entry] of levels) {
          if (l <= level && (!best || l > best.level)) best = entry;
        }
        if (best) best.used = frame;
      }
      if (request && (!best || best.level < level)) {
        const key = range.number * 8 + level;
        if (!queued.has(key)) {
          queued.add(key);
          queue.push({ range, level, key });
          schedule();
        }
      }
      return best;
    }

    function schedule() {
      if (timer || disposed) return;
      const run = () => { timer = 0; work(); };
      timer = window.requestIdleCallback ? window.requestIdleCallback(run, { timeout: 100 }) : setTimeout(run, 16);
    }

    function evict() {
      if (totalVertices <= budget) return;
      const all = [];
      for (const levels of entries.values()) for (const entry of levels.values()) all.push(entry);
      all.sort((a, b) => a.used - b.used);
      for (const entry of all) {
        if (totalVertices <= budget || entry.used >= frame) break;
        release(entry);
      }
    }

    function release(entry) {
      gl.deleteBuffer(entry.buffer);
      gl.deleteBuffer(entry.elements);
      totalVertices -= entry.vertexCount;
      const levels = entries.get(entry.range.number);
      levels?.delete(entry.level);
      if (levels && !levels.size) entries.delete(entry.range.number);
    }

    function work() {
      if (disposed) return;
      const start = performance.now();
      let built = 0;
      while (queue.length && performance.now() - start < 14) {
        const { range, level, key } = queue.shift();
        queued.delete(key);
        if (entries.get(range.number)?.has(level)) continue;
        const mesh = refine(geometry, range, level);
        if (mesh.vertexCount > perRangeLimit) continue;
        const buffer = gl.createBuffer();
        gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
        gl.bufferData(gl.ARRAY_BUFFER, mesh.data, gl.STATIC_DRAW);
        const elements = gl.createBuffer();
        gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, elements);
        gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mesh.indices, gl.STATIC_DRAW);
        const entry = {
          range, level, buffer, elements,
          count: mesh.indices.length,
          type: mesh.indices instanceof Uint32Array ? gl.UNSIGNED_INT : gl.UNSIGNED_SHORT,
          vertexCount: mesh.vertexCount,
          used: frame
        };
        if (!entries.has(range.number)) entries.set(range.number, new Map());
        entries.get(range.number).set(level, entry);
        totalVertices += mesh.vertexCount;
        built++;
      }
      if (built) {
        evict();
        onReady();
      }
      if (queue.length) schedule();
    }

    return {
      perRangeLimit,
      beginFrame() {
        frame++;
        queue = [];
        queued = new Set();
      },
      level(range, pixelsPerUnit) {
        return levelFor(geometry, range, pixelsPerUnit, perRangeLimit, maxLevel);
      },
      get(range, level, request = true) {
        return lookup(range, level, request);
      },
      stats() {
        let meshes = 0;
        for (const levels of entries.values()) meshes += levels.size;
        return { meshes, totalVertices, pending: queue.length };
      },
      dispose() {
        disposed = true;
        if (timer) {
          if (window.requestIdleCallback && window.cancelIdleCallback) window.cancelIdleCallback(timer);
          else clearTimeout(timer);
        }
        for (const levels of [...entries.values()]) for (const entry of [...levels.values()]) release(entry);
      }
    };
  }

  window.NSCAMuscleDetail = { refine, levelFor, meanEdge, createCache, TARGET_EDGE_PX, MAX_LEVEL };
})();
