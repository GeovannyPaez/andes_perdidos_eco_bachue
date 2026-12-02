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
  await click('[data-tab="Memorias"]');
  await click('.modal-close');
  await key('KeyF', 'f');
  assert.equal(await evaluate('document.querySelector("#lamp-button").getAttribute("aria-pressed")'), 'true');
  await send('Emulation.setDeviceMetricsOverride', {
    width: 390,
    height: 844,
    deviceScaleFactor: 1,
    mobile: true
  });
  await send('Emulation.setTouchEmulationEnabled', { enabled: true });
  await waitFor(
    'getComputedStyle(document.querySelector("#touch-pad")).display!=="none"',
    'los controles táctiles'
  );
  const left = await evaluate(
    '(()=>{const b=document.querySelector("[data-dir=left]").getBoundingClientRect();return {x:b.x+b.width/2,y:b.y+b.height/2};})()'
  );
  await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [left] });
  await sleep(650);
  await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await click('#lamp-button');
  assert.ok(
    await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1")).x < -.1'),
    'La cruceta táctil mueve a Aruna'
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
  for (const level of [1, 2, 3]) {
    await key('Digit' + level, String(level));
    await waitFor(
      'JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1")).level===' + level,
      'la región ' + level
    );
    await sleep(200);
  }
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
    'document.querySelector("#footer-sub").textContent==="La cueva del Guardián"',
    'la reanudación'
  );
  await screenshot('cueva');
  await key('Escape');
  await evaluate(
    'Array.from(document.querySelectorAll(".modal-action")).find(b=>b.textContent.includes("salir")).click()'
  );
  // Punto de control previo al epílogo para probar cada rama de la interfaz.
  // game.test.cjs comprueba que este punto se alcanza jugando las tres regiones.
  const checkpoint = await evaluate('JSON.parse(localStorage.getItem("andes-perdidos.expedicion.v1"))');
  Object.assign(checkpoint, {
    x: 0,
    z: -88,
    health: 10,
    keys: ['Tierra', 'Agua', 'Memoria'],
    memories: ['m1', 'm2', 'm3', 'm4', 'm5', 'm6'],
    ended: '',
    decision: '',
    question: 3
  });
  for (const flag of ['doorway', 'blockW', 'blockE', 'seal', 'summon', 'waves', 'resW', 'resE', 'quiz'])
    checkpoint.flags[flag] = true;
  for (const [choice, ending] of ['devolver', 'guardar', 'reunir'].entries()) {
    await evaluate(
      'localStorage.setItem("andes-perdidos.expedicion.v1",' + JSON.stringify(JSON.stringify(checkpoint)) + ')'
    );
    await click('#continue');
    await key('KeyE', 'e');
    await waitFor('document.querySelector("#modal-layer").classList.contains("vision")', 'la visión de Bachué');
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
    'OK: portada, pantalla estrecha, menús, preferencias, WebGL, teclado, las cuatro etapas, diario, guardado, reanudación y tres epílogos desde file://. Sin peticiones web.'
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
