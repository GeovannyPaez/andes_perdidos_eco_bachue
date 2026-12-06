/* Navegación en el plano X/Z. El norte del mapa corresponde a -Z. */
(() => {
  'use strict';
  const TAU = 2 * Math.PI;
  const clamp = (n, min, max) => Math.max(min, Math.min(max, n));
  const distance = (a, b) => Math.hypot(b.x - a.x, b.z - a.z);
  function wrap(angle) {
    return ((((angle + Math.PI) % TAU) + TAU) % TAU) - Math.PI;
  }
  function screenMovement(dx, dz, yaw) {
    return { dx: dx * Math.cos(yaw) - dz * Math.sin(yaw), dz: dx * Math.sin(yaw) + dz * Math.cos(yaw) };
  }
  function controls(canvas, pad, active) {
    const stick = pad.firstElementChild;
    const input = { yaw: 0, run: false, sprint: false, x: 0, z: 0, reset };
    let finger = null,
      drag = null,
      previousX = 0;
    function reset() {
      finger = drag = null;
      input.x = input.z = 0;
      input.sprint = false;
      stick.style.transform = '';
      pad.classList.remove('sprinting');
    }
    function steer(e) {
      if (e.pointerId !== finger) return;
      const r = pad.getBoundingClientRect(),
        radius = r.width * 0.34;
      const x = (e.clientX - r.left - r.width / 2) / radius;
      const z = (e.clientY - r.top - r.height / 2) / radius;
      const length = Math.hypot(x, z);
      const strength = clamp((length - 0.12) / 0.88, 0, 1);
      input.x = (x / (length || 1)) * strength;
      input.z = (z / (length || 1)) * strength;
      input.sprint = length >= 0.92;
      pad.classList.toggle('sprinting', input.sprint);
      stick.style.transform = 'translate(' + input.x * radius + 'px,' + input.z * radius + 'px)';
    }
    pad.onpointerdown = (e) => {
      if (!active() || finger !== null) return;
      e.preventDefault();
      finger = e.pointerId;
      pad.setPointerCapture(finger);
      steer(e);
    };
    pad.onpointermove = steer;
    pad.onpointerup =
      pad.onpointercancel =
      pad.onlostpointercapture =
        (e) => {
          if (e.pointerId !== finger) return;
          finger = null;
          input.sprint = false;
          input.x = input.z = 0;
          stick.style.transform = '';
          pad.classList.remove('sprinting');
        };
    canvas.onpointerdown = (e) => {
      if (!active() || drag !== null || e.button !== 0) return;
      drag = e.pointerId;
      previousX = e.clientX;
      canvas.setPointerCapture(drag);
    };
    canvas.onpointermove = (e) => {
      if (e.pointerId !== drag || !active()) return;
      input.yaw = wrap(input.yaw - (e.clientX - previousX) * (e.pointerType === 'mouse' ? 0.008 : 0.011));
      previousX = e.clientX;
    };
    canvas.onpointerup =
      canvas.onpointercancel =
      canvas.onlostpointercapture =
        (e) => {
          if (e.pointerId === drag) drag = null;
        };
    return input;
  }

  // Los obstáculos proceden de la simulación, incluidos los bloques que mueve Aruna.
  function findRoute(s, target, terrainAt) {
    if (!target) return [];
    const b = s.bounds,
      spacing = 1.25;
    const start = { x: s.x, z: s.z };
    const targetIsStone = target.type === 'stone' || target.id === 'east' || target.id === 'stoneBank';
    const margin = 0.32;
    const terrainMargin = [
      [0, 0],
      [-margin, -margin],
      [-margin, margin],
      [margin, -margin],
      [margin, margin]
    ];
    const tested = new Map();
    function walkable(x, z) {
      if (x < b.minX || x > b.maxX || z < b.minZ || z > b.maxZ) return false;
      if (s.level === 3 && !s.flags.seal && z < -42.5) return false;
      if (s.level === 3 && s.flags.summon && !s.flags.waves && (z > -63 || Math.hypot(x, z + 85) > 30))
        return false;
      if (s.level === 1 || s.level === 2) {
        for (const [dx, dz] of terrainMargin) {
          const terrain = terrainAt(s, x + dx, z + dz);
          if (terrain === 'water' || terrain === 'chasm') return false;
        }
      }
      return !s.collision.some((c) => (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + 0.21) ** 2);
    }
    function open(x, z) {
      const id = Math.round(x * 100) * 20000 + Math.round(z * 100);
      if (!tested.has(id)) tested.set(id, walkable(x, z));
      return tested.get(id);
    }
    function segment(a, p) {
      const length = distance(a, p),
        count = Math.max(1, Math.ceil(length / 0.47));
      for (let i = 1; i <= count; i++) {
        const f = i / count;
        if (!open(a.x + (p.x - a.x) * f, a.z + (p.z - a.z) * f)) return false;
      }
      return true;
    }
    function canLand(a) {
      // La luz llega hasta el lugar de aterrizaje incluso cuando hay que saltar.
      if (
        s.level === 2 &&
        targetIsStone &&
        target.id !== s.sunkenStone &&
        distance(a, target) < 5.7 &&
        (target.type === 'stone' || terrainAt(s, a.x, a.z) === 'stone')
      )
        return true;
      return segment(a, target);
    }
    function finish(path) {
      let first = 0;
      const result = [path[0]];
      while (first < path.length - 1) {
        let last = first + 1;
        while (last + 1 < path.length && segment(path[first], path[last + 1])) last++;
        result.push(path[last]);
        first = last;
      }
      return result;
    }
    if (canLand(start)) return [start, target];
    const solid = s.collision.find((c) => c.id === target.id);
    const span = distance(start, target);
    if (solid && span > 0) {
      const radius = Math.min(span, solid.r + 0.48);
      const approach = {
        x: target.x + ((start.x - target.x) * radius) / span,
        z: target.z + ((start.z - target.z) * radius) / span
      };
      if (segment(start, approach)) return [start, approach];
    }
    const first = { ...start, i: 0, j: 0, cost: 0, rank: distance(start, target), parent: null };
    const queue = [first],
      costs = new Map([['0,0', 0]]);
    const directions = [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
      [1, 1],
      [-1, 1],
      [1, -1],
      [-1, -1]
    ];
    let closest = first;
    while (queue.length) {
      let best = 0;
      for (let k = 1; k < queue.length; k++) if (queue[k].rank < queue[best].rank) best = k;
      const here = queue[best];
      queue[best] = queue[queue.length - 1];
      queue.pop();
      if (here.cost > costs.get(here.i + ',' + here.j)) continue;
      const remaining = distance(here, target);
      if (remaining < distance(closest, target)) closest = here;
      if ((remaining < 6 && canLand(here)) || (remaining <= 2.05 && target.type !== 'stone')) {
        const path = [];
        for (let n = here; n; n = n.parent) path.push(n);
        path.reverse();
        if (canLand(here)) path.push(target);
        return finish(path);
      }
      for (const [di, dj] of directions) {
        const i = here.i + di,
          j = here.j + dj,
          id = i + ',' + j;
        const cost = here.cost + spacing * (di && dj ? Math.SQRT2 : 1);
        if (cost >= (costs.get(id) ?? Infinity) - 0.00001) continue;
        const p = { x: start.x + i * spacing, z: start.z + j * spacing };
        if (!segment(here, p)) continue;
        costs.set(id, cost);
        queue.push({ ...p, i, j, cost, rank: cost + distance(p, target), parent: here });
      }
    }
    const path = [];
    for (let n = closest; n; n = n.parent) path.push(n);
    return finish(path.reverse());
  }
  function pointAlong(path, meters) {
    for (let i = 1; i < path.length; i++) {
      const a = path[i - 1],
        b = path[i],
        span = distance(a, b);
      if (meters < span)
        return { x: a.x + ((b.x - a.x) * meters) / span, z: a.z + ((b.z - a.z) * meters) / span };
      meters -= span;
    }
    return path[path.length - 1];
  }
  function followRoute(player, route) {
    let gap = Infinity,
      index = 1,
      foot = null;
    for (let i = 1; i < route.length; i++) {
      const a = route[i - 1],
        b = route[i],
        dx = b.x - a.x,
        dz = b.z - a.z;
      const fraction = clamp(
        ((player.x - a.x) * dx + (player.z - a.z) * dz) / (dx * dx + dz * dz || 1),
        0,
        1
      );
      const p = { x: a.x + dx * fraction, z: a.z + dz * fraction };
      const d = distance(player, p);
      if (d <= gap) {
        gap = d;
        index = i;
        foot = p;
      }
    }
    const path = [player];
    if (foot && gap > 0.2) path.push(foot);
    return { gap, path: path.concat(route.slice(index)) };
  }
  function lagoonWaypoint(s, goal, terrainAt) {
    if (!goal || s.level !== 2 || !s.flags.west || s.ride) return goal;
    const entity = (id) => s.entities.find((e) => e.id === id);
    const stoneRank = (point) => {
      if (point.type === 'stone') return Number(point.id.slice(-1));
      const ground = terrainAt(s, point.x, point.z);
      if (ground === 'raft' || ground === 'island') return 4;
      if (ground === 'stone' || (s.jumpTime && Math.abs(point.x) < 2 && point.z < -20 && point.z > -32))
        return clamp(Math.round((-18 - point.z) / 4), 1, 3);
      return 0;
    };
    const north = s.z <= -54.5,
      toNorth = goal.z <= -54.5;
    let local = goal;
    if (north !== toNorth && s.flags.east) {
      local = entity(north === !!s.flags.raftNorth ? 'raft' : north ? 'dockN' : 'dockS');
    }
    if (north || !local) return local;
    const from = stoneRank(s);
    const to = local.id === 'dockS' || local.id === 'east' ? 4 : stoneRank(local);
    if (to > from + 1) return entity('step' + (from + 1));
    if (to < from - 1) return entity('step' + (from - 1));
    if (from === 1 && to === 0) return { id: 'stoneBank', x: 0, z: -17.8 };
    if (from === 3 && to === 4) return entity('east');
    return local;
  }
  class Guide {
    update(s, terrainAt) {
      const target = lagoonWaypoint(s, s.target, terrainAt);
      const id = s.level + ':' + (target?.id || '') + ':' + s.objective;
      const remaining = target ? distance(s, target) : 0;
      if (id !== this.id || s.time < this.checked) {
        this.id = id;
        this.best = remaining;
        this.progress = s.time;
        this.route = null;
      }
      if (remaining < this.best - 1.6) {
        this.best = remaining;
        this.progress = s.time;
      }
      const surface = [
        s.flags.seal,
        s.flags.west,
        s.flags.east,
        s.flags.raftNorth,
        s.sunkenStone,
        Math.round(s.blocks?.blockW || 0),
        Math.round(s.blocks?.blockE || 0)
      ].join('/');
      let following = this.route && followRoute(s, this.route);
      if (
        !following ||
        (s.time - this.checked > 0.32 &&
          (surface !== this.surface ||
            distance(target || s, this.destination) > 0.8 ||
            (following.gap > 1.2 && distance(s, this.origin) > 1.2)))
      ) {
        this.route = findRoute(s, target, terrainAt);
        this.origin = { x: s.x, z: s.z };
        this.destination = { x: target?.x ?? s.x, z: target?.z ?? s.z };
        this.surface = surface;
        this.checked = s.time;
        following = followRoute(s, this.route);
      }
      const path = following.path;
      const lost = s.time - this.progress > 20 && remaining > 5;
      const lead = lost ? 1.8 + ((s.time - this.progress) % 5) * 1.12 : 5.8;
      const secret =
        !lost &&
        remaining > 4 &&
        s.entities.find(
          (e) => !e.done && (e.type === 'memory' || e.type === 'offering') && distance(s, e) < 6
        );
      const danger =
        s.tension > 0.3 ||
        s.enemy.some((e) => !e.hidden && e.type !== 'moth' && (e.warning || e.active) && distance(s, e) < 6);
      const voice = s.trueVoice || (target?.id === 'voiceTrue' && remaining < 7 && target);
      const nearPerch = s.mothPerch && distance(s, s.mothPerch) < 7 ? s.mothPerch : null;
      const arena = s.level === 3 && s.flags.summon && !s.flags.waves;
      const focus =
        nearPerch ||
        (voice && distance(s, voice) < 9 ? voice : null) ||
        (!arena && secret) ||
        pointAlong(path, lead);
      return { path, focus, lost, secret, danger, perched: !!nearPerch, voice: !!voice };
    }
  }

  const mapCache = new WeakMap();
  function drawMap(canvas, s, map, small, terrainAt, reduced) {
    const c = canvas.getContext('2d'),
      { width, height } = canvas,
      b = s.bounds;
    const margin = small ? 12 : 20;
    const unit = Math.min(
      (width - margin * 2) / (b.maxX - b.minX),
      (height - margin * 2) / (b.maxZ - b.minZ)
    );
    const X = (x) => width / 2 + (x - (b.minX + b.maxX) / 2) * unit;
    const Z = (z) => height / 2 + (z - (b.minZ + b.maxZ) / 2) * unit;
    const visited = s.visited[s.level] || [];
    const key = [
      s.level,
      s.flags.west,
      s.flags.east,
      s.flags.reflection,
      s.flags.seal,
      s.flags.raftNorth,
      Math.round(s.raftZ || 0),
      s.sunkenStone,
      visited.length,
      s.blocks?.blockW,
      s.blocks?.blockE,
      width,
      height
    ].join('/');
    let base = mapCache.get(canvas);
    if (!base || base.key !== key || base.visited !== visited) {
      const sheet = document.createElement('canvas');
      sheet.width = width;
      sheet.height = height;
      const ink = sheet.getContext('2d');
      ink.fillStyle = small ? '#252c2f' : '#e4d6b8';
      ink.fillRect(0, 0, width, height);
      const rect = [X(b.minX), Z(b.minZ), (b.maxX - b.minX) * unit, (b.maxZ - b.minZ) * unit];
      ink.fillStyle = small ? '#716e53' : '#cabb92';
      ink.fillRect(...rect);
      const palette = {
        water: '#4b8790',
        chasm: '#594d57',
        stone: '#ada99a',
        log: '#b78956',
        raft: '#c69464',
        island: '#a79e72'
      };
      const cell = 1.4;
      ink.save();
      ink.beginPath();
      ink.rect(...rect);
      ink.clip();
      for (let z = b.minZ; z < b.maxZ; z += cell)
        for (let x = b.minX; x < b.maxX; x += cell) {
          const kind = terrainAt(s, x + cell / 2, z + cell / 2);
          if (!palette[kind]) continue;
          ink.fillStyle = palette[kind];
          ink.fillRect(X(x), Z(z), cell * unit + 0.7, cell * unit + 0.7);
        }
      ink.fillStyle = small ? '#393a36' : '#887d66';
      for (const rock of s.collision) {
        ink.beginPath();
        ink.arc(X(rock.x), Z(rock.z), Math.max(1.2, rock.r * unit), 0, TAU);
        ink.fill();
      }
      if (s.level === 3 && !s.flags.seal) {
        ink.fillStyle = '#79565b';
        ink.fillRect(rect[0], Z(-42.5) - 1.5, rect[2], 3);
      }
      const fog = document.createElement('canvas');
      fog.width = width;
      fog.height = height;
      const f = fog.getContext('2d');
      f.fillStyle = small ? 'rgba(20,24,36,.67)' : 'rgba(88,83,87,.54)';
      f.fillRect(...rect);
      f.globalCompositeOperation = 'destination-out';
      for (const p of visited) {
        const radius = 10 * unit;
        const g = f.createRadialGradient(X(p.x), Z(p.z), radius * 0.48, X(p.x), Z(p.z), radius);
        g.addColorStop(0, '#000');
        g.addColorStop(1, 'transparent');
        f.fillStyle = g;
        f.fillRect(X(p.x) - radius, Z(p.z) - radius, radius * 2, radius * 2);
      }
      ink.drawImage(fog, 0, 0);
      ink.restore();
      ink.strokeStyle = small ? '#c5b78d' : '#827458';
      ink.lineWidth = small ? 2 : 1.5;
      ink.strokeRect(...rect);
      ink.fillStyle = small ? '#f6d697' : '#675238';
      ink.font = 'bold ' + (small ? 18 : 14) + 'px Georgia';
      ink.textAlign = 'center';
      ink.fillText('N', width - 13, small ? 21 : 20);
      base = { key, sheet, visited };
      mapCache.set(canvas, base);
    }
    c.drawImage(base.sheet, 0, 0);
    for (const pin of map?.markers || []) {
      c.fillStyle = pin.type === 'danger' ? '#8a4139' : pin.type === 'camp' ? '#a15b35' : '#796a58';
      c.beginPath();
      c.arc(X(pin.x), Z(pin.z), pin.type === 'camp' ? 4 : 2.8, 0, TAU);
      c.fill();
    }
    if (s.target) {
      const x = X(s.target.x),
        z = Z(s.target.z),
        pulse = reduced ? 1 : 1 + Math.sin(s.time * 3.5) * 0.16;
      c.beginPath();
      c.arc(x, z, (small ? 8.5 : 7.5) * pulse, 0, TAU);
      c.strokeStyle = small ? '#ffdf87' : '#8f6629';
      c.lineWidth = 1.7;
      c.stroke();
      c.save();
      c.translate(x, z);
      c.rotate(Math.PI / 4);
      c.fillStyle = '#ffd76e';
      c.strokeStyle = '#59412b';
      c.fillRect(-3.8, -3.8, 7.6, 7.6);
      c.strokeRect(-3.8, -3.8, 7.6, 7.6);
      c.restore();
    }
    c.save();
    c.translate(X(s.x), Z(s.z));
    c.rotate(s.angle);
    c.fillStyle = small ? '#fff9ed' : '#884b47';
    c.strokeStyle = small ? '#372e39' : '#fff1cf';
    c.lineWidth = 1.6;
    c.beginPath();
    c.moveTo(0, -8);
    c.lineTo(5.5, 6);
    c.lineTo(0, 3.3);
    c.lineTo(-5.5, 6);
    c.closePath();
    c.fill();
    c.stroke();
    c.restore();
  }
  const api = { controls, wrap, screenMovement, findRoute, pointAlong, Guide, drawMap };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  if (typeof window !== 'undefined') window.AndesNavigation = api;
})();
