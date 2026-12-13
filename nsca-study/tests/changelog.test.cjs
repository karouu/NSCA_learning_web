const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');

const projectRoot = path.join(__dirname, '..');

function parseMarkdownChangelog(markdown) {
  const entries = [];
  let current = null;
  for (const rawLine of markdown.split(/\r?\n/)) {
    const line = rawLine.trim();
    const heading = line.match(/^## \[(v\d+\.\d+\.\d+)\] - (\d{4}-\d{2}-\d{2}) · by (\S+)$/);
    if (heading) {
      current = { version: heading[1], date: heading[2], branch: heading[3], changes: [] };
      entries.push(current);
      continue;
    }
    if (current && line.startsWith('- ')) {
      current.changes.push(line.slice(2).trim());
    }
  }
  return entries;
}

test('CHANGELOG.md and dist/data/changelog.js contain identical release and branch records', () => {
  const markdown = fs.readFileSync(path.join(projectRoot, 'CHANGELOG.md'), 'utf8');
  const mdEntries = parseMarkdownChangelog(markdown);

  const win = {};
  new Function('window', fs.readFileSync(path.join(projectRoot, 'dist', 'data', 'changelog.js'), 'utf8'))(win);

  assert.ok(mdEntries.length >= 11);
  assert.deepEqual(win.NSCAChangelog, mdEntries);
  assert.equal(mdEntries[0].version, 'v1.6.0');
  assert.equal(mdEntries[0].branch, 'MadeWithGemini4Carbon');
});
