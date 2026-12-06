/* Tableros del cuaderno. Cada botón también funciona con teclado y lector de pantalla. */
(function (host) {
  'use strict';
  const ink = [
    '<path d="M0 -14Q21 1 0 14Q-21 1 0 -14ZM0 11V-6"/>',
    '<path d="M1 1q5 -7 -2 -7q-9 0 -7 9q3 12 15 5q12 -10 -1 -23"/>',
    '<path d="M-17 -10l12 5 5 8 5 -8 12 -5 -6 12L0 12 -12 2Z"/>'
  ];
  const portraits = [
    '<circle cx="-3" cy="-8" r="4"/><circle cx="6" cy="0" r="3"/><path d="M-5 -3l-6 16h18L0 -3m7 7l4 9"/>',
    '<circle r="6"/><path d="M0 -10v-6m0 26v6m10 -16h6m-26 0h-6m23 -7 5 -5M-7 7l-5 5M7 7l5 5M-7 -7l-5 -5"/>',
    '<path d="M-14 -5q11 -15 19 0l5 6 -8 -2 -2 11 -5 -6 -7 7 3 -13Z"/><circle cx="0" cy="-5" r="1"/>'
  ];
  const scenery = [
    '<path d="m-18 2 9 -12 8 8 7 -12 12 15M-15 7q10 4 30 0m-27 6q10 3 22 0"/>',
    '<path d="m-3 -14 -12 24 15 -7 -3 12 16 -26 -14 6Z"/>',
    '<path d="M-15 -12q31 5 9 12t20 14M-13 -6q19 3 0 10t12 11"/>'
  ];
  const art = (body) =>
    '<svg viewBox="-21 -21 42 42" aria-hidden="true"><g fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" stroke-linecap="round">' +
    body +
    '</g></svg>';
  function button(label, index, choose) {
    const b = document.createElement('button');
    b.type = 'button';
    b.setAttribute('aria-label', label);
    b.addEventListener('click', () => choose(index));
    return b;
  }
  function trace(d, board, choose) {
    board.classList.add('sky-board');
    const stroke = d.nodes
      .slice(0, d.progress)
      .map((p) => p.join(','))
      .join(' ');
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.setAttribute('viewBox', '0 0 100 86');
    svg.setAttribute('preserveAspectRatio', 'none');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = '<polyline fill="none" stroke="currentColor" stroke-width="1" points="' + stroke + '"/>';
    board.append(svg);
    d.choices.forEach((label, i) => {
      const b = button(label, i, choose);
      b.className = 'sky-star' + (i === d.next ? ' shining' : i < d.progress ? ' traced' : '');
      b.style.left = d.nodes[i][0] + '%';
      b.style.top = (d.nodes[i][1] / 86) * 100 + '%';
      b.textContent = '✦';
      board.append(b);
    });
    board.querySelector('.shining')?.focus({ preventScroll: true });
  }
  let previousWheel = null;
  function wheel(d, board, choose) {
    board.classList.add('wheel-board');
    const disc = document.createElement('div');
    disc.className = 'carved-wheel';
    if (
      previousWheel?.progress === d.progress &&
      previousWheel.rotation !== d.rotation &&
      !document.body.classList.contains('reduced') &&
      !host.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      const direction = (d.rotation - previousWheel.rotation + 3) % 3 === 1 ? 1 : -1;
      disc.animate([{ transform: 'rotate(' + direction * 120 + 'deg)' }, { transform: 'rotate(0)' }], {
        duration: 280,
        easing: 'ease-out'
      });
    }
    previousWheel = { rotation: d.rotation, progress: d.progress };
    const symbols = ['Semilla', 'Espiral', 'Ave'];
    for (let i = 0; i < 3; i++) {
      const piece = document.createElement('span'),
        angle = ((i - d.rotation) * Math.PI * 2) / 3;
      piece.className = 'stone-piece' + (i === d.rotation ? ' chosen' : '');
      piece.style.left = 50 + 32 * Math.sin(angle) + '%';
      piece.style.top = 50 - 32 * Math.cos(angle) + '%';
      piece.innerHTML = art(ink[i]);
      piece.setAttribute('title', symbols[i]);
      disc.append(piece);
    }
    const slot = document.createElement('div');
    slot.className = 'wheel-inlay';
    slot.innerHTML = ink
      .map(
        (drawing, i) =>
          '<span class="' +
          (i < d.progress ? 'fitted' : i === d.progress ? 'seeking' : '') +
          '" title="' +
          symbols[i] +
          '">' +
          art(drawing) +
          '</span>'
      )
      .join('');
    const controls = document.createElement('div');
    controls.className = 'wheel-buttons';
    d.choices.forEach((label, i) => {
      const b = button(label, i, choose);
      b.textContent = ['↶', '↷', 'Encajar ' + symbols[d.rotation]][i];
      controls.append(b);
    });
    board.append(disc, slot, controls);
    controls.children[2].focus({ preventScroll: true });
  }
  function mural(d, board, choose) {
    board.classList.add('mural-board');
    for (const [group, drawings] of [portraits, scenery].entries()) {
      const row = document.createElement('div');
      row.className = 'mural-row';
      const order = group ? [1, 2, 0] : [0, 1, 2];
      order.forEach((i) => {
        const drawing = drawings[i];
        const index = group * 3 + i,
          b = button(d.choices[index], index, choose);
        b.className = (group ? 'niche' : 'fragment') + (d.selected === i && !group ? ' chosen' : '');
        b.dataset.edge = ['round', 'peak', 'wave'][i];
        b.disabled = d.placed.includes(i);
        b.innerHTML =
          art(group && b.disabled ? portraits[i] : drawing) + '<span>' + d.choices[index] + '</span>';
        row.append(b);
      });
      board.append(row);
    }
    const available = board.querySelector(
      d.selected >= 0 ? 'button.niche:enabled' : 'button.fragment:enabled'
    );
    available?.focus({ preventScroll: true });
  }
  host.AndesPuzzles = {
    render(d, modal, choose) {
      const draw = { trace, wheel, mural }[d.kind];
      if (d.kind !== 'wheel') previousWheel = null;
      if (!draw) return false;
      const p = document.createElement('p');
      p.className = 'puzzle-instruction';
      p.textContent = d.text;
      const board = document.createElement('div');
      board.className = 'puzzle-board';
      modal.append(p, board);
      draw(d, board, choose);
      return true;
    }
  };
})(window);
