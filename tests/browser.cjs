/* Prueba de integración sin paquetes. Requiere Node 22 y Chrome o Edge. */
'use strict';
const fs = require('node:fs');
const os = require('node:os');
const path = require('node:path');
const { spawn } = require('node:child_process');
const { pathToFileURL } = require('node:url');
const assert = require('node:assert/strict');
const root = path.resolve(__dirname, '..');
const candidates = [
  process.env.CHROME_PATH,
  process.platform === 'win32' && 'C:/Program Files/Google/Chrome/Application/chrome.exe',
  process.platform === 'win32' && 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe',
  '/usr/bin/google-chrome',
  '/usr/bin/chromium',
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
].filter(Boolean);
const browser = candidates.find((p) => fs.existsSync(p));
const sleep = (ms) => new Promise((done) => setTimeout(done, ms));
if (!browser) throw Error('Indica el ejecutable de Chrome o Edge en CHROME_PATH.');
const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'andes-verificacion-'));
const instance = spawn(
  browser,
  [
    '--headless=new',
    '--no-first-run',
    '--no-default-browser-check',
    '--disable-background-networking',
    '--disable-component-update',
    '--disable-extensions',
    '--disable-sync',
    '--no-proxy-server',
    '--use-gl=angle',
    '--use-angle=swiftshader',
    '--enable-unsafe-swiftshader',
    '--remote-debugging-port=0',
    '--user-data-dir=' + profile,
    'about:blank'
  ],
  { stdio: 'ignore', windowsHide: true }
);
let ws,
  id = 0;
const pending = new Map(),
  issues = [],
  external = [];
function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const key = ++id;
    const timeout = setTimeout(() => {
      pending.delete(key);
      reject(Error('Tiempo agotado en ' + method));
    }, 45000);
    pending.set(key, (message) => {
      clearTimeout(timeout);
      if (message.error) reject(Error(message.error.message));
      else resolve(message.result);
    });
    ws.send(JSON.stringify({ id: key, method, params }));
  });
}
async function evaluate(expression) {
  const result = await send('Runtime.evaluate', {
    expression,
    returnByValue: true,
    awaitPromise: true,
    userGesture: true
  });
  if (result.exceptionDetails)
    throw Error(result.exceptionDetails.exception?.description || result.exceptionDetails.text);
  return result.result.value;
}
async function waitFor(check, desc) {
  for (let i = 0; i < 120; i++) {
    if (await evaluate(check)) return;
    await sleep(100);
  }
  throw Error('No apareció ' + desc);
}
const click = (selector) => evaluate('document.querySelector(' + JSON.stringify(selector) + ').click()');
async function leaveExpedition() {
  await key('Escape');
  await waitFor('document.querySelector("#modal-title")?.textContent.includes("pausa")', 'la pausa');
  await evaluate(
    'Array.from(document.querySelectorAll(".modal-action")).find(b=>b.textContent.includes("salir")).click()'
  );
}
async function loadCheckpoint(point) {
  await evaluate(
    'localStorage.setItem("andes-perdidos.expedicion.v1",' + JSON.stringify(JSON.stringify(point)) + ')'
  );
  await click('#continue');
  await waitFor('!document.querySelector("#hud").hidden', 'la expedición');
}
async function key(code, keyText = code) {
  for (const type of ['keyDown', 'keyUp']) await send('Input.dispatchKeyEvent', { type, code, key: keyText });
}
async function screenshot(name) {
  if (!process.argv.includes('--capturas')) return;
  const output = path.join(root, 'docs', 'capturas');
  fs.mkdirSync(output, { recursive: true });
  const shot = await send('Page.captureScreenshot', { format: 'png', fromSurface: true });
  fs.writeFileSync(path.join(output, name + '.png'), Buffer.from(shot.data, 'base64'));
}
async function run() {
  const portFile = path.join(profile, 'DevToolsActivePort');
  for (let i = 0; i < 120 && !fs.existsSync(portFile); i++) {
    if (instance.exitCode !== null)
      throw Error('El navegador terminó al iniciarse, código ' + instance.exitCode);
    await sleep(100);
  }
  const port = fs.readFileSync(portFile, 'utf8').split('\n')[0].trim();
  const tabs = await (await fetch('http://127.0.0.1:' + port + '/json/list')).json();
  ws = new WebSocket(tabs.find((v) => v.type === 'page').webSocketDebuggerUrl);
  await new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  ws.onmessage = (event) => {
    const m = JSON.parse(event.data);
    if (m.id && pending.has(m.id)) {
      pending.get(m.id)(m);
      pending.delete(m.id);
    }
    if (m.method === 'Runtime.exceptionThrown')
      issues.push(m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    if (m.method === 'Network.requestWillBeSent' && /^https?:/.test(m.params.request.url))
      external.push(m.params.request.url);
    if (m.method === 'Network.loadingFailed' && m.params.type === 'Script') issues.push(m.params.errorText);
  };
  await send('Runtime.enable');
  await send('Network.enable');
  await send('Page.enable');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Page.navigate', { url: pathToFileURL(path.join(root, 'index.html')).href });
  await waitFor('document.querySelector("#panorama")?.width===1440', 'la portada');
  await screenshot('portada');
  assert.equal(await evaluate('document.querySelector("#continue").disabled'), true);
  await click('#next-scene');
  assert.equal(await evaluate('document.querySelector("#scene-title").textContent'), 'La laguna sagrada');
  await evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  await click('#next-scene');
  assert.equal(await evaluate('document.querySelector("#scene-title").textContent'), 'La cueva del Guardián');
  await evaluate('new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)))');
  await click('#next-scene');
  await click('#options');
  await waitFor('document.querySelector("#difficulty")', 'las opciones');
  await evaluate(
    'const el=document.querySelector("#difficulty");el.value="relajado";el.dispatchEvent(new Event("change"))'
  );
  await evaluate('const reduced=document.querySelector("#reduced");if(!reduced.checked)reduced.click()');
  await click('.modal-close');
  await click('#credits');
  assert.equal(await evaluate('document.querySelector("#modal-title").textContent'), 'Créditos');
  await click('.modal-close');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: false
  });
  await sleep(600);
  assert.ok(
    await evaluate(
      'document.querySelector("#new-game").getBoundingClientRect().bottom<document.querySelector(".scene-card").getBoundingClientRect().top'
    )
  );
  await screenshot('portada-movil');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await click('#new-game');
  await waitFor(
    'document.querySelector("#stage").classList.contains("playing") && !document.querySelector("#action-prompt").hidden',
    'el campamento'
  );
  await screenshot('campamento');
  await key('KeyE', 'e');
  await waitFor('document.querySelector("#choices")', 'la primera nota');
  await key('Digit9', '9');
  assert.ok(
    await evaluate('!document.querySelector("#modal-layer").hidden && !!document.querySelector("#choices")')
  );
  await click('#choices button');
  await key('KeyJ', 'j');
  await waitFor('document.querySelector("#map")', 'el mapa');
  await screenshot('diario');
  await click('[data-tab="Pistas"]');
  await click('#hint');
  await click('[data-tab="Bestiario"]');
  assert.equal(await evaluate('document.querySelectorAll(".beast.unknown").length'), 4);
  await click('[data-tab="Objetos"]');
  assert.equal(await evaluate('document.querySelectorAll(".album-grid .undiscovered").length'), 15);
  assert.ok(
    await evaluate('document.querySelector("#read-aloud").getAttribute("aria-label").includes("voz")')
  );
  await click('.modal-close');
  await key('KeyF', 'f');
  assert.equal(await evaluate('document.querySelector("#lamp-button").getAttribute("aria-pressed")'), 'true');
  await key('KeyG', 'g');
  assert.ok(await evaluate('document.querySelector(".lamp-charge").value <= 85'));
  await key('KeyR', 'r');
  assert.equal(await evaluate('document.querySelector("#run-button").getAttribute("aria-pressed")'), 'true');
  const north = 'parseFloat(document.querySelector("#compass [data-heading]").style.left)';
  await send('Input.dispatchMouseEvent', {
    type: 'mousePressed',
    x: 610,
    y: 420,
    button: 'left',
    buttons: 1,
    clickCount: 1
  });
  await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x: 740, y: 420, buttons: 1 });
  await send('Input.dispatchMouseEvent', {
    type: 'mouseReleased',
    x: 740,
    y: 420,
    button: 'left',
    clickCount: 1
  });
  await waitFor('Math.abs(' + north + '-50)>5', 'la rotación de la cámara y de la brújula');
  await click('#center-button');
  await waitFor('Math.abs(' + north + '-50)<1', 'la cámara centrada');
  await click('#minimap-button');
  await waitFor('!!document.querySelector("#map")', 'el mapa grande desde el minimapa');
  await click('.modal-close');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await waitFor(
    'getComputedStyle(document.querySelector("#rotate-notice")).display!=="none"',
    'el aviso de orientación'
  );
  await send('Emulation.setDeviceMetricsOverride', {
    width: 844,
    height: 390,
    deviceScaleFactor: 1,
    mobile: true
  });
  await waitFor(
    'getComputedStyle(document.querySelector("#touch-pad")).display!=="none"',
    'los controles táctiles'
  );
  const left = await evaluate(
    '(()=>{const b=document.querySelector("#touch-pad").getBoundingClientRect();return {x:b.x+b.width*.16,y:b.y+b.height/2};})()'
  );
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [left] });
  await sleep(650);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await click('#lamp-button');
  assert.ok(
    await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1")).x < -.1'),
    'La palanca táctil mueve a Aruna'
  );
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await send('Input.dispatchKeyEvent', { type: 'keyDown', code: 'KeyW', key: 'w' });
  await sleep(450);
  await send('Input.dispatchKeyEvent', { type: 'keyUp', code: 'KeyW', key: 'w' });
  await key('Space', ' ');
  await key('F2');
  await key('KeyC', 'c');
  await key('Digit3', '3');
  assert.equal(await evaluate('document.querySelector("#screen-name").textContent'), 'Campamento de Itzel');
  await key('Escape');
  await waitFor('document.querySelector("#modal-title")?.textContent.includes("pausa")', 'la pausa');
  await evaluate(
    'Array.from(document.querySelectorAll(".modal-action")).find(b=>b.textContent.includes("salir")).click()'
  );
  assert.equal(await evaluate('document.querySelector("#continue").disabled'), false);
  await send('Page.reload');
  await waitFor(
    'document.querySelector("#continue") && !document.querySelector("#continue").disabled',
    'el guardado'
  );
  await click('#continue');
  await waitFor(
    'document.querySelector("#footer-sub").textContent==="El diario de la abuela"',
    'la reanudación'
  );
  await key('Escape');
  await evaluate(
    'Array.from(document.querySelectorAll(".modal-action")).find(b=>b.textContent.includes("salir")).click()'
  );
  // Punto de control previo al epílogo para probar cada rama de la interfaz.
  // game.test.cjs comprueba que este punto se alcanza jugando las tres regiones.
  const checkpoint = await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1"))');
  const trail = { ...checkpoint, level: 1, x: 17, z: -15, flags: { trail: true } };
  await loadCheckpoint(trail);
  await key('KeyE', 'e');
  await waitFor('document.querySelector(".sky-board")', 'el observatorio');
  await click('.sky-star:not(.shining)');
  let stars = 0;
  while (await evaluate('!!document.querySelector(".shining")')) {
    assert.ok(stars++ < 12, 'El dibujo se debe cerrar');
    await click('.shining');
  }
  await waitFor('document.querySelector("#modal-layer").hidden', 'el regreso al observatorio');
  assert.ok(await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1")).flags.seed'));
  await leaveExpedition();
  await loadCheckpoint({ ...trail, x: 0, z: -22 });
  await waitFor('document.querySelector(".first-encounter")', 'la primera página de la Madremonte');
  assert.equal(await evaluate('document.querySelectorAll(".first-encounter figure").length'), 2);
  await click('#choices button');
  await leaveExpedition();
  const shore = {
    ...checkpoint,
    level: 2,
    x: 0,
    z: -17.3,
    lampCharge: 100,
    flashCooldown: 0,
    flags: { west: true, shore: true },
    keys: ['Tierra'],
    discoveredBeasts: ['madremonte', 'mohan']
  };
  await loadCheckpoint(shore);
  await send('Emulation.setDeviceMetricsOverride', {
    width: 844,
    height: 390,
    deviceScaleFactor: 1,
    mobile: true
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await waitFor('document.querySelector("#touch-pad").offsetWidth > 44', 'el cruce en horizontal');
  const controlsFit =
    await evaluate(`['#touch-pad','#minimap-button','#lamp-button','#flash-button','#dodge-button'].every(id=>{
    const e=document.querySelector(id), r=e.getBoundingClientRect();
    return r.width>=44 && r.height>=44 && r.left>=0 && r.right<=innerWidth && r.bottom<=innerHeight &&
      e.contains(document.elementFromPoint(r.left+r.width/2,r.top+r.height/2));
  })`);
  assert.ok(controlsFit, 'Los controles táctiles deben ser alcanzables y medir al menos 44 px');
  await waitFor('document.querySelector("#landmark").hidden', 'la vista despejada de la laguna');
  await screenshot('laguna-movil');
  await send('Emulation.setTouchEmulationEnabled', { enabled: false });
  await send('Emulation.setDeviceMetricsOverride', {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false
  });
  await leaveExpedition();
  Object.assign(checkpoint, {
    level: 3,
    x: 0,
    z: -88,
    health: 10,
    lampCharge: 100,
    flashCooldown: 0,
    keys: ['Tierra', 'Agua', 'Memoria'],
    memories: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'],
    ended: '',
    decision: '',
    question: 3,
    arenaRound: 3,
    discoveredBeasts: ['madremonte', 'mohan', 'patasola', 'guardian']
  });
  for (const flag of [
    'doorway',
    'blockW',
    'blockE',
    'seal',
    'summon',
    'waves',
    'resW',
    'resE',
    'quiz',
    'chord1',
    'chord2',
    'chord3',
    'moonShard',
    'riverShard',
    'sunShard',
    'mirror',
    'unlockecho'
  ])
    checkpoint.flags[flag] = true;
  await evaluate(
    'localStorage.setItem("andes-perdidos.expedicion.v1",' + JSON.stringify(JSON.stringify(checkpoint)) + ')'
  );
  for (const [choice, ending] of ['devolver', 'guardar', 'reunir'].entries()) {
    await click('#continue');
    if (choice === 0) await screenshot('cueva');
    await key('KeyE', 'e');
    await waitFor(
      'document.querySelector("#modal-layer").classList.contains("vision")',
      'la visión de Bachué'
    );
    await click('#choices button:nth-child(' + (choice + 1) + ')');
    await click('#choices button');
    assert.equal(
      await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1")).ended'),
      ending
    );
    await click('.modal-action');
    await waitFor('document.querySelector("#modal").classList.contains("journal")', 'la última página');
    await click('.modal-close');
    await click('.modal-close');
  }
  assert.deepEqual(issues, [], 'Errores del navegador');
  assert.deepEqual(external, [], 'Peticiones fuera del proyecto');
  console.log(
    'OK: portada, controles de escritorio y táctiles, WebGL, álbum, mapa, guardado y tres finales en la misma partida desde file://. Sin peticiones web.'
  );
}
run()
  .catch((e) => {
    console.error(e.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (ws?.readyState === 1) {
      try {
        await send('Browser.close');
      } catch {}
      ws.close();
    }
    if (instance.exitCode === null) instance.kill();
    await sleep(350);
    // Sólo se elimina el perfil temporal creado para esta ejecución.
    try {
      fs.rmSync(profile, { recursive: true, force: true, maxRetries: 3, retryDelay: 150 });
    } catch {}
  });
