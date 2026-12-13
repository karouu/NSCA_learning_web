const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');

function loadFullMuscleAtlas() {
  const win = {};
  new Function('window', fs.readFileSync(path.join(dist, 'anatomy-atlas.js'), 'utf8'))(win);
  new Function('window', fs.readFileSync(path.join(dist, 'spine.js'), 'utf8'))(win);
  new Function('window', fs.readFileSync(path.join(dist, 'muscles.js'), 'utf8'))(win);
  new Function('window', fs.readFileSync(path.join(dist, 'cardiac.js'), 'utf8'))(win);

  const anatomySrc = fs.readFileSync(path.join(dist, 'anatomy.js'), 'utf8');
  const body = anatomySrc.slice(anatomySrc.indexOf('"use strict";'), anatomySrc.indexOf('function mount('));
  const runtime = new Function('window', `${body}\ngeometry = readAtlas();\nreturn { geometry, elementName, surfaceStyle, isSelected, framing, softwareRenderer, atlasGroups, structures };`)(win);
  return { win, ...runtime };
}

const { win, geometry, elementName, surfaceStyle, isSelected, framing, softwareRenderer, atlasGroups, structures } = loadFullMuscleAtlas();

test('sculpts bilateral latissimus dorsi and deep rectus abdominis and covers all 23 muscle groups', () => {
  const muscles = geometry.ranges.filter(r => r.layer === 'muscle');
  assert.equal(muscles.length, 346);
  assert.equal(atlasGroups.muscle.length, 23);

  for (const groupId of atlasGroups.muscle) {
    assert.ok(structures[groupId], `Missing structure copy for ${groupId}`);
    assert.ok(win.NSCAMuscles.GROUP_DETAILS[groupId], `Missing GROUP_DETAILS for ${groupId}`);
    const parts = muscles.filter(r => r.id === groupId);
    assert.ok(parts.length > 0, `Muscle group ${groupId} has no parts`);
  }

  const lats = muscles.filter(r => r.code === 'MS_LAT_R' || r.code === 'MS_LAT_L');
  const rectus = muscles.filter(r => r.code === 'MS_RA_R' || r.code === 'MS_RA_L');
  assert.equal(lats.length, 2);
  assert.equal(rectus.length, 2);

  for (const r of [...lats, ...rectus]) {
    assert.ok(r.count > 0 && r.pointEnd > r.pointStart);
    const vCount = (r.pointEnd - r.pointStart) / 6;
    for (let i = r.first; i < r.first + r.count; i++) {
      assert.ok(geometry.elements[i] < vCount);
      assert.equal(geometry.indices[i], r.pointStart + 6 * geometry.elements[i]);
    }
    for (let p = r.pointStart; p < r.pointEnd; p++) {
      assert.ok(Number.isFinite(geometry.points[p]));
    }
  }
});

test('translates 100% of muscle, tendon, bone and cardiac elements into unique Chinese labels', () => {
  for (const r of geometry.ranges) {
    const label = elementName(r);
    assert.ok(label && label.length > 0);
    const stripped = label.replace(/\b(C[1-8]|T1?[0-9]|L[1-5]|S[1-5]|Co1?)\b/g, '');
    assert.equal(/[a-zA-Z]{2,}/.test(stripped), false, `Untranslated ${r.layer} label: ${r.code} "${r.name}" -> "${label}"`);
  }

  // Ensure no muscle group dropdown contains duplicate Chinese labels for distinct parts.
  for (const groupId of atlasGroups.muscle) {
    const seen = new Set();
    for (const r of geometry.ranges.filter(x => x.layer === 'muscle' && x.id === groupId && x.code)) {
      const label = elementName(r);
      assert.equal(seen.has(label), false, `Duplicate dropdown label "${label}" in group "${groupId}" (${r.code})`);
      seen.add(label);
    }
  }
});

test('precomputes finite fiber phase, belly profile, inter-muscular AO, and myotendinous transitions', () => {
  assert.ok(geometry.muscleExtra instanceof Float32Array);
  assert.equal(geometry.muscleExtra.length, (geometry.points.length / 6) * 2);

  let occludedVerts = 0;
  let tendinousVerts = 0;
  for (const r of geometry.ranges.filter(x => x.layer === 'muscle')) {
    assert.ok(r.texture > 0, `Expected positive texture strength on ${r.name}`);
    for (let m = r.pointStart / 3; m < r.pointEnd / 3; m += 2) {
      assert.ok(Number.isFinite(geometry.materials[m]) && Number.isFinite(geometry.materials[m + 1]));
      const ao = geometry.muscleExtra[m];
      const tendon = geometry.muscleExtra[m + 1];
      assert.ok(ao >= 0 && ao <= 0.5 && Number.isFinite(ao));
      assert.ok(tendon >= 0 && tendon <= 1.0 && Number.isFinite(tendon));
      if (ao > 0.02) occludedVerts++;
      if (tendon > 0.5) tendinousVerts++;
    }
  }
  assert.ok(occludedVerts > 40000, `Expected widespread inter-muscular AO, got ${occludedVerts}`);
  assert.ok(tendinousVerts > 15000, `Expected myotendinous junction vertices, got ${tendinousVerts}`);
});

test('supports deep-layer translucent peel, training movement synergy coloring, and skeleton-barrier picking', () => {
  const pecMajor = geometry.ranges.find(r => r.code === 'FJ1447M');
  const pecMinor = geometry.ranges.find(r => r.code === 'FJ1456M');
  assert.ok(pecMajor && pecMajor.isSuperficial);
  assert.equal(pecMinor.isSuperficial, false);

  // Automatic peel when selecting a deep muscle (pectoralis minor) in whole/region mode
  const autoPeelState = { layer: 'muscle', active: 'chest', element: 'FJ1456M', mode: 'region', muscleDepth: 'surface', muscleAction: '' };
  assert.ok(surfaceStyle(pecMajor, autoPeelState).opacity < 0.3);
  assert.equal(surfaceStyle(pecMinor, autoPeelState).opacity, 1);
  assert.equal(surfaceStyle(pecMinor, autoPeelState).highlighted, true);

  // Manual deep peel mode makes all superficial muscles translucent
  const deepState = { layer: 'muscle', active: '', element: '', mode: 'whole', muscleDepth: 'deep', muscleAction: '' };
  assert.ok(surfaceStyle(pecMajor, deepState).opacity < 0.3);
  assert.equal(surfaceStyle(pecMinor, deepState).opacity, 1);

  // Training movement synergy mode distinguishes agonists, synergists, and antagonists, and all referenced codes exist
  const codeSet = new Set(geometry.ranges.map(r => r.code));
  for (const [key, act] of Object.entries(win.NSCAMuscles.TRAINING_ACTIONS)) {
    assert.ok(act.agonists.length > 0, `Movement ${key} must have agonists`);
    for (const list of [act.agonistCodes, act.synergistCodes, act.antagonistCodes]) {
      for (const c of list || []) assert.ok(codeSet.has(c), `Missing code ${c} in movement ${key}`);
    }
    const st = { layer: 'muscle', active: '', element: '', mode: 'whole', muscleDepth: 'surface', muscleAction: key };
    const agRange = geometry.ranges.find(r => r.layer === 'muscle' && r.id === act.agonists[0] && r.tissue === 'muscle');
    const agStyle = surfaceStyle(agRange, st);
    assert.equal(agStyle.highlighted, true);
  }

  // Software renderer smoke test in deep-peel mode: deep muscle is pickable through translucent superficial muscle, and bones never hijack picks
  let rendered = null;
  const mockCanvas = {
    width: 360,
    height: 440,
    ownerDocument: {
      createElement() {
        return {
          width: 0,
          height: 0,
          getContext() {
            return {
              createImageData(w, h) { return { width: w, height: h, data: new Uint8ClampedArray(w * h * 4) }; },
              putImageData(img) { rendered = img; }
            };
          }
        };
      }
    },
    getContext() { return { clearRect() {}, drawImage() {} }; },
    getBoundingClientRect() { return { left: 0, top: 0, width: 360, height: 440 }; }
  };
  const sw = softwareRenderer(mockCanvas);
  const pickState = { layer: 'muscle', active: '', element: '', side: '', mode: 'whole', yaw: -0.2, pitch: 0, zoom: 1, muscleDepth: 'deep', muscleAction: '' };
  sw.draw(pickState);
  assert.ok(rendered && rendered.width > 0);
  // Sample across a grid of points and verify every non-null pick belongs strictly to layer === 'muscle'
  let deepHits = 0;
  for (let x = 120; x <= 240; x += 15) {
    for (let y = 80; y <= 360; y += 20) {
      const hit = sw.pick(pickState, x, y);
      if (hit) {
        assert.equal(hit.layer, 'muscle', `Expected muscle pick only, got ${hit.layer}:${hit.name}`);
        if (!hit.isSuperficial) deepHits++;
      }
    }
  }
  assert.ok(deepHits > 5, `Expected deep muscles to be directly pickable in deep mode, got ${deepHits}`);
});
