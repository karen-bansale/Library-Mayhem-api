const fs = require('fs');
const path = require('path');

const root = 'postman/collections';
const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((entry) => {
  const full = path.join(dir, entry.name);
  return entry.isDirectory() ? walk(full) : entry.name.endsWith('.request.yaml') ? [full] : [];
});

const priority = (file) => {
  const base = path.basename(file, '.request.yaml').toLowerCase();
  if (base.includes('admin login') || base.includes('log in - host') || base.includes('host login')) return 0;
  if (base.includes('player login') || base.includes('log in - player 1')) return 1;
  if (base.includes('log in - player 2')) return 2;
  return 10;
};

const getOrder = (txt) => {
  const m = txt.match(/^order:\s*(\d+)/m);
  return m ? Number(m[1]) : 9999;
};

const files = walk(root).sort((a, b) => {
  const pa = priority(a);
  const pb = priority(b);
  if (pa !== pb) return pa - pb;

  const txtA = fs.readFileSync(a, 'utf8');
  const txtB = fs.readFileSync(b, 'utf8');
  const oa = getOrder(txtA);
  const ob = getOrder(txtB);
  if (oa !== ob) return oa - ob;

  return a.localeCompare(b);
});

const items = files.map((file) => {
  const txt = fs.readFileSync(file, 'utf8');
  const method = ((txt.match(/^method:\s*(.+)$/m) || [])[1] || 'GET').trim();
  const url = ((txt.match(/^url:\s*"?([^"\r\n]+)"?$/m) || [])[1] || '').trim();
  const bodyMatch = txt.match(/content:\s*\|-\r?\n([\s\S]*?)(?=\r?\n[a-zA-Z0-9_-]+:|\r?\nscripts:|\r?\norder:|$)/);
  const bodyRaw = bodyMatch ? bodyMatch[1].split(/\r?\n/).map((l) => l.replace(/    /, '')).join('\n').trim() : '';
  const scriptMatch = txt.match(/code:\s*\|-\r?\n([\s\S]*?)(?=\r?\n\s*language:|\r?\n[a-zA-Z0-9_-]+:|\r?\norder:|$)/);
  const exec = scriptMatch ? scriptMatch[1].split(/\r?\n/).map((l) => l.replace(/      /, '')) : [];

  let fixedExec = [...exec]; if (path.basename(file, '.request.yaml') === 'Create unfrozen set 201') { fixedExec.push('const __b = pm.response.json(); const __id = (__b && (__b.id || (__b.data && __b.data.id))); if (__id) { pm.collectionVariables.set(\'questionSetId\', String(__id)); pm.collectionVariables.set(\'setId\', String(__id)); }'); } if (path.basename(file, '.request.yaml') === '4. Create a game') { fixedExec.unshift('if (!pm.collectionVariables.get(\'setId\')) pm.collectionVariables.set(\'setId\', pm.collectionVariables.get(\'questionSetId\') || \'1\');'); } return {
    name: path.basename(file, '.request.yaml'),
    request: {
      method,
      header: [{ key: 'Content-Type', value: 'application/json' }],
      body: bodyRaw ? { mode: 'raw', raw: bodyRaw } : undefined,
      url
    },
    event: exec.length ? [{ listen: 'test', script: { type: 'text/javascript', exec: fixedExec } }] : []
  };
});

const col = {
  info: {
    name: 'Library Mayhem API',
    schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json'
  },
  item: items
};

const validItems = items.filter((it) => typeof it.request.url === 'string' ? it.request.url.trim().length > 0 : Boolean(it.request.url && it.request.url.raw && it.request.url.raw.trim()));
fs.writeFileSync('postman/play-a-whole-game.json', JSON.stringify({ ...col, item: validItems }, null, 2));
items.length = validItems.length;
console.log('Wrote requests:', items.length);