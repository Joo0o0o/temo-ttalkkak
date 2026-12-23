// Checks that the first-run notice (app.html) and PRIVACY.md say what the extension really does.
// Uses a throwaway Chrome profile and a fake iBalance inside this computer: no clinic server, no real patients.
//   node tests/notice-check.cjs            (tests ../extension)
//   EXT=/dir OUT=/dir node tests/notice-check.cjs consent|behaviour|text   (one part, another build, keep screenshots)
'use strict';
const {spawn} = require('node:child_process');
const fs = require('node:fs'), http = require('node:http'), path = require('node:path'), os = require('node:os');
const CHROME = process.env.CHROME || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const ROOT = path.resolve(__dirname, '..'), EXT = path.resolve(process.env.EXT || path.join(ROOT, 'extension'));
const CONSENT = 2, TOKEN_KEY = 'PomChecker__TokensLocalStorageService__tokens';
const delay = ms => new Promise(r => setTimeout(r, ms));
const results = [];
const check = (name, ok, detail = '') => { results.push(!!ok); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}${ok || detail === '' ? '' : ' — ' + JSON.stringify(detail)}`); };

async function browser(extra = []) {
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'temo-notice-'));
  const proc = spawn(CHROME, ['--headless=new', '--remote-debugging-pipe', '--enable-unsafe-extension-debugging', '--no-first-run', '--no-default-browser-check',
    '--disable-sync', '--use-mock-keychain', '--disable-background-networking', '--disable-component-update', '--user-data-dir=' + profile, '--window-size=1280,900', ...extra, 'about:blank'],
    {stdio: ['ignore', 'ignore', 'ignore', 'pipe', 'pipe'], env: {...process.env, TZ: 'Asia/Seoul'}});
  const w = proc.stdio[3], r = proc.stdio[4], pend = new Map(), errors = [], requests = []; let id = 0, buf = '';
  r.on('data', d => { buf += d; let i; while ((i = buf.indexOf('\0')) >= 0) { const m = JSON.parse(buf.slice(0, i)); buf = buf.slice(i + 1);
    if (m.id && pend.has(m.id)) { pend.get(m.id)(m); pend.delete(m.id); }
    else if (m.method === 'Runtime.exceptionThrown') errors.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Runtime.consoleAPICalled' && m.params.type === 'error') errors.push(m.params.args.map(a => a.value || a.description).join(' '));
    else if (m.method === 'Network.requestWillBeSent') requests.push(m.params.request.url); } });
  const send = (method, params = {}, sessionId) => new Promise((res, rej) => { const i = ++id; const t = setTimeout(() => rej(Error('CDP timeout ' + method)), 20000);
    pend.set(i, m => { clearTimeout(t); m.error ? rej(Error(method + ': ' + m.error.message)) : res(m.result); }); w.write(JSON.stringify({id: i, method, params, ...(sessionId ? {sessionId} : {})}) + '\0'); });
  const open = async url => {
    const {targetId} = await send('Target.createTarget', {url: 'about:blank'}), {sessionId: s} = await send('Target.attachToTarget', {targetId, flatten: true});
    await send('Runtime.enable', {}, s); await send('Network.enable', {}, s); await send('Page.enable', {}, s);
    const ev = async (expression, userGesture = false) => { const x = await send('Runtime.evaluate', {expression, awaitPromise: true, returnByValue: true, userGesture}, s);
      if (x.exceptionDetails) throw Error(x.exceptionDetails.exception?.description || 'evaluate'); return x.result?.value; };
    const until = async (expression, ms = 15000) => { const end = Date.now() + ms; while (Date.now() < end) { if (await ev(expression).catch(() => false)) return true; await delay(100); } return false; };
    const go = async u => { await send('Page.navigate', {url: u}, s); await until(`location.href!=='about:blank'&&document.readyState==='complete'`); await delay(300); };
    await go(url);
    return {s, targetId, ev, until, go};
  };
  const close = async () => { proc.kill(); await delay(600); fs.rmSync(profile, {recursive: true, force: true, maxRetries: 6, retryDelay: 200}); };
  return {send, open, close, errors, requests};
}
const state = `({consent:!document.getElementById('consent').hidden,setup:!document.getElementById('setup').hidden})`;
const same = (a, b) => JSON.stringify(a) === JSON.stringify(b);

async function consentPart() {
  const b = await browser();
  try {
    const {id} = await b.send('Extensions.loadUnpacked', {path: EXT}), url = `chrome-extension://${id}/app.html`, p = await b.open(url);
    check('동의: 새 프로필은 안내만 보이고 저장된 값이 없음', same(await p.ev(state), {consent: true, setup: false}) && same(await p.ev('chrome.storage.local.get(null)'), {}));
    if (process.env.OUT) for (const [name, width, scheme] of [['wide', 1100, 'light'], ['narrow', 420, 'light'], ['dark', 1100, 'dark']]) {
      await b.send('Emulation.setDeviceMetricsOverride', {width, height: 800, deviceScaleFactor: 1, mobile: false}, p.s);
      await b.send('Emulation.setEmulatedMedia', {features: [{name: 'prefers-color-scheme', value: scheme}]}, p.s); await delay(200);
      check(`동의: ${name}(${width}px)에서 가로 넘침 없음`, await p.ev('document.documentElement.scrollWidth<=innerWidth'));
      const {data} = await b.send('Page.captureScreenshot', {format: 'png', captureBeyondViewport: true}, p.s);
      fs.writeFileSync(path.join(process.env.OUT, `consent-${name}.png`), Buffer.from(data, 'base64'));
    }
    await p.ev(`(()=>{globalThis.__calls=[];const spy=(o,k,n)=>{o[k]=(...a)=>{__calls.push(n);return Promise.resolve([]);};};
      spy(chrome.permissions,'request','permissions');spy(chrome.tabs,'query','tabs.query');spy(chrome.tabs,'create','tabs.create');spy(chrome.scripting,'executeScript','scripting');
      spy(chrome.windows,'create','windows');spy(chrome.downloads,'download','downloads');spy(chrome.debugger,'attach','debugger');spy(globalThis,'fetch','fetch');
      document.getElementById('address').value='http://clinic.test:3003/';document.getElementById('start').click();document.getElementById('retry').click();return true;})()`, true);
    await delay(500);
    check('동의: 동의 전에는 시작·다시 시도를 눌러도 권한·탭·디버거·네트워크 호출 0회', same(await p.ev('__calls'), []) && (await p.ev(state)).consent, await p.ev('__calls'));
    await p.go(url); await p.ev(`document.getElementById('consent-agree').click()`, true);
    check(`동의: 누르면 시작 화면이 열리고 숫자 ${CONSENT}만 저장`, await p.until(`!document.getElementById('setup').hidden`) && same(await p.ev('chrome.storage.local.get(null)'), {consent: CONSENT}));
    await p.go(url); check('동의: 다시 열면 바로 시작 화면', same(await p.ev(state), {consent: false, setup: true}));
    await p.ev(`chrome.storage.local.set({address:'http://192.168.0.10:3003/',consent:1})`); await p.go(url);
    check('업데이트: v0.1.6 동의(1)는 고친 안내를 다시 보여 줌', same(await p.ev(state), {consent: true, setup: false}));
    await p.ev(`document.getElementById('consent-agree').click()`, true); await p.until(`!document.getElementById('setup').hidden`);
    const kept = await p.ev('chrome.storage.local.get(null)');
    check('업데이트: 다시 동의한 뒤 저장된 주소 유지', kept.address === 'http://192.168.0.10:3003/' && kept.consent === CONSENT && Object.keys(kept).length === 2 && await p.ev(`document.getElementById('address').value`) === kept.address, kept);
    check('동의: 화면 오류 0건', !b.errors.length, b.errors);
  } finally { await b.close(); }
}

async function behaviourPart() {
  const hex = n => n.toString(16).padStart(24, '0'), log = [];
  const cfg = JSON.stringify({tag: {type: 'MOIRE'}}), exam = (n, at) => ({id: hex(n), config: cfg, results: [], files: [], createdAt: at, updatedAt: at});
  const person = (n, measurements) => ({id: hex(n), name: '예시 환자 ' + n, sex: 'F', birth: '1990-01-01', number: String(n), phone: '000', height: 160, measurements});
  const people = [person(1, [exam(101, '2026-10-05T03:00:00.000Z')]), person(2, [exam(102, '2026-10-06T03:00:00.000Z')]), person(3, [exam(103, '2026-03-01T03:00:00.000Z')])];
  const front = http.createServer((q, a) => {
    if (q.url.startsWith('/static/js/main.')) { a.setHeader('content-type', 'text/javascript'); return a.end(`/* measure-insight-view openReportModal */
      if(location.hash.includes('measurement-result'))localStorage.setItem('fakePageSawToken',String(!!localStorage.getItem('${TOKEN_KEY}')));`); }
    a.setHeader('content-type', 'text/html'); a.end(q.url.startsWith('/observer') ? '<title>observer</title>' : '<!doctype html><title>fake</title><script defer src="/static/js/main.abc123.js"></script>'); });
  const api = http.createServer((q, a) => { let body = ''; q.on('data', d => { body += d; }); q.on('end', () => {
    for (const [k, v] of [['origin', '*'], ['headers', '*'], ['methods', '*']]) a.setHeader('access-control-allow-' + k, v);
    if (q.method === 'OPTIONS') return a.end();
    const {query, variables} = JSON.parse(body), op = query.match(/query\s+(\w+)/)[1]; log.push({op, id: variables?.id, auth: q.headers.authorization, query});
    a.setHeader('content-type', 'application/json');
    a.end(JSON.stringify({data: op === 'me' ? {me: {id: hex(9), name: 'x', email: 'x', role: 'x'}} : op === 'members' ? {members: people.map(({measurements, ...m}) => m)} : {member: people.find(p => p.id === variables.id)}})); }); });
  const listen = s => new Promise(r => s.listen(0, '127.0.0.1', () => r(s.address().port)));
  const [fp, ap] = [await listen(front), await listen(api)], tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'temo-notice-ext-'));
  fs.cpSync(EXT, tmp, {recursive: true});   // test copy: the permission prompt is pre-granted for the fake host only
  const mf = path.join(tmp, 'manifest.json'); fs.writeFileSync(mf, JSON.stringify({...JSON.parse(fs.readFileSync(mf, 'utf8')), host_permissions: ['http://clinic.test/*']}));
  const b = await browser([`--host-resolver-rules=MAP clinic.test:3001 127.0.0.1:${fp}, MAP clinic.test:3003 127.0.0.1:${fp}, MAP clinic.test:8080 127.0.0.1:${ap}, MAP * ~NOTFOUND`]);
  try {
    const {id} = await b.send('Extensions.loadUnpacked', {path: tmp});
    const token = JSON.stringify({access: 'FAKE-ACCESS', refresh: 'FAKE-REFRESH'}), dump = 'Object.fromEntries(Object.entries(localStorage))';
    const login = await b.open('http://clinic.test:3001/'), site = await b.open('http://clinic.test:3003/observer');
    await login.ev(`localStorage.setItem('${TOKEN_KEY}',${JSON.stringify(token)})`);
    await site.ev(`localStorage.setItem('member','OLD');localStorage.setItem('measureId','OLD')`);
    check('동작: 시작 전 리포트 주소의 저장 공간에는 로그인 정보가 없음', !(await site.ev(dump))[TOKEN_KEY]);
    const app = await b.open(`chrome-extension://${id}/app.html`); await app.ev(`document.getElementById('consent-agree').click()`, true); await app.until(`!document.getElementById('setup').hidden`);
    await app.ev(`(()=>{const s=(i,v)=>{document.getElementById(i).value=v;};s('address','http://clinic.test:3003/');s('year','2026');s('month','10');document.getElementById('start').click();return true;})()`, true);
    const seen = await site.until(`localStorage.getItem('fakePageSawToken')!==null`, 25000), during = await site.ev(dump);
    check('동작: 리포트 탭은 로그인 정보를 넣은 상태로 열림', seen && during[TOKEN_KEY] === token && during.fakePageSawToken === 'true', {during, msg: await app.ev(`document.getElementById('message').textContent`)});
    await app.ev(`document.getElementById('stop').click()`, true);   // the fake page has no report, so end the job by closing its tab
    for (const t of (await b.send('Target.getTargets')).targetInfos) if (t.url.includes('measurement-result')) await b.send('Target.closeTarget', {targetId: t.targetId});
    check('동작: 작업 종료', await app.until(`!__moireJob.running`), await app.ev('__moireJob.outcomes.map(o=>o.code)'));
    const after = await site.ev(dump);
    check('동작: 작업이 끝나도 로그인 정보가 남음', after[TOKEN_KEY] === token);
    check('동작: 기억하던 환자·검사 선택이 바뀌거나 지워짐', after.memberId === hex(1) && after.measurementType === 'MOIRE' && after.activeHeaderTabIndex === '1' && !('member' in after) && !('measureId' in after), Object.keys(after));
    check('동작: 원래 로그인 탭의 로그인 정보는 그대로', (await login.ev(dump))[TOKEN_KEY] === token);
    check('동작: 확장 저장소에는 주소와 동의 기록만', same(await app.ev('chrome.storage.local.get(null).then(v=>Object.keys(v).sort())'), ['address', 'consent']) && same(await app.ev('chrome.storage.session.get(null)'), {}) && await app.ev('localStorage.length') === 0);
    check('동작: 선택한 달과 상관없이 환자 전체를 조회', log.some(x => x.op === 'members') && same(log.filter(x => x.op === 'member').map(x => x.id).sort(), people.map(p => p.id)), log.map(x => x.op));
    check('동작: 조회만 하고 로그인 정보는 아이밸런스에만 보냄', log.every(x => ['me', 'members', 'member'].includes(x.op) && x.auth === 'Bearer FAKE-ACCESS'));
    const hosts = [...new Set(b.requests.map(u => new URL(u)).filter(u => /^(https?|wss?):$/.test(u.protocol)).map(u => u.hostname))];
    check('동작: 입력한 아이밸런스 외의 서버로 보낸 요청 없음', same(hosts, ['clinic.test']), hosts);
    await b.send('Extensions.uninstall', {id});
    check('삭제: 확장을 지워도 아이밸런스 저장 공간의 로그인 정보는 남음', (await site.ev(dump))[TOKEN_KEY] === token);
    await b.send('Storage.clearDataForOrigin', {origin: 'http://clinic.test:3003', storageTypes: 'all'}, site.s); await site.go('http://clinic.test:3003/observer');
    check('삭제: 사이트 데이터를 지우면 없어짐', !(await site.ev(dump))[TOKEN_KEY]);
  } finally { await b.close(); front.close(); api.close(); fs.rmSync(tmp, {recursive: true, force: true}); }
}

function textPart() {
  const read = f => fs.readFileSync(f, 'utf8'), app = read(path.join(EXT, 'app.html')), notice = app.match(/id="consent"[\s\S]*?<\/section>/)[0];
  const [ko, en] = read(path.join(ROOT, 'PRIVACY.md')).split('# temo 딸깍 Privacy Policy (English)'), src = read(path.join(EXT, 'lib/report-src.js'));
  const queries = JSON.parse(src.match(/const READ_QUERIES=(\{[\s\S]*?\n\});/)[1]);
  // Every field the extension asks for must be named in the notice and in both languages of the policy.
  const words = {name: ['이름', '이름', 'name'], sex: ['성별', '성별', 'sex'], birth: ['생년월일', '생년월일', 'birth date'], number: ['환자번호', '환자번호', 'patient number'], phone: ['전화번호', '전화번호', 'phone number'], height: ['키,', '키,', 'height'],
    createdAt: ['검사일', '검사일', 'exam dates'], updatedAt: ['검사일', '검사일', 'exam dates'], config: ['검사 목록', '검사 종류', 'exam types'], results: ['검사 결과', '검사 결과', 'exam results'], result: ['검사 결과', '검사 결과', 'exam results'],
    id: ['환자', '식별번호', 'IDs'], files: ['검사 목록', '파일', 'exam file names'], path: ['검사 목록', '경로', 'paths'], measurements: ['검사 목록', '검사 목록', 'exam list']};
  const fields = [...new Set((queries.members + queries.member).replace(/query \w+\([^)]*\)|\w+\([^)]*\)/g, ' ').match(/\w+/g))], missing = [];
  for (const f of fields) { const w = words[f]; if (!w) missing.push(f + ' (설명 없음)'); else [notice, ko, en].forEach((t, i) => { if (!t.includes(w[i])) missing.push(f + ['/안내', '/방침', '/영문'][i]); }); }
  check(`문구: 조회하는 항목 ${fields.length}개가 안내와 방침(한·영)에 모두 있음`, fields.length > 10 && !missing.length, missing);
  check('문구: 로그인 정보를 넣는 곳과 남는다는 점이 모두 있음', /사이트 저장 공간에도 넣으며, 작업이 끝나도 남습니다/.test(notice) && /localStorage/.test(ko) && /작업이 끝나도 지우지 않습니다/.test(ko) && /not removed when the job ends/.test(en));
  const old = [app, ko.replace(/^> .*$/gm, ''), en.replace(/^\*\*Correction[^\n]*$/m, ''), read(path.join(ROOT, 'README.md'))].join('\n').match(/로그인 정보와 리포트 내용은|따로 저장하지 않습니다|나타내는 숫자 1\b|token and report contents are used in memory/g);
  check('문구: 사실과 달랐던 예전 문장이 남아 있지 않음', !old, old);
  const v = JSON.parse(read(path.join(EXT, 'manifest.json'))).version;
  check(`문구: 버전 ${v}이 README·방침·변경 이력과 같음`, read(path.join(ROOT, 'README.md')).includes(`현재 버전 <b>v${v}</b>`) && ko.includes(`v${v}`) && read(path.join(ROOT, 'CHANGELOG.md')).match(/^## v(\S+)/m)[1] === v);
}

const parts = {consent: consentPart, behaviour: behaviourPart, text: textPart}, only = process.argv[2];
Promise.all((only ? [only] : Object.keys(parts)).map(async k => { try { await parts[k](); } catch (e) { check(`${k}: 실행 오류`, false, e.message); } }))
  .then(() => { console.log(`${results.filter(Boolean).length}/${results.length} 통과`); process.exit(results.every(Boolean) ? 0 : 1); });
