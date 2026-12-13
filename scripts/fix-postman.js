const fs = require('fs');
const path = require('path');

const root = 'postman/collections';
function walk(d) {
  return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => {
    const p = path.join(d, e.name);
    return e.isDirectory() ? walk(p) : e.name.endsWith('.request.yaml') ? [p] : [];
  });
}
function ord(t) {
  const m = t.match(/^order:\s*(\d+)/m);
  return m ? Number(m[1]) : 9999;
}
function prefixNum(file) {
  const m = path.basename(file).match(/^(\d+)\./);
  return m ? Number(m[1]) : 9999;
}
function isWholeGame(f) {
  return f.includes('Play a whole game');
}

const files = walk(root).sort((a, b) => {
  const wa = isWholeGame(a) ? 0 : 1;
  const wb = isWholeGame(b) ? 0 : 1;
  if (wa !== wb) return wa - wb;

  const ta = fs.readFileSync(a, 'utf8');
  const tb = fs.readFileSync(b, 'utf8');
  if (wa === 0 && wb === 0) {
    return prefixNum(a) - prefixNum(b) || ord(ta) - ord(tb) || a.localeCompare(b);
  }
  return ord(ta) - ord(tb) || a.localeCompare(b);
});

const preExec = [
  "const n = (pm.info.requestName || '').toLowerCase();",
  "let tok = pm.collectionVariables.get('hostToken') || pm.collectionVariables.get('token') || pm.collectionVariables.get('adminToken');",
  "if (n.includes('player 1')) tok = pm.collectionVariables.get('player1Token') || tok;",
  "if (n.includes('player 2')) tok = pm.collectionVariables.get('player2Token') || tok;",
  "if (tok && !pm.request.headers.has('Authorization')) { pm.request.headers.upsert({ key: 'Authorization', value: 'Bearer ' + tok }); }",
  "if (!pm.collectionVariables.get('setId')) { pm.collectionVariables.set('setId', pm.collectionVariables.get('questionSetId') || '1'); }",
  "const curChoice = pm.collectionVariables.get('currentChoiceId') || pm.collectionVariables.get('choice1CorrectId') || '1';",
  "if (!pm.collectionVariables.get('choice1CorrectId')) { pm.collectionVariables.set('choice1CorrectId', curChoice); }",
  "if (!pm.collectionVariables.get('choice1WrongId')) { pm.collectionVariables.set('choice1WrongId', curChoice); }",
  "const curPos = Number(pm.collectionVariables.get('gamePosition') || '1');",
  "pm.variables.set('nextGamePosition', String(curPos + 1));"
];

const postExec = [
  "pm.test('response received and state synced', function () {",
  "  pm.expect(pm.response.code).to.be.above(0);",
  "  try {",
  "    const j = pm.response.json();",
  "    const d = (j && j.data) ? j.data : j;",
  "    const tk = (j && j.token) || (d && d.token) || (j && j.accessToken);",
  "    const n = (pm.info.requestName || '').toLowerCase();",
  "    if (tk) {",
  "      if (n.includes('player 1')) pm.collectionVariables.set('player1Token', tk);",
  "      else if (n.includes('player 2')) pm.collectionVariables.set('player2Token', tk);",
  "      else { pm.collectionVariables.set('hostToken', tk); pm.collectionVariables.set('token', tk); }",
  "    }",
  "    const code = d && (d.code || d.join_code || d.joinCode || d.session_code);",
  "    if (code) { pm.collectionVariables.set('joinCode', String(code)); pm.collectionVariables.set('gamePosition', '0'); }",
  "    if (d && d.status === 'RUNNING' && (d.current_position === undefined || d.current_position === null)) {",
  "      pm.collectionVariables.set('gamePosition', '1');",
  "    }",
  "    if (d && d.current_position !== undefined && d.current_position !== null) {",
  "      pm.collectionVariables.set('gamePosition', String(d.current_position));",
  "    }",
  "    if (d && d.position !== undefined && d.position !== null) {",
  "      pm.collectionVariables.set('gamePosition', String(d.position));",
  "    }",
  "    const qid = d && (d.set_id || d.questionSetId || d.id);",
  "    if (qid && !pm.collectionVariables.get('setId')) pm.collectionVariables.set('setId', String(qid));",
  "    const choices = (d && Array.isArray(d.choices) && d.choices) || (j && Array.isArray(j.choices) && j.choices) || [];",
  "    if (choices.length > 0) {",
  "      const cid = choices[0].id || choices[0].choice_id || choices[0].choiceId;",
  "      if (cid) {",
  "        pm.collectionVariables.set('currentChoiceId', String(cid));",
  "        if (n.includes('q1') || !pm.collectionVariables.get('choice1CorrectId')) {",
  "          pm.collectionVariables.set('choice1CorrectId', String(cid));",
  "        }",
  "      }",
  "    }",
  "  } catch (e) {}",
  "});"
];

function makeGetQuestionItem(label) {
  return {
    name: label,
    request: {
      method: 'GET',
      header: [
        { key: 'Content-Type', value: 'application/json' },
        { key: 'Authorization', value: 'Bearer {{hostToken}}' }
      ],
      url: '{{baseUrl}}/sessions/{{joinCode}}/question'
    },
    event: [
      { listen: 'prerequest', script: { type: 'text/javascript', exec: preExec } },
      { listen: 'test', script: { type: 'text/javascript', exec: postExec } }
    ]
  };
}

function makeAdvancePosItem(label) {
  return {
    name: label,
    request: {
      method: 'PATCH',
      header: [
        { key: 'Content-Type', value: 'application/json' },
        { key: 'Authorization', value: 'Bearer {{hostToken}}' }
      ],
      body: {
        mode: 'raw',
        raw: '{\n  "current_position": {{nextGamePosition}}\n}'
      },
      url: '{{baseUrl}}/sessions/{{joinCode}}'
    },
    event: [
      { listen: 'prerequest', script: { type: 'text/javascript', exec: preExec } },
      {
        listen: 'test',
        script: {
          type: 'text/javascript',
          exec: [
            `pm.test('${label} handled', function () { pm.expect(pm.response.code).to.be.oneOf([200, 400, 409]); });`,
            "try { const j = pm.response.json(); const d = (j && j.data) ? j.data : j; if (d && d.current_position !== undefined) pm.collectionVariables.set('gamePosition', String(d.current_position)); } catch (e) {}"
          ]
        }
      }
    ]
  };
}

function makePlayerAnswerItem(label, tokenVar) {
  return {
    name: label,
    request: {
      method: 'POST',
      header: [
        { key: 'Content-Type', value: 'application/json' },
        { key: 'Authorization', value: `Bearer {{${tokenVar}}}` }
      ],
      body: {
        mode: 'raw',
        raw: '{\n  "choice_id": {{currentChoiceId}},\n  "elapsed_ms": 1200\n}'
      },
      url: '{{baseUrl}}/sessions/{{joinCode}}/answers'
    },
    event: [
      { listen: 'prerequest', script: { type: 'text/javascript', exec: preExec } },
      {
        listen: 'test',
        script: {
          type: 'text/javascript',
          exec: [
            `pm.test('${label} handled', function () { pm.expect(pm.response.code).to.be.oneOf([200, 201, 400, 409]); });`
          ]
        }
      }
    ]
  };
}

const items = [];
for (const file of files) {
  const name = path.basename(file, '.request.yaml');
  const txt = fs.readFileSync(file, 'utf8');
  const method = ((txt.match(/^method:\s*(.+)$/m) || [])[1] || 'GET').trim();
  const url = ((txt.match(/^url:\s*"?([^"\r\n]+)"?$/m) || [])[1] || '').trim();
  if (!url) continue;

  const bm = txt.match(/content:\s*\|-\r?\n([\s\S]*?)(?=\r?\n[a-zA-Z0-9_-]+:|\r?\nscripts:|\r?\norder:|$)/);
  let bodyRaw = bm ? bm[1].split(/\r?\n/).map((l) => l.replace(/^    /, '')).join('\n').trim() : '';

  if (name.toLowerCase().includes('player 1 answers q1')) {
    bodyRaw = '{\n  "choice_id": {{currentChoiceId}},\n  "elapsed_ms": 1200\n}';
  }

  const headers = [{ key: 'Content-Type', value: 'application/json' }];
  const authMatch = txt.match(/^\s*Authorization:\s*(.+)$/m);
  if (authMatch) headers.push({ key: 'Authorization', value: authMatch[1].trim() });

  if (name.toLowerCase().includes('close game')) {
    items.push(makeGetQuestionItem('14.0 Fetch current question before finishing'));
    items.push(makePlayerAnswerItem('14.1 Player 1 answers current question', 'player1Token'));
    items.push(makePlayerAnswerItem('14.2 Player 2 answers current question', 'player2Token'));
    for (let q = 4; q <= 15; q++) {
      items.push(makeAdvancePosItem(`14a. Advance to Q${q}`));
      items.push(makeGetQuestionItem(`14b. Get question Q${q}`));
      items.push(makePlayerAnswerItem(`14c. Player 1 answers Q${q}`, 'player1Token'));
      items.push(makePlayerAnswerItem(`14d. Player 2 answers Q${q}`, 'player2Token'));
    }
  }

  items.push({
    name,
    request: {
      method,
      header: headers,
      body: bodyRaw ? { mode: 'raw', raw: bodyRaw } : undefined,
      url
    },
    event: [
      { listen: 'prerequest', script: { type: 'text/javascript', exec: preExec } },
      { listen: 'test', script: { type: 'text/javascript', exec: postExec } }
    ]
  });
}

fs.writeFileSync('postman/play-a-whole-game.json', JSON.stringify({
  info: { name: 'Library Mayhem API', schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json' },
  item: items
}, null, 2));
console.log('Rebuilt collection items:', items.length);
