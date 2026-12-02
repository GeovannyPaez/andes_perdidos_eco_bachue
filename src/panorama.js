/* Panoramas originales dibujados con polígonos, pinceladas y semillas locales. */
(() => {
  'use strict';
  const W = 1600,
    H = 900;
  const themes = [
    {
      sky: ['#25253e', '#71618e', '#bd90a7', '#ebc5b2'],
      far: '#b39ab4',
      ice: '#f0dcdc',
      rock: '#837b9d',
      shadow: '#514f77',
      mid: '#817391',
      near: '#565778',
      pine: '#303d54',
      land: '#384b54',
      grass: '#586b67',
      water: '#b2aabd',
      light: '#f4cd8b'
    },
    {
      sky: ['#182b44', '#43607d', '#9a9ca9', '#e9b9a4'],
      far: '#99a4b4',
      ice: '#e3dadd',
      rock: '#7e8e9e',
      shadow: '#4c657e',
      mid: '#596f80',
      near: '#375865',
      pine: '#263f4a',
      land: '#334f50',
      grass: '#516b63',
      water: '#8cb8b3',
      light: '#e8d79d'
    },
    {
      sky: ['#17172e', '#423552', '#756180', '#b297a6'],
      far: '#84768f',
      ice: '#c8bdd2',
      rock: '#77677e',
      shadow: '#493e60',
      mid: '#65556f',
      near: '#493e5a',
      pine: '#302a42',
      land: '#3b3545',
      grass: '#564d59',
      water: '#92869f',
      light: '#edbb85'
    }
  ];
  const mix = (a, b, t) => {
    const ai = parseInt(a.slice(1), 16),
      bi = parseInt(b.slice(1), 16);
    return (
      'rgb(' +
      [16, 8, 0].map((v) => Math.round(((ai >> v) & 255) * (1 - t) + ((bi >> v) & 255) * t)).join(',') +
      ')'
    );
  };
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  function painter(c, level, portrait = false) {
    const r = random(57321 + level * 254),
      p = themes[level];
    function poly(points, color) {
      c.fillStyle = color;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.closePath();
      c.fill();
    }
    function line(points, color, width = 1) {
      c.strokeStyle = color;
      c.lineWidth = width;
      c.beginPath();
      points.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
      c.stroke();
    }
    function oval(x, y, rx, ry, color, rotation = 0) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, rx, ry, rotation, 0, 2 * Math.PI);
      c.fill();
    }
    function glow(x, y, radius, color) {
      const g = c.createRadialGradient(x, y, 1, x, y, radius);
      g.addColorStop(0, color);
      g.addColorStop(1, 'rgba(250,205,148,0)');
      c.fillStyle = g;
      c.fillRect(x - radius, y - radius, 2 * radius, 2 * radius);
    }
    function rough(a, b, n, noise) {
      const points = [];
      for (let i = 0; i < n; i++) {
        const t = i / n;
        points.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + (i ? (r() - 0.5) * noise : 0)]);
      }
      return points;
    }
    function ridge(points, noise = 12) {
      let path = [];
      for (let i = 1; i < points.length; i++)
        path = path.concat(
          rough(points[i - 1], points[i], Math.max(2, Math.round((points[i][0] - points[i - 1][0]) / 9)), noise)
        );
      path.push(points[points.length - 1]);
      return path;
    }
    function mountain(x, y, wide, height, back = 0) {
      // Sloping buttresses carry rock and ice from each summit down to the moraine.
      const col = back ? mix(p.rock, p.far, 0.51) : p.rock,
        shade = back ? mix(p.shadow, p.far, 0.51) : p.shadow;
      const base = y + height;
      const l = x - wide * 0.53,
        rt = x + wide * 0.47;
      const outline = ridge(
        [
          [l, base],
          [x - wide * 0.38, y + height * 0.67],
          [x - wide * 0.31, y + height * 0.6],
          [x - wide * 0.26, y + height * 0.45],
          [x - wide * 0.2, y + height * 0.42],
          [x - wide * 0.115, y + height * 0.23],
          [x - wide * 0.085, y + height * 0.21],
          [x, y],
          [x + wide * 0.05, y + height * 0.13],
          [x + wide * 0.08, y + height * 0.15],
          [x + wide * 0.17, y + height * 0.39],
          [x + wide * 0.19, y + height * 0.37],
          [x + wide * 0.28, y + height * 0.59],
          [rt, base]
        ],
        height * 0.023
      );
      poly([...outline, [rt, base + 10], [l, base + 10]], col);
      c.save();
      c.beginPath();
      outline.forEach(([a, b], i) => (i ? c.lineTo(a, b) : c.moveTo(a, b)));
      c.closePath();
      c.clip();
      const tip = [x, y - 2];
      for (let i = 0; i < 29; i++) {
        const t = i / 28,
          ex = l + wide * t,
          ey = base + 20;
        const bx = x + (ex - x) * 0.36 + (r() - 0.55) * wide * 0.08,
          by = y + height * (0.32 + r() * 0.13);
        const ridgeEnd = [ex + (r() - 0.5) * 9, ey],
          middle = [bx, by];
        const color = t > 0.5 ? mix(p.shadow, p.rock, r() * 0.57) : mix(p.rock, p.far, r() * 0.37);
        poly(
          [
            tip,
            middle,
            ridgeEnd,
            [ex + wide * 0.075, ey],
            [bx + wide * (0.015 + r() * 0.04), by + height * 0.035]
          ],
          back ? mix(p.far, p.shadow, 0.22 + r() * 0.2) : color
        );
        if (i % 2 === 0) {
          poly([middle, ridgeEnd, [ex + wide * 0.039, ey], [bx + wide * 0.028, by + height * 0.14]], shade);
        }
        if (!back && i % 3 === 0)
          line(
            [middle, [bx + (ex - bx) * 0.37, by + (ey - by) * 0.42], ridgeEnd],
            mix(p.rock, p.shadow, 0.19),
            1.3
          );
      }
      // Broken snow tongues follow the facets, with irregular exposed seams.
      for (let i = 0; i < 20; i++) {
        const t = i / 19,
          ex = l + t * wide;
        const frac = 0.22 + r() * 0.19 + (i % 6 === 0 ? 0.13 : 0);
        const midX = x + (ex - x) * 0.16 + (r() - 0.5) * wide * 0.023,
          midY = y + height * 0.15;
        const endX = x + (ex - x) * frac + (r() - 0.5) * wide * 0.03,
          endY = y + height * frac;
        const ice = t < 0.49 ? mix(p.ice, '#fff0da', r() * 0.42) : mix(p.ice, p.shadow, 0.24 + r() * 0.38);
        const rightX = x + (ex + wide * 0.085 - x) * frac;
        poly(
          [
            tip,
            [midX, midY],
            [endX, endY],
            [endX + wide * 0.015, endY - height * 0.055],
            [rightX, endY + height * 0.016],
            [midX + wide * 0.021, midY - height * 0.024]
          ],
          back ? mix(p.ice, p.far, 0.31) : ice
        );
      }
      // Narrow gullies and belts of scree break up the main triangular faces.
      for (let i = 0; i < 260; i++) {
        const across = r() * 2 - 1,
          depth = 0.19 + r() * 0.76;
        const bx = x + across * wide * 0.51 * depth,
          by = y + height * depth;
        const run = (across * 0.99 + (r() - 0.5) * 0.64) * wide * (0.012 + r() * 0.028),
          drop = height * (0.018 + r() * 0.033);
        poly(
          [
            [bx, by],
            [bx + run * 0.29, by + drop * 0.31],
            [bx + run * 0.6 + 2, by + drop * 0.48],
            [bx + run, by + drop],
            [bx + run * 0.62 - 1, by + drop * 0.65]
          ],
          i % 3 ? 'rgba(40,43,69,.13)' : 'rgba(245,215,214,.23)'
        );
      }
      c.restore();
    }
    function pine(x, y, h, col) {
      const w = h * (0.14 + r() * 0.055),
        lean = (r() - 0.5) * w * 0.45;
      const path = [[x + lean, y - h]];
      for (let i = 1; i < 9; i++) {
        const k = i / 9;
        path.push(
          [x + lean * (1 - k) + w * k * (0.73 + r() * 0.55), y - h * (1 - k) + h * 0.095],
          [x + lean * (1 - k) + w * k * 0.36, y - h * (1 - k) + h * 0.067]
        );
      }
      path.push([x + w * 0.13, y], [x - w * 0.12, y]);
      for (let i = 8; i > 0; i--) {
        const k = i / 9;
        path.push(
          [x + lean * (1 - k) - w * k * 0.4, y - h * (1 - k) + h * 0.05],
          [x + lean * (1 - k) - w * k * (0.7 + r() * 0.56), y - h * (1 - k) + h * 0.087]
        );
      }
      poly(path, col);
    }
    function rock(x, y, w, h, dark) {
      const a = [x - w * 0.54, y - h * 0.27],
        b = [x - w * 0.29, y - h * 0.82],
        d = [x + w * 0.11, y - h],
        e = [x + w * 0.45, y - h * 0.55],
        f = [x + w * 0.53, y - h * 0.1],
        g = [x + w * 0.19, y + h * 0.08],
        j = [x - w * 0.18, y + h * 0.07],
        k = [x + w * 0.02, y - h * 0.48];
      poly([a, b, d, e, f, g, j], dark ? '#363748' : '#535568');
      poly([a, b, d, k, j], dark ? '#4d4e5a' : '#68697b');
      poly([k, d, e, f, g], dark ? '#3c3d4c' : '#545768');
      poly([a, k, j], dark ? '#3f404e' : '#5b5d6e');
      poly([d, e, [x + w * 0.11, y - h * 0.85], b], dark ? '#62606b' : '#85818b');
      for (let i = 0; i < 6; i++) {
        const xx = x + (r() - 0.55) * w * 0.43,
          yy = y - h * (0.17 + r() * 0.48);
        line(
          [
            [xx, yy],
            [xx + w * 0.04, yy - h * 0.05]
          ],
          dark ? '#62606a' : '#777987',
          0.7
        );
      }
    }
    function plant(x, y, h) {
      const k = h / 48;
      c.save();
      c.translate(x, y);
      c.scale(k, k);
      poly(
        [
          [-3, 0],
          [-5, -22],
          [-1, -32],
          [4, -24],
          [3, 0]
        ],
        '#534b4d'
      );
      for (let j = 0; j < 16; j++) {
        const a = -Math.PI * 0.94 + (j / 15) * Math.PI * 0.88 + (r() - 0.5) * 0.18,
          le = 12 + r() * 12;
        const ex = Math.cos(a) * le,
          ey = -20 + Math.sin(a) * le;
        const mid = [ex * 0.48, -20 + (ey + 20) * 0.56];
        poly(
          [
            [0, -17],
            [mid[0] - 1.9, mid[1] - 1],
            [ex, ey],
            [mid[0] + 2.8, mid[1] + 0.8]
          ],
          ['#7f9187', '#9ba798', '#637976', '#b3b4a0'][j % 4]
        );
      }
      for (let i = 0; i < 3; i++) {
        const ox = 5 + i * 2;
        line(
          [
            [0, -19],
            [ox, -39 - i * 2]
          ],
          '#808571',
          1
        );
        oval(ox, -39 - i * 2, 2.1, 1.7, '#d3b26b');
      }
      c.restore();
    }
    function tuft(x, y, h, light = false) {
      const colors = light
        ? ['#788780', '#88928c', '#9a9c8b', '#697977']
        : ['#4f6367', '#5b6b6c', '#697879', '#465762'];
      for (let i = 0; i < 7; i++) {
        const dx = (r() - 0.5) * h * 1.35,
          dy = h * (0.32 + r() * 0.65),
          ww = h * (0.035 + r() * 0.055);
        poly(
          [
            [x - ww, y],
            [x + dx * 0.46 - ww, y - dy * 0.54],
            [x + dx, y - dy],
            [x + dx * 0.59 + ww, y - dy * 0.46],
            [x + ww, y]
          ],
          colors[i % 4]
        );
      }
    }
    function flower(x, y, h, violet = true) {
      const dx = (r() - 0.5) * h * 0.32;
      line(
        [
          [x, y],
          [x + dx * 0.28, y - h * 0.48],
          [x + dx, y - h]
        ],
        '#687d76',
        Math.max(0.65, h * 0.021)
      );
      for (let i = 0; i < 5; i++) {
        const t = 0.62 + i * 0.085,
          xx = x + dx * t + (i % 2 ? 1 : -1) * h * 0.041,
          yy = y - h * t,
          sz = h * (0.068 - i * 0.005);
        poly(
          [
            [xx - sz, yy],
            [xx - sz * 0.28, yy - sz * 1.6],
            [xx + sz, yy - sz * 0.45],
            [xx + sz * 0.48, yy + sz * 0.45]
          ],
          violet ? ['#968ab0', '#b7a0c3', '#d4b4ca'][i % 3] : ['#c9a66c', '#e1be7f', '#f0d4a1'][i % 3]
        );
      }
    }
    function monolith(x, y, w, h, flip = 1) {
      c.save();
      c.translate(x, y);
      c.scale(flip, 1);
      poly(
        [
          [-w * 0.6, 0],
          [-w * 0.44, -h * 0.33],
          [-w * 0.46, -h * 0.85],
          [-w * 0.21, -h],
          [w * 0.22, -h * 0.97],
          [w * 0.46, -h * 0.77],
          [w * 0.51, -h * 0.15],
          [w * 0.67, 0]
        ],
        '#444657'
      );
      poly(
        [
          [-w * 0.46, -h * 0.85],
          [-w * 0.21, -h],
          [w * 0.22, -h * 0.97],
          [w * 0.13, -h * 0.88],
          [-w * 0.24, -h * 0.81]
        ],
        '#8c8792'
      );
      poly(
        [
          [-w * 0.24, -h * 0.81],
          [w * 0.13, -h * 0.88],
          [w * 0.22, -h * 0.1],
          [-w * 0.33, -h * 0.06]
        ],
        '#686677'
      );
      poly(
        [
          [-w * 0.45, -h * 0.85],
          [-w * 0.23, -h * 0.81],
          [-w * 0.32, -h * 0.09],
          [-w * 0.6, 0]
        ],
        '#81808a'
      );
      const cy = -h * 0.51;
      line(
        [
          [-w * 0.22, cy],
          [0, cy - h * 0.13],
          [w * 0.19, cy],
          [0, cy + h * 0.13],
          [-w * 0.22, cy]
        ],
        '#caa779',
        1.8
      );
      line(
        [
          [0, cy - h * 0.065],
          [w * 0.085, cy],
          [0, cy + h * 0.065],
          [-w * 0.085, cy],
          [0, cy - h * 0.065]
        ],
        '#e9c991',
        1.3
      );
      line(
        [
          [0, cy + h * 0.16],
          [0, -h * 0.1]
        ],
        '#ac997c',
        1
      );
      c.restore();
    }
    function portal(x, y, s) {
      c.save();
      c.translate(x, y);
      c.scale(s, s);
      for (let i = 0; i < 4; i++) {
        const w = 86 - i * 7,
          yy = -(i * 5);
        poly(
          [
            [-w, yy],
            [-w + 12, yy - 5],
            [w - 11, yy - 7],
            [w, yy - 2],
            [w - 4, yy + 2],
            [-w + 3, yy + 4]
          ],
          ['#54515e', '#696371', '#827984', '#908591'][i]
        );
      }
      monolith(-53, -17, 34, 116, 1);
      monolith(52, -18, 34, 121, -1);
      poly(
        [
          [-77, -124],
          [-68, -145],
          [-40, -149],
          [-23, -146],
          [24, -151],
          [62, -150],
          [77, -140],
          [70, -125],
          [30, -120],
          [-19, -122]
        ],
        '#716c7a'
      );
      poly(
        [
          [-77, -124],
          [-68, -145],
          [-40, -149],
          [-24, -145],
          [24, -151],
          [62, -150],
          [69, -144],
          [23, -144],
          [-23, -139],
          [-60, -139]
        ],
        '#a49aa2'
      );
      poly(
        [
          [-21, -140],
          [0, -152],
          [19, -142],
          [15, -129],
          [0, -121],
          [-19, -129]
        ],
        '#8e8081'
      );
      line(
        [
          [-60, -131],
          [-30, -132],
          [-22, -137],
          [-16, -135]
        ],
        '#d7b483',
        1.8
      );
      line(
        [
          [23, -136],
          [33, -133],
          [61, -136]
        ],
        '#d7b483',
        1.8
      );
      for (let k = -3; k <= 3; k++) {
        const xx = k * 8;
        line(
          [
            [xx - 2, -134],
            [xx, -137],
            [xx + 2, -134],
            [xx, -131],
            [xx - 2, -134]
          ],
          '#c5a77f',
          0.8
        );
      }
      glow(0, -75, 62, 'rgba(246,197,117,.38)');
      c.save();
      c.shadowColor = '#ffc96c';
      c.shadowBlur = 12;
      line(
        [
          [0, -113],
          [24, -77],
          [0, -42],
          [-24, -77],
          [0, -113]
        ],
        '#f2cc83',
        3.2
      );
      line(
        [
          [0, -102],
          [17, -77],
          [0, -53],
          [-17, -77],
          [0, -102]
        ],
        '#efd69d',
        1.5
      );
      poly(
        [
          [0, -85],
          [5, -77],
          [0, -68],
          [-5, -77]
        ],
        '#fff0ba'
      );
      c.restore();
      c.restore();
    }
    const sky = c.createLinearGradient(0, 0, 0, 560);
    p.sky.forEach((value, i) => sky.addColorStop([0, 0.42, 0.75, 1][i], value));
    c.fillStyle = sky;
    c.fillRect(0, 0, W, H);
    const halo = c.createRadialGradient(1050, 330, 15, 1050, 330, 720);
    halo.addColorStop(0, 'rgba(248,172,169,.17)');
    halo.addColorStop(1, 'rgba(250,170,150,0)');
    c.fillStyle = halo;
    c.fillRect(0, 0, W, 680);
    for (let i = 0; i < 235; i++) {
      const x = r() * W,
        y = r() * 410,
        rr = 0.35 + r() ** 3 * 1.3;
      oval(x, y, rr, rr, 'rgba(245,226,207,' + (0.2 + r() * 0.54) * (1 - y / 520) + ')');
    }
    [
      [696, 99],
      [1281, 77],
      [1094, 119],
      [875, 71],
      [477, 177],
      [1430, 197]
    ].forEach(([x, y]) => {
      poly(
        [
          [x, y - 4],
          [x + 0.7, y - 0.7],
          [x + 3.4, y],
          [x + 0.7, y + 0.7],
          [x, y + 4],
          [x - 0.7, y + 0.7],
          [x - 3.4, y],
          [x - 0.7, y - 0.7]
        ],
        '#dfd2cf'
      );
    });
    // Dry-brush ribbons of cloud, deliberately separated from the mountain ridges.
    for (let i = 0; i < 68; i++) {
      const x = r() * 1850 - 150,
        y = 68 + r() * 265,
        w = 22 + r() ** 2 * 205,
        h = 1 + r() ** 2 * 9;
      poly(
        [
          [x, y],
          [x + w * 0.26, y - h * 0.63],
          [x + w * 0.48, y - h],
          [x + w * 0.73, y - h * 0.62],
          [x + w, y - h * 0.05],
          [x + w * 0.49, y + h * 0.17]
        ],
        'rgba(242,199,203,' + (0.025 + r() * 0.08) + ')'
      );
    }
    const mx = 1227,
      my = 157,
      mr = 31;
    glow(mx, my, 110, 'rgba(250,215,177,.27)');
    oval(mx, my, mr, mr, '#eedecc');
    c.save();
    c.beginPath();
    c.arc(mx, my, mr, 0, Math.PI * 2);
    c.clip();
    for (let i = 0; i < 56; i++)
      oval(
        mx + (r() - 0.5) * mr * 2,
        my + (r() - 0.5) * mr * 2,
        1 + r() * 5,
        1 + r() * 4,
        'rgba(181,159,162,.085)'
      );
    c.restore();
    const far = ridge(
      [
        [-30, 380],
        [80, 295],
        [170, 351],
        [260, 270],
        [375, 331],
        [480, 248],
        [590, 306],
        [710, 233],
        [784, 293],
        [908, 210],
        [1000, 292],
        [1110, 238],
        [1250, 310],
        [1400, 231],
        [1520, 276],
        [1640, 217]
      ],
      13
    );
    poly([...far, [1640, 580], [-30, 580]], p.far);
    mountain(475, 265, 820, 322, 1);
    mountain(1090, 256, 640, 275, 1);
    mountain(1517, 209, 590, 304, 1);
    mountain(830, 177, 772, 397);
    mountain(1070, 282, 530, 259);
    mountain(1490, 252, 639, 276);
    const foothill = ridge(
      [
        [-20, 414],
        [110, 387],
        [230, 420],
        [300, 384],
        [430, 437],
        [560, 391],
        [653, 420],
        [749, 393],
        [832, 428],
        [932, 403],
        [1040, 435],
        [1160, 396],
        [1270, 407],
        [1390, 351],
        [1500, 370],
        [1640, 321]
      ],
      5
    );
    poly([...foothill, [1640, 620], [-20, 620]], p.mid);
    const mist = c.createLinearGradient(0, 395, 0, 535);
    mist.addColorStop(0, 'rgba(202,171,184,0)');
    mist.addColorStop(1, 'rgba(216,187,188,.60)');
    c.fillStyle = mist;
    c.fillRect(0, 395, W, 140);
    const distantShore = ridge(
      [
        [-20, 457],
        [95, 445],
        [247, 463],
        [392, 442],
        [520, 465],
        [655, 452],
        [752, 465],
        [865, 451],
        [952, 463],
        [1092, 447],
        [1235, 456],
        [1331, 427],
        [1456, 442],
        [1620, 408]
      ],
      4
    );
    poly([...distantShore, [1620, 525], [-20, 525]], '#91859e');
    for (let i = 0; i < 68; i++) {
      const x = r() * W,
        y = 468 + r() * 28;
      poly(
        [
          [x, y],
          [x + 10, y - 1],
          [x + 41 + r() * 98, y + 0.2],
          [x + 27, y + 1.4]
        ],
        'rgba(221,193,199,.14)'
      );
    }
    const lake = c.createLinearGradient(0, 475, 0, 626);
    lake.addColorStop(0, p.water);
    lake.addColorStop(1, p.near);
    c.fillStyle = lake;
    c.fillRect(0, 485, W, 165);
    for (let i = 0; i < 185; i++) {
      const x = r() * W,
        y = 480 + r() * 142;
      line(
        [
          [x, y],
          [x + 6 + r() * 50, y]
        ],
        'rgba(229,211,207,' + (0.12 + r() * 0.22) + ')',
        0.7 + r()
      );
    }
    function woods(start, end, steps, fn, color, tree, base) {
      const pts = [];
      for (let i = 0; i <= steps; i++) {
        const x = start + (i / steps) * (end - start),
          y = fn(x);
        pts.push([x, y]);
      }
      poly([...pts, [end, base], [start, base]], color);
      for (let x = start; x < end; x += tree * (0.1 + r() * 0.17)) {
        const y = fn(x);
        pine(x, y + 2, tree * (0.3 + r() * 0.73), color);
      }
    }
    woods(-90, 1020, 80, (x) => 425 + x * 0.094 + Math.sin(x / 80) * 10, p.near, 19, 556);
    woods(
      920,
      1670,
      75,
      (x) => 533 - (x - 920) * 0.205 + Math.sin(x / 88) * 11,
      mix(p.near, p.pine, 0.15),
      21,
      555
    );
    woods(-70, 900, 90, (x) => 458 + x * 0.108 + Math.sin(x / 100) * 19, mix(p.near, p.pine, 0.42), 37, 592);
    woods(1110, 1670, 80, (x) => 549 - (x - 1110) * 0.245 + Math.sin(x / 74) * 12, p.pine, 44, 640);
    // Air between the nearest terraces makes their edges readable in silhouette.
    const meadow = (x) =>
      584 - 45 * Math.exp(-((x - 1280) ** 2) / 78000) + 12 * Math.sin(x / 160) + 5 * Math.cos(x / 61);
    const ground = [];
    for (let x = -15; x <= 1620; x += 12) ground.push([x, meadow(x) + r() * 4]);
    poly([...ground, [1620, 920], [-15, 920]], p.land);
    const meadowGrad = c.createLinearGradient(0, 514, 0, 870);
    meadowGrad.addColorStop(0, 'rgba(177,170,154,.43)');
    meadowGrad.addColorStop(0.44, 'rgba(87,99,107,.10)');
    meadowGrad.addColorStop(1, 'rgba(30,32,47,.5)');
    c.fillStyle = meadowGrad;
    c.fill();
    for (let i = 0; i < 1650; i++) {
      const x = r() * W,
        y = meadow(x) + r() ** 1.8 * 325,
        scale = (y - 490) / 200;
      const ln = (2 + r() * 10) * scale;
      poly(
        [
          [x, y],
          [x + ln * 0.5, y - ln * 0.22],
          [x + ln * 1.7, y - ln * 0.18],
          [x + ln * 0.8, y + ln * 0.1]
        ],
        i % 4 === 0 ? 'rgba(174,160,157,.21)' : 'rgba(111,126,120,.21)'
      );
    }
    for (let i = 0; i < 600; i++) {
      const x = r() * W,
        y = meadow(x) + r() ** 1.6 * 230;
      if (Math.sin(x / 38 + Math.sin(y / 12) * 2) > 0.18)
        tuft(x, y, (y - 500) * (0.014 + r() * 0.022), i % 5 === 0);
    }
    // A well-worn mountain footpath curls towards the standing stones.
    const path = [
      [1251, 535, 2],
      [1211, 552, 5],
      [1183, 567, 8],
      [1207, 580, 10],
      [1259, 590, 11],
      [1248, 608, 15],
      [1175, 625, 24],
      [1113, 651, 32],
      [1124, 675, 40],
      [1190, 704, 48],
      [1199, 748, 62],
      [1117, 790, 81],
      [970, 842, 105],
      [908, 925, 144]
    ];
    const bank = path.map(([x, y, w]) => [x - w, y]);
    const other = path.map(([x, y, w]) => [x + w, y]).reverse();
    poly([...bank, ...other], level === 1 ? '#6b7474' : '#787077');
    for (let i = 1; i < path.length; i++) {
      const [a, b, wa] = path[i - 1],
        [x, y, wb] = path[i];
      for (let j = 0; j < 24; j++) {
        const t = r(),
          ww = wa * (1 - t) + wb * t,
          xx = a + (x - a) * t + (r() - 0.5) * ww * 1.68,
          yy = b + (y - b) * t;
        poly(
          [
            [xx, yy],
            [xx + ww * 0.08, yy - ww * 0.018],
            [xx + ww * (0.11 + r() * 0.1), yy],
            [xx + ww * 0.04, yy + ww * 0.013]
          ],
          r() > 0.48 ? 'rgba(219,190,170,.26)' : 'rgba(62,62,75,.26)'
        );
      }
    }
    if (level === 1) {
      woods(1327, 1650, 60, (x) => 549 - (x - 1327) * 0.15, p.pine, 32, 610);
    }
    portal(portrait ? 1208 : 1257, 537, portrait ? 0.84 : 1);
    monolith(1122, 554, 26, 57);
    monolith(1368, 533, 29, 72, -1);
    rock(1338, 541, 51, 24, false);
    for (let i = 0; i < 60; i++) {
      const x = r() * W,
        y = meadow(x) + 7 + r() * 111;
      if (Math.abs(x - 1226) < 63) continue;
      const sz = (y - 487) * (0.034 + r() * 0.085);
      rock(x, y, sz * 1.8, sz * 0.75, false);
    }
    for (let i = 0; i < 115; i++) {
      const x = r() * W,
        y = meadow(x) + r() * 150;
      if (Math.abs(x - 1220) < 65) continue;
      plant(x, y, 5 + (y - 505) * 0.1);
    }
    for (let i = 0; i < 24; i++) {
      const x = 310 + r() * 1280,
        y = meadow(x) + 10 + r() * 123;
      if (Math.abs(x - 1212) < 63) continue;
      for (let j = 0; j < 11; j++)
        flower(x + (r() - 0.5) * 57, y + (r() - 0.5) * 13, 3 + (y - 504) * (0.024 + r() * 0.055), i % 5 !== 0);
    }
    const ledge = ridge(
      [
        [-40, 651],
        [97, 625],
        [198, 643],
        [335, 637],
        [485, 705],
        [609, 693],
        [768, 736],
        [850, 727],
        [947, 755],
        [1010, 748],
        [1100, 773],
        [1170, 781],
        [1235, 811],
        [1360, 779],
        [1494, 761],
        [1640, 750]
      ],
      8
    );
    poly([...ledge, [1640, 930], [-40, 930]], '#383b49');
    const shelf = c.createLinearGradient(0, 660, 0, 900);
    shelf.addColorStop(0, 'rgba(134,132,126,.32)');
    shelf.addColorStop(1, 'rgba(40,42,54,.86)');
    c.fillStyle = shelf;
    c.fill();
    for (let i = 0; i < 415; i++) {
      const x = r() * W,
        y = 808 + r() * 124,
        l = 8 + r() ** 2 * 55;
      poly(
        [
          [x, y],
          [x + l * 0.34, y - l * 0.07],
          [x + l, y - l * 0.13],
          [x + l * 0.76, y + l * 0.04]
        ],
        r() > 0.5 ? '#464956' : '#414450'
      );
    }
    for (let i = 0; i < 24; i++) {
      const x = r() * W,
        y = 794 + r() * 110;
      if (Math.abs(x - 1006) < 113) continue;
      const s = 5 + r() ** 2 * 50;
      rock(x, y, s * 1.6, s * 0.61, true);
    }
    // The outer forest frames the view without obscuring the distant temple.
    for (let i = 0; i < 11; i++) {
      const x = 29 + i * 24 + r() * 16;
      pine(x, 626 + Math.sin(x / 50) * 14, 58 + r() * 99, mix('#303246', '#45455b', r() * 0.54));
    }
    for (let i = 0; i < 18; i++) {
      const x = 1385 + i * 15 + r() * 16;
      pine(
        x,
        611 + (x - 1385) * 0.08,
        30 + (x - 1385) * 0.53 + r() * 55,
        mix('#293847', '#53576b', r() * 0.59)
      );
    }
    rock(949, 767, 91, 23, true);
    rock(1068, 780, 91, 24, true);
    traveller(c, portrait ? 1152 : 1010, portrait ? 779 : 771, 1.24, poly, line, oval, glow);
    for (let i = 0; i < 118; i++) {
      const x = r() * W,
        y = 781 + r() * 144;
      if (x > 918 && x < 1100 && y < 817) continue;
      const len = 7 + r() * 21;
      for (let j = 0; j < 4; j++) {
        const bx = x + (r() - 0.5) * len,
          by = y - len * (0.4 + r());
        poly(
          [
            [x - 1.6, y],
            [bx, by],
            [x + 1.7, y]
          ],
          ['#555964', '#65696d', '#757a78', '#444b58'][j]
        );
      }
      if (r() < 0.59) {
        const tip = y - len;
        line(
          [
            [x, y],
            [x - 1, tip]
          ],
          '#787c77',
          0.9
        );
        for (let j = 0; j < 4; j++) {
          oval(
            x - 1 + (j % 2 ? 2 : -1.5),
            tip - j * 2,
            1.4 + j * 0.11,
            1.3,
            ['#ae9bc0', '#958ca9', '#c2a7b9'][j % 3]
          );
        }
      }
    }
    [
      [1330, 817, 43],
      [1408, 831, 63],
      [1508, 792, 52],
      [1528, 847, 70],
      [1287, 795, 29],
      [1150, 850, 41],
      [821, 798, 32],
      [162, 702, 31],
      [593, 779, 41],
      [275, 812, 63],
      [769, 845, 55]
    ].forEach(([x, y, h]) => plant(x, y, h));
    const patches = [
      [735, 810, 1],
      [862, 789, 0.7],
      [1093, 802, 0.65],
      [1258, 820, 0.9],
      [1424, 774, 0.81],
      [1531, 800, 1.2],
      [577, 759, 0.83],
      [713, 859, 1.43],
      [1172, 869, 1.51],
      [1330, 872, 1.23],
      [1510, 905, 1.78],
      [262, 780, 1.2],
      [430, 822, 1.3]
    ];
    for (const [x, y, scale] of patches) {
      for (let j = 0; j < 31; j++) {
        const xx = x + (r() - 0.5) * 97 * scale,
          yy = y + (r() - 0.5) * 23 * scale;
        tuft(xx, yy, (7 + r() * 15) * scale, j % 3 === 0);
        if (j % 2 === 0) flower(xx + 4, yy, (13 + r() * 22) * scale, j % 6 !== 0);
      }
    }
    rock(1547, 858, 141, 63, true);
    rock(750, 853, 91, 33, true);
    // Subtle printed grain unifies the planes of color.
    for (let i = 0; i < 29000; i++) {
      c.fillStyle = i % 2 ? 'rgba(253,232,215,.035)' : 'rgba(19,18,44,.035)';
      c.fillRect(r() * W, r() * H, 0.7 + r() * 1.6, 0.6 + r() * 0.7);
    }
  }
  function traveller(c, x, y, s, P, L, O, G) {
    c.save();
    c.translate(x, y);
    c.scale(s, s);
    O(1, -2, 40, 5, 'rgba(19,23,33,.4)');
    // Dark leather boots, gaiters and trousers; the travelling cloak catches the last light.
    P(
      [
        [-17, -57],
        [-1, -56],
        [-4, -26],
        [-8, -7],
        [-20, -7],
        [-18, -28]
      ],
      '#343944'
    );
    P(
      [
        [2, -56],
        [18, -55],
        [22, -30],
        [20, -7],
        [9, -6],
        [7, -28]
      ],
      '#424753'
    );
    P(
      [
        [-17, -34],
        [-6, -35],
        [-10, -13],
        [-20, -12]
      ],
      '#4f5057'
    );
    P(
      [
        [10, -35],
        [23, -35],
        [21, -13],
        [11, -12]
      ],
      '#53555c'
    );
    P(
      [
        [-20, -18],
        [-8, -17],
        [-9, -5],
        [-8, -1],
        [-27, 0],
        [-28, -4],
        [-22, -8]
      ],
      '#382e35'
    );
    P(
      [
        [10, -17],
        [22, -18],
        [22, -7],
        [27, -4],
        [27, 0],
        [10, 0]
      ],
      '#352d36'
    );
    L(
      [
        [-25, -2],
        [-10, -2]
      ],
      '#8c7560',
      1.4
    );
    L(
      [
        [11, -2],
        [25, -2]
      ],
      '#8c7560',
      1.4
    );
    P(
      [
        [16, -113],
        [28, -110],
        [37, -97],
        [44, -86],
        [39, -81],
        [26, -90],
        [15, -98]
      ],
      '#784940'
    );
    P(
      [
        [34, -95],
        [42, -94],
        [47, -87],
        [46, -82],
        [42, -81],
        [37, -86]
      ],
      '#b68665'
    );
    // Hinged lantern with brass wire, frosted panes and a flame.
    L(
      [
        [43, -84],
        [46, -79],
        [49, -74],
        [40, -74],
        [42, -80],
        [43, -84]
      ],
      '#a69070',
      1.2
    );
    G(45, -63, 31, 'rgba(255,200,103,.48)');
    P(
      [
        [37, -74],
        [52, -74],
        [54, -70],
        [36, -70]
      ],
      '#694e37'
    );
    P(
      [
        [38, -69],
        [51, -69],
        [50, -57],
        [39, -56]
      ],
      '#eeb962'
    );
    P(
      [
        [40, -67],
        [46, -68],
        [46, -58],
        [41, -59]
      ],
      '#ffe3a0'
    );
    L(
      [
        [48, -69],
        [47, -56]
      ],
      '#80664b',
      1.3
    );
    P(
      [
        [37, -57],
        [52, -58],
        [52, -55],
        [38, -53]
      ],
      '#756044'
    );
    P(
      [
        [-4, -139],
        [-17, -133],
        [-26, -125],
        [-27, -110],
        [-33, -83],
        [-29, -72],
        [-19, -70],
        [-20, -61],
        [-8, -64],
        [0, -60],
        [14, -65],
        [24, -62],
        [29, -68],
        [37, -75],
        [29, -96],
        [29, -116],
        [19, -131],
        [5, -137]
      ],
      '#a55e48'
    );
    P(
      [
        [-15, -131],
        [-27, -117],
        [-34, -78],
        [-23, -70],
        [-15, -88],
        [-13, -113]
      ],
      '#774957'
    );
    P(
      [
        [4, -133],
        [16, -130],
        [28, -116],
        [28, -104],
        [36, -76],
        [26, -69],
        [19, -98]
      ],
      '#ca7c52'
    );
    P(
      [
        [-8, -130],
        [9, -132],
        [17, -102],
        [25, -69],
        [11, -67],
        [5, -92]
      ],
      '#bf6d4d'
    );
    P(
      [
        [-28, -88],
        [-18, -83],
        [-7, -79],
        [6, -80],
        [22, -82],
        [34, -88],
        [35, -81],
        [21, -75],
        [5, -73],
        [-8, -73],
        [-21, -76],
        [-30, -82]
      ],
      '#c8a06c'
    );
    L(
      [
        [-29, -83],
        [-17, -77],
        [0, -73],
        [18, -75],
        [35, -81]
      ],
      '#684b46',
      1.6
    );
    for (let i = 0; i < 12; i++) {
      const xx = -25 + i * 5,
        yy = -83 + 9 * Math.sin(((i + 0.7) / 13) * Math.PI);
      L(
        [
          [xx, yy - 2],
          [xx + 2, yy],
          [xx + 4, yy - 2]
        ],
        '#795447',
        1.3
      );
    }
    for (let i = 0; i < 18; i++) {
      const xx = -28 + i * 3.5,
        yy = -70 + 5 * Math.sin((i / 17) * Math.PI) - Math.max(0, (i - 13) * 1.3);
      L(
        [
          [xx, yy],
          [xx - 0.7, yy + 3 + ravel(i)]
        ],
        '#ae7657',
        1.2
      );
    }
    // Shoulder satchel and map roll.
    P(
      [
        [-24, -121],
        [-18, -125],
        [18, -76],
        [17, -69],
        [12, -69]
      ],
      '#57463e'
    );
    L(
      [
        [-21, -123],
        [16, -72]
      ],
      '#b28e69',
      1.4
    );
    P(
      [
        [9, -83],
        [23, -86],
        [30, -80],
        [31, -62],
        [13, -58],
        [8, -64]
      ],
      '#55423b'
    );
    P(
      [
        [10, -83],
        [23, -86],
        [29, -81],
        [28, -74],
        [13, -71]
      ],
      '#8c694a'
    );
    L(
      [
        [14, -70],
        [28, -73],
        [29, -63],
        [15, -60]
      ],
      '#a88762',
      1
    );
    P(
      [
        [19, -74],
        [22, -74],
        [22, -70],
        [19, -70]
      ],
      '#d4b176'
    );
    P(
      [
        [-21, -137],
        [-10, -145],
        [8, -143],
        [18, -133],
        [14, -126],
        [-2, -124],
        [-16, -129]
      ],
      '#975743'
    );
    P(
      [
        [-14, -143],
        [-15, -153],
        [-12, -164],
        [-6, -171],
        [3, -173],
        [12, -168],
        [15, -157],
        [12, -146],
        [7, -138]
      ],
      '#302d38'
    );
    P(
      [
        [0, -172],
        [7, -172],
        [14, -165],
        [16, -156],
        [13, -148],
        [8, -143],
        [7, -156]
      ],
      '#453d45'
    );
    P(
      [
        [12, -153],
        [17, -153],
        [16, -146],
        [12, -144]
      ],
      '#bb8a6e'
    );
    P(
      [
        [-14, -154],
        [-20, -146],
        [-19, -140],
        [-22, -134],
        [-18, -127],
        [-21, -121],
        [-18, -114],
        [-14, -115],
        [-11, -122],
        [-12, -130],
        [-9, -134],
        [-11, -143],
        [-8, -150]
      ],
      '#322f37'
    );
    L(
      [
        [-18, -126],
        [-12, -125]
      ],
      '#ba966c',
      2
    );
    L(
      [
        [-17, -120],
        [-15, -115]
      ],
      '#6e5a51',
      1.4
    );
    // Headband and wind-tucked scarf.
    L(
      [
        [-13, -157],
        [-5, -159],
        [6, -160],
        [14, -158]
      ],
      '#b27958',
      2.6
    );
    L(
      [
        [-12, -158],
        [-4, -160],
        [6, -161],
        [13, -159]
      ],
      '#d2a06b',
      1
    );
    P(
      [
        [-12, -142],
        [-2, -138],
        [9, -141],
        [14, -136],
        [9, -131],
        [-5, -129],
        [-17, -134]
      ],
      '#b5694e'
    );
    P(
      [
        [-14, -137],
        [-27, -137],
        [-33, -132],
        [-43, -133],
        [-34, -128],
        [-26, -127],
        [-17, -132]
      ],
      '#b66b54'
    );
    c.restore();
  }
  function ravel(i) {
    return ((i * 7) % 5) * 0.5;
  }
  class AndesPanorama {
    constructor(canvas) {
      this.canvas = canvas;
      this.cache = new Map();
      this.level = 0;
      this.last = -1;
      this.transition = 0;
      this.previous = null;
    }
    set(index) {
      if (index === this.level) return;
      this.previous = this.current;
      this.level = index;
      this.transitionStart = performance.now();
      this.transition = 1;
      this.last = -1;
    }
    render(time, reduced = false) {
      const canvas = this.canvas,
        w = canvas.clientWidth,
        h = canvas.clientHeight;
      if (!w || !h) return;
      const portrait = w / h < 0.9,
        layout = this.level === 0 && portrait ? '0-vertical' : this.level;
      if (!this.cache.has(layout)) {
        const picture = document.createElement('canvas');
        picture.width = W;
        picture.height = H;
        const ctx = picture.getContext('2d');
        if (this.level > 0) window.drawRegionArt(ctx, this.level);
        else painter(ctx, this.level, portrait);
        this.cache.set(layout, picture);
      }
      const dpi = Math.min(1.5, window.devicePixelRatio || 1);
      if (canvas.width !== Math.round(w * dpi) || canvas.height !== Math.round(h * dpi)) {
        canvas.width = Math.round(w * dpi);
        canvas.height = Math.round(h * dpi);
        this.last = -1;
      }
      if (this.last >= 0 && time - this.last < 1 / (reduced ? 4 : 24)) return;
      this.last = time;
      const ctx = canvas.getContext('2d'),
        scale = Math.max(w / W, h / H),
        ox = (w - W * scale) * (portrait ? 0.722 : 0.55),
        oy = (h - H * scale) * 0.57;
      ctx.setTransform(dpi * scale, 0, 0, dpi * scale, ox * dpi, oy * dpi);
      this.current = this.cache.get(layout);
      ctx.drawImage(this.current, 0, 0);
      if (this.transition && this.previous) {
        this.transition = reduced ? 0 : Math.max(0, 1 - (performance.now() - this.transitionStart) / 380);
        ctx.globalAlpha = this.transition;
        ctx.drawImage(this.previous, 0, 0);
        ctx.globalAlpha = 1;
      }
      for (let i = 0; i < 38; i++) {
        const now = reduced ? 0 : time;
        const xx = 565 + ((i * 137) % 1030) + Math.sin(now * 0.22 + i * 2.3) * 11,
          yy = 478 + ((i * 53) % 341) + Math.cos(now * 0.36 + i) * 5;
        const a = 0.12 + (1 + Math.sin(now * 0.9 + i * 3.2)) * 0.27,
          rr = 0.8 + (i % 4) * 0.28;
        ctx.fillStyle = 'rgba(245,207,130,' + a + ')';
        ctx.beginPath();
        ctx.arc(xx, yy, rr, 0, 6.3);
        ctx.fill();
      }
    }
  }
  window.AndesPanorama = AndesPanorama;
})();
