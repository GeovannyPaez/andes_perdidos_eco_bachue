/* Enlace entre la expedición, su mundo tridimensional y el cuaderno de Aruna. */
(() => {
  'use strict';
  const $ = (selector) => document.querySelector(selector);
  const by = (id) => document.getElementById(id);
  const esc = (value) =>
    String(value ?? '').replace(
      /[&<>"']/g,
      (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]
    );
  const icon = (name) => '<svg aria-hidden="true"><use href="#i-' + name + '"/></svg>';
  const screens = ['El páramo', 'La laguna sagrada', 'La cueva del Guardián'];
  const chapters = ['Campamento de Itzel', 'Capítulo I', 'Capítulo II', 'Capítulo III'];
  const preferences = {
    music: 0.6,
    effects: 0.75,
    muted: false,
    subtitles: true,
    reduced: matchMedia('(prefers-reduced-motion: reduce)').matches,
    difficulty: 'normal'
  };
  try {
    const stored = JSON.parse(localStorage.getItem('andes-preferencias') || '{}');
    for (const key of Object.keys(preferences))
      if (typeof stored[key] === typeof preferences[key]) preferences[key] = stored[key];
  } catch {
    /* Un perfil privado conserva los ajustes en la sesión. */
  }
  const sound = new AndesAudio();
  const panorama = new AndesPanorama(by('panorama'));
  const game = new AndesGame({ onEvent: receive });
  const keys = new Set();
  const navigation = AndesNavigation.controls(by('world'), by('touch-pad'), () => playing && !panel);
  const compassTicks = Array.from(document.querySelectorAll('#compass [data-heading]'));
  let world = null,
    playing = false,
    panel = '',
    returnPanel = '',
    returnFocus = null,
    scene = 0,
    tab = 'Mapa',
    lastEnding = null;
  let t = 0,
    last = performance.now(),
    nextHud = 0,
    toastTimer = 0,
    locationTimer = 0,
    typing = 0,
    completeText = null,
    audioReady = false;
  const modal = by('modal'),
    layer = by('modal-layer');
  const act = (action) => {
    if (playing && !panel) {
      game.act(action);
      drawHud();
    }
  };
  function configure(persist = true) {
    sound.configure(preferences);
    game.settings.difficulty = preferences.difficulty;
    document.body.classList.toggle('reduced', preferences.reduced);
    const active = audioReady && !preferences.muted;
    by('mute').innerHTML = icon(active ? 'audio' : 'mute') + '<span>Sonido</span>';
    by('mute').setAttribute('aria-label', active ? 'Silenciar sonido' : 'Activar sonido');
    by('mute').setAttribute('aria-pressed', String(active));
    if (persist)
      try {
        localStorage.setItem('andes-preferencias', JSON.stringify(preferences));
      } catch {}
  }
  function unlock() {
    if (audioReady) return;
    sound.unlock().then((ok) => {
      audioReady = ok;
      configure(false);
    });
  }
  function brief(title, text = '') {
    const el = by('toast');
    el.innerHTML = '<strong>' + esc(title) + '</strong>' + (text ? '<p>' + esc(text) + '</p>' : '');
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      el.hidden = true;
    }, 3200);
  }
  function homeSave() {
    const found = game.hasSave();
    by('continue').disabled = !found;
    $('.save-status').textContent = found ? 'Guardada' : 'Sin partida';
  }
  function changeScene(direction) {
    scene = (scene + direction + 3) % 3;
    panorama.set(scene);
    by('scene-title').textContent = screens[scene];
    by('scene-count').textContent = '0' + (scene + 1) + ' / 03';
    sound.play('ui');
  }
  function setMode(value) {
    playing = value;
    by('stage').classList.toggle('playing', value);
    by('panorama').hidden = value;
    by('world').hidden = !value;
    by('home').hidden = value;
    by('hud').hidden = !value;
    by('pause').hidden = !value;
    navigation.run = false;
    navigation.yaw = 0;
    keys.clear();
    navigation.reset();
    if (!value) {
      by('screen-name').textContent = 'Menú principal';
      by('footer-location').textContent = 'Cordillera Oriental';
      by('footer-sub').textContent = 'Colombia';
      homeSave();
    }
  }
  function start(mode) {
    closeModal();
    unlock();
    try {
      setMode(true);
      if (!world) world = new AndesWorld(by('world'));
      world.resize();
      if (mode === 'resume') {
        if (!game.resume()) {
          setMode(false);
          brief('Guardado no disponible');
          return;
        }
      } else if (mode === 'practice') game.replayTutorial();
      else game.start(mode === 'skip');
      drawHud();
      if (!panel) by('world').focus({ preventScroll: true });
    } catch (error) {
      console.error(error);
      setMode(false);
      openPanel('graphics', 'El mundo en 3D', 'Gráficos');
      append(
        '<p>El navegador no pudo iniciar el mundo tridimensional. Abre el juego en un navegador con WebGL y activa la aceleración gráfica en sus ajustes.</p>'
      );
      actions([['Volver al menú', closeModal]]);
    }
  }
  function newGame(mode = 'new') {
    if (!game.hasSave()) {
      start(mode);
      return;
    }
    openPanel('new', 'Nueva expedición', 'Partida guardada');
    append(
      '<p>Comenzar desde ' +
        (mode === 'skip' ? 'el páramo' : 'el campamento') +
        ' reemplazará la expedición guardada en este navegador.</p>'
    );
    actions([
      ['Seguir mi partida', () => start('resume'), true],
      ['Comenzar de nuevo', () => start(mode)],
      ['Volver', closeModal]
    ]);
  }
  function leaveGame() {
    game.save();
    closeModal();
    setMode(false);
    by('toast').hidden = true;
    by('new-game').focus({ preventScroll: true });
  }
  function pause() {
    if (!playing || game.finished) return;
    openPanel('pause', 'Expedición en pausa', game.state.location);
    const rows = [
      ['Seguir explorando', closeModal, true],
      [
        'Diario de Itzel',
        () => {
          closeModal();
          act('journal');
        }
      ],
      ['Opciones', () => settings('pause')],
      ['Cómo jugar', () => help('pause')]
    ];
    if (game.state.level === 0 && !game.practice)
      rows.push([
        'Omitir tutorial',
        () => {
          closeModal();
          game.setLevel(1);
        }
      ]);
    rows.push(['Guardar y salir al menú', leaveGame]);
    actions(rows);
  }
  function cancelTyping() {
    clearInterval(typing);
    typing = 0;
    completeText = null;
  }
  function stopReading() {
    if (window.speechSynthesis?.speaking || window.speechSynthesis?.pending) window.speechSynthesis.cancel();
  }
  function readPanel() {
    const synth = window.speechSynthesis;
    const button = by('read-aloud');
    if (!synth || !window.SpeechSynthesisUtterance) {
      brief('Lectura en voz alta', 'Este navegador no tiene una voz disponible.');
      return;
    }
    if (synth.speaking || synth.pending) {
      stopReading();
      button.setAttribute('aria-pressed', 'false');
      return;
    }
    if (completeText) completeText();
    const source =
      panel === 'dialog' && game.dialog && game.dialog.data.kind !== 'encounter'
        ? [game.dialog.data.title, game.dialog.data.text, ...game.dialog.data.choices].join('. ')
        : modal.innerText;
    const utterance = new SpeechSynthesisUtterance(source);
    utterance.lang = 'es-CO';
    const voices = synth.getVoices().filter((v) => /^es\b/i.test(v.lang));
    const voice = voices.find((v) => v.localService) || voices[0];
    if (voice) utterance.voice = voice;
    utterance.onend = () => button.setAttribute('aria-pressed', 'false');
    utterance.onerror = (event) => {
      button.setAttribute('aria-pressed', 'false');
      if (!['canceled', 'interrupted'].includes(event.error))
        brief('Lectura en voz alta', 'No se pudo iniciar la voz en este navegador.');
    };
    button.setAttribute('aria-pressed', 'true');
    synth.speak(utterance);
  }
  function closeModal() {
    stopReading();
    cancelTyping();
    const was = panel;
    panel = '';
    returnPanel = '';
    layer.hidden = true;
    modal.replaceChildren();
    modal.className = '';
    keys.clear();
    navigation.reset();
    if (was === 'dialog' && game.inDialog) game.dismiss();
    if (playing) {
      by('world').focus({ preventScroll: true });
      drawHud();
    } else if (returnFocus && returnFocus.isConnected) returnFocus.focus({ preventScroll: true });
  }
  function back() {
    const parent = returnPanel,
      was = panel;
    if (was === 'ending') {
      leaveGame();
      return;
    }
    closeModal();
    if (parent === 'pause') pause();
    else if (parent === 'ending' && lastEnding) ending(lastEnding);
  }
  function openPanel(id, title, kicker = '', parent = '') {
    if (!panel) returnFocus = document.activeElement;
    cancelTyping();
    stopReading();
    keys.clear();
    navigation.reset();
    panel = id;
    returnPanel = parent;
    layer.hidden = false;
    layer.className = '';
    modal.scrollTop = 0;
    modal.className = '';
    modal.innerHTML =
      '<button type="button" class="icon-button modal-close" aria-label="Cerrar">' +
      icon('x') +
      '</button><button type="button" id="read-aloud" class="icon-button" aria-label="Leer en voz alta" aria-pressed="false" title="Leer en voz alta">' +
      icon('audio') +
      '</button><div class="overline">' +
      esc(kicker) +
      '</div><h2 id="modal-title">' +
      esc(title) +
      '</h2>';
    $('.modal-close').onclick = back;
    by('read-aloud').onclick = readPanel;
    $('.modal-close').focus({ preventScroll: true });
  }
  function append(html) {
    modal.insertAdjacentHTML('beforeend', html);
  }
  function actions(rows) {
    const list = document.createElement('div');
    list.className = 'modal-actions';
    rows.forEach(([label, fn, primary]) => {
      const button = document.createElement('button');
      button.className = 'modal-action' + (primary ? ' primary' : '');
      button.innerHTML = '<span>' + esc(label) + '</span>' + icon('right');
      button.onclick = () => {
        sound.play('ui');
        fn();
      };
      list.append(button);
    });
    modal.append(list);
  }
  function settings(parent = '') {
    openPanel('settings', 'Opciones', 'Ajustes de la expedición', parent);
    append(
      '<label class="settings-row">Dificultad<select id="difficulty"><option value="relajado">Relajado</option><option value="normal">Normal</option><option value="desafiante">Desafiante</option></select></label>'
    );
    for (const [id, label] of [
      ['music', 'Música'],
      ['effects', 'Efectos y ambiente']
    ]) {
      append(
        '<label class="settings-row">' +
          label +
          '<span class="range"><input id="' +
          id +
          '" type="range" min="0" max="100" aria-label="' +
          label +
          '"><output id="' +
          id +
          '-value"></output></span></label>'
      );
      const slider = by(id);
      slider.value = Math.round(preferences[id] * 100);
      by(id + '-value').textContent = slider.value + ' %';
      slider.oninput = () => {
        preferences[id] = Number(slider.value) / 100;
        by(id + '-value').textContent = slider.value + ' %';
        configure();
      };
    }
    for (const [id, label] of [
      ['subtitles', 'Subtítulos de sonido'],
      ['reduced', 'Reducir efectos']
    ]) {
      append('<label class="settings-row">' + label + '<input type="checkbox" id="' + id + '"></label>');
      by(id).checked = preferences[id];
      by(id).onchange = () => {
        preferences[id] = by(id).checked;
        configure();
      };
    }
    by('difficulty').value = preferences.difficulty;
    by('difficulty').onchange = () => {
      preferences.difficulty = by('difficulty').value;
      configure();
    };
    actions([['Listo', back, true]]);
  }
  function credits() {
    openPanel('credits', 'Créditos', 'Andes Perdidos');
    append(
      '<p>Una aventura original protagonizada por Aruna, cartógrafa de los Andes, y dedicada a quienes conservan la memoria de sus caminos.</p><div class="credit-block"><span class="overline">Desarrollo</span>Proyecto Andes Perdidos · Creado con asistencia de IA.</div><div class="credit-block"><span class="overline">Imagen y sonido</span>Paisajes, personajes y música generados con código. Motor 3D Three.js.</div><div class="credit-block"><span class="overline">Cultura e historia</span><p>La relación entre Bachué e Iguaque procede de la tradición muisca. El pacto, las llaves y el viaje de Aruna pertenecen a la ficción.</p></div><p class="fine">Código MIT · Arte y sonido CC0. Las referencias culturales se encuentran en el manual y en la historia del proyecto.</p>'
    );
    actions([['Volver al menú', back]]);
  }
  function help(parent = '') {
    openPanel('help', 'Cómo jugar', 'Guía de campo', parent);
    const touch = matchMedia('(pointer: coarse)').matches;
    const binds = touch
      ? [
          ['Caminar', ['Mueve la palanca izquierda']],
          ['Correr', ['Empújala hasta el borde']],
          ['Girar la cámara', ['Desliza sobre el paisaje']],
          ['Centrar la cámara', ['Toca la mira']],
          ['Interactuar', ['Toca la mano']],
          ['Diario y mapa', ['Toca el libro o el mapa']],
          ['Linterna y destello', ['Farol y destello']],
          ['Saltar o esquivar', ['Toca el viento']],
          ['Pausa', ['Toca Ⅱ']]
        ]
      : [
          ['Caminar', ['W A S D', '↑ ← ↓ →']],
          ['Activar o desactivar carrera', ['R']],
          ['Correr mientras mantienes la tecla', ['Shift (⇧)']],
          ['Girar la cámara', ['Arrastrar con el ratón']],
          ['Centrar detrás de Aruna', ['C']],
          ['Interactuar', ['E']],
          ['Diario y mapa', ['J', 'Tab']],
          ['Encender la linterna', ['F']],
          ['Destello de la linterna', ['G']],
          ['Saltar o esquivar', ['Espacio']],
          ['Pausa', ['Esc']]
        ];
    append(
      '<p>Sigue los trazos de Itzel, reúne las tres llaves y descubre qué guarda el Eco de Bachué.</p><dl class="control-list">' +
        binds
          .map(
            ([label, ks]) =>
              '<dt>' +
              label +
              '</dt><dd>' +
              ks
                .map((k) => (touch ? '<span class="gesture">' + k + '</span>' : '<kbd>' + k + '</kbd>'))
                .join('') +
              '</dd>'
          )
          .join('') +
        '</dl><p class="fine" style="margin-top:12px">Acércate a los objetos para leer su nombre. Las fogatas devuelven vida y fijan tu punto de regreso. El diario ofrece tres grados de ayuda.</p>'
    );
    if (!playing)
      actions([
        ['Practicar el tutorial', () => start('practice'), true],
        ['Empezar en el páramo sin tutorial', () => newGame('skip')],
        ['Volver al menú', back]
      ]);
    else actions([['Volver', back, true]]);
  }
  function dialogue(data) {
    openPanel('dialog', data.title, data.kicker || 'Diario de Itzel');
    if (data.kind === 'encounter') {
      const beast = game.journal().bestiary.find((entry) => entry.id === data.creature);
      if (beast) {
        modal.className = 'journal first-encounter';
        append(
          '<div class="journal-content">' +
            beastArticle(beast) +
            '</div><div class="modal-actions" id="choices"></div>'
        );
        const start = document.createElement('button');
        start.className = 'modal-action primary';
        start.textContent = data.choices[0];
        start.onclick = () => choose(0);
        by('choices').append(start);
        start.focus({ preventScroll: true });
        return;
      }
    }
    if (window.AndesPuzzles?.render(data, modal, choose)) return;
    const item =
      data.kind === 'item'
        ? game.state.memories.at(-1)
        : data.kind === 'vision' && game.state.vision?.id !== 'umbral'
          ? 'key'
          : game.collection().find((entry) => entry.group === 'Figuras de oro' && entry.name === data.title)
              ?.id;
    if (data.kind === 'vision' && game.state.vision?.id === 'memoria')
      append(AndesFieldGuide.mothScene('memoria', beastPaths.moth));
    else if (item) append('<div class="find-illustration">' + AndesFieldGuide.drawing(item) + '</div>');
    append('<p class="dialog-text"></p><div class="modal-actions" id="choices"></div>');
    if (data.kind === 'vision') layer.className = 'vision';
    const el = $('.dialog-text');
    const full = String(data.text);
    let n = 0;
    const finish = () => {
      el.textContent = full;
      cancelTyping();
    };
    if (preferences.reduced) el.textContent = full;
    else {
      completeText = finish;
      typing = setInterval(() => {
        n += 5;
        el.textContent = full.slice(0, n);
        if (n >= full.length) finish();
      }, 17);
    }
    data.choices.forEach((label, i) => {
      const b = document.createElement('button');
      b.className = 'choice';
      const glyph = AndesFieldGuide.choiceGlyph(label);
      b.innerHTML = '<kbd>' + (i + 1) + '</kbd>' + (glyph ? AndesFieldGuide.drawing(glyph) : '') + esc(label);
      b.onclick = () => choose(i);
      by('choices').append(b);
    });
  }
  function choose(i) {
    if (!game.inDialog || !Number.isInteger(i) || i < 0 || i >= game.dialog.data.choices.length) return;
    // Release the old overlay before the simulation emits the next question.
    cancelTyping();
    stopReading();
    panel = '';
    layer.hidden = true;
    modal.replaceChildren();
    game.choose(i);
    if (!panel) {
      by('world').focus({ preventScroll: true });
      drawHud();
    }
  }
  const beastPaths = {
    moth: 'M22 28C8 5 2 9 6 22c1 6 5 9 14 9-9 1-12 6-8 11 4 4 9-3 12-12 2 9 8 17 13 12 4-6 0-10-9-11 9 0 16-7 17-16 0-8-12-3-19 13l-2-6zm0-7-5-8m9 8 6-8',
    madremonte: 'm6 40 8-13-5 1 8-13-4 1 10-14 10 16-4-1 9 14-6-2 10 13-13-4-5 5-6-5zM19 28l3 1m6 0 3-2',
    mohan:
      'M5 33q9-11 19-6 9 6 18-4M7 38q8-7 16-3 10 5 20-3M15 26l-3-6 6-11 7-5 8 4 4 12-4 6M19 21l3-1m4 1 3-2',
    patasola: 'm11 43 10-17-5-6 5-8-3-5 4-4 7 1 2 6-2 4 8 10-9-2-3 9 2 13h-7l1-14M15 19 9 27m21-12 8 8',
    guardian:
      'm6 42 1-14 5-10 4 1-1-8 8-6 10 5-1 8 5-1 6 11 1 13-8 1-3-14-2 15H17l-2-15-3 15ZM19 14l4 2m3 0 4-2'
  };
  function beastArticle(b) {
    const silhouette =
      '<svg viewBox="0 0 48 48" class="beast-portrait' +
      (b.found ? '' : ' unknown') +
      '" aria-hidden="true"><path d="' +
      beastPaths[b.id] +
      '"/></svg>';
    if (!b.found)
      return (
        '<article class="beast unknown">' +
        silhouette +
        '<div><h3>?</h3><p>Encuentro por descubrir</p></div></article>'
      );
    return (
      '<article><header class="beast">' +
      silhouette +
      '<h3>' +
      esc(b.name) +
      '</h3></header><p>' +
      esc(b.legend) +
      '</p>' +
      (b.id === 'moth'
        ? '<p>' + esc(b.weakness) + '</p>'
        : '<div class="encounter-lessons">' +
          [
            [false, 'Cómo ataca', b.attack],
            [true, 'Cómo responder', b.weakness]
          ]
            .map(
              ([response, title, text]) =>
                '<figure>' +
                AndesFieldGuide.lesson(b.id, beastPaths[b.id], response) +
                '<figcaption><b>' +
                title +
                '</b>' +
                esc(text) +
                '</figcaption></figure>'
            )
            .join('') +
          '</div>') +
      '</article>'
    );
  }
  function album(area) {
    const entries = game.collection();
    for (const group of ['Llaves', 'Memorias', 'Figuras de oro']) {
      const items = entries.filter((entry) => entry.group === group);
      const section = document.createElement('section');
      section.className = 'album-section';
      section.innerHTML =
        '<h3>' +
        group +
        ' <small>' +
        items.filter((entry) => entry.found).length +
        ' / ' +
        items.length +
        '</small></h3><div class="album-grid">' +
        items
          .map((entry) => {
            const art = AndesFieldGuide.drawing(entry.id, !entry.found);
            return entry.found
              ? '<details><summary>' +
                  art +
                  '<span>' +
                  esc(entry.name) +
                  '</span></summary><p>' +
                  esc(entry.story) +
                  '</p><p class="item-use">' +
                  esc(entry.use) +
                  '</p></details>'
              : '<div class="undiscovered">' + art + '<span>Por descubrir</span></div>';
          })
          .join('') +
        '</div>';
      area.append(section);
    }
    const work = game.fieldwork();
    const surveys = work.filter((entry) => entry.completed).length;
    area.insertAdjacentHTML(
      'beforeend',
      '<section class="album-section"><h3>Investigaciones <small>' +
        surveys +
        ' / 3</small></h3><div class="album-grid">' +
        work
          .map((entry) =>
            entry.opened
              ? '<details><summary>' +
                AndesFieldGuide.drawing('glass') +
                '<span>' +
                esc(entry.title) +
                '</span></summary><p>' +
                (entry.completed ? esc(entry.result) : entry.sites + ' de 3 indicios estudiados.') +
                '</p></details>'
              : '<div class="undiscovered">' +
                AndesFieldGuide.drawing('glass', true) +
                '<span>Por descubrir</span></div>'
          )
          .join('') +
        '</div></section>'
    );
    const badges = [
      ['Un lugar en la memoria', game.state.memories.length, 6, 'Ruana verde laguna'],
      ['Ojos de orfebre', game.figureCount, 3, 'Un corazón más'],
      ['Cartógrafa de los Andes', surveys, 3, 'Linterna turquesa']
    ];
    area.insertAdjacentHTML(
      'beforeend',
      '<section class="album-section"><h3>Logros</h3>' +
        badges
          .map(
            ([title, n, total, prize]) =>
              '<div class="journal-award' +
              (n === total ? ' earned' : '') +
              '">' +
              icon(n === total ? 'sun' : 'spark') +
              '<span><b>' +
              title +
              '</b><small>' +
              prize +
              '</small></span><span>' +
              n +
              ' / ' +
              total +
              '</span></div>'
          )
          .join('') +
        '</section>'
    );
  }
  function journal(which = tab) {
    tab = which;
    const data = game.journal();
    openPanel('journal', 'El diario de Itzel', game.state.location, game.finished ? 'ending' : '');
    modal.className =
      'journal ' + ['', '', 'laguna', 'cueva'][game.state.level] + ' ink-' + data.handwriting.style;
    append(
      '<div class="journal-tabs" role="tablist">' +
        ['Mapa', 'Pistas', 'Bestiario', 'Objetos']
          .map(
            (k) =>
              '<button role="tab" aria-selected="' + (k === tab) + '" data-tab="' + k + '">' + k + '</button>'
          )
          .join('') +
        '</div><div class="journal-content" role="tabpanel"></div>'
    );
    modal.querySelectorAll('[data-tab]').forEach(
      (b) =>
        (b.onclick = () => {
          sound.play('page');
          journal(b.dataset.tab);
        })
    );
    const area = $('.journal-content');
    if (tab === 'Mapa') {
      area.innerHTML =
        '<div class="map-wrap"><canvas width="320" height="360" id="map" aria-label="Carta de los caminos explorados"></canvas><div class="map-aside"><div class="overline">Próximo objetivo</div><h3>' +
        esc(game.state.objective) +
        '</h3><p>' +
        esc(targetDirection()) +
        '</p><div class="map-legend">▲ Aruna &nbsp; ◈ Objetivo &nbsp; ● Hito &nbsp; <span style="color:#8a4139">●</span> Peligro</div><ul>' +
        data.map.markers
          .slice(-4)
          .map((m) => '<li>' + esc(m.label) + '</li>')
          .join('') +
        '</ul></div></div>';
      drawMap(data.map);
      const camps = game.camps();
      if (camps.length && !game.finished && !game.practice) {
        const travel = document.createElement('div');
        travel.className = 'travel-camps';
        travel.innerHTML =
          '<h3>Viajar a una fogata</h3>' +
          (game.guardianActive
            ? '<p>Las fogatas se encenderán al terminar el combate.</p>'
            : camps
                .map(
                  (p) =>
                    '<button type="button" class="sub-action" data-camp="' +
                    esc(p.id) +
                    '">' +
                    icon('lamp') +
                    '<span>' +
                    esc(p.label) +
                    '<small>' +
                    esc(p.region) +
                    '</small></span></button>'
                )
                .join(''));
        travel.querySelectorAll('[data-camp]').forEach((button) => {
          button.onclick = () => {
            if (game.travelToCamp(button.dataset.camp)) closeModal();
          };
        });
        area.append(travel);
      }
    } else if (tab === 'Pistas') {
      area.innerHTML =
        '<article><div class="overline">Ayuda · ' +
        data.hint.step +
        ' / 3</div><h3>' +
        esc(game.state.objective) +
        '</h3><p>' +
        esc(data.hint.text) +
        '</p>' +
        (data.hint.step < 3 ? '<button class="sub-action" id="hint">Leer la siguiente pista</button>' : '') +
        '</article>' +
        data.clues
          .map((c) => '<article><h3>' + esc(c.title) + '</h3><p>' + esc(c.text) + '</p></article>')
          .join('');
      if (by('hint'))
        by('hint').onclick = () => {
          game.hint();
          journal('Pistas');
        };
    } else if (tab === 'Bestiario') {
      area.innerHTML = data.bestiary.map(beastArticle).join('');
    } else {
      album(area);
    }
    const inv = data.inventory;
    append(
      '<div class="inventory"><b>Inventario</b> &nbsp;·&nbsp; ' +
        (inv.keys.length ? 'Llaves de ' + esc(inv.keys.join(', ')) : 'Sin llaves') +
        ' &nbsp;·&nbsp; ' +
        inv.offerings +
        (inv.offerings === 1 ? ' ofrenda' : ' ofrendas') +
        ' &nbsp;·&nbsp; ' +
        inv.pages +
        (inv.pages === 1 ? ' página' : ' páginas') +
        '</div>'
    );
  }
  function drawMap(map) {
    AndesNavigation.drawMap(by('map'), game.state, map, false, AndesGame.terrainAt, preferences.reduced);
  }
  function targetDirection() {
    const s = game.state,
      tr = s.target;
    if (!tr) return '';
    const dx = tr.x - s.x,
      dz = tr.z - s.z,
      dist = Math.hypot(dx, dz);
    if (dist <= 3.2) return 'Al alcance de Aruna';
    const angle = Math.atan2(dx, -dz);
    const dir = ['norte', 'noreste', 'este', 'sureste', 'sur', 'suroeste', 'oeste', 'noroeste'][
      (Math.round(angle / (Math.PI / 4)) + 8) % 8
    ];
    return Math.round(dist) + ' m al ' + dir;
  }
  function drawHud() {
    if (!playing) return;
    const s = game.state;
    by('objective').textContent = s.objective;
    by('track').innerHTML = esc(targetDirection()) + ' ' + icon('compass');
    by('footer-location').textContent = s.region;
    by('footer-sub').textContent = s.location;
    by('screen-name').textContent = chapters[s.level];
    const questGlyph = AndesFieldGuide.mission(s);
    const mark = by('quest-icon');
    if (mark.dataset.glyph !== questGlyph) {
      mark.dataset.glyph = questGlyph;
      mark.innerHTML = AndesFieldGuide.drawing(questGlyph);
    }
    const fieldCount = by('field-count');
    const counts = s.memories.length + '/' + game.figureCount;
    if (fieldCount.dataset.counts !== counts) {
      fieldCount.dataset.counts = counts;
      fieldCount.innerHTML =
        AndesFieldGuide.drawing('m5') +
        s.memories.length +
        '/6 ' +
        AndesFieldGuide.drawing('gold1') +
        game.figureCount +
        '/3';
      fieldCount.title = s.memories.length + ' memorias y ' + game.figureCount + ' figuras. Abrir Objetos.';
      fieldCount.setAttribute('aria-label', fieldCount.title);
    }
    const charge = Math.ceil(s.lampCharge ?? 100);
    $('.lamp-charge').value = charge;
    by('lamp-button').title = 'Linterna · ' + charge + ' %';
    by('flash-button').disabled = s.lampCharge < 15 || s.flashCooldown > 0;
    const health = by('health');
    if (health.dataset.hp !== s.health + '/' + game.maxHealth) {
      health.dataset.hp = s.health + '/' + game.maxHealth;
      health.setAttribute('aria-label', s.health / 2 + ' de ' + game.maxHealth / 2 + ' corazones');
      health.innerHTML = Array.from(
        { length: game.maxHealth / 2 },
        (_, i) =>
          '<span class="heart ' +
          (s.health <= 2 * i ? 'empty' : s.health === 2 * i + 1 ? 'half' : '') +
          '">' +
          icon('heart') +
          '<em>' +
          icon('heart') +
          '</em></span>'
      ).join('');
    }
    by('action-prompt').hidden = !s.nearby || !!panel;
    if (s.nearby) $('#interact-button span').textContent = s.nearby.label;
    by('lamp-button').setAttribute('aria-pressed', String(s.lantern));
    by('run-button').setAttribute('aria-pressed', String(navigation.run));
    by('run-button').classList.toggle('running', s.running);
    const position = (angle) => 50 + (48 * AndesNavigation.wrap(angle - navigation.yaw)) / Math.PI + '%';
    const edge = by('compass-edge');
    edge.hidden = true;
    for (const tick of compassTicks) {
      const angle = (Number(tick.dataset.heading) * Math.PI) / 180;
      tick.style.left = position(angle);
      const offset = AndesNavigation.wrap(angle - navigation.yaw) / Math.PI;
      if (Math.abs(offset) > 0.97) {
        edge.hidden = false;
        edge.textContent = tick.textContent;
        edge.style.left = 50 + 48 * (offset - 2 * Math.sign(offset)) + '%';
      }
    }
    const tr = s.target,
      marker = by('bearing');
    marker.hidden = !tr;
    if (tr) {
      marker.style.left = position(Math.atan2(tr.x - s.x, -(tr.z - s.z)));
      marker.title = targetDirection();
    }
    AndesNavigation.drawMap(by('minimap'), s, null, true, AndesGame.terrainAt, preferences.reduced);
  }
  function ending(data) {
    lastEnding = data;
    openPanel('ending', data.title, 'Desenlace · El eco de Bachué');
    append(
      AndesFieldGuide.mothScene(data.id, beastPaths.moth) +
        '<p class="dialog-text">' +
        esc(data.text) +
        '</p>'
    );
    actions([
      ['Leer la última página', () => journal('Pistas'), true],
      ['Volver al Eco', () => start('resume')],
      ['Volver al menú', leaveGame],
      [
        'Créditos',
        () => {
          credits();
          returnPanel = 'ending';
          modal.querySelector('.modal-action span').textContent = 'Volver al desenlace';
        }
      ]
    ]);
  }
  function receive(type, data) {
    if (type === 'level') {
      world?.setLevel(data.level, game.state.entities);
      by('landmark').textContent = data.location;
      by('landmark').hidden = false;
      clearTimeout(locationTimer);
      locationTimer = setTimeout(() => (by('landmark').hidden = true), 2100);
      drawHud();
    } else if (type === 'journal') journal('Mapa');
    else if (type === 'dialog') dialogue(data);
    else if (type === 'ending') ending(data);
    else if (type === 'item') {
      const entry = game.collection().find((item) => item.id === data.id);
      if (entry) {
        brief(entry.name, data.message);
        by('toast').insertAdjacentHTML(
          'afterbegin',
          '<span class="find-stamp">' + AndesFieldGuide.drawing(entry.id) + '</span>'
        );
      }
    } else if (type === 'toast') brief(data.title, data.text);
    else if (type === 'sound') {
      sound.play(data.name);
      if (
        !preferences.reduced &&
        ['damage', 'solve', 'key', 'collect'].includes(data.name) &&
        matchMedia('(pointer: coarse)').matches &&
        navigator.vibrate
      ) {
        navigator.vibrate(data.name === 'damage' ? 70 : [28, 35, 45]);
      }
      if (preferences.subtitles && data.name === 'rock' && game.state.rocks?.length)
        brief('Se desprende una roca');
    } else if (type === 'melody') {
      sound.melody(data.notes);
      if (preferences.subtitles) brief('Escucha las campanas');
    } else if (type === 'damage' && !preferences.reduced) {
      const f = by('damage-flash');
      f.classList.add('hit');
      setTimeout(() => f.classList.remove('hit'), 80);
    }
  }
  function frame(now) {
    const dt = Math.min(0.08, Math.max(0, (now - last) / 1000));
    last = now;
    t += dt;
    if (!document.hidden) {
      if (playing && world) {
        if (!panel) {
          const down = (...codes) => codes.some((code) => keys.has(code));
          const dx = navigation.x + Number(down('ArrowRight', 'KeyD')) - Number(down('ArrowLeft', 'KeyA'));
          const dz = navigation.z + Number(down('ArrowDown', 'KeyS')) - Number(down('ArrowUp', 'KeyW'));
          game.update(dt, {
            ...AndesNavigation.screenMovement(dx, dz, navigation.yaw),
            run: navigation.run || navigation.sprint || down('ShiftLeft', 'ShiftRight')
          });
        }
        world.render(
          {
            ...game.state,
            time: game.state.time,
            cameraYaw: navigation.yaw,
            title: false,
            reduced: preferences.reduced,
            debug: false
          },
          dt
        );
        if (now >= nextHud) {
          drawHud();
          nextHud = now + 120;
        }
      } else panorama.render(t, preferences.reduced);
      sound.update(playing ? game.state.level : 0, playing && !panel ? game.state.tension || 0 : 0, dt);
    }
    requestAnimationFrame(frame);
  }
  by('new-game').onclick = () => newGame();
  by('continue').onclick = () => start('resume');
  by('options').onclick = () => settings();
  by('credits').onclick = credits;
  by('help').onclick = () => help();
  by('pause').onclick = pause;
  by('previous-scene').onclick = () => changeScene(-1);
  by('next-scene').onclick = () => changeScene(1);
  by('mute').onclick = () => {
    if (!audioReady) {
      preferences.muted = false;
      unlock();
    } else preferences.muted = !preferences.muted;
    configure();
  };
  by('fullscreen').onclick = async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch {
      brief('Pantalla completa no disponible', 'Puedes usar la tecla F11 en el navegador.');
    }
  };
  document.addEventListener('fullscreenchange', () => {
    const full = !!document.fullscreenElement;
    by('fullscreen').setAttribute('aria-label', full ? 'Salir de pantalla completa' : 'Pantalla completa');
    by('fullscreen').setAttribute('aria-pressed', String(full));
    world?.resize();
  });
  by('interact-button').onclick = () => act('interact');
  by('journal-button').onclick = () => act('journal');
  by('track').onclick = by('minimap-button').onclick = () => act('journal');
  by('run-button').onclick = () => {
    navigation.run = !navigation.run;
    drawHud();
  };
  by('center-button').onclick = () => {
    navigation.yaw = game.state.angle;
    drawHud();
  };
  by('lamp-button').onclick = () => act('lantern');
  by('flash-button').onclick = () => act('flash');
  by('field-count').onclick = () => {
    if (playing && !panel) journal('Objetos');
  };
  by('dodge-button').onclick = () => act('dodge');
  document.addEventListener(
    'pointerdown',
    (e) => {
      if (!e.target.closest('#mute')) unlock();
    },
    { passive: true }
  );
  function visibleButtons() {
    return Array.from(
      (panel ? modal : by('home')).querySelectorAll('button:not(:disabled),input,select,summary')
    ).filter((b) => b.offsetParent !== null);
  }
  document.addEventListener('keydown', (e) => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    const code = e.code;
    unlock();
    if (panel) {
      if (
        code === 'Escape' ||
        (panel === 'journal' &&
          (code === 'KeyJ' ||
            (code === 'Tab' &&
              !e.shiftKey &&
              document.activeElement === modal.querySelector('.modal-close'))))
      ) {
        e.preventDefault();
        if (!e.repeat) back();
        return;
      }
      if (panel === 'dialog') {
        if (/^Digit[1-9]$/.test(code) && !e.repeat) {
          e.preventDefault();
          choose(Number(code.slice(-1)) - 1);
          return;
        }
        if (code === 'Space' && completeText) {
          e.preventDefault();
          completeText();
          return;
        }
      }
      if (e.target.matches('input, select')) return;
      if (code === 'ArrowDown' || code === 'ArrowUp') {
        e.preventDefault();
        const list = visibleButtons(),
          i = list.indexOf(document.activeElement);
        list[(i + (code === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus();
      }
      if (code === 'Tab') {
        const list = visibleButtons();
        if (!list.length) return;
        const first = list[0],
          end = list[list.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          end.focus();
        } else if (!e.shiftKey && document.activeElement === end) {
          e.preventDefault();
          first.focus();
        }
      }
      return;
    }
    if (!playing) {
      if (code === 'ArrowRight' || code === 'ArrowLeft') {
        e.preventDefault();
        changeScene(code === 'ArrowLeft' ? -1 : 1);
      } else if (code === 'ArrowDown' || code === 'ArrowUp') {
        e.preventDefault();
        const list = visibleButtons(),
          i = list.indexOf(document.activeElement);
        list[(i + (code === 'ArrowDown' ? 1 : -1) + list.length) % list.length]?.focus();
      } else if (code === 'Enter' && !e.target.closest('button') && !e.repeat) {
        e.preventDefault();
        newGame();
      } else if (e.key === '?') {
        e.preventDefault();
        help();
      }
      return;
    }
    if (code === 'Escape') {
      e.preventDefault();
      if (!e.repeat) pause();
      return;
    }
    if (code === 'KeyG') {
      e.preventDefault();
      if (!e.repeat) act('flash');
      return;
    }
    if (e.key === '?') {
      e.preventDefault();
      help();
      return;
    }
    if (
      [
        'ArrowUp',
        'ArrowDown',
        'ArrowLeft',
        'ArrowRight',
        'KeyW',
        'KeyA',
        'KeyS',
        'KeyD',
        'ShiftLeft',
        'ShiftRight'
      ].includes(code)
    ) {
      e.preventDefault();
      keys.add(code);
      return;
    }
    if (code === 'KeyR' || code === 'KeyC') {
      e.preventDefault();
      if (!e.repeat) by(code === 'KeyR' ? 'run-button' : 'center-button').click();
      return;
    }
    const action = { KeyE: 'interact', Space: 'dodge', KeyF: 'lantern', KeyJ: 'journal', Tab: 'journal' }[
      code
    ];
    if (action) {
      e.preventDefault();
      if (!e.repeat) act(action);
    }
  });
  document.addEventListener('keyup', (e) => keys.delete(e.code));
  function loseFocus() {
    keys.clear();
    navigation.reset();
    if (playing) {
      game.save();
      if (!panel) pause();
    }
  }
  window.addEventListener('blur', loseFocus);
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) loseFocus();
  });
  window.addEventListener('pagehide', () => game.save());
  window.addEventListener('resize', () => {
    world?.resize();
    panorama.last = -1;
  });
  configure(false);
  homeSave();
  panorama.render(0, preferences.reduced);
  requestAnimationFrame(frame);
})();
