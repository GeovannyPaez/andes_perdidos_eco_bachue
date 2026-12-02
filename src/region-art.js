/* Dos láminas del cuaderno, compuestas a 1600 × 900 con geometría y pigmento procedural. */
(() => {
  'use strict';
  const W = 1600,
    H = 900,
    TAU = Math.PI * 2;
  function brush(ctx, seed) {
    const r = () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    function path(points, close) {
      ctx.beginPath();
      points.forEach(([x, y], i) => (i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)));
      if (close) ctx.closePath();
    }
    function fill(points, color) {
      path(points, true);
      ctx.fillStyle = color;
      ctx.fill();
    }
    function stroke(points, color, width = 1) {
      path(points, false);
      ctx.strokeStyle = color;
      ctx.lineWidth = width;
      ctx.stroke();
    }
    function dot(x, y, rx, ry, color, tilt = 0) {
      ctx.beginPath();
      ctx.ellipse(x, y, rx, ry, tilt, 0, TAU);
      ctx.fillStyle = color;
      ctx.fill();
    }
    function gradient(y1, y2, stops) {
      const g = ctx.createLinearGradient(0, y1, 0, y2);
      stops.forEach(([offset, color]) => g.addColorStop(offset, color));
      return g;
    }
    function glow(x, y, rx, ry, inner, outer) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(rx, ry);
      const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      g.addColorStop(0, inner);
      g.addColorStop(1, outer);
      ctx.fillStyle = g;
      ctx.fillRect(-1, -1, 2, 2);
      ctx.restore();
    }
    function ridge(vertices, jag = 5) {
      const points = [];
      for (let i = 1; i < vertices.length; i++) {
        const [x0, y0] = vertices[i - 1],
          [x1, y1] = vertices[i];
        const steps = Math.max(1, Math.round(Math.abs(x1 - x0) / 11));
        for (let k = 0; k < steps; k++) {
          const t = k / steps;
          points.push([x0 + (x1 - x0) * t, y0 + (y1 - y0) * t + (k ? (r() - 0.5) * jag : 0)]);
        }
      }
      return [...points, vertices.at(-1)];
    }
    function rock(x, y, w, h, palette) {
      const a = [x - w * 0.54, y - h * 0.18],
        b = [x - w * 0.35, y - h * 0.72],
        c = [x + w * 0.07, y - h],
        d = [x + w * 0.42, y - h * 0.58],
        e = [x + w * 0.51, y - h * 0.09],
        f = [x + w * 0.17, y + h * 0.07],
        g = [x - w * 0.32, y + h * 0.06],
        mid = [x + w * 0.03, y - h * 0.45];
      fill([a, b, c, d, e, f, g], palette[0]);
      fill([a, b, c, mid, g], palette[1]);
      fill([c, d, e, mid], palette[2]);
      fill([mid, e, f, g], palette[0]);
      fill([b, c, d, [x + w * 0.11, y - h * 0.84]], palette[3]);
    }
    function grain() {
      for (let i = 0; i < 22000; i++) {
        ctx.fillStyle = i % 2 ? 'rgba(255,226,202,.036)' : 'rgba(10,14,30,.05)';
        ctx.fillRect(r() * W, r() * H, 0.6 + r() * 1.5, 0.8 + r() * 0.8);
      }
    }
    return { r, fill, stroke, dot, gradient, glow, ridge, rock, grain };
  }

  function lagoon(ctx, p) {
    const { r, fill: P, stroke: L, dot: O, gradient: G, glow, ridge, rock } = p;
    const horizon = 427;
    const sky = G(0, horizon, [
      [0, '#202e49'],
      [0.4, '#68748b'],
      [0.75, '#b5a9b1'],
      [1, '#edc2a6']
    ]);
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, W, H);
    glow(1083, 279, 480, 283, 'rgba(255,219,162,.20)', 'rgba(251,196,149,0)');
    for (let i = 0; i < 130; i++) {
      const x = r() * W,
        y = r() * 300,
        s = 0.4 + r() ** 3 * 1.55;
      O(x, y, s, s, 'rgba(238,231,217,' + (0.15 + 0.52 * (1 - y / 320)) + ')');
    }
    for (let i = 0; i < 50; i++) {
      const x = r() * W - 60,
        y = 80 + 240 * r(),
        w = 25 + r() ** 2 * 170;
      P(
        [
          [x, y],
          [x + w * 0.29, y - 2],
          [x + w * 0.6, y - 3 - r() * 4],
          [x + w, y],
          [x + w * 0.43, y + 1]
        ],
        'rgba(240,196,186,.11)'
      );
    }
    const moon = [1037, 213];
    glow(...moon, 95, 95, 'rgba(255,235,194,.35)', 'rgba(255,232,182,0)');
    O(...moon, 24, 24, '#f5e8cd');
    function bank(points, base, color) {
      P([...ridge(points, 8), [points.at(-1)[0], base], [points[0][0], base]], color);
    }
    bank(
      [
        [-20, 278],
        [65, 230],
        [160, 266],
        [252, 194],
        [375, 275],
        [479, 226],
        [542, 257],
        [626, 158],
        [706, 234],
        [777, 205],
        [897, 301],
        [993, 251],
        [1087, 319],
        [1194, 251],
        [1290, 198],
        [1440, 269],
        [1542, 185],
        [1630, 213]
      ],
      447,
      '#8c91a2'
    );
    bank(
      [
        [-20, 331],
        [87, 297],
        [135, 307],
        [233, 252],
        [328, 297],
        [419, 278],
        [483, 315],
        [610, 219],
        [741, 275],
        [810, 244],
        [914, 319],
        [973, 325],
        [1054, 348],
        [1130, 297],
        [1250, 255],
        [1335, 224],
        [1495, 270],
        [1620, 222]
      ],
      452,
      '#677e8c'
    );
    function mountain(x, y, w, h) {
      const outline = ridge(
        [
          [x - w * 0.67, y + h],
          [x - w * 0.38, y + h * 0.65],
          [x - w * 0.25, y + h * 0.43],
          [x - w * 0.15, y + h * 0.38],
          [x, y],
          [x + w * 0.11, y + h * 0.24],
          [x + w * 0.18, y + h * 0.27],
          [x + w * 0.31, y + h * 0.54],
          [x + w * 0.62, y + h]
        ],
        4
      );
      P([...outline, [x + w * 0.62, 441], [x - w * 0.67, 441]], '#758392');
      ctx.save();
      ctx.clip();
      for (let i = 0; i < 17; i++) {
        const xx = x + (i / 16 - 0.5) * w * 0.94;
        const mid = [x + (xx - x) * 0.43 + (r() - 0.5) * 15, y + h * 0.42];
        P(
          [[x, y], mid, [xx, 442], [xx + 9 + r() * 26, 442], [mid[0] + 8, mid[1] - 3]],
          ['#9da0a6', '#89919b', '#657988', '#87939c', '#a6a6a9'][i % 5]
        );
        const icy = x + (xx - x) * (0.12 + r() * 0.12);
        P(
          [
            [x, y],
            [icy, y + h * (0.11 + r() * 0.16)],
            [icy + 4, y + h * 0.17],
            [x + (xx - x) * 0.11 + 5, y + h * 0.115]
          ],
          i < 8 ? '#d2c7bf' : '#b6b8be'
        );
      }
      ctx.restore();
    }
    mountain(753, 192, 410, 163);
    mountain(532, 232, 342, 134);
    mountain(1274, 229, 461, 144);
    bank(
      [
        [-20, 336],
        [111, 349],
        [226, 331],
        [368, 354],
        [491, 330],
        [561, 341],
        [669, 318],
        [771, 342],
        [905, 352],
        [1035, 375],
        [1144, 368],
        [1270, 321],
        [1392, 345],
        [1526, 316],
        [1620, 305]
      ],
      448,
      '#5e7981'
    );
    const ridgeLine = [
      [-20, 368],
      [121, 371],
      [239, 354],
      [369, 384],
      [501, 361],
      [614, 375],
      [738, 358],
      [837, 382],
      [976, 405],
      [1075, 393],
      [1171, 404],
      [1251, 378],
      [1372, 361],
      [1507, 368],
      [1625, 348]
    ];
    const line = ridge(ridgeLine, 5);
    P([...line, [1625, 450], [-20, 450]], '#49676c');
    for (const [x, y] of line) {
      for (let j = 0; j < 3; j++) {
        const xx = x + j * 3,
          h = 4 + r() * 9;
        P(
          [
            [xx - 3.7, y + 2],
            [xx + 0.5, y - h],
            [xx + 3, y + 2]
          ],
          '#47676d'
        );
      }
    }
    // El agua repite las masas del relieve en bandas deshechas por la brisa.
    ctx.fillStyle = G(horizon, 900, [
      [0, '#aaa99f'],
      [0.09, '#91aca9'],
      [0.32, '#689c9e'],
      [0.65, '#416e7d'],
      [1, '#2c485b']
    ]);
    ctx.fillRect(0, horizon, W, H - horizon);
    function mirrored(points, color, scale) {
      P(
        points.map(([x, y]) => [x, horizon + (horizon - y) * scale]),
        color
      );
    }
    mirrored([...line, [1625, horizon], [-20, horizon]], 'rgba(48,85,91,.40)', 0.75);
    for (let i = 0; i < 390; i++) {
      const y = horizon + r() ** 1.5 * 420,
        x = r() * (W + 40) - 20,
        depth = (y - horizon) / 390;
      const w = 3 + r() ** 2 * (21 + depth * 49);
      L(
        [
          [x, y],
          [x + w * 0.56, y - 0.5 * depth],
          [x + w, y]
        ],
        i % 3 ? 'rgba(173,206,200,.26)' : 'rgba(41,86,98,.27)',
        0.5 + depth
      );
    }
    for (let i = 0; i < 235; i++) {
      const y = horizon + 3 + r() ** 1.4 * 179,
        d = (y - horizon) / 179;
      const x = 1037 + (r() + r() - 1) * (15 + 126 * d);
      const w = 2 + r() * (11 + 36 * d);
      P(
        [
          [x, y],
          [x + w, y - 0.35],
          [x + w * 0.83, y + 1.3],
          [x + 2, y + 1.6]
        ],
        'rgba(237,210,168,' + (0.33 * (1 - d) + 0.1) + ')'
      );
    }
    // Risco escalonado con dos saltos que nacen en el borde superior visible.
    const cliff = [
      [1155, 423],
      [1205, 393],
      [1246, 390],
      [1261, 361],
      [1329, 362],
      [1341, 337],
      [1412, 336],
      [1429, 299],
      [1515, 307],
      [1535, 279],
      [1620, 266],
      [1620, 548],
      [1548, 548],
      [1490, 525],
      [1400, 523],
      [1358, 493],
      [1296, 486],
      [1259, 460],
      [1196, 452]
    ];
    P(cliff, '#526e72');
    ctx.save();
    ctx.clip();
    for (let i = 0; i < 38; i++) {
      const x = 1135 + i * 14,
        y = 314 + r() * 94,
        skew = (r() - 0.3) * 23;
      P(
        [
          [x, y],
          [x + 18, y - 20],
          [x + 22 + skew, 543],
          [x + skew, 550]
        ],
        ['#506e71', '#4d676b', '#78938b', '#5e7b7b', '#698784'][i % 5]
      );
    }
    for (let i = 0; i < 87; i++) {
      const x = 1200 + r() * 460,
        y = 348 + r() * 194;
      L(
        [
          [x, y],
          [x + 10 + r() * 25, y - 3],
          [x + 24 + r() * 42, y - 2]
        ],
        'rgba(150,165,151,.27)',
        1 + r() * 2
      );
    }
    ctx.restore();
    const caps = [
      [1198, 395, 55],
      [1251, 362, 90],
      [1337, 337, 81],
      [1423, 302, 119],
      [1530, 278, 96]
    ];
    for (const [x, y, w] of caps) {
      P(
        [
          [x - 3, y + 3],
          [x + 5, y - 4],
          [x + w * 0.62, y - 7],
          [x + w, y - 2],
          [x + w - 5, y + 3],
          [x + w * 0.42, y + 5]
        ],
        '#81978a'
      );
      for (let j = 0; j < Math.floor(w / 4); j++) {
        const xx = x + r() * w,
          h = 4 + r() ** 2 * 13;
        P(
          [
            [xx - 2, y],
            [xx - 1, y - h * 0.5],
            [xx + 1, y - h],
            [xx + 3, y]
          ],
          '#68847c'
        );
      }
    }
    function falls(x, top, bottom, w) {
      const f = G(top, bottom, [
        [0, '#8baea9'],
        [0.08, '#d0d8c3'],
        [0.48, '#9ec5c1'],
        [1, '#b8cfca']
      ]);
      P(
        [
          [x, top],
          [x + w, top - 2],
          [x + w * 0.88, top + 17],
          [x + w * 1.18, bottom],
          [x - w * 0.12, bottom],
          [x + w * 0.13, top + 16]
        ],
        f
      );
      for (let i = 0; i < 11; i++) {
        const xx = x + r() * w;
        L(
          [
            [xx, top + 2 + r() * 6],
            [xx + 2, top + 14],
            [xx + (r() - 0.5) * 8, bottom - r() * 7]
          ],
          i % 3 ? 'rgba(227,235,213,.48)' : 'rgba(75,131,136,.34)',
          0.6 + r() * 1.4
        );
      }
      for (let j = 0; j < 35; j++) {
        O(
          x + w * 0.48 + (r() + r() - 1) * w * 1.7,
          bottom - 2 + (r() - 0.5) * 9,
          2 + r() * 8,
          1 + r() * 3,
          'rgba(211,226,209,.17)'
        );
      }
      for (let j = 0; j < 4; j++) {
        ctx.beginPath();
        ctx.ellipse(x + w * 0.48, bottom + 4 + j * 3, w * (0.72 + j * 0.26), 2 + j * 1.7, 0, 0, TAU);
        ctx.strokeStyle = 'rgba(192,217,201,' + (0.42 - j * 0.07) + ')';
        ctx.lineWidth = 1.1;
        ctx.stroke();
      }
    }
    falls(1305, 359, 483, 19);
    falls(1453, 301, 521, 31);
    falls(1500, 309, 524, 8);
    function reeds(x, y, s) {
      for (let j = 0; j < 11; j++) {
        const xx = x + (r() - 0.5) * s * 0.75,
          tip = xx + (r() - 0.5) * s * 0.62,
          h = (0.35 + r() * 0.65) * s;
        P(
          [
            [xx - 1.3, y],
            [tip, y - h],
            [xx + 1.6, y]
          ],
          ['#748a72', '#64786a', '#486666', '#a3a180'][j % 4]
        );
        if (j % 3 === 0) O(tip, y - h, 1.8, 3.8, '#ab9771', 0.15);
      }
    }
    function island(points, base, color) {
      const edge = ridge(points, 4);
      P([...edge, ...base], color);
      edge.forEach(([x, y], i) => {
        if (i % 2 === 0) reeds(x, y, 3 + r() * 10);
      });
    }
    island(
      [
        [-25, 419],
        [87, 409],
        [184, 421],
        [224, 414],
        [342, 436],
        [384, 441]
      ],
      [
        [301, 459],
        [120, 447],
        [-25, 455]
      ],
      '#48666a'
    );
    island(
      [
        [845, 433],
        [897, 425],
        [958, 421],
        [1029, 436],
        [1062, 439]
      ],
      [
        [981, 448],
        [912, 443]
      ],
      '#6d8980'
    );
    // Balsa de juncos. Los haces se prolongan hacia arriba en la proa, sostenidos por cordeles.
    function raft(x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      O(-8, 9, 116, 11, 'rgba(31,59,66,.29)', -0.08);
      P(
        [
          [-114, 1],
          [-112, -12],
          [-80, -16],
          [61, -38],
          [89, -55],
          [95, -59],
          [91, -31],
          [75, -17],
          [-50, 12],
          [-91, 16]
        ],
        '#725540'
      );
      for (let j = 0; j < 11; j++) {
        const oy = j * 1.45,
          xx = j * 1.9;
        L(
          [
            [-115 + xx, -12 + oy],
            [-88 + xx, -12 + oy],
            [64 + xx, -37 + oy],
            [79 + xx, -47 + oy],
            [85 + xx, -61 + oy]
          ],
          ['#cba46c', '#b48a56', '#ddba84', '#aa8051'][j % 4],
          3.4
        );
      }
      for (let j = 0; j < 4; j++) {
        const xx = -58 + j * 35,
          yy = -16 - j * 5.3;
        L(
          [
            [xx - 2, yy - 1],
            [xx + 9, yy + 2],
            [xx + 15, yy + 11],
            [xx + 14, yy + 16]
          ],
          '#786247',
          2.5
        );
      }
      // Una pequeña cubierta de tela y el farol en la proa dan escala al agua.
      L(
        [
          [-37, -17],
          [-35, -64],
          [11, -68],
          [11, -27]
        ],
        '#604f45',
        3.5
      );
      L(
        [
          [-18, -17],
          [-17, -55],
          [30, -60],
          [30, -31]
        ],
        '#8a704e',
        2.6
      );
      P(
        [
          [-40, -65],
          [10, -73],
          [34, -60],
          [-15, -51]
        ],
        '#b46955'
      );
      P(
        [
          [-40, -65],
          [10, -73],
          [19, -70],
          [-32, -61]
        ],
        '#d09470'
      );
      P(
        [
          [-15, -51],
          [34, -60],
          [34, -54],
          [-14, -45]
        ],
        '#975747'
      );
      for (let j = 0; j < 5; j++)
        L(
          [
            [-28 + j * 10, -63 - j * 1.3],
            [-12 + j * 10, -52 - j * 1.5]
          ],
          '#be8564',
          1.4
        );
      L(
        [
          [57, -32],
          [55, -62],
          [67, -62],
          [68, -48]
        ],
        '#766448',
        2.3
      );
      glow(68, -44, 22, 19, 'rgba(245,200,111,.42)', 'rgba(245,200,111,0)');
      P(
        [
          [63, -49],
          [72, -50],
          [73, -39],
          [64, -38]
        ],
        '#ebc981'
      );
      L(
        [
          [62, -49],
          [73, -50]
        ],
        '#665440',
        2.3
      );
      L(
        [
          [63, -38],
          [73, -39]
        ],
        '#665440',
        2.3
      );
      ctx.restore();
    }
    raft(1045, 580, 1.14);
    for (let i = 0; i < 42; i++) {
      const x = 926 + r() * 224,
        y = 597 + r() ** 1.5 * 44;
      L(
        [
          [x, y],
          [x + 5 + r() * 22, y]
        ],
        i % 2 ? 'rgba(174,148,115,.40)' : 'rgba(74,89,93,.37)',
        1.1 + r()
      );
    }
    // Bajíos de la orilla próxima. Los nenúfares crecen en grupos de tamaños distintos.
    const pads = [
      [1184, 655, 87],
      [1300, 677, 81],
      [1421, 634, 65],
      [834, 735, 56],
      [667, 745, 79],
      [1406, 773, 95]
    ];
    pads.forEach(([x, y, spread], group) => {
      for (let j = 0; j < 13; j++) {
        const xx = x + (r() + r() - 1) * spread,
          yy = y + (r() + r() - 1) * spread * 0.28;
        const size = 2 + r() ** 2 * (6 + group * 0.85),
          tilt = (r() - 0.5) * 0.22;
        O(xx, yy + 1.1, size * 1.08, size * 0.34, 'rgba(37,74,78,.49)', tilt);
        O(xx, yy, size, size * 0.3, ['#849d84', '#9ba58b', '#739381', '#6d8d7c'][j % 4], tilt);
        P(
          [
            [xx, yy],
            [xx + size * 0.83, yy - 1],
            [xx + size * 0.92, yy + 0.6]
          ],
          '#62858a'
        );
        if (j === 3 || j === 8) {
          for (let k = -2; k <= 2; k++)
            P(
              [
                [xx, yy - 1],
                [xx + k * 2, yy - 4 - Math.cos(k * 0.65) * 3],
                [xx + k * 0.95, yy]
              ],
              k % 2 ? '#d7b9aa' : '#e0cabe'
            );
        }
      }
    });
    const front = ridge(
      [
        [-20, 653],
        [100, 632],
        [219, 651],
        [316, 643],
        [442, 682],
        [538, 689],
        [631, 719],
        [710, 743],
        [795, 746],
        [837, 764],
        [914, 776],
        [940, 806],
        [1067, 815],
        [1141, 852],
        [1215, 877],
        [1274, 916]
      ],
      8
    );
    P(
      [...front, [1274, 920], [-20, 920]],
      G(622, 900, [
        [0, '#4b6666'],
        [0.35, '#415653'],
        [1, '#29383e']
      ])
    );
    function fieldHeight(x, line) {
      for (let i = 1; i < line.length; i++)
        if (x <= line[i][0]) {
          const [a, b] = line[i - 1],
            [c, d] = line[i];
          return b + ((d - b) * (x - a)) / Math.max(1, c - a);
        }
      return 915;
    }
    for (let i = 0; i < 700; i++) {
      const x = r() * 1220,
        y = fieldHeight(x, front) + 2 + r() ** 1.6 * 155;
      const w = 3 + r() ** 2 * 17;
      P(
        [
          [x, y],
          [x + w * 0.5, y - 1.6],
          [x + w, y - 1],
          [x + w * 0.19, y + 1.2]
        ],
        i % 3 ? 'rgba(143,150,124,.23)' : 'rgba(45,69,67,.48)'
      );
    }
    for (let i = 0; i < 115; i++) {
      const x = r() * 1230,
        y = fieldHeight(x, front) + r() * 45;
      reeds(x, y, 4 + r() ** 2 * 32);
    }
    for (const [x, y, w, h] of [
      [765, 763, 78, 22],
      [485, 714, 56, 19],
      [837, 788, 29, 12],
      [1018, 842, 96, 37],
      [927, 861, 45, 18],
      [119, 704, 69, 24],
      [1341, 833, 70, 25],
      [1555, 752, 140, 52]
    ]) {
      rock(x, y, w, h, ['#48565c', '#656d6c', '#526469', '#93958a']);
    }
    for (let j = 0; j < 36; j++) reeds(1481 + r() * 135, 789 + r() * 87, 23 + r() * 45);
    for (let i = 0; i < 47; i++) {
      const x = 727 + r() * 852,
        y = 569 + r() * 229,
        k = 0.7 + r() ** 2 * 1.6;
      if (i % 3 === 0) glow(x, y, 9, 9, 'rgba(229,213,133,.35)', 'rgba(229,213,133,0)');
      O(x, y, k, k, 'rgba(238,222,157,.71)');
    }
  }

  function cavern(ctx, p) {
    const { r, fill: P, stroke: L, dot: O, gradient: G, glow, ridge, rock } = p;
    ctx.fillStyle = G(0, 900, [
      [0, '#27233c'],
      [0.26, '#5c5270'],
      [0.52, '#8a7791'],
      [0.73, '#625b79'],
      [1, '#333548']
    ]);
    ctx.fillRect(0, 0, W, H);
    glow(1155, 327, 528, 342, 'rgba(227,195,185,.66)', 'rgba(227,195,185,0)');
    glow(1128, 405, 262, 296, 'rgba(191,190,210,.42)', 'rgba(191,190,210,0)');
    function roof(points, color, jag = 7) {
      P([[-30, -20], [1630, -20], ...ridge(points, jag).reverse()], color);
    }
    function pillar(x, top, bottom, w, colors) {
      const neck = x + (r() - 0.5) * w * 0.64;
      P(
        [
          [x - w * 0.55, top],
          [x + w * 0.52, top],
          [neck + w * 0.19, top + (bottom - top) * 0.44],
          [x + w * 0.36, bottom - 30],
          [x + w * 0.52, bottom],
          [x - w * 0.68, bottom],
          [x - w * 0.34, bottom - 31],
          [neck - w * 0.19, top + (bottom - top) * 0.42]
        ],
        colors[0]
      );
      P(
        [
          [x - w * 0.55, top],
          [x - w * 0.13, top],
          [neck - 0.055 * w, top + (bottom - top) * 0.42],
          [x - w * 0.25, bottom],
          [x - w * 0.68, bottom],
          [x - w * 0.34, bottom - 31],
          [neck - w * 0.19, top + (bottom - top) * 0.42]
        ],
        colors[1]
      );
      P(
        [
          [x + w * 0.26, top],
          [x + w * 0.52, top],
          [neck + w * 0.19, top + (bottom - top) * 0.44],
          [x + w * 0.36, bottom - 30],
          [x + w * 0.52, bottom],
          [x + w * 0.14, bottom],
          [neck + w * 0.05, top + (bottom - top) * 0.45]
        ],
        colors[2]
      );
    }
    const distant = ['#96869b', '#82768d', '#ae9baa'];
    for (const [x, a, b, w] of [
      [182, 110, 490, 80],
      [320, 145, 473, 48],
      [638, 184, 476, 67],
      [779, 111, 467, 49],
      [921, 125, 467, 47],
      [1021, 97, 454, 32],
      [1233, 108, 487, 42],
      [1303, 135, 481, 67],
      [1510, 174, 503, 74]
    ]) {
      pillar(x, a, b, w, distant);
    }
    const distantRoof = [
      [-30, 279],
      [126, 251],
      [239, 289],
      [382, 232],
      [493, 249],
      [615, 170],
      [738, 192],
      [866, 137],
      [973, 159],
      [1062, 115],
      [1205, 123],
      [1306, 172],
      [1454, 179],
      [1620, 228]
    ];
    roof(distantRoof, '#84748c', 6);
    const silhouettes = ridge(
      [
        [-20, 453],
        [95, 413],
        [198, 432],
        [314, 414],
        [453, 437],
        [578, 402],
        [681, 423],
        [780, 396],
        [910, 421],
        [1011, 400],
        [1104, 426],
        [1210, 412],
        [1351, 426],
        [1486, 404],
        [1620, 413]
      ],
      7
    );
    P([...silhouettes, [1620, 584], [-20, 584]], '#776e87');
    const mist = G(397, 524, [
      [0, 'rgba(195,175,198,0)'],
      [0.72, 'rgba(199,184,201,.53)'],
      [1, 'rgba(199,185,201,.16)']
    ]);
    ctx.fillStyle = mist;
    ctx.fillRect(0, 397, W, 127);
    const waterline = 502;
    ctx.fillStyle = G(waterline, 900, [
      [0, '#9a8da2'],
      [0.26, '#726783'],
      [0.73, '#494863'],
      [1, '#333449']
    ]);
    ctx.fillRect(0, waterline, W, H - waterline);
    for (let j = 0; j < 260; j++) {
      const x = r() * W,
        y = waterline + 4 + r() ** 1.3 * 270,
        w = 3 + r() ** 2 * 75;
      L(
        [
          [x, y],
          [x + w * 0.48, y - 0.5],
          [x + w, y + 0.2]
        ],
        j % 3 ? 'rgba(184,171,191,.24)' : 'rgba(60,62,88,.28)',
        0.7 + r()
      );
    }
    function wall(points, colors, bottom) {
      const line = ridge(points, 12);
      P([...line, [line.at(-1)[0], bottom], [line[0][0], bottom]], colors[0]);
      ctx.save();
      ctx.clip();
      for (let i = 1; i < points.length; i++) {
        const [x, y] = points[i - 1],
          [x1, y1] = points[i],
          x2 = (x + x1) / 2 + (r() - 0.5) * 25;
        P(
          [
            [x, y],
            [x1, y1],
            [x2 + 20, bottom],
            [x2 - 17, bottom]
          ],
          colors[i % colors.length]
        );
        for (let j = 0; j < 5; j++) {
          const t = j / 5,
            xx = x + (x1 - x) * t,
            yy = y + (y1 - y) * t;
          L(
            [
              [xx, yy],
              [xx + 6, yy + 34],
              [xx + 2 + r() * 22, bottom]
            ],
            'rgba(191,162,174,.16)',
            1.4
          );
        }
      }
      ctx.restore();
    }
    wall(
      [
        [-25, 341],
        [57, 298],
        [132, 316],
        [195, 283],
        [263, 302],
        [333, 349],
        [421, 337],
        [517, 397],
        [564, 384],
        [669, 449],
        [774, 463],
        [831, 502]
      ],
      ['#685e77', '#756a80', '#5c586e', '#7c7185'],
      550
    );
    wall(
      [
        [1333, 506],
        [1411, 453],
        [1493, 441],
        [1543, 398],
        [1620, 384]
      ],
      ['#6c647b', '#807185', '#655c75'],
      569
    );

    // Dos filas de dovelas y un cuerpo macizo sobre peldaños volcánicos.
    function ashlar(x, y, w, h, side = 0.16, base = '#625b70', light = '#928194') {
      P(
        [
          [x, y],
          [x + w, y - 1],
          [x + w + 3, y + h - 1],
          [x - 1, y + h]
        ],
        base
      );
      P(
        [
          [x, y],
          [x + w * side, y - h * 0.2],
          [x + w * (1 + side), y - h * 0.19],
          [x + w, y - 1]
        ],
        light
      );
      P(
        [
          [x + w, y - 1],
          [x + w * (1 + side), y - h * 0.19],
          [x + w * (1 + side), y + h * 0.64],
          [x + w + 3, y + h - 1]
        ],
        '#524e66'
      );
      L(
        [
          [x + 1, y + 2],
          [x + w * 0.56, y + 1]
        ],
        'rgba(212,182,177,.28)',
        1.4
      );
    }
    const islet = ridge(
      [
        [855, 524],
        [886, 517],
        [923, 513],
        [950, 504],
        [996, 509],
        [1042, 497],
        [1079, 503],
        [1120, 493],
        [1170, 497],
        [1217, 507],
        [1272, 503],
        [1299, 494],
        [1342, 504],
        [1377, 507],
        [1418, 521]
      ],
      4
    );
    P(
      [...islet, [1392, 532], [1318, 541], [1232, 537], [1161, 548], [1056, 538], [956, 540], [889, 532]],
      '#6a6177'
    );
    P(
      [
        [889, 532],
        [959, 535],
        [1056, 534],
        [1161, 544],
        [1232, 533],
        [1318, 537],
        [1392, 527],
        [1392, 532],
        [1318, 541],
        [1232, 537],
        [1161, 548],
        [1056, 538],
        [956, 540]
      ],
      '#5e5971'
    );
    for (let j = 0; j < 64; j++) {
      const x = 900 + r() * 482,
        y = 522 + r() * 9;
      L(
        [
          [x, y],
          [x + 3 + r() * 10, y - 0.5]
        ],
        'rgba(195,170,173,.29)',
        1.1
      );
    }
    function ruin(x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      ashlar(-30, -8, 62, 11, 0.08);
      ashlar(-24, -28, 49, 19, 0.12);
      for (let j = 0; j < 6; j++)
        ashlar(-18, -49 - j * 18, 35 + (j % 2 ? 2 : 0), 17, 0.12, '#756a7c', '#a38c98');
      ashlar(-25, -152, 49, 12, 0.12, '#75667a', '#a88f9b');
      L(
        [
          [-6, -52],
          [-6, -105],
          [0, -114],
          [7, -105],
          [7, -57]
        ],
        '#a49295',
        1.7
      );
      ctx.restore();
    }
    ruin(941, 518, 0.8);
    ruin(1305, 517, 0.98);
    ruin(1371, 518, 0.58);
    const floor = ridge(
      [
        [-20, 612],
        [111, 589],
        [210, 599],
        [337, 583],
        [462, 608],
        [547, 592],
        [683, 615],
        [785, 594],
        [913, 597],
        [1010, 565],
        [1106, 579],
        [1230, 566],
        [1321, 601],
        [1452, 567],
        [1620, 575]
      ],
      8
    );
    P(
      [...floor, [1620, 920], [-20, 920]],
      G(565, 900, [
        [0, '#655e74'],
        [0.45, '#514c65'],
        [1, '#302e43']
      ])
    );
    for (let k = 0; k < 520; k++) {
      const x = r() * W,
        y = 607 + r() ** 1.2 * 305,
        w = 3 + r() ** 2 * 31;
      P(
        [
          [x, y],
          [x + w * 0.4, y - 1.6],
          [x + w, y - 0.7],
          [x + w * 0.54, y + 1.6]
        ],
        k % 3 ? 'rgba(158,140,157,.20)' : 'rgba(40,39,58,.28)'
      );
    }
    const stairStone = ['#5e566a', '#796b7d', '#685f76', '#9d8897'];
    for (let j = 0; j < 5; j++) {
      const x = 1129,
        y = 592 - j * 7,
        a = 176 - j * 15;
      P(
        [
          [x - a, y],
          [x - a * 0.78, y - 8],
          [x + a * 0.78, y - 10],
          [x + a, y - 1],
          [x + a * 0.96, y + 5],
          [x - a * 0.96, y + 8]
        ],
        j % 2 ? '#706578' : '#776a7b'
      );
      P(
        [
          [x - a, y],
          [x + a, y - 1],
          [x + a * 0.96, y + 5],
          [x - a * 0.96, y + 8]
        ],
        '#534f65'
      );
      L(
        [
          [x - a + 2, y],
          [x + a - 1, y - 1]
        ],
        '#a18c9a',
        1.7
      );
    }
    function guardian(x, y, s) {
      ctx.save();
      ctx.translate(x, y);
      ctx.scale(s, s);
      const granite = ['#655d6c', '#887c88', '#a69497', '#b5a19b'];
      const arms = ['#625a6a', '#837687', '#96858f', '#a99a9c'];
      // Piernas y faldón tallados por separado: los huecos se leen incluso en silueta.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        P(
          [
            [12, -89],
            [43, -86],
            [49, -66],
            [44, -39],
            [48, -19],
            [17, -14],
            [11, -41],
            [16, -59]
          ],
          '#645c6c'
        );
        P(
          [
            [18, -75],
            [35, -78],
            [38, -58],
            [31, -40],
            [18, -42]
          ],
          '#8b7e8a'
        );
        P(
          [
            [21, -40],
            [33, -43],
            [41, -18],
            [25, -18]
          ],
          '#9b8a91'
        );
        rock(32, -1, 52, 23, granite);
        ctx.restore();
      }
      P(
        [
          [-46, -121],
          [44, -121],
          [50, -97],
          [57, -75],
          [24, -70],
          [7, -64],
          [-27, -72],
          [-54, -77]
        ],
        '#605867'
      );
      for (let i = 0; i < 9; i++) {
        const xx = -42 + i * 10;
        P(
          [
            [xx, -117],
            [xx + 8, -116],
            [xx + 12, -82 + Math.abs(i - 4)],
            [xx + 1, -77 + Math.abs(i - 4)]
          ],
          i % 2 ? '#96848a' : '#817582'
        );
        if (i % 2 === 0)
          L(
            [
              [xx + 3, -110],
              [xx + 5, -87]
            ],
            '#c1a18b',
            1.4
          );
      }
      // Brazos articulados de cantos facetados y raíces oscuras.
      for (const side of [-1, 1]) {
        ctx.save();
        ctx.scale(side, 1);
        rock(67, -155, 57, 59, arms);
        rock(87, -123, 46, 45, arms);
        rock(94, -107, 30, 22, granite);
        rock(94, -80, 42, 42, arms);
        rock(98, -63, 38, 25, granite);
        L(
          [
            [69, -185],
            [83, -168],
            [81, -150],
            [94, -132],
            [89, -113],
            [102, -98],
            [96, -79]
          ],
          '#65564f',
          3.4
        );
        L(
          [
            [78, -161],
            [90, -153],
            [92, -140]
          ],
          '#ae8c70',
          1.7
        );
        L(
          [
            [95, -92],
            [104, -82],
            [103, -74]
          ],
          '#b59a7e',
          1.5
        );
        ctx.restore();
      }
      const shoulder = [
        [-65, -183],
        [-49, -204],
        [-22, -213],
        [17, -211],
        [57, -199],
        [70, -184],
        [55, -147],
        [37, -119],
        [-37, -118],
        [-54, -142]
      ];
      P(shoulder, '#746b79');
      P(
        [
          [-65, -183],
          [-49, -204],
          [-22, -213],
          [-15, -181],
          [-36, -150],
          [-52, -145]
        ],
        '#8f828b'
      );
      P(
        [
          [17, -211],
          [57, -199],
          [70, -184],
          [49, -153],
          [27, -179]
        ],
        '#8b7c87'
      );
      P(
        [
          [-36, -150],
          [-15, -181],
          [27, -179],
          [49, -153],
          [35, -125],
          [-29, -128]
        ],
        '#8a7f87'
      );
      P(
        [
          [-59, -194],
          [-34, -207],
          [-6, -198],
          [28, -207],
          [56, -199],
          [48, -189],
          [26, -196],
          [-4, -186],
          [-32, -196],
          [-54, -185]
        ],
        '#b39783'
      );
      L(
        [
          [-56, -179],
          [-31, -168],
          [-6, -177],
          [24, -167],
          [49, -180]
        ],
        '#c1a183',
        3
      );
      const cy = -154;
      glow(-2, cy, 41, 39, 'rgba(237,183,111,.31)', 'rgba(237,183,111,0)');
      P(
        [
          [-24, cy],
          [-2, cy - 21],
          [22, cy],
          [-2, cy + 20]
        ],
        '#7c6668'
      );
      L(
        [
          [-24, cy],
          [-2, cy - 21],
          [22, cy],
          [-2, cy + 20],
          [-24, cy]
        ],
        '#d7aa77',
        2.9
      );
      L(
        [
          [-15, cy],
          [-2, cy - 12],
          [12, cy],
          [-2, cy + 12],
          [-15, cy]
        ],
        '#edc28a',
        2
      );
      P(
        [
          [-7, cy],
          [-2, cy - 5],
          [4, cy],
          [-2, cy + 6]
        ],
        '#ffe0a4'
      );
      // Rostro de piedra y arco áureo. La luz cálida de los ojos repite la del Eco.
      P(
        [
          [-24, -209],
          [19, -209],
          [19, -198],
          [-22, -197]
        ],
        '#5e5866'
      );
      P(
        [
          [-34, -264],
          [-23, -279],
          [11, -283],
          [28, -274],
          [33, -251],
          [25, -222],
          [9, -211],
          [-14, -211],
          [-31, -224],
          [-38, -243]
        ],
        '#a19193'
      );
      P(
        [
          [-34, -264],
          [-23, -279],
          [11, -283],
          [28, -274],
          [17, -267],
          [-12, -266],
          [-28, -252]
        ],
        '#c4afa6'
      );
      P(
        [
          [-28, -252],
          [-12, -266],
          [17, -267],
          [23, -252],
          [17, -230],
          [2, -217],
          [-15, -224]
        ],
        '#a69595'
      );
      P(
        [
          [23, -252],
          [32, -257],
          [25, -222],
          [9, -211],
          [12, -223]
        ],
        '#786d7b'
      );
      P(
        [
          [-31, -244],
          [-20, -252],
          [-5, -248],
          [-2, -244],
          [11, -251],
          [25, -248],
          [19, -238],
          [6, -239],
          [-1, -233],
          [-8, -238],
          [-26, -236]
        ],
        '#675f6d'
      );
      L(
        [
          [-26, -243],
          [-14, -245],
          [-7, -242]
        ],
        '#ecc38e',
        3.1
      );
      L(
        [
          [6, -243],
          [15, -246],
          [22, -243]
        ],
        '#f2cb91',
        3.1
      );
      P(
        [
          [-1, -246],
          [4, -243],
          [7, -227],
          [-3, -225],
          [-7, -229]
        ],
        '#baaaa2'
      );
      L(
        [
          [-13, -222],
          [-4, -220],
          [8, -223]
        ],
        '#706370',
        2.1
      );
      L(
        [
          [-33, -258],
          [-17, -266],
          [0, -261],
          [17, -268],
          [29, -263]
        ],
        '#e0b184',
        3.5
      );
      P(
        [
          [-32, -264],
          [-39, -272],
          [-35, -278],
          [-25, -279],
          [-16, -287],
          [-3, -286],
          [8, -293],
          [23, -288],
          [23, -281],
          [31, -278],
          [30, -270],
          [15, -277],
          [-1, -274],
          [-13, -279]
        ],
        '#9e8a85'
      );
      L(
        [
          [-35, -275],
          [-24, -275],
          [-16, -282],
          [-2, -279],
          [11, -287],
          [22, -284]
        ],
        '#d4b18e',
        2.3
      );
      for (let j = 0; j < 7; j++) {
        const side = j % 2 ? 1 : -1,
          xx = side * (29 + r() * 13);
        L(
          [
            [xx, -199],
            [xx + side * 7, -183],
            [xx + side * 18, -173],
            [xx + side * 12, -157],
            [xx + side * 15, -143]
          ],
          j % 3 ? '#78685e' : '#a88b74',
          1.2 + r()
        );
      }
      // Pequeñas hebras de raíz atan el basamento al suelo.
      for (let j = 0; j < 17; j++) {
        const side = j % 2 ? 1 : -1,
          a = side * (9 + r() * 48),
          b = a + side * (3 + r() * 10);
        L(
          [
            [a, -17 - r() * 18],
            [b, -11],
            [b + side * 9, -3],
            [b + side * (18 + r() * 20), -1 + r() * 6]
          ],
          j % 3 ? '#75665f' : '#a18a77',
          1.1 + r() * 1.3
        );
      }
      ctx.restore();
    }
    guardian(1131, 558, 1.09);
    // Camino de antiguas lajas, con la perspectiva abierta hacia quien mira.
    for (let i = 0; i < 9; i++) {
      const t = i / 8,
        y = 610 + Math.pow(t, 1.32) * 316,
        x = 1110 - 175 * t + Math.sin(t * 6) * 26;
      const wide = 28 + 145 * t * t,
        deep = 4 + 25 * t * t;
      P(
        [
          [x - wide, y],
          [x - wide * 0.66, y - deep],
          [x + wide * 0.35, y - deep - 2],
          [x + wide, y - deep * 0.27],
          [x + wide * 0.71, y + deep * 0.37],
          [x - wide * 0.54, y + deep * 0.48]
        ],
        i % 2 ? '#776b7c' : '#766d7d'
      );
      L(
        [
          [x - wide, y],
          [x - wide * 0.54, y + deep * 0.48],
          [x + wide * 0.71, y + deep * 0.37]
        ],
        '#504957',
        1 + 3 * t
      );
      if (i % 2)
        L(
          [
            [x + wide * 0.07, y - deep],
            [x + wide * 0.04, y - deep * 0.52],
            [x + wide * 0.22, y]
          ],
          '#60586c',
          0.8 + 1.4 * t
        );
    }
    const ceiling = [
      [-25, 240],
      [75, 208],
      [157, 231],
      [278, 173],
      [374, 192],
      [451, 137],
      [546, 158],
      [638, 120],
      [731, 145],
      [814, 106],
      [885, 122],
      [953, 83],
      [1048, 100],
      [1126, 60],
      [1188, 76],
      [1262, 57],
      [1361, 104],
      [1434, 86],
      [1510, 119],
      [1618, 93]
    ];
    roof(ceiling, '#413c53', 10);
    for (let i = 1; i < ceiling.length; i++) {
      const a = ceiling[i - 1],
        b = ceiling[i],
        top = [(a[0] + b[0]) / 2 - 16, 22 + r() * 38];
      P([a, b, top], i % 2 ? '#50485d' : '#4a4257');
      L([a, b], 'rgba(155,132,152,.25)', 2);
      const points = 3 + Math.floor(r() * 4);
      for (let j = 1; j <= points; j++) {
        const t = (j - 0.45) / points,
          x = a[0] + (b[0] - a[0]) * t,
          y = a[1] + (b[1] - a[1]) * t - 4;
        const h = 9 + r() ** 2 * (x > 1000 && x < 1250 ? 33 : 70),
          w = (0.18 + r() * 0.2) * h;
        const tip = [x + (r() - 0.5) * w * 0.7, y + h];
        P(
          [
            [x - w * 0.6, y],
            [x + w * 0.63, y - 5],
            [x + w * 0.28, y + h * 0.52],
            tip,
            [x - w * 0.22, y + h * 0.52]
          ],
          '#4b445a'
        );
        P([[x + w * 0.1, y - 1], [x + w * 0.63, y - 5], [x + w * 0.28, y + h * 0.52], tip], '#685b70');
      }
    }
    // El borde de la bóveda se acerca por la izquierda y el extremo derecho.
    P(
      ridge(
        [
          [-25, 315],
          [63, 267],
          [134, 279],
          [207, 199],
          [319, 207],
          [442, 128],
          [539, 149],
          [667, 100],
          [791, 106],
          [896, 52],
          [997, 45],
          [1010, -8],
          [-25, -8]
        ],
        6
      ),
      '#343246'
    );
    P(
      [
        [1375, -10],
        [1620, -10],
        [1620, 271],
        [1568, 257],
        [1544, 190],
        [1467, 164],
        [1434, 88],
        [1378, 61]
      ],
      '#373447'
    );
    P(
      [
        [1536, -5],
        [1563, 91],
        [1550, 118],
        [1579, 176],
        [1620, 177],
        [1620, -5]
      ],
      '#474054'
    );
    function crystal(x, y, h, w, lean, scheme) {
      const tip = [x + lean, y - h],
        l = [x + lean * 0.72 - w * 0.52, y - h * 0.75],
        c = [x + lean * 0.72 - w * 0.06, y - h * 0.62],
        rt = [x + lean * 0.72 + w * 0.43, y - h * 0.74];
      P([[x - w * 0.43, y], l, tip, rt, [x + w * 0.49, y - 3], [x + w * 0.13, y + 3]], scheme[0]);
      P([[x - w * 0.43, y], l, c, [x - 0.04 * w, y + 2]], scheme[1]);
      P([c, rt, [x + w * 0.49, y - 3], [x - 0.04 * w, y + 2]], scheme[2]);
      P([l, tip, c], scheme[3]);
      P([tip, rt, c], scheme[4]);
      L([l, tip, rt], scheme[5], Math.max(0.8, w * 0.026));
      L([c, [x - 0.04 * w, y - 4]], scheme[5], Math.max(0.6, w * 0.014));
      for (let j = 0; j < 3; j++) {
        const t = 0.15 + j * 0.13 + r() * 0.05,
          px = x + lean * t,
          yy = y - h * t;
        L(
          [
            [px - w * 0.29, yy - 1],
            [px, yy + 3],
            [px + w * 0.27, yy - 4]
          ],
          scheme[5],
          0.65
        );
      }
    }
    const violet = ['#785d99', '#9481b1', '#796893', '#c0add5', '#aa8fc4', 'rgba(219,196,232,.64)'];
    const lilac = ['#937aa3', '#ae94b6', '#8e779e', '#d1b9d3', '#c1a2c4', 'rgba(236,215,226,.67)'];
    function cluster(x, y, h, num, dark = false) {
      const width = h * 0.6;
      glow(
        x,
        y - h * 0.37,
        width * 1.5,
        h * 0.91,
        dark ? 'rgba(173,123,217,.21)' : 'rgba(207,168,236,.27)',
        'rgba(177,139,211,0)'
      );
      for (let i = 0; i < num; i++) {
        const k = num === 1 ? 0 : i / (num - 1) - 0.5,
          height = h * (0.39 + (1 - Math.abs(2 * k)) * 0.6 + r() * 0.16);
        const xx = x + k * width,
          yy = y + (r() - 0.5) * h * 0.055;
        crystal(
          xx,
          yy,
          height,
          height * (0.17 + r() * 0.14),
          k * h * (0.37 + r() * 0.34),
          i % 3 ? violet : lilac
        );
      }
      for (let i = 0; i < num + 1; i++) {
        const xx = x + (r() - 0.5) * width * 1.27;
        rock(xx, y + 3 + r() * 7, h * (0.08 + r() * 0.15), h * (0.026 + r() * 0.05), stairStone);
      }
    }
    cluster(828, 540, 48, 4);
    cluster(1371, 564, 84, 5);
    cluster(506, 554, 55, 4);
    cluster(1320, 622, 51, 4);
    cluster(768, 656, 95, 6, true);
    cluster(1480, 678, 143, 7, true);
    for (let j = 0; j < 48; j++) {
      const x = r() * W,
        y = 687 + r() ** 1.65 * 227;
      if (x > 830 && x < 1180) continue;
      const sz = 4 + r() ** 2 * 40;
      rock(x, y, sz * 1.5, sz * 0.6, stairStone);
    }
    cluster(1530, 874, 147, 6, true);
    cluster(521, 886, 110, 6, true);
    for (let j = 0; j < 68; j++) {
      const x = 520 + r() * 1040,
        y = 148 + r() * 565,
        s = 0.55 + r() ** 3 * 1.6;
      O(x, y, s, s, j % 4 ? 'rgba(217,191,209,.42)' : 'rgba(251,212,153,.73)');
    }
  }

  window.drawRegionArt = function drawRegionArt(ctx, level) {
    if (level !== 1 && level !== 2) return false;
    ctx.save();
    const p = brush(ctx, level === 1 ? 14791 : 68131);
    if (level === 1) lagoon(ctx, p);
    else cavern(ctx, p);
    p.grain();
    ctx.restore();
    return true;
  };
})();
