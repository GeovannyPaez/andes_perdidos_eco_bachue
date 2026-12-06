/* Dibujos del cuaderno de campo. El trazo comparte la tinta del papel y del HUD. */
(() => {
  'use strict';
  const drawings = {
    key: '<path d="m23 26 14 14 5-5-3-3-3 2-3-3 3-3-4-4-4 3-3-3"/><path d="M12 8q9-5 15 4t-3 15q-8 4-14-3T12 8Z M15 13q6-3 8 3t-5 6q-6 0-3-9Z"/>',
    m1: '<path d="m9 12 26-4 6 26-27 5zM13 17l23-4M16 31l22-4m-23-6 6 4 4-7 7 5 4-5M14 39l1 4m4-5 1 4m4-5 1 4m5-5 1 4m4-5 1 4"/>',
    m2: '<path d="m4 20 11-13 7 10 6-8 15 14M12 23q24 1 14 6t10 10M7 28q12-1 11 2m-8 7 8 1"/>',
    m3: '<path d="m15 7 17 0-2 6c0 6 9 8 9 17q0 12-15 12T9 30c0-9 10-12 10-17zM17 14h14M12 24h23m-13-9 4 8-5 5 4 7-2 6"/>',
    m4: '<path d="m4 28 39-4-8 12-22 2zM8 31l30-4m-15-2 1-20 12 16-11 1M6 42q5-4 11-1t12-1 13-2"/>',
    m5: '<path d="m14 7 24 2-3 33-26-4zM17 14l13 2m-14 4 14 2m-14 5 9 1m-11 6 8 1"/>',
    m6: '<path d="m6 28 17-16 18 12M11 25l3 16 22-3-1-13M21 39l-1-11 8-1 1 12M29 14l-1-7 5-1 1 12"/><circle cx="12" cy="10" r="4"/>',
    gold1:
      '<path d="m4 14 15 4c7-7 14 0 11 4l13-3-13 7-9 7-10 9 3-12-7 2 6-9zM8 17l12 6m-6 3 9-3"/><circle cx="26" cy="19" r="1"/>',
    gold2:
      '<path d="M5 25q15-20 28-4l10-6-2 17-9-6Q18 40 5 25Zm8-8q9 8 1 15m5-14 3-5 7 5m-9 13 5 5 3-7"/><circle cx="12" cy="23" r="1"/>',
    gold3:
      '<path d="M8 32q-5-8 3-13l-2-6q5-9 10-2 6-4 12 0 6-6 9 2l-4 7q7 5 3 13l-9-1-5 6-6-4-10 2-5 4m34-7 6 4M14 17q9 7 20 0m-17 8 4 5m8-6-3 7"/>',
    eye: '<path d="M3 24q21-23 42 0Q24 47 3 24Z"/><circle cx="24" cy="24" r="6"/>',
    hand: '<path d="m13 24-4-5q-4-4-6 0l12 18q5 6 15 2l6-3 4-18q0-5-4-3l-3 10 1-16q-3-4-5 0l-1 13-1-17q-3-4-5 1v15l-3-13q-4-3-5 2z"/>',
    bell: '<path d="M8 32q5-5 5-13a11 11 0 0 1 22 0q0 8 5 13zM19 36q5 8 10 0M23 5V2"/>',
    foot: '<path d="M16 6q-9-1-8 11l3 8 8-1 2-10q1-6-5-8zm-5 23 1 6 7-1v-6zM31 14q-9 1-7 11l4 8 8-2 1-9q0-8-6-8zm-2 23 2 6 7-2-2-6z"/>',
    glass: '<circle cx="20" cy="20" r="11"/><path d="m28 28 13 13M14 20q1-6 6-6"/>'
  };
  function drawing(id, hidden = false) {
    const art = drawings[id] || drawings.key;
    return (
      '<svg viewBox="0 0 48 48" class="field-drawing' +
      (hidden ? ' unknown' : '') +
      '" aria-hidden="true">' +
      art +
      (hidden ? '<text x="24" y="32" text-anchor="middle">?</text>' : '') +
      '</svg>'
    );
  }
  function mission(s) {
    const target = s.target?.type;
    if (/campana|melodía|juncos/i.test(s.objective)) return 'bell';
    if (/cruza|persigue|escapa|sigue|salta|camina|corre/i.test(s.objective)) return 'foot';
    if (['gate', 'sluice', 'altar', 'block', 'rock', 'plate', 'mechanism'].includes(target)) return 'hand';
    return 'eye';
  }
  function choiceGlyph(label) {
    if (/dibuj|página|cuaderno|apunte|estudia|pista/i.test(label)) return 'm5';
    if (/guardar|conservar|llevar|sellar|tocar/i.test(label)) return 'hand';
    if (/agua|río|laguna|orilla|pesca/i.test(label)) return 'm2';
    if (/volver|regresar|camino|seguir|salir/i.test(label)) return 'foot';
    if (/luz|alba|iluminar|sol/i.test(label)) return 'eye';
    if (/figura|ave|ala/i.test(label)) return 'gold1';
    if (/eco|canto|escuchar|voz/i.test(label)) return 'bell';
    return '';
  }
  const person =
    '<g class="walker"><circle cx="69" cy="18" r="4"/><path d="m69 23-1 11-6 9m6-9 7 8m-7-17-7 6m7-6 6 4"/></g>';
  function lesson(id, path, response) {
    const scene = {
      madremonte: [
        '<path class="veil" d="M4 28q20-10 40-2m-40 9q25-9 45-2"/>',
        '<path class="beam" d="m64 28-24-7v15z"/>'
      ],
      mohan: [
        '<g class="ripple"><ellipse cx="45" cy="37" rx="12" ry="3"/><ellipse cx="45" cy="37" rx="19" ry="5"/></g>',
        '<path class="step" d="m70 34 15-13m-8 1 9-2-2 8"/>'
      ],
      patasola: [
        '<path class="ripple" d="M37 21q12-9 19 0t15-1m-31 8q8-7 15-1"/>',
        '<path class="beam" d="m64 28-19-7v13z"/><path class="wings" d="m80 18-5-7q0-5 6 2 7-8 8-3l-6 9z"/>'
      ],
      guardian: [
        '<ellipse class="ripple" cx="40" cy="38" rx="33" ry="5"/><path class="falling" d="m58 6 5-3 6 4-3 5-6-1z"/>',
        '<path class="beacon" d="m87 21 3 8 6 2-6 3-3 8-3-8-6-3 6-2z"/>'
      ]
    }[id];
    if (!scene) return '';
    return (
      '<svg viewBox="0 0 100 50" class="lesson-sketch ' +
      id +
      (response ? ' counter' : ' attack') +
      '" aria-hidden="true"><path class="ground" d="M4 43q20 1 40-1t52 0"/><path class="creature" transform="translate(2,8) scale(.74)" d="' +
      path +
      '"/>' +
      person +
      scene[response ? 1 : 0] +
      '</svg>'
    );
  }
  function mothScene(moment, mothPath) {
    const itzel =
      '<g class="itzel"><path d="M89 53q7-17 21-21 6-5 4-12-8-3-7-11t14-8q13 4 7 16l-4 5q-1 6 5 9 16 5 19 23M108 15q1-9 9-11 5 1 9 7m-9 3 2 1m-8 9 5 1m-5 5 7 8 9-9m-23 8 14 12 12-13M111 46l-2 8"/></g>';
    const hand =
      '<path class="aruna-hand" d="m13 54 18-10 9-12q3-2 4 1l-3 6 12-5 9-7q4 0 2 4l-11 10-12 8-4 5"/>';
    const wings = '<path class="story-moth" transform="translate(43,7) scale(.45)" d="' + mothPath + '"/>';
    const glints =
      '<g class="glints"><circle cx="72" cy="19" r="1"/><circle cx="82" cy="15" r="1.4"/><circle cx="96" cy="9" r="1"/><circle cx="101" cy="22" r="1.4"/></g>';
    const water = '<path class="lake" d="M19 45q18-4 39 0t39-1 42-1M34 50q24-3 37 0t40-1"/>';
    const label = {
      memoria: 'La polilla ilumina el rostro de Itzel sobre la mano de Aruna.',
      devolver: 'La polilla vuelve a las luces de la laguna.',
      guardar: 'La luz de la polilla se apaga en la mano de Aruna.',
      reunir: 'La luz de la polilla regresa a Itzel.'
    }[moment];
    return (
      '<svg role="img" aria-label="' +
      label +
      '" class="moth-scene ' +
      moment +
      '" viewBox="0 -2 160 59">' +
      (moment === 'devolver' ? water : hand) +
      wings +
      (moment === 'guardar' ? '' : glints) +
      (['memoria', 'reunir'].includes(moment) ? itzel : '') +
      '</svg>'
    );
  }
  window.AndesFieldGuide = { drawing, mission, choiceGlyph, lesson, mothScene };
})();
