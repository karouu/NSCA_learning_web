const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const dist = path.join(__dirname, '..', 'dist');

function loadAtlasModel() {
  const win = {};
  new Function('window', fs.readFileSync(path.join(dist, 'anatomy-atlas.js'), 'utf8'))(win);
  new Function('window', fs.readFileSync(path.join(dist, 'spine.js'), 'utf8'))(win);

  const atlas = win.NSCAAtlasData;
  const decode = (d, T) => new T(Buffer.from(d, 'base64').buffer.slice(0));
  const positions = decode(atlas.positions, Int16Array);
  const normals = decode(atlas.normals, Int8Array);
  const elements = decode(atlas.faces, Uint16Array);
  const points = new Float32Array(positions.length * 2);
  const indices = new Uint32Array(elements.length);

  for (let p = 0, out = 0; p < positions.length; p += 3, out += 6) {
    for (let axis = 0; axis < 3; axis++) {
      points[out + axis] = positions[p + axis] / 3200;
      points[out + 3 + axis] = normals[p + axis] / 127;
    }
  }

  let pointStart = 0, first = 0;
  const ranges = atlas.parts.map(([layer, id, side, tissue, code, name, n, count], number) => {
    const pointEnd = pointStart + n * 6;
    const range = {
      layer, id, side, tissue, code, name, number,
      color: [.92, .84, .68],
      pointStart, pointEnd, first, count,
      min: [Infinity, Infinity, Infinity],
      max: [-Infinity, -Infinity, -Infinity]
    };
    for (let i = first; i < first + count; i++) indices[i] = pointStart + 6 * elements[i];
    for (let p = pointStart; p < pointEnd; p += 6) {
      for (let k = 0; k < 3; k++) {
        range.min[k] = Math.min(range.min[k], points[p + k]);
        range.max[k] = Math.max(range.max[k], points[p + k]);
      }
    }
    pointStart = pointEnd;
    first += count;
    return range;
  });

  const model = { points, elements, indices, ranges, materials: new Float32Array(points.length / 3), atlas: true };
  win.NSCASpine.prepare(model);
  return { win, model };
}

const { win, model } = loadAtlasModel();

test('classifies all cervical, thoracic, lumbar and sacral vertebrae and intervertebral discs', () => {
  const spineParts = model.ranges.filter(r => r.inSpine);
  assert.equal(spineParts.length, 48);

  const verts = spineParts.filter(r => r.spineKind === 'vertebra');
  const discs = spineParts.filter(r => r.spineKind === 'disc');
  assert.equal(verts.length, 25);
  assert.equal(discs.length, 23);

  assert.equal(verts.filter(r => r.spineRegion === 'cervical').length, 7);
  assert.equal(verts.filter(r => r.spineRegion === 'thoracic').length, 12);
  assert.equal(verts.filter(r => r.spineRegion === 'lumbar').length, 5);
  assert.equal(verts.filter(r => r.spineRegion === 'sacrum').length, 1);

  // Anatomical ordering runs monotonically down the spine from C1 to Sacrum.
  const ordered = verts.slice().sort((a, b) => a.spineOrder - b.spineOrder);
  assert.equal(ordered[0].level, 'C1');
  assert.equal(ordered[6].level, 'C7');
  assert.equal(ordered[7].level, 'T1');
  assert.equal(ordered[18].level, 'T12');
  assert.equal(ordered[19].level, 'L1');
  assert.equal(ordered[23].level, 'L5');
  assert.equal(ordered[24].level, 'S1');
});

test('generates 3D spinal cord, cauda equina, 31 pairs of spinal nerve roots, and peripheral plexuses', () => {
  const nerves = model.ranges.filter(r => r.isNerve);
  assert.equal(nerves.length, 40);

  const roots = nerves.filter(r => r.nerveKind === 'root');
  assert.equal(roots.length, 31);
  assert.equal(roots.filter(r => r.nerveRegion === 'cervical').length, 8);
  assert.equal(roots.filter(r => r.nerveRegion === 'thoracic').length, 12);
  assert.equal(roots.filter(r => r.nerveRegion === 'lumbar').length, 5);
  assert.equal(roots.filter(r => r.nerveRegion === 'sacrum').length, 6);

  const plexuses = nerves.filter(r => r.nerveKind === 'plexus').map(r => r.code);
  assert.deepEqual(plexuses, [
    'NP_CERVICAL', 'NP_BRACHIAL', 'NP_INTERCOSTAL',
    'NP_FEMORAL', 'NP_OBTURATOR', 'NP_SCIATIC', 'NP_CRURAL'
  ]);

  // Every generated range has finite geometry and valid local Uint16 indices.
  for (const r of nerves) {
    assert.ok(r.count > 0 && r.pointEnd > r.pointStart);
    const vCount = (r.pointEnd - r.pointStart) / 6;
    for (let i = r.first; i < r.first + r.count; i++) {
      assert.ok(model.elements[i] < vCount);
      assert.equal(model.indices[i], r.pointStart + 6 * model.elements[i]);
    }
    for (let p = r.pointStart; p < r.pointEnd; p++) {
      assert.ok(Number.isFinite(model.points[p]));
    }
    assert.ok(win.NSCASpine.LEVEL_NOTES[r.code] || win.NSCASpine.LEVEL_NOTES[r.level]);
  }
});

test('translates all bone, cartilage, dental and neural element names into Chinese and computes bone AO', () => {
  const anatomySrc = fs.readFileSync(path.join(dist, 'anatomy.js'), 'utf8');
  const fnBlock = anatomySrc.match(/const localNames = \{[\s\S]*?function elementName\(range\) \{[\s\S]*?\n  \}/)[0];
  const elementName = new Function(fnBlock + '; return elementName;')();

  for (const r of model.ranges.filter(x => x.layer === 'bone')) {
    const label = elementName(r);
    assert.ok(label && label.length > 0);
    // Allow vertebral/nerve codes like C1..C8, T1..T12, L1..L5, S1..S5, Co, but no raw English words.
    const stripped = label.replace(/\b(C[1-8]|T1?[0-9]|L[1-5]|S[1-5]|Co1?)\b/g, '');
    assert.equal(/[a-zA-Z]{3,}/.test(stripped), false, `Untranslated bone label: ${r.name} -> ${label}`);
  }

  let shadedVertices = 0;
  for (const r of model.ranges.filter(x => x.layer === 'bone' && !x.isNerve)) {
    for (let i = r.pointStart / 3; i < r.pointEnd / 3; i += 2) {
      assert.ok(Number.isFinite(model.materials[i]) && Number.isFinite(model.materials[i + 1]));
      if (model.materials[i] > 0.01) shadedVertices++;
    }
  }
  assert.ok(shadedVertices > 20000);
});
