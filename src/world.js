/* Paisaje, personajes y luz. Todas las mallas y texturas se crean localmente. */
(function () {
  'use strict';
  const T = window.THREE;
  const TAU = Math.PI * 2;
  const mat4 = new T.Object3D();
  const color = new T.Color();
  function random(seed) {
    return () => {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
  }
  const choose = (r, a) => a[Math.floor(r() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function meshData(positions, colors) {
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(positions, 3));
    if (colors.length) g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    g.computeVertexNormals();
    return g;
  }
  function polyShape(rings, n, offset, jagged, seed) {
    const r = random(seed),
      pos = [],
      levels = rings.map(([y, w, d]) =>
        Array.from({ length: n }, (_, i) => {
          const a = (i * TAU) / n + offset,
            j = 1 + jagged * (r() - 0.5);
          return [Math.cos(a) * w * j, y, Math.sin(a) * d * j];
        })
      );
    for (let k = 0; k < levels.length - 1; k++) {
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n,
          lo = levels[k],
          hi = levels[k + 1];
        pos.push(...lo[i], ...hi[i], ...hi[j], ...lo[i], ...hi[j], ...lo[j]);
      }
    }
    for (let i = 1; i < n - 1; i++) {
      pos.push(...levels[0][0], ...levels[0][i], ...levels[0][i + 1]);
      const top = levels[levels.length - 1];
      pos.push(...top[0], ...top[i + 1], ...top[i]);
    }
    return meshData(pos, []);
  }
  function pineGeometry(seed) {
    const r = random(seed),
      p = [],
      c = [];
    function face(a, b, d, col, k) {
      p.push(...a, ...b, ...d);
      color.set(col).multiplyScalar(k);
      for (let n = 0; n < 3; n++) c.push(color.r, color.g, color.b);
    }
    for (let tier = 0; tier < 6; tier++) {
      const count = 11,
        radius = (1 - tier * 0.14) * 0.24,
        base = 0.14 + tier * 0.133;
      const ring = [],
        neck = [];
      for (let i = 0; i < count; i++) {
        const a = (i * TAU) / count + tier * 0.76,
          len = radius * (i % 2 ? 0.78 + r() * 0.23 : 1 + r() * 0.25);
        ring.push([len * Math.cos(a), base + r() * 0.07, len * Math.sin(a)]);
        neck.push([len * 0.22 * Math.cos(a), base + 0.18, len * 0.22 * Math.sin(a)]);
      }
      for (let i = 0; i < count; i++) {
        const j = (i + 1) % count,
          v = (1 + Math.cos((i * TAU) / count + 1)) * 0.2 + 0.54 + tier * 0.037;
        face(ring[i], neck[i], ring[j], 0xd9f1ff, v);
        face(ring[j], neck[i], neck[j], 0xd9f1ff, v);
        face(neck[i], [0, base + 0.29, 0], neck[j], 0xedfff7, v * 1.15);
        face(ring[i], ring[j], [0, base - 0.018, 0], 0x7dabb0, v);
      }
    }
    return meshData(p, c);
  }
  const geo = {};
  function initShapes() {
    if (geo.box) return;
    geo.box = new T.BoxGeometry(1, 1, 1);
    geo.rock = new T.IcosahedronGeometry(1, 0);
    geo.pebble = new T.DodecahedronGeometry(1, 0);
    geo.cone = new T.ConeGeometry(0.5, 1, 7);
    geo.stem = new T.CylinderGeometry(0.38, 0.5, 1, 7);
    geo.pole = new T.CylinderGeometry(0.5, 0.5, 1, 8);
    geo.disc = new T.CylinderGeometry(0.5, 0.5, 1, 24);
    geo.oct = new T.OctahedronGeometry(1, 0);
    geo.stone = polyShape(
      [
        [-0.5, 0.6, 0.61],
        [-0.42, 0.7, 0.7],
        [0.4, 0.67, 0.67],
        [0.5, 0.52, 0.54]
      ],
      4,
      Math.PI / 4,
      0.07,
      89
    );
    geo.leaf = meshData([0, 0, 0, -0.17, 0.45, 0.13, 0, 1, 0.02, 0, 0, 0, 0, 1, 0.02, 0.17, 0.46, -0.1], []);
    geo.crystal = polyShape(
      [
        [-0.5, 0.4, 0.42],
        [0.2, 0.38, 0.42],
        [0.5, 0.025, 0.03]
      ],
      5,
      0.25,
      0.22,
      5
    );
    geo.ring = new T.TorusGeometry(0.5, 0.032, 5, 36);
    geo.thinRing = new T.TorusGeometry(0.5, 0.009, 4, 50);
    geo.pine = pineGeometry(20);
    geo.tent = meshData(
      [
        -1, 0, 0.88, -0.07, 1, 0.66, -1.02, 0, -0.84, -0.07, 1, 0.66, 0.01, 0.95, -0.76, -1.02, 0, -0.84, 0.01,
        0.95, -0.76, -0.07, 1, 0.66, 1.02, 0, 0.88, 0.01, 0.95, -0.76, 1.02, 0, 0.88, 1.04, 0, -0.84, -0.07, 1,
        0.66, -0.39, 0, 0.9, -1, 0, 0.88, -0.07, 1, 0.66, 1.02, 0, 0.88, 0.4, 0, 0.91, 0.01, 0.95, -0.76, -1.02,
        0, -0.84, 1.04, 0, -0.84
      ],
      []
    );
    geo.tentDoor = meshData([-0.075, 0.91, 0.6, -0.62, 0, 0.62, 0.64, 0, 0.63], []);
    geo.shadow = new T.PlaneGeometry(1, 1);
  }
  const matte = new T.MeshLambertMaterial({ flatShading: true, side: T.DoubleSide });
  const greenery = new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide });
  const luminous = new T.MeshBasicMaterial({ side: T.DoubleSide });
  // Only cut away scenery between the camera and Aruna. The same shader covers
  // tree crowns, ruins and cave walls without examining thousands of instances.
  const sightAnchor = { value: new T.Vector3(0, 1, -10000) };
  function keepExplorerVisible(shader) {
    shader.uniforms.sightAnchor = sightAnchor;
    shader.vertexShader =
      'varying vec3 sightWorld;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `
      vec4 sightVertex=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        sightVertex=instanceMatrix*sightVertex;
      #endif
      sightWorld=(modelMatrix*sightVertex).xyz;
      #include <project_vertex>`
      );
    shader.fragmentShader =
      'uniform vec3 sightAnchor; varying vec3 sightWorld;\n' +
      shader.fragmentShader.replace(
        '#include <alphatest_fragment>',
        `
      #include <alphatest_fragment>
      vec3 sightLine=cameraPosition-sightAnchor;
      float alongSight=dot(sightWorld-sightAnchor,sightLine)/max(dot(sightLine,sightLine),.01);
      if(alongSight>.065 && alongSight<1.2) {
        float aperture=mix(.79,1.66,clamp(alongSight,0.,1.));
        float offsetSight=length(sightWorld-sightAnchor-sightLine*alongSight);
        float coverage=smoothstep(aperture*.69,aperture,offsetSight);
        float screenNoise=fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
        if(coverage<screenNoise) discard;
      }`
      );
  }
  matte.onBeforeCompile = keepExplorerVisible;
  greenery.onBeforeCompile = keepExplorerVisible;
  let groundShadow;
  class Batch {
    constructor(parent) {
      this.parent = parent;
      this.bins = new Map();
    }
    add(shape, x, y, z, w, h, d, tint, rx = 0, ry = 0, rz = 0, lit = true) {
      const key = shape + lit;
      if (!this.bins.has(key)) this.bins.set(key, { shape, lit, items: [] });
      mat4.position.set(x, y, z);
      mat4.rotation.set(rx, ry, rz);
      mat4.scale.set(w, h, d);
      mat4.updateMatrix();
      this.bins.get(key).items.push([mat4.matrix.clone(), tint]);
    }
    line(x, y, z, a, b, c, thick, tint, lit = true) {
      const direction = new T.Vector3(a - x, b - y, c - z),
        len = direction.length();
      if (len < 0.001) return;
      mat4.quaternion.setFromUnitVectors(new T.Vector3(0, 1, 0), direction.normalize());
      const e = new T.Euler().setFromQuaternion(mat4.quaternion);
      this.add('pole', (x + a) / 2, (y + b) / 2, (z + c) / 2, thick, len, thick, tint, e.x, e.y, e.z, lit);
    }
    flush() {
      this.bins.forEach((bin) => {
        if (bin.shape === 'shadow' && !groundShadow) {
          if (!shadowTex) shadowTex = softTexture(true);
          groundShadow = new T.MeshBasicMaterial({
            map: shadowTex,
            transparent: true,
            depthWrite: false,
            opacity: 0.6,
            polygonOffset: true,
            polygonOffsetFactor: -1
          });
        }
        const surface =
          bin.shape === 'shadow'
            ? groundShadow
            : bin.lit
              ? bin.shape === 'pine'
                ? greenery
                : matte
              : luminous;
        const m = new T.InstancedMesh(geo[bin.shape], surface, bin.items.length);
        if (bin.shape === 'shadow') m.renderOrder = 1;
        bin.items.forEach(([matrix, tint], i) => {
          m.setMatrixAt(i, matrix);
          m.setColorAt(i, color.set(tint));
        });
        m.computeBoundingSphere();
        this.parent.add(m);
      });
      this.bins.clear();
    }
  }
  const skyVert =
    'varying vec3 ray; void main(){ ray=position; vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.); gl_Position=p.xyww; }';
  const skyFrag = `
    varying vec3 ray; uniform vec3 highCol; uniform vec3 midCol; uniform vec3 lowCol;
    uniform vec3 moonDir; uniform float cave;
    float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
    float noise(vec2 p){vec2 i=floor(p),f=fract(p); f=f*f*(3.-2.*f); return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
    void main(){
      vec3 v=normalize(ray);
      float y=max(0.,v.y);
      vec3 col=mix(lowCol,midCol,smoothstep(-.05,.24,y));
      col=mix(col,highCol,smoothstep(.11,.50,y));
      vec2 uv=vec2(atan(v.x,-v.z),asin(v.y));
      float haze=noise(uv*vec2(4.,37.))*.52+noise(uv*vec2(13.,73.))*.34+noise(uv*vec2(33.,106.))*.14;
      float clouds=smoothstep(.46,.81,haze)*smoothstep(.03,.12,y)*(1.-smoothstep(.27,.53,y));
      col=mix(col,midCol*.79+lowCol*.21,clouds*.40*(1.-cave));
      vec2 st=uv*100.; vec2 cell=floor(st); float s=hash(cell);
      vec2 local=fract(st)-vec2(hash(cell+2.),hash(cell+7.));
      float star=(1.-smoothstep(.005,.075+hash(cell+9.)*.09,length(local)))*step(.89,s);
      col+=vec3(.83,.82,.93)*star*.64*smoothstep(.07,.24,y);
      float dist=length(v-moonDir), size=.023;
      col+=vec3(.62,.45,.37)*exp(-dist*24.)*.28*(1.-cave);
      vec2 m=uv*830.; float mottled=noise(m*.27)*.055+noise(m*.87)*.032;
      col=mix(col,vec3(.99,.87,.69)-mottled,(1.-smoothstep(size-.0007,size+.0007,dist))*(1.-cave));
      gl_FragColor=vec4(col,1.);
    }`;
  const themes = [
    {
      sky: ['#2e2b65', '#9678b4', '#efaeb0'],
      fog: '#9794b5',
      near: 19,
      far: 117,
      grass: ['#334d53', '#415c5d', '#4e696a', '#4d626a'],
      stone: ['#475865', '#56616c', '#67737b'],
      tree: ['#193e48', '#204b51', '#315958', '#365663'],
      flower: ['#bb8cd6', '#9e88d1', '#d7b4e3']
    },
    {
      sky: ['#28275c', '#8b73b0', '#dca2b2'],
      fog: '#9295b2',
      near: 13,
      far: 88,
      grass: ['#384f58', '#405b5e', '#53686a', '#475b65'],
      stone: ['#495965', '#566372', '#75818a'],
      tree: ['#21454b', '#2b5154', '#2f5557', '#334e5c'],
      flower: ['#b58bd5', '#9787ce', '#d6b3ed']
    },
    {
      sky: ['#214b68', '#77a6b1', '#f1c5af'],
      fog: '#91bdba',
      near: 22,
      far: 117,
      grass: ['#315f58', '#3d695b', '#4d7967', '#46735e'],
      stone: ['#47716f', '#517875', '#65827e'],
      tree: ['#1e514a', '#306253', '#346a60', '#305c57'],
      flower: ['#efc9a6', '#ceb2d5', '#ffcfbf']
    },
    {
      sky: ['#171831', '#363050', '#63556e'],
      fog: '#504963',
      near: 17,
      far: 89,
      grass: ['#46404f', '#54485a', '#4c475b', '#584e5e'],
      stone: ['#484552', '#625369', '#676076'],
      tree: ['#403b4d', '#4b3d54', '#5d526d', '#5c5368'],
      flower: ['#bf8ae8', '#bd9aff', '#d5a5d7']
    }
  ];
  function distantPeaks(parent, preview, level) {
    if (level === 3) return;
    const r = random(3421),
      p = [],
      c = [];
    // Each mountain has radiating spurs. The snow boundary follows the relief of every spur.
    const peaks = [
      [-108, -113, 41, 54],
      [-81, -122, 34, 38],
      [-49, -113, 29, 37],
      [-24, -137, 34, 37],
      [3, -132, 30, 36],
      [22, -127, 45, 50],
      [49, -131, 40, 44],
      [79, -129, 32, 41],
      [109, -113, 45, 53],
      [-77, -91, 27, 37],
      [-47, -100, 22, 28],
      [-19, -95, 16, 30],
      [-1, -87, 16, 21],
      [35, -97, 21, 31],
      [69, -89, 25, 29],
      [99, -91, 22, 32]
    ];
    function tri(a, b, d, snow, front, tier) {
      const palette = snow
        ? front
          ? ['#c8c2d5', '#d8cbd9', '#b4b4cd', '#e1d5dd']
          : ['#a2a5c2', '#b5b3cc', '#999dbf']
        : tier === 0
          ? front
            ? ['#998cab', '#938aa9', '#a698b1']
            : ['#77799c', '#83809f', '#7d7e9f']
          : front
            ? ['#857d98', '#90829c', '#8e849d']
            : ['#666d91', '#707393', '#686d90'];
      color.set(choose(r, palette));
      p.push(...a, ...b, ...d);
      for (let k = 0; k < 3; k++) c.push(color.r, color.g, color.b);
    }
    peaks.forEach(([x, z, h, w], ii) => {
      const segments = 18,
        levels = [],
        tier = ii < 9 ? 0 : 1;
      const data = Array.from({ length: segments }, (_, i) => ({
        a: (i * TAU) / segments + r() * 0.06,
        len: i % 2 ? 0.59 + r() * 0.34 : 0.84 + r() * 0.44,
        snow: (i % 2 ? 0.64 : 0.47) + r() * 0.18,
        spur: r() * 0.36
      }));
      for (let j = 0; j < 5; j++)
        levels.push(
          data.map((sp, i) => {
            const heights = [1, 0.83 + Math.sin(i) * 0.04, sp.snow, 0.23 + 0.1 * Math.cos(i * 3), 0];
            const y = heights[j],
              shoulder = (0.18 + sp.spur) * Math.sin(y * Math.PI) * Math.sin(sp.a * 2.0 + ii * 3.6);
            const radius = (1 - y + shoulder * Math.sin(y * Math.PI)) * w * sp.len;
            const angle = sp.a + Math.sin(i * 0.63 + j) * 0.09 * Math.sin(Math.PI * y);
            return [
              x + (1 - y) * 3 + Math.cos(angle) * radius + Math.sin(y * 2.7) * Math.cos(ii * 2.0) * w * 0.14,
              -5 + y * h,
              z + Math.sin(angle) * radius * 0.6
            ];
          })
        );
      for (let j = 0; j < 4; j++)
        for (let i = 0; i < segments; i++) {
          const k = (i + 1) % segments,
            a = levels[j][i],
            b = levels[j + 1][i],
            d = levels[j + 1][k],
            e = levels[j][k];
          const faceLight = (i % 2 === 0 && i < 12) || (i > 9 && i < 15);
          const snow = j < 2 && tier === 0;
          tri(a, b, d, snow, faceLight, tier);
          if (j) tri(a, d, e, snow, j === 1 && i % 5 === 0 ? !faceLight : faceLight, tier);
        }
    });
    const mountains = new T.InstancedMesh(
      meshData(p, c),
      new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false }),
      preview ? 1 : 4
    );
    const orientation = new T.Matrix4();
    for (let i = 0; i < mountains.count; i++) mountains.setMatrixAt(i, orientation.makeRotationY(i * Math.PI / 2));
    parent.add(mountains);
    for (let layer = 0; layer < 2; layer++) {
      const pos = [],
        col = [],
        tone = new T.Color(layer ? 0x64758b : 0x81849f),
        z = -80 + layer * 10;
      let previous;
      for (let x = -150; x <= 150; x += 2.5) {
        const y =
          2.5 +
          Math.sin(x * 0.076 + layer * 3.0) * 2.4 +
          Math.sin(x * 0.155 - layer) * 1.58 +
          Math.cos(x * 0.33) * 0.55 +
          (r() - 0.5) * 0.5;
        if (previous) {
          pos.push(
            previous[0],
            previous[1],
            z,
            previous[0],
            -8,
            z,
            x,
            -8,
            z,
            previous[0],
            previous[1],
            z,
            x,
            -8,
            z,
            x,
            y,
            z
          );
          for (let j = 0; j < 6; j++) col.push(tone.r, tone.g, tone.b);
        }
        previous = [x, y];
      }
      parent.add(
        new T.Mesh(
          meshData(pos, col),
          new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide, fog: false })
        )
      );
    }
    for (let layer = 0; layer < 2; layer++) {
      const fogMaterial = new T.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        side: T.DoubleSide,
        uniforms: { tint: { value: new T.Color(level === 2 ? 0x9abbb3 : 0xc0afc8).convertLinearToSRGB() } },
        vertexShader:
          'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
        fragmentShader: `varying vec2 v;uniform vec3 tint;void main(){float edge=.34+.18*sin(v.x*29.)+.055*sin(v.x*81.);
          float a=(1.-smoothstep(edge,edge+.37,v.y))*smoothstep(0.,.20,v.y);gl_FragColor=vec4(tint,a*.29);}`
      });
      const mist = new T.Mesh(new T.PlaneGeometry(245, 15), fogMaterial);
      mist.position.set(0, 4.8 - layer * 1.1, -79 + layer * 18);
      mist.renderOrder = 2;
      parent.add(mist);
    }
  }
  function pathX(z, preview) {
    if (preview) return 4.2 + 2.2 * Math.sin((8 - z) * 0.15) + (8 - z) * 0.21;
    return Math.sin((4 - z) * 0.09) * 2.5;
  }
  function height(x, z, preview) {
    const undulation =
      Math.sin(x * 0.16 + z * 0.118) * 0.38 +
      Math.cos(z * 0.2 - x * 0.081) * 0.22 +
      Math.sin(x * 0.44 - z * 0.28) * 0.085;
    if (!preview) return undulation * 0.13 - 0.1;
    const distance = Math.abs(x - pathX(z, true));
    return undulation * clamp(distance * 0.22, 0.1, 1) + clamp((distance - 4) * 0.12, 0, 2.5) - 0.13;
  }
  function groundMesh(parent, theme, preview, level, r) {
    const p = [],
      c = [],
      row = [],
      step = preview ? 2.0 : 2.4;
    const zMin = preview ? -78 : -124,
      zMax = 24,
      xMin = -74,
      xMax = 74;
    for (let z = zMin; z <= zMax; z += step) {
      const a = [];
      for (let x = xMin; x <= xMax; x += step) {
        const px = x + (r() - 0.5) * step * 0.7,
          pz = z + (r() - 0.5) * step * 0.7;
        const depth = level===1 && !preview ? clamp((2.9-Math.abs(pz+50))/1.7,0,1)*3.6 : 0;
        a.push([px, height(px, pz, preview)-depth, pz]);
      }
      row.push(a);
    }
    const shadeA = new T.Color(theme.grass[0]),
      shadeB = new T.Color(theme.grass[2]),
      street = new T.Color(level === 3 ? 0x806e79 : 0xa18c85);
    function triangle(a, b, d) {
      const face = 0.94 + r() * 0.13;
      p.push(...a, ...b, ...d);
      for (const point of [a, b, d]) {
        const x = point[0],
          z = point[2],
          road = Math.abs(x - pathX(z, preview));
        const field =
          0.5 +
          0.22 * Math.sin(x * 0.21 + z * 0.4) +
          0.17 * Math.cos(x * 0.35 - z * 0.13) +
          0.08 * Math.sin(z * 0.73);
        color.copy(shadeA).lerp(shadeB, field);
        const edge = 2.7 + 0.32 * Math.sin(z * 0.84);
        color.lerp(street, clamp((edge - road) / 1.45, 0, 0.92));
        color.multiplyScalar(face * (level===1 && !preview && point[1]<-0.5 ? 0.42 : 1));
        c.push(color.r, color.g, color.b);
      }
    }
    for (let j = 1; j < row.length; j++)
      for (let i = 1; i < row[j].length; i++) {
        const a = row[j - 1][i - 1],
          b = row[j][i - 1],
          d = row[j][i],
          e = row[j - 1][i];
        if (r() < 0.5) {
          triangle(a, b, d);
          triangle(a, d, e);
        } else {
          triangle(a, b, e);
          triangle(e, b, d);
        }
      }
    parent.add(
      new T.Mesh(
        meshData(p, c),
        new T.MeshLambertMaterial({ vertexColors: true, flatShading: true, side: T.DoubleSide })
      )
    );
  }
  function stalk(batch, x, y, z, size, r) {
    const stem = 0x776253,
      pale = [0xc3c9aa, 0x98b5a4, 0xb4c9ad, 0xd2ccad];
    batch.add('stem', x, y + size * 0.36, z, size * 0.16, size * 0.72, size * 0.16, stem);
    for (let ring = 0; ring < 2; ring++)
      for (let i = 0; i < 9; i++) {
        const a = (i * TAU) / 9 + ring * 0.45,
          angle = 0.75 + ring * 0.37;
        batch.add(
          'leaf',
          x,
          y + size * (0.58 + ring * 0.16),
          z,
          size * 0.76,
          size * (0.47 + ring * 0.12),
          size * 0.76,
          choose(r, pale),
          angle * Math.cos(a),
          a,
          angle * Math.sin(a)
        );
      }
    for (let k = 0; k < 2; k++) {
      const a = r() * TAU,
        px = x + Math.cos(a) * size * 0.15,
        pz = z + Math.sin(a) * size * 0.15;
      batch.line(x, y + size * 0.7, z, px, y + size * 1.13, pz, 0.022 * size, 0xb3aa7e);
      batch.add('oct', px, y + size * 1.15, pz, 0.079 * size, 0.055 * size, 0.075 * size, 0xf0d59a);
    }
  }
  function crystalCluster(batch, x, y, z, s, r) {
    for (let i = 0; i < 6; i++) {
      const a = r() * TAU,
        dist = i ? r() * 0.55 : 0,
        h = (i ? 0.5 + r() * 0.6 : 1.6) * s;
      batch.add(
        'crystal',
        x + Math.cos(a) * dist * s,
        y + h * 0.48,
        z + Math.sin(a) * dist * s,
        h * 0.46,
        h,
        h * 0.46,
        choose(r, [0x9269b9, 0xb294d1, 0x857ab6, 0xb0bfd1]),
        Math.sin(a) * dist * 0.65,
        a,
        Math.cos(a) * dist * 0.7
      );
      if (i === 0)
        batch.add(
          'oct',
          x,
          y + h * 0.85,
          z + 0.05 * s,
          h * 0.057,
          h * 0.078,
          h * 0.057,
          0xdac7fa,
          0,
          a,
          0,
          false
        );
    }
  }
  const coves = window.AndesGame.coves;
  function isLagoon(x, z) {
    return (
      Math.abs(z + 51) < 3.5 || coves.some(([cx, cz, w, d]) => ((x - cx) / w) ** 2 + ((z - cz) / d) ** 2 < 1)
    );
  }
  function plantScatter(batch, theme, preview, level, r, entities) {
    const nearThing = (x, z, dist) =>
      entities.some((e) => Math.abs(x - e.x) < dist && Math.abs(z - e.z) < dist);
    const gap = z => level === 1 && !preview && Math.abs(z+50)<2.6;
    const north = preview ? -72 : -118;
    function tree(x, z, h) {
      const y = height(x, z, preview);
      batch.add('stem', x, y + h * 0.12, z, 0.1 * h, h * 0.28, 0.1 * h, 0x483f46);
      batch.add('pine', x, y, z, h * (0.87 + r() * 0.3), h, h, choose(r, theme.tree), 0, r() * TAU);
      if (z > -67 || !preview)
        batch.add(
          'shadow',
          x + h * 0.11,
          y + 0.071,
          z - h * 0.055,
          h * 0.6,
          h * 0.87,
          1,
          0xffffff,
          -Math.PI / 2,
          0,
          -0.25
        );
    }
    if (level !== 3) {
      // Three forest belts keep the distant treeline fine and leave the ceremonial clearing open.
      for (let i = 0; i < (preview ? 980 : 1250); i++) {
        const z = north + r() * (20 - north),
          x = (r() - 0.5) * (preview ? 147 : 114);
        if (gap(z) || (level === 2 && isLagoon(x, z))) continue;
        if (preview) {
          const aisle = 5.4 + clamp((18 - z) * 0.13, 0, 6);
          if (z > -26 && Math.abs(x - pathX(z, true)) < aisle) continue;
          if (z > -20 && x > -18 && x < 19) continue;
          if (z > -2 && Math.abs(x) < 24) continue;
        } else if (Math.abs(x) < 32 && (Math.abs(x) < 9 || nearThing(x, z, 4.2) || r() < 0.79)) continue;
        const h = (z < -48 ? 3.2 + r() * 5.9 : 2.9 + r() * 5.8) * (r() < 0.14 ? 1.45 : 1);
        tree(x, z, h);
      }
      if (preview)
        [
          [-17, -3, 10],
          [-21, -12, 13],
          [22, -8, 9],
          [25, -14, 13],
          [19, -29, 11],
          [-11, -26, 7],
          [-15, -32, 10],
          [16, -40, 5.6]
        ].forEach((v) => tree(...v));
    }
    for (let i = 0; i < (preview ? 390 : 470); i++) {
      const x = (r() - 0.5) * (preview ? 85 : 77),
        z = (preview ? -42 : -109) + r() * (preview ? 60 : 121),
        y = height(x, z, preview);
      if (gap(z) || (level===2 && isLagoon(x,z))) continue;
      if (nearThing(x, z, 1.7) || Math.abs(x - pathX(z, preview)) < 2.5) continue;
      const s = r() ** 2 * 1.1 + 0.12;
      if (level === 3 && r() < 0.48) {
        crystalCluster(batch, x, y, z, s, r);
        continue;
      }
      batch.add(
        'rock',
        x,
        y + s * 0.24,
        z,
        s * 1.2,
        s * 0.68,
        s,
        choose(r, theme.stone),
        r() * 0.5,
        r() * TAU,
        r() * 0.3
      );
      if (s > 0.34)
        batch.add(
          'shadow',
          x + s * 0.24,
          y + 0.062,
          z - s * 0.12,
          s * 3.1,
          s * 2.0,
          1,
          0xffffff,
          -Math.PI / 2,
          0,
          -0.25
        );
      if (s > 1 && r() > 0.3)
        batch.add(
          'rock',
          x + s * 0.03,
          y + s * 0.42,
          z,
          s * 0.91,
          s * 0.48,
          s * 0.89,
          choose(r, theme.grass),
          0,
          r() * TAU,
          0.1
        );
    }
    const flowerColors = theme.flower;
    for (let i = 0; i < (preview ? 3200 : 2800); i++) {
      const x = (r() - 0.5) * (preview ? 70 : 75),
        z = (preview ? -46 : -107) + r() * (preview ? 64 : 120);
      if (gap(z) || (level === 2 && isLagoon(x, z))) continue;
      const road = Math.abs(x - pathX(z, preview));
      if (road < 2.0 || level === 3) continue;
      const y = height(x, z, preview) - 0.015,
        s = 0.15 + r() * 0.4,
        a = r() * TAU;
      for (let q = 0; q < 3; q++)
        batch.add(
          'leaf',
          x,
          y,
          z,
          s * 1.7,
          s * (0.68 + r() * 0.75),
          s,
          choose(r, [0x678d7a, 0x527968, 0x8b9b7f, 0x446a64]),
          0.45 * Math.cos(a + q * 2),
          a + q * 2,
          0.55 * Math.sin(a + q * 2)
        );
      const cluster = Math.sin(x * 0.78 + z * 0.54) + Math.sin(x * 0.94 - z * 0.27);
      if (cluster > 0.15 && r() < 0.77) {
        const h = s * (0.9 + r() * 0.7),
          flower = choose(r, flowerColors);
        batch.line(x, y, z, x + 0.05, y + h, z, 0.025, 0x708a71);
        for (let q = 0; q < 3; q++)
          batch.add(
            'oct',
            x + 0.05 + Math.sin(q * 2) * s * 0.09,
            y + h * (0.72 + q * 0.12),
            z + Math.cos(q * 2) * s * 0.08,
            s * (0.21 - q * 0.025),
            s * 0.15,
            s * 0.21,
            flower,
            0,
            q,
            0
          );
        if (cluster > 1.1)
          for (let q = 0; q < 5; q++) {
            const fx = x + (r() - 0.5) * 0.83,
              fz = z + (r() - 0.5) * 0.86,
              fy = height(fx, fz, preview),
              fh = h * (0.53 + r() * 0.71);
            batch.add('stem', fx, fy + fh * 0.42, fz, 0.024, fh * 0.84, 0.024, 0x74927f);
            batch.add('oct', fx, fy + fh * 0.81, fz, 0.077, 0.12, 0.073, flower);
            batch.add('oct', fx + 0.019, fy + fh * 0.96, fz, 0.049, 0.087, 0.05, choose(r, flowerColors));
          }
      } else if (r() < 0.055) batch.add('oct', x, y + s * 0.5, z, s * 0.19, s * 0.13, s * 0.19, 0xf3c98f);
    }
    for (let i = 0; i < (preview ? 74 : 95); i++) {
      const z = (preview ? -32 : -100) + r() * (preview ? 47 : 112),
        x = pathX(z, preview) + (r() < 0.5 ? -1 : 1) * (3 + r() * 19);
      if (gap(z) || (level === 2 && isLagoon(x, z))) continue;
      if (level !== 3 && !nearThing(x, z, 1.6)) stalk(batch, x, height(x, z, preview), z, 0.42 + r() * 0.92, r);
    }
    for (let i = 0; i < (preview ? 220 : 390); i++) {
      const z = (preview ? -37 : -103) + r() * (preview ? 54 : 117),
        x = pathX(z, preview) + (r() - 0.5) * 5.8,
        s = 0.07 + r() ** 2 * 0.42;
      if (gap(z) || (level===2 && isLagoon(x,z))) continue;
      batch.add(
        'pebble',
        x,
        height(x, z, preview) + 0.008,
        z,
        s * 1.38,
        s * 0.17,
        s * 0.88,
        choose(r, theme.stone),
        0,
        r() * TAU,
        0.02
      );
    }
  }
  function diamond(b, x, y, z, s, tone, thick = 0.033) {
    [
      [0, s, s * 0.72, 0],
      [s * 0.72, 0, 0, -s],
      [0, -s, -s * 0.72, 0],
      [-s * 0.72, 0, 0, s]
    ].forEach(([a, d, e, f]) => b.line(x + a, y + d, z, x + e, y + f, z, thick, tone, false));
  }
  function sigil(b, x, y, z, s, tone) {
    b.add('ring', x, y, z, s, s, s, tone, 0, 0, 0, false);
    diamond(b, x, y, z + 0.012, s * 0.34, tone, s * 0.038);
    for (let i = 0; i < 8; i++) {
      const a = (i * TAU) / 8;
      b.line(
        x + Math.cos(a) * s * 0.59,
        y + Math.sin(a) * s * 0.59,
        z,
        x + Math.cos(a) * s * 0.75,
        y + Math.sin(a) * s * 0.75,
        z,
        s * 0.048,
        tone,
        false
      );
    }
  }
  function stele(b, x, y, z, size, tone = 0xffcb76, kind = 0) {
    b.add('stone', x, y + size * 0.11, z, size * 0.75, size * 0.22, size * 0.63, 0x45575e);
    b.add('stone', x, y + size * 0.67, z, size * 0.53, size * 1.12, size * 0.4, 0x59636c, 0.015, 0, -0.035);
    const front = z + size * 0.2;
    b.add('stone', x, y + size * 0.73, front, size * 0.32, size * 0.87, size * 0.07, 0x3d4b52);
    if (kind === 2) {
      const k = size * 0.13,
        cy = y + size * 0.8,
        cz = front + 0.075;
      diamond(b, x, cy, cz, k * 0.76, tone, k * 0.13);
      b.line(x, cy, cz, x, cy + k * 1.35, cz, k * 0.09, tone, false);
      b.line(x, cy + k * 0.87, cz, x - k * 0.55, cy + k * 1.3, cz, k * 0.12, tone, false);
      b.line(x, cy + k * 0.87, cz, x + k * 0.6, cy + k * 1.49, cz, k * 0.12, tone, false);
    } else if (kind === 3) {
      const k = size * 0.13,
        cy = y + size * 0.82,
        cz = front + 0.07;
      for (let i = 0; i < 31; i++) {
        const a = i * 0.34,
          v = (i + 1) * 0.34;
        b.line(
          x + (Math.cos(a) * k * i) / 31,
          cy + (Math.sin(a) * k * i) / 31,
          cz,
          x + (Math.cos(v) * k * (i + 1)) / 31,
          cy + (Math.sin(v) * k * (i + 1)) / 31,
          cz,
          k * 0.12,
          tone,
          false
        );
      }
    } else if (kind === 4) {
      const k = size * 0.16,
        cy = y + size * 0.82,
        cz = front + 0.07;
      for (const side of [-1, 1]) {
        b.line(x, cy, cz, x + side * k * 0.54, cy + k * 0.57, cz, k * 0.1, tone, false);
        b.line(x + side * k * 0.54, cy + k * 0.57, cz, x + side * k, cy + k * 0.24, cz, k * 0.1, tone, false);
        b.line(x + side * k, cy + k * 0.24, cz, x + side * k * 0.34, cy, cz, k * 0.1, tone, false);
      }
      b.line(x, cy + k * 0.14, cz, x, cy - k * 0.58, cz, k * 0.11, tone, false);
    } else if (kind === 0) {
      diamond(b, x, y + size * 0.83, front + 0.05, size * 0.12, tone, size * 0.02);
      diamond(b, x, y + size * 0.83, front + 0.06, size * 0.065, tone, size * 0.015);
      b.line(x, y + size * 0.48, front + 0.07, x, y + size * 0.68, front + 0.07, size * 0.019, tone, false);
    } else sigil(b, x, y + size * 0.83, front + 0.07, size * 0.18, tone);
    b.add('box', x, y + size * 0.32, front + 0.03, size * 0.3, size * 0.033, size * 0.06, 0xb49a70);
  }
  function gate(b, x, y, z, s) {
    const stone = [0x667079, 0x65737a, 0x56656c],
      gold = 0xf8ce83,
      aqua = 0x9aead3;
    for (let i = 0; i < 3; i++)
      b.add(
        'stone',
        x,
        y + i * 0.18 * s,
        z + (2 - i) * 0.42 * s,
        (5.8 - i * 0.4) * s,
        0.3 * s,
        (2.1 + i * 0.3) * s,
        stone[i]
      );
    for (const side of [-1, 1]) {
      const px = x + side * 1.72 * s;
      b.add('stone', px, y + 0.79 * s, z, 1.49 * s, 0.76 * s, 1.57 * s, 0x596970, 0, side * 0.05);
      b.add(
        'stone',
        px - side * 0.06 * s,
        y + 2.5 * s,
        z,
        1.12 * s,
        3.15 * s,
        1.16 * s,
        0x718087,
        0,
        side * 0.024,
        -side * 0.042
      );
      b.add('stone', px - side * 0.16 * s, y + 4.11 * s, z, 1.51 * s, 0.69 * s, 1.38 * s, 0x596971);
      b.add('box', px, y + 2.48 * s, z + 0.54 * s, 0.38 * s, 2.68 * s, 0.1 * s, 0x46585e);
      for (let j = 0; j < 4; j++) {
        const cy = y + (1.65 + j * 0.48) * s;
        diamond(b, px, cy, z + 0.62 * s, 0.14 * s, j % 2 ? gold : aqua, 0.032 * s);
        if (j !== 3)
          b.line(px, cy + 0.15 * s, z + 0.62 * s, px, cy + 0.32 * s, z + 0.62 * s, 0.027 * s, gold, false);
      }
      b.add('box', px, y + 3.75 * s, z + 0.62 * s, 0.71 * s, 0.075 * s, 0.08 * s, 0xd0b880);
    }
    b.add('stone', x, y + 4.65 * s, z, 5.32 * s, 1.05 * s, 1.48 * s, 0x77828a, 0, 0, -0.022);
    b.add('stone', x, y + 5.18 * s, z - 0.04 * s, 4.88 * s, 0.34 * s, 1.15 * s, 0x92969a);
    b.add('stone', x, y + 4.64 * s, z + 0.69 * s, 3.1 * s, 0.53 * s, 0.15 * s, 0x47575d);
    sigil(b, x, y + 4.7 * s, z + 0.85 * s, 0.63 * s, gold);
    for (const side of [-1, 1]) {
      for (let j = 0; j < 3; j++) {
        const xx = x + side * (0.5 + j * 0.38) * s;
        b.line(
          xx,
          y + 4.58 * s,
          z + 0.79 * s,
          xx + side * 0.14 * s,
          y + 4.75 * s,
          z + 0.79 * s,
          0.03 * s,
          aqua,
          false
        );
      }
      b.add(
        'box',
        x + side * 1.11 * s,
        y + 2.49 * s,
        z - 0.15 * s,
        0.055 * s,
        3.35 * s,
        0.05 * s,
        aqua,
        0,
        0,
        side * 0.028,
        false
      );
    }
    // A suspended double lozenge makes the entrance visible across the clearing.
    diamond(b, x, y + 2.58 * s, z - 0.1 * s, 0.72 * s, gold, 0.046 * s);
    diamond(b, x, y + 2.58 * s, z - 0.09 * s, 0.48 * s, aqua, 0.03 * s);
    b.add('oct', x, y + 2.58 * s, z - 0.05 * s, 0.13 * s, 0.27 * s, 0.12 * s, gold, 0, 0, 0, false);
  }
  function simpleModel(shape, w, h, d, col, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, unlit = false) {
    const material = unlit
      ? new T.MeshBasicMaterial({ color: col, side: T.DoubleSide })
      : new T.MeshLambertMaterial({ color: col, flatShading: true, side: T.DoubleSide });
    const mesh = new T.Mesh(geo[shape], material);
    mesh.position.set(x, y, z);
    mesh.scale.set(w, h, d);
    mesh.rotation.set(rx, ry, rz);
    return mesh;
  }
  function figure() {
    const root = new T.Group(),
      body = new T.Group();
    root.add(body);
    const trousers = 0x323b4a,
      boot = 0x513a37,
      skin = 0xb77c59,
      hair = 0x342b36;
    const legs = [],
      arms = [];
    for (const side of [-1, 1]) {
      const leg = new T.Group();
      leg.position.set(side * 0.16, 0.86, 0);
      leg.add(simpleModel('stem', 0.24, 0.61, 0.25, trousers, 0, -0.24, 0));
      leg.add(simpleModel('stone', 0.24, 0.32, 0.3, boot, 0, -0.66, -0.04));
      leg.add(simpleModel('stem', 0.255, 0.08, 0.26, 0x936547, 0, -0.53, 0));
      body.add(leg);
      legs.push(leg);
      const arm = new T.Group();
      arm.position.set(side * 0.33, 1.48, 0.015);
      arm.add(simpleModel('stem', 0.21, 0.4, 0.21, 0x963d3c, side * 0.02, -0.16, 0, 0, 0, side * 0.13));
      arm.add(simpleModel('stem', 0.15, 0.24, 0.16, 0xb39372, side * 0.07, -0.45, -0.024, -0.15));
      arm.add(simpleModel('rock', 0.096, 0.115, 0.105, skin, side * 0.082, -0.59, -0.045));
      body.add(arm);
      arms.push(arm);
    }
    const tunic = polyShape(
      [
        [-0.5, 0.52, 0.44],
        [-0.4, 0.5, 0.43],
        [0.25, 0.42, 0.31],
        [0.5, 0.2, 0.21]
      ],
      8,
      Math.PI / 8,
      0.05,
      43
    );
    const mantle = new T.Mesh(
      tunic,
      new T.MeshLambertMaterial({ color: 0xc45147, flatShading: true, side: T.DoubleSide })
    );
    mantle.position.y = 1.23;
    mantle.scale.set(1.05, 0.86, 0.91);
    body.add(mantle);
    const panel = new Batch(body);
    for (let i = 0; i < 2; i++) {
      const y = 0.88 + i * 0.105;
      panel.add('stone', 0, y, 0.003, 0.98 - i * 0.04, 0.06, 0.7 - i * 0.04, i ? 0xf4c27c : 0x702d39);
    }
    for (const side of [-1, 1]) {
      panel.line(side * 0.18, 1.64, 0.16, side * 0.4, 0.99, 0.27, 0.068, 0xd4945d);
      panel.line(side * 0.19, 1.64, 0.17, side * 0.38, 1.01, 0.28, 0.029, 0x7f5546);
      for (let i = 0; i < 3; i++)
        diamond(panel, side * (0.15 + i * 0.11), 1.0, 0.33 - i * 0.046, 0.044, 0xe8bf88, 0.018);
    }
    panel.flush();
    body.add(simpleModel('stem', 0.18, 0.19, 0.19, skin, 0, 1.69, 0));
    body.add(simpleModel('pebble', 0.241, 0.265, 0.214, skin, 0, 1.94, -0.028));
    body.add(simpleModel('pebble', 0.267, 0.214, 0.238, hair, 0, 2.05, 0.008));
    body.add(simpleModel('stone', 0.449, 0.055, 0.399, 0xa86a4a, 0, 2.065, 0));
    body.add(simpleModel('rock', 0.165, 0.2, 0.15, 0x302a34, 0, 1.94, 0.2));
    body.add(simpleModel('rock', 0.11, 0.18, 0.09, 0x42313a, -0.02, 1.73, 0.23, 0, 0, -0.1));
    body.add(simpleModel('pole', 0.14, 0.041, 0.12, 0xdba661, -0.025, 1.63, 0.23));
    body.add(simpleModel('stone', 0.43, 0.54, 0.23, 0x7f5141, 0, 1.26, 0.34));
    body.add(simpleModel('stone', 0.45, 0.2, 0.25, 0xa46f51, 0, 1.45, 0.36, 0.03));
    body.add(simpleModel('box', 0.068, 0.2, 0.039, 0x51413b, 0, 1.34, 0.493));
    body.add(simpleModel('box', 0.081, 0.048, 0.044, 0xf1bd73, 0, 1.32, 0.515));
    body.add(simpleModel('pole', 0.142, 0.61, 0.142, 0x9da999, 0, 1.057, 0.4, 0, 0, Math.PI / 2));
    for (const side of [-1, 1])
      body.add(simpleModel('pole', 0.151, 0.049, 0.151, 0x5d493c, side * 0.18, 1.057, 0.4, 0, 0, Math.PI / 2));
    const lantern = new T.Group();
    lantern.position.set(0.085, -0.83, -0.05);
    lantern.add(simpleModel('ring', 0.15, 0.2, 0.11, 0x6e4b36, 0, 0.135, 0));
    lantern.add(simpleModel('stem', 0.18, 0.05, 0.17, 0x5a403b, 0, -0.06, 0));
    lantern.add(simpleModel('cone', 0.22, 0.085, 0.22, 0xa27c4f, 0, 0.103, 0));
    lantern.add(simpleModel('oct', 0.075, 0.108, 0.067, 0xffdf91, 0, 0.025, 0, 0, 0, 0, true));
    for (const side of [-1, 1])
      lantern.add(simpleModel('pole', 0.015, 0.16, 0.015, 0x7c5940, side * 0.07, 0.018, 0.012));
    arms[1].add(lantern);
    return { root, body, arms, legs, lantern, mantle };
  }
  let shadowTex, haloTex;
  function softTexture(shadow) {
    const canvas = document.createElement('canvas');
    canvas.width = canvas.height = 64;
    const ctx = canvas.getContext('2d'),
      fill = ctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    const rgb = shadow ? '15,19,28' : '255,238,191';
    fill.addColorStop(0, 'rgba(' + rgb + ',' + (shadow ? 0.74 : 1) + ')');
    fill.addColorStop(shadow ? 0.49 : 0.14, 'rgba(' + rgb + ',' + (shadow ? 0.54 : 0.77) + ')');
    fill.addColorStop(shadow ? 0.81 : 0.44, 'rgba(' + rgb + ',' + (shadow ? 0.17 : 0.22) + ')');
    fill.addColorStop(1, 'rgba(' + rgb + ',0)');
    ctx.fillStyle = fill;
    ctx.fillRect(0, 0, 64, 64);
    const tex = new T.CanvasTexture(canvas);
    tex.colorSpace = T.SRGBColorSpace;
    return tex;
  }
  function shadow(width, depth) {
    if (!shadowTex) shadowTex = softTexture(true);
    const mesh = new T.Mesh(
      new T.PlaneGeometry(width, depth),
      new T.MeshBasicMaterial({
        map: shadowTex,
        transparent: true,
        depthWrite: false,
        opacity: 0.7,
        polygonOffset: true,
        polygonOffsetFactor: -2
      })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.y = 0.02;
    mesh.renderOrder = 1;
    return mesh;
  }
  function halo(tone, size) {
    if (!haloTex) haloTex = softTexture(false);
    const s = new T.Sprite(
      new T.SpriteMaterial({
        map: haloTex,
        color: tone,
        transparent: true,
        opacity: 0.65,
        blending: T.AdditiveBlending,
        depthWrite: false
      })
    );
    s.scale.set(size, size, 1);
    return s;
  }
  function camp(b, x, z, s, flames = b) {
    const r = random(12);
    for (let i = 0; i < 9; i++) {
      const a = (i * TAU) / 9;
      b.add(
        'rock',
        x + Math.cos(a) * s * 0.66,
        s * 0.12,
        z + Math.sin(a) * s * 0.66,
        s * 0.28,
        s * 0.2,
        s * 0.26,
        choose(r, [0x635e62, 0x807275, 0x706965]),
        0,
        a
      );
    }
    for (let i = 0; i < 4; i++)
      b.add('stem', x, s * 0.24, z, 0.24 * s, 1.12 * s, 0.25 * s, 0x583b39, Math.PI / 2, i * 0.8);
    for (let i = 0; i < 7; i++) {
      const a = i * 2.4;
      flames.add(
        'oct',
        x + Math.cos(a) * s * 0.16,
        s * (0.43 + (i % 2) * 0.14),
        z + Math.sin(a) * s * 0.16,
        0.19 * s,
        s * (0.4 + (i % 3) * 0.12),
        s * 0.2,
        i % 2 ? 0xffb25f : 0xf17948,
        0,
        a,
        0.12 * Math.sin(a),
        false
      );
    }
    flames.add('oct', x, 0.53 * s, z + 0.2 * s, 0.15 * s, 0.42 * s, 0.14 * s, 0xffeab1, 0, 0, 0.06, false);
  }
  function tent(b, x, z, s) {
    b.add('tent', x, 0, z, s * 2.0, s * 2.0, s * 2.1, 0xc8956e);
    b.add('tentDoor', x, 0, z, s * 2.0, s * 2.0, s * 2.1, 0x574747);
    b.add('shadow', x + 0.24, 0.02, z, 5.0 * s, 4.2 * s, 1, 0xffffff, -Math.PI / 2);
    for (const side of [-1, 1]) {
      b.line(x - s * 0.14, s * 2.0, z + s * 1.39, x + side * s * 2.38, 0.06, z + s * 2.42, 0.026 * s, 0xcac2a3);
      b.line(x - s * 0.14, s * 1.99, z + s * 1.39, x + side * 0.8 * s, 0.05, z + s * 1.89, 0.026 * s, 0xb78864);
      b.add('stem', x + side * s * 2.38, 0.16, z + s * 1.78, 0.1, 0.34, 0.11, 0x695148);
    }
  }
  function creature(type) {
    const root = new T.Group(),
      b = new Batch(root);
    if (type === 'moth') {
      root.userData.wings = [];
      b.add('oct', 0, 0, 0, 0.09, 0.26, 0.12, 0xffdb83, 0, 0, 0, false);
      for (const side of [-1, 1]) {
        const wing = new T.Group();
        wing.add(simpleModel('oct', 0.55, 0.39, 0.07, 0xffdc85, side * 0.24, 0.1, 0, 0, 0, side * 0.55, true));
        wing.add(simpleModel('oct', 0.33, 0.26, 0.06, 0xda9652, side * 0.15, -0.1, 0, 0, 0, -side * 0.3, true));
        wing.add(simpleModel('oct', 0.12, 0.16, 0.07, 0x885331, side * 0.34, 0.13, 0.036, 0, 0, side * 0.55, true));
        b.line(side * 0.015, 0.09, 0, side * 0.11, 0.22, 0, 0.014, 0xffdc85, false);
        root.userData.wings.push(wing);
        root.add(wing);
      }
    } else if (type === 'guardian') {
      for (const s of [-1, 1]) {
        b.add('stone', s * 1.11, 1.32, 0, 1.53, 2.68, 1.65, 0x626071, 0, 0, -s * 0.09);
        b.add('rock', s * 1.14, 0.48, -0.28, 1.03, 0.62, 1.22, 0x595666);
        b.add('pebble', s * 2.32, 4.42, 0.0, 1.18, 1.16, 1.12, 0x7b7482);
        b.add('stone', s * 2.58, 3.25, -0.1, 1.23, 1.93, 1.31, 0x605967, 0.04, 0, s * 0.2);
        b.add('rock', s * 2.86, 2.26, -0.2, 0.84, 0.88, 0.83, 0x847b84);
        b.add('crystal', s * 2.46, 5.35, 0.04, 0.66, 1.73, 0.69, 0xac8cd9, 0.2, 0, -s * 0.45);
        b.add('box', s * 0.44, 5.74, 0.83, 0.48, 0.105, 0.06, 0xffdd87, 0, 0, s * 0.07, false);
      }
      b.add('pebble', 0, 3.71, 0, 2.2, 1.88, 1.25, 0x716b77);
      b.add('stone', 0, 5.64, 0.02, 2.08, 1.66, 1.69, 0x89828b);
      b.add('rock', 0, 6.38, 0, 1.12, 0.48, 0.96, 0x696473);
      sigil(b, 0, 3.93, 1.13, 1.18, 0xfbd089);
      for (let i = 0; i < 7; i++) {
        const s = i % 2 ? -1 : 1;
        b.line(
          s * 0.2,
          3.15,
          1.09,
          s * (0.98 + i * 0.1),
          2.82 + i * 0.33,
          0.92,
          0.08,
          i % 2 ? 0xb98560 : 0x91856b
        );
      }
    } else {
      const forest = type === 'madremonte',
        water = type === 'mohan';
      const cloth = forest ? 0x53735f : water ? 0x497775 : 0x945f79,
        hair = forest ? 0x425846 : water ? 0x45494b : 0x423744;
      b.add('cone', 0, 1.16, 0, forest ? 1.7 : 1.12, 2.32, 1.12, cloth);
      b.add('pebble', 0, 2.19, 0, 0.42, 0.58, 0.36, water ? 0x8e8373 : 0x8d7567);
      b.add('pebble', 0, 2.4, -0.06, 0.48, 0.46, 0.43, hair);
      for (const s of [-1, 1]) {
        b.line(s * 0.25, 1.87, 0, s * 0.64, 1.14, 0.13, 0.23, cloth);
        b.line(s * 0.64, 1.14, 0.13, s * 0.82, 1.29, 0.29, 0.12, hair);
        b.add('oct', s * 0.13, 2.26, 0.33, 0.054, 0.028, 0.025, forest ? 0xbeeac3 : 0xeccf91, 0, 0, 0, false);
      }
      const r = random(48);
      for (let i = 0; i < (forest ? 23 : 12); i++) {
        const a = (i * TAU) / (forest ? 23 : 12);
        if (forest) {
          b.add(
            'leaf',
            Math.cos(a) * 0.35,
            2.34,
            Math.sin(a) * 0.3,
            1.0,
            0.64 + r() * 0.5,
            1,
            choose(r, [0x648564, 0x879579, 0x4e715c]),
            0.7 * Math.cos(a),
            a,
            0.6 * Math.sin(a)
          );
          b.add(
            'leaf',
            Math.cos(a) * 0.54,
            0.61 + r() * 0.62,
            Math.sin(a) * 0.4,
            0.75,
            0.74,
            0.8,
            choose(r, [0x6d866b, 0x486c62]),
            0.46 * Math.cos(a),
            a,
            0.52 * Math.sin(a)
          );
        } else
          b.add(
            'stem',
            Math.cos(a) * 0.33,
            2.0 + (r() - 0.5) * 0.22,
            Math.sin(a) * 0.28 - 0.035,
            0.13,
            0.67 + r() * 0.48,
            0.15,
            hair,
            0.16 * Math.cos(a),
            a,
            0.12 * Math.sin(a)
          );
      }
      if (type === 'patasola') b.add('stone', 0, 0.23, 0.0, 0.29, 0.53, 0.38, 0x4c3b45);
    }
    b.flush();
    return root;
  }
  function apparition() {
    const root = new T.Group(),
      b = new Batch(root),
      jade = 0x8cb9af,
      pale = 0xd5dbc2,
      gold = 0xeccd90;
    b.add('cone', 0, 1.2, 0, 1.09, 2.26, 0.8, jade);
    b.add('pebble', 0, 2.31, 0, 0.242, 0.319, 0.21, 0xc5a38a);
    b.add('pebble', 0, 2.44, -0.055, 0.26, 0.245, 0.23, 0x596a70);
    b.add('stone', 0, 2.09, -0.15, 0.47, 0.64, 0.26, 0x637779);
    b.add('ring', 0, 2.49, 0.025, 0.51, 0.085, 0.34, gold, Math.PI / 2);
    for (let i = 0; i < 6; i++) {
      const x = (i - 2.5) * 0.14;
      b.line(x * 0.24, 1.76, 0.135, x, 0.25, 0.21, 0.024, pale);
    }
    // Mother holding her child, with a woven wrap crossing both arms.
    b.add('pebble', 0.21, 1.57, 0.22, 0.23, 0.35, 0.19, 0xc8bf91, -0.15, 0, -0.35);
    b.add('pebble', 0.32, 1.84, 0.235, 0.142, 0.152, 0.135, 0xc4a38b);
    b.add('pebble', 0.33, 1.91, 0.21, 0.144, 0.097, 0.135, 0x66716c);
    b.line(-0.28, 1.85, 0.02, -0.34, 1.53, 0.23, 0.15, jade);
    b.line(-0.34, 1.53, 0.23, 0.2, 1.41, 0.35, 0.12, pale);
    b.line(0.27, 1.83, 0.025, 0.38, 1.56, 0.25, 0.15, jade);
    b.line(0.38, 1.56, 0.25, 0.23, 1.45, 0.31, 0.13, pale);
    b.add('thinRing', 0, 1.65, -0.19, 2.17, 2.17, 2.17, gold, 0, 0, 0, false);
    b.add('ring', 0, 0.09, 0, 1.51, 1.51, 1.51, 0x9cdbd2, -Math.PI / 2, 0, 0, false);
    b.flush();
    const glow = halo(0xa1f6de, 3.6);
    glow.position.y = 1.55;
    root.add(glow);
    root.visible = false;
    return root;
  }
  function portraitOfItzel() {
    const root = new T.Group();
    // Hair knot, forehead, nose, chin and the shoulders of her woven ruana.
    const strokes = [
      [[-.32,1.92],[-.51,2.09],[-.47,2.28],[-.29,2.35],[-.14,2.28]],
      [[-.36,1.73],[-.39,2.02],[-.22,2.24],[.02,2.33],[.24,2.27],[.35,2.11],[.37,1.98],[.49,1.86],[.38,1.82],[.38,1.73],[.31,1.62],[.14,1.58],[.1,1.42]],
      [[-.34,1.96],[-.21,2.04],[-.1,2.14],[.1,2.18],[.27,2.12]],
      [[.19,1.99],[.28,2.00],[.32,1.97]], [[.20,1.93],[.27,1.95]],
      [[-.28,1.79],[-.21,1.57],[-.73,1.29],[-.98,.45],[-.49,.39],[-.35,.16],[.45,.16],[.63,.48],[.97,.47],[.73,1.23],[.1,1.42]],
      [[-.66,1.31],[-.08,.8],[.65,1.24]], [[-.79,.84],[-.11,.35],[.82,.91]],
      [[-.23,1.54],[-.04,1.28],[.12,1.44]]
    ];
    const points = [];
    for (const stroke of strokes) {
      for (let i = 1; i < stroke.length; i++) {
        for (const [x, y] of [stroke[i-1], stroke[i]]) points.push(new T.Vector3(x, y, 0));
      }
    }
    const geometry = new T.BufferGeometry().setFromPoints(points);
    const ink = new T.LineSegments(geometry, new T.LineBasicMaterial({ color: 0xffe6ab }));
    root.add(ink);
    root.userData.stroke = geometry;
    root.userData.length = points.length;
    const glow = halo(0xe8ba70, 2.9);
    glow.position.y = 1.35;
    root.add(glow);
    root.visible = false;
    return root;
  }
  function makeEntity(data, level) {
    const root = new T.Group(),
      b = new Batch(root),
      r = random(24),
      gold = 0xf8d88d,
      aqua = 0xa6e2d3;
    switch (data.type) {
      case 'crystalStep': {
        b.add('stone', 0, 0.22, 0, 2.8, 0.49, 2.8, 0x777189);
        for (let i = 0; i < 5; i++) {
          const a = (i * 2 * Math.PI) / 5;
          b.add('oct', Math.cos(a) * 1.1, 0.48, Math.sin(a) * 1.1, 0.26, 0.75, 0.25, 0xa7cbd4);
        }
        const glow = halo(0xb8eedd, 3.4);
        glow.position.y = 0.72;
        root.add(glow);
        root.userData.crystalGlow = glow;
        break;
      }
      case 'stone':
        b.add('stone', 0, 0.34, 0, 2.85, 0.8, 2.85, 0x809491);
        b.add('ring', 0, 0.76, 0, 1.55, 1.55, 1.55, gold, -Math.PI / 2, 0, 0, false);
        break;
      case 'raft':
        for (let i = 0; i < 9; i++)
          b.add('pole', (i - 4) * 0.36, 0.38, 0, 0.4, 3.8, 0.4, i % 2 ? 0xac8e5e : 0x89724e, Math.PI / 2);
        for (const z of [-1, 1]) b.add('box', 0, 0.54, z, 3.48, 0.16, 0.15, 0x765b45);
        b.add('stem', -1.35, 1.3, 0, 0.13, 1.9, 0.13, 0xac8e5e);
        break;
      case 'dock':
        b.add('stem', 0, 0.7, 0, 0.21, 1.5, 0.21, 0x8a7455);
        b.add('ring', 0, 1.35, 0, 0.65, 0.65, 0.65, gold);
        break;
      case 'log':
        b.add('box', 0, -3.46, 0, 67, 0.14, 5, 0x292e3a);
        for (const x of [-0.65, 0.65]) b.add('pole', x, 0.34, 0, 1.25, 6.8, 1.25, 0x8b674d, Math.PI / 2);
        for (const z of [-2, 0, 2]) b.add('box', 0, 0.75, z, 2.4, 0.12, 0.12, 0xb08c62);
        break;
      case 'cover':
        for (let i = 0; i < 11; i++)
          stalk(b, Math.cos(i * 2.4) * 1.9, 0, Math.sin(i * 2.4) * 1.9, 1.3 + r() * 0.55, r);
        break;
      case 'perch':
        break;
      case 'shard':
        b.add('stone', 0, 0.5, 0, 0.8, 0.7, 0.39, 0xbba287);
        sigil(b, 0, 0.53, 0.23, 0.33, gold);
        break;
      case 'voice':
        for (const side of [-1, 1])
          b.add('ring', 0, 1.13, 0, 1.3 + side * 0.4, 1.3 + side * 0.4, 1, aqua, 0, 0, 0, false);
        break;
      case 'mirror':
        b.add('stone', 0, 0.42, 0, 1.2, 0.85, 1.1, 0x78778a);
        b.add('oct', 0, 1.47, 0, 0.8, 0.98, 0.23, 0xb4f0f1, 0, 0.3);
        b.add('box', 0, 0.14, -3.7, 0.15, 0.1, 7.2, 0xffdd87, 0, 0, 0, false);
        break;
      case 'bell': {
        const n = Number(data.id.slice(-1)),
          tint = [0xe7ac65, 0x7ac8ad, 0xa4b7ed][n];
        for (const side of [-1, 1]) b.add('stem', side * 0.83, 1.35, 0, 0.15, 2.7, 0.15, 0x806a54);
        b.add('box', 0, 2.65, 0, 2.0, 0.17, 0.25, 0x968162);
        b.add('cone', 0, 1.7 + n * 0.12, 0, 1.25 - n * 0.15, 1.36 - n * 0.22, 1.25 - n * 0.15, tint);
        b.add('oct', 0, 1.05 + n * 0.18, 0, 0.21, 0.23, 0.21, gold);
        const glow = halo(tint, 4.8);
        glow.position.y = 1.65;
        root.add(glow);
        root.userData.bellGlow = glow;
        break;
      }
      case 'gate':
        gate(b, 0, 0, 0, 1.02);
        if (data.id !== 'exit0' && data.id !== 'seal') {
          const door = new T.Group(), panel = new Batch(door);
          panel.add('stone', 0, 1.45, 0, 2.65, 2.8, 0.46, 0x797775);
          panel.add('ring', 0, 1.56, 0.31, 0.56, 0.56, 0.56, gold);
          panel.flush();
          root.add(door);
          root.userData.door=door;
        }
        break;
      case 'camp': {
        const flameGroup = new T.Group();
        const flames = new Batch(flameGroup);
        camp(b, 0, 0, 1.04, flames);
        flames.flush();
        root.userData.flames = flameGroup;
        root.add(flameGroup);
        break;
      }
      case 'note':
        b.add('stone', 0, 0.42, 0, 1.14, 0.82, 0.93, 0x58646b, 0, 0.12);
        for (const side of [-1, 1]) {
          b.add('box', side * 0.205, 0.89, -0.015, 0.41, 0.06, 0.59, 0xe6cfa5, -0.14, 0, -side * 0.1);
          for (let i = 0; i < 4; i++)
            b.add(
              'box',
              side * 0.215,
              0.94 + (i - 1) * 0.013,
              -0.14 + i * 0.079,
              0.25 - (i % 2) * 0.045,
              0.009,
              0.013,
              0x8c6e5a,
              -0.13
            );
        }
        break;
      case 'star':
        stele(b, 0, 0, 0, 2.0, gold, { seed: 2, spiral: 3, wing: 4 }[data.id] || 1);
        break;
      case 'altar':
        if (data.id === 'echo') {
          gate(b, 0, 0, -1.65, 0.81);
          b.add('ring', 0, 1.57, 0.34, 0.55, 0.55, 0.55, gold);
        }
        b.add('stone', 0, 0.26, 0, 2.5, 0.52, 1.75, 0x59646b);
        b.add('stone', 0, 0.77, 0, 1.62, 0.64, 1.12, 0x84908c);
        b.add('disc', 0, 1.13, 0, 1.07, 0.12, 1.04, 0xc3a274);
        sigil(b, 0, 0.84, 0.61, 0.44, gold);
        break;
      case 'offering':
        b.add('rock', 0, 0.13, 0, 0.48, 0.18, 0.39, 0x5e6869);
        b.add('oct', 0, 0.57, 0, 0.22, 0.33, 0.14, gold, 0, 0, 0, false);
        b.add('ring', 0, 0.57, 0, 0.64, 0.64, 0.64, 0xe9b879, 0, 0, 0, false);
        break;
      case 'memory':
        b.add('oct', 0, 0.85, 0, 0.23, 0.43, 0.16, aqua, 0, 0.3, 0, false);
        diamond(b, 0, 0.85, 0.03, 0.57, gold, 0.04);
        break;
      case 'heart':
        b.add('oct', -0.115, 0.49, 0, 0.19, 0.19, 0.18, 0xec8a80);
        b.add('oct', 0.115, 0.49, 0, 0.19, 0.19, 0.18, 0xeb8b84);
        b.add('cone', 0, 0.35, 0, 0.48, 0.39, 0.4, 0xe78c83, 0, 0, Math.PI);
        break;
      case 'herb':
        stalk(b, 0, 0, 0, 0.92, r);
        break;
      case 'sluice':
      case 'mechanism':
        if (data.type === 'sluice') {
          for (let i = 0; i < 9; i++)
            b.add('box', 0, 0.15, 0.19 * i - 0.3, 2.88, 0.27, 0.175, i % 2 ? 0x8e795f : 0x7b6b56);
          for (const side of [-1, 1]) b.add('stem', side * 1.29, 0.37, 0.89, 0.18, 0.68, 0.2, 0x77624c);
        }
        b.add('stone', 0, 0.39, 0, 1.43, 0.78, 1.12, 0x797a78);
        b.add('box', 0, 0.89, 0, 0.76, 0.2, 0.7, 0xac9977);
        {
          const arm = new T.Group(),
            joint = new Batch(arm);
          joint.line(0, 0, 0, 0, 0.74, 0.14, 0.125, 0xa78869);
          joint.add('oct', 0, 0.75, 0.14, 0.17, 0.19, 0.16, data.type === 'sluice' ? aqua : gold);
          if (data.type === 'sluice') {
            joint.add('ring', 0, 0, 0.17, 1.85, 1.85, 1.85, 0xa48662);
            for (let n = 0; n < 6; n++) {
              const a = (n * Math.PI) / 3;
              joint.line(0, 0, 0.17, 0.86 * Math.cos(a), 0.86 * Math.sin(a), 0.17, 0.075, 0xc2a073);
            }
          }
          joint.flush();
          arm.position.set(0, data.type === 'sluice' ? 1.45 : 0.93, 0);
          root.add(arm);
          root.userData.arm = arm;
          if (data.type === 'sluice') {
            for (let i = 0; i < 3; i++) {
              const angle = (i - 1) * 0.82;
              b.add(
                'oct',
                Math.sin(angle) * 0.73,
                0.94 + Math.cos(angle) * 0.73,
                -0.1,
                0.048,
                0.048,
                0.043,
                gold,
                0,
                0,
                0,
                false
              );
            }
          }
        }
        break;
      case 'chime':
        if (data.id==='reeds') {
          for(let n=0;n<17;n++) {
            const a=n*2.4, x=Math.sin(a)*0.9, z=Math.cos(a)*0.7, h=1.18+r()*0.7;
            b.line(x,0,z,x+0.17,h,z,0.045,0x99aa77);
            b.add('pole',x+0.18,h,z,0.11,0.3,0.11,0xb9a16e,0,0,-0.13);
          }
          b.add('ring',0,0.17,0,2.35,2.35,2.35,gold,-Math.PI/2,0,0,false);
          break;
        }
        b.add('stone', 0, 0.14, 0, 1.36, 0.28, 0.94, 0x627471);
        b.add('stem', 0, 1.04, 0, 0.2, 1.76, 0.21, 0x5e534b);
        b.add('box', 0, 1.98, 0, 1.56, 0.16, 0.23, 0x83765b);
        for (let i = 0; i < 4; i++) {
          const x = (i - 1.5) * 0.29,
            len = 0.52 + i * 0.12;
          b.line(x, 1.91, 0, x, 1.69, 0, 0.026, 0xbab39b);
          b.add('pole', x, 1.68 - len / 2, 0, 0.15, len, 0.15, 0xd0b87a);
        }
        break;
      case 'block':
        b.add('stone', 0, 0.77, 0, 1.57, 1.54, 1.52, 0x817a8a);
        diamond(b, 0, 0.81, 0.755, 0.33, gold, 0.052);
        break;
      case 'plate':
        b.add('disc', 0, 0.065, 0, 2.06, 0.17, 2.06, 0x8a7b7c);
        b.add('ring', 0, 0.16, 0, 1.52, 1.52, 1.52, gold, -Math.PI / 2, 0, 0, false);
        break;
      case 'crystal':
        crystalCluster(b, 0, 0, 0, 1.24, r);
        break;
      default:
        stele(b, 0, 0, 0, 1.28, level === 3 ? gold : aqua);
    }
    if (['exit1', 'exit2', 'echo'].includes(data.id)) {
      const key = new T.Group(),
        ink = new Batch(key);
      ink.add('ring', 0, 0.42, 0, 0.52, 0.52, 0.52, gold);
      ink.add('box', 0, 0, 0, 0.12, 0.6, 0.13, gold);
      ink.add('box', 0.1, -0.23, 0, 0.24, 0.12, 0.13, gold);
      ink.flush();
      root.add(key);
      key.visible = false;
      root.userData.key = key;
    }
    b.flush();
    if (data.type === 'gate' || data.type === 'camp' || data.type === 'memory') {
      const glow = halo(data.type === 'memory' ? 0x8cfff3 : 0xffbd70, data.type === 'gate' ? 2.4 : 1.9);
      glow.position.set(0, data.type === 'gate' ? 2.58 : 0.7, 0.04);
      root.add(glow);
    }
    if (!['log','stone','raft','cover','perch','plate'].includes(data.type)) {
      const base = shadow(data.type === 'gate' ? 7.8 : 1.9, data.type === 'gate' ? 4.2 : 1.35);
      if (data.type === 'gate') {
        base.position.set(0.43, 0.057, -0.44);
        base.material.opacity = 0.88;
      }
      root.add(base);
    }
    return root;
  }
  function waterSurface(parent, b, r) {
    const uniforms = { t: { value: 0 }, level: { value: 0 } };
    const material = new T.ShaderMaterial({
      uniforms,
      side: T.DoubleSide,
      vertexShader: `uniform float t; uniform float level; varying vec3 wp; void main(){vec4 p=modelMatrix*vec4(position,1.);p.y+=level*.21+.024*sin(p.x*1.7+p.z*1.4+t*1.4);wp=p.xyz;gl_Position=projectionMatrix*viewMatrix*p;}`,
      fragmentShader: `uniform float t; varying vec3 wp; void main(){vec2 p=wp.xz;float wav=sin(p.y*8.+sin(p.x*1.1+t)+t*1.4+sin(p.x*.29)*3.);
        float bands=sin(p.y*2.4+sin(p.x*.65+t*.23)*1.65)+.60*sin(p.x*.36-p.y*.7);
        float foam=smoothstep(.75,1.,wav)*smoothstep(.57,1.20,bands);
        float nearBank=smoothstep(2.2,3.24,abs(wp.z+51.));
        vec3 c=mix(vec3(.14,.39,.43),vec3(.31,.60,.62),clamp(.5+.23*bands,0.,1.)); c+=vec3(.40,.38,.34)*foam*(.52+.36*nearBank);
        gl_FragColor=vec4(c,1.);}`
    });
    function patch(x, z, w, h, circle) {
      const g = circle ? new T.CircleGeometry(1, 48) : new T.PlaneGeometry(1, 1, 10, 4);
      const m = new T.Mesh(g, material);
      m.rotation.x = -Math.PI / 2;
      m.position.set(x, 0.098, z);
      m.scale.set(w, h, 1);
      parent.add(m);
    }
    patch(0, -51, 86, 7.0, false);

    for (const [cx, cz, rx, rz] of coves) {
      patch(cx, cz, rx, rz, true);
      for (let i = 0; i < 33; i++) {
        const a = r() * TAU,
          rr = 0.48 + r() * 0.46,
          x = cx + Math.cos(a) * rx * rr,
          z = cz + Math.sin(a) * rz * rr;
        const size = 0.36 + r() * 0.61;
        b.add('disc', x, 0.218, z, size, 0.035, size * 0.8, choose(r, [0x7ba58d, 0x8eac8d, 0x93b6a1]), 0, a);
        if (i % 6 === 0) b.add('oct', x, 0.3, z, 0.12, 0.155, 0.13, 0xe8c0ca);
      }
      for (let i = 0; i < 35; i++) {
        const a = r() * TAU,
          x = cx + Math.cos(a) * rx * 0.95,
          z = cz + Math.sin(a) * rz * 0.94,
          s = 0.46 + r() * 0.42;
        b.line(x, 0.16, z, x + 0.065, s, z, 0.032, 0x7d9778);
        b.add('pole', x + 0.065, s, z, 0.07, 0.23, 0.075, 0x987d67, 0, 0, -0.1);
      }
    }
    for (let i = 0; i < 76; i++) {
      const x = (r() - 0.5) * 78,
        z = -51 + (r() - 0.5) * 5.8;
      if (Math.abs(x) < 4) continue;
      const size = 0.25 + r() * 0.5;
      b.add(
        'disc',
        x,
        0.159,
        z,
        size,
        0.03,
        size * 0.84,
        choose(r, [0x658c75, 0x8bb395, 0x7ca084]),
        0,
        r() * TAU
      );
      if (i % 6 === 0) b.add('oct', x, 0.22, z, 0.13, 0.09, 0.13, 0xe8c6ca);
    }
    for (let i = 0; i < 15; i++) {
      const x = -36 + r() * 2,
        z = -39 + (r() - 0.5) * 4,
        h = 5 + r() * 3;
      b.add('rock', x - 0.6, h * 0.42, z, h * 0.53, h * 0.74, h * 0.53, 0x657c77);
      b.add(
        'box',
        x + 0.93,
        h * 0.43,
        z,
        0.18,
        h * 0.84,
        0.17 + r() * 0.31,
        i % 3 ? 0xa0cfc7 : 0xd1e0ce,
        0,
        0,
        -0.07
      );
    }
    b.add('stone',0,0.24,-34,4.8,0.64,5.25,0x968e78);
    for (const z of [-32.4,-35.1]) b.add('stone',0,0.38,z,3.6,0.49,1.7,0xa89c7f);
    return uniforms;
  }
  function caveWalls(b, r) {
    const south = random(314);
    for (let x = -39; x <= 39; x += 4.1) {
      const size = 5 + south() * 2;
      b.add('rock', x, 4.1, 28, size * 1.3, size * 1.8, size, 0x504b63, 0, south() * TAU);
    }
    for (let z = -113; z < 18; z += 2.55)
      for (const side of [-1, 1]) {
        const size = 3.7 + r() * 4.4,
          x = side * (35.3 + r() * 3.0);
        b.add(
          'rock',
          x,
          size * 0.55,
          z,
          size * 0.73,
          size * 1.58,
          size,
          choose(r, [0x514b60, 0x63596a, 0x5b5367]),
          0.16,
          r() * TAU
        );
        if (r() < 0.42) crystalCluster(b, x - side * 3.3, 0.1, z, 1.55 + r() * 1.25, r);
        if (r() < 0.5)
          b.add(
            'crystal',
            x - side * 2,
            9 + r() * 3,
            z,
            2.7,
            5.0 + r() * 3.7,
            2.7,
            0x675b75,
            Math.PI,
            0.16,
            side * 0.24
          );
      }
    for (let x = -40; x <= 40; x += 4.3) {
      const s = 4 + r() * 3;
      b.add('rock', x, 4.1, -104, s * 1.3, s * 1.8, s * 0.9, 0x504b63, 0, r() * TAU);
      b.add('crystal', x, 10, -103, s * 0.38, s * 1.35, s * 0.32, 0x877299, 0, r() * TAU);
    }
    for (let z = -101; z < 15; z += 10) {
      for (const side of [-1, 1]) {
        b.add('stone', side * 28, 2.65, z, 2.15, 5.3, 2.4, 0x6c626f, 0, side * 0.13, side * 0.065);
        b.add('stone', side * 28, 5.36, z, 2.7, 0.65, 2.65, 0x8b7882);
        if (r() > 0.4) sigil(b, side * 28, 4.42, z + 1.2, 0.77, 0xceaa78);
      }
    }
    for (let i = 0; i < 32; i++) {
      const x = -31 + i * 2;
      b.add('stone', x, 0.035, -47, 1.8, 0.21, 4.6, 0x6b5d70);
      for (const side of [-1, 1])
        b.add('box', x, 0.16, -47 + side * 2.25, 1.42, 0.025, 0.06, 0xc29695, 0, 0, 0, false);
    }
    for (let z = -107; z <= 20; z += 5.3) {
      for (let x = -38; x <= 38; x += 8.25) {
        const width = 6.5 + r() * 2.7,
          ceiling = 14.9 + Math.sin(z * 0.14) * 1.44 - Math.abs(x) * 0.075;
        b.add(
          'rock',
          x,
          ceiling,
          z,
          width,
          2.3 + r() * 1.65,
          5.3,
          choose(r, [0x514759, 0x63556a, 0x4c465d]),
          r() * 0.15,
          r() * TAU
        );
        if (r() < 0.53) {
          const drop = 2 + r() * 3;
          b.add(
            'crystal',
            x,
            ceiling - drop * 0.6,
            z,
            1.3 + r() * 0.75,
            drop,
            1.69,
            0x675675,
            Math.PI,
            0.1,
            r() * 0.29
          );
        }
      }
    }
  }
  function sealedPassage() {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      side: T.DoubleSide,
      uniforms: { t: { value: 0 } },
      vertexShader:
        'varying vec2 v;void main(){v=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
      fragmentShader: `uniform float t;varying vec2 v;
      void main(){
        float w=v.x*64.;float h=v.y*3.2;
        float strand=abs(fract(w*.34+h*.56+.12*sin(w*.67+t*.28))-.5);
        float strand2=abs(fract(w*.30-h*.63+.09*cos(w*.52-t*.18))-.5);
        float ink=1.-smoothstep(.009,.035,min(strand,strand2));
        float rim=.56*exp(-h*3.);
        float strength=(.13+ink*.62+rim)*(1.-smoothstep(.52,1.,v.y));
        gl_FragColor=vec4(mix(vec3(.48,.35,.65),vec3(.95,.78,.57),ink),strength);
      }`
    });
    const fence = new T.Mesh(new T.PlaneGeometry(65, 3.2), material);
    fence.position.set(0, 1.5, -42.5);
    fence.renderOrder = 3;
    return fence;
  }
  function arenaBoundary() {
    const material = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexShader:
        'varying vec2 p;void main(){vec4 wp=modelMatrix*vec4(position,1.);p=wp.xz;gl_Position=projectionMatrix*viewMatrix*wp;}',
      fragmentShader: `varying vec2 p;void main(){
        float edge=abs(max(length(p-vec2(0.,-85.))-30.,p.y+63.));
        if(edge>.42)discard;
        gl_FragColor=vec4(.95,.80,.54,(1.-smoothstep(.035,.42,edge))*.83);
      }`
    });
    const boundary = new T.Mesh(new T.PlaneGeometry(66, 46), material);
    boundary.rotation.x = -Math.PI / 2;
    boundary.position.set(0, 0.15, -80);
    boundary.renderOrder = 2;
    return boundary;
  }
  function setupLand(level, entities, preview) {
    const parent = new T.Group(),
      horizon = new T.Group(),
      b = new Batch(parent);
    const theme = themes[level],
      r = random(1576 + level * 457 + (preview ? 31 : 0));
    groundMesh(parent, theme, preview, level, r);
    if (!preview) {
      // El terreno continúa más allá del mapa cuando se gira hacia la entrada.
      const ground = new T.Mesh(new T.PlaneGeometry(410, 400), new T.MeshLambertMaterial({ color: theme.grass[0] }));
      ground.rotation.x = -Math.PI / 2;
      ground.position.set(0, -0.32, -42);
      parent.add(ground);
      if (level !== 3) {
        const south = random(3198 + level);
        for (let i = 0; i < 120; i++) {
          const x = (south() - 0.5) * 138, z = 24 + south() * 33, size = 3.5 + south() * 4;
          b.add('pine', x, -0.3, z, size, size, size, choose(south, theme.tree), 0, south() * TAU);
        }
      }
    }
    distantPeaks(horizon, preview, level);
    parent.add(horizon);
    plantScatter(b, theme, preview, level, r, entities);
    let water = null;
    if (preview) {
      const x = 8.75,
        z = -10.8;
      gate(b, x, height(x, z, true), z, 1.58);
      stele(b, 1.6, height(1.6, -2, true), -2.0, 1.78, 0xf5cb87, 0);
      stele(b, 13.8, height(13.8, -5, true), -5, 2.42, 0x97d6ce, 1);
      for (const side of [-1, 1]) {
        stele(b, x + side * 5.4, height(x + side * 5.4, z - 1, true), z - 1, 2.42, 0xdfb677);
        for (let k = 0; k < 6; k++) {
          const size = 1 + r() * 0.8,
            rx = x + side * (3.75 + k * 1.29),
            rz = z - 0.3 - r() * 1.0;
          b.add(
            'stone',
            rx,
            0.42 * size,
            rz,
            1.56 * size,
            size,
            1.18 * size,
            choose(r, theme.stone),
            r() * 0.16,
            r() * 0.39,
            (r() - 0.5) * 0.2
          );
          if (k % 3 === 0)
            b.add(
              'stone',
              rx,
              1.02 * size,
              rz,
              size,
              size * 0.48,
              size,
              choose(r, theme.stone),
              0.03,
              0.3,
              0.13
            );
        }
      }
      for (let i = 0; i < 26; i++) {
        const z = 5.2 - i * 0.53,
          x = pathX(z, true) + (r() - 0.5) * 0.7;
        b.add(
          'stone',
          x,
          height(x, z, true) + 0.04,
          z,
          1.0 + r() * 0.73,
          0.13,
          0.34 + r() * 0.19,
          choose(r, ['#7d7c84', '#928a89', '#787e83']),
          0,
          (r() - 0.5) * 0.43,
          0.012
        );
      }
    } else if (level === 0) {
      tent(b, -7, -5.8, 1.45);
      tent(b, -12, -12.6, 1.08);
      for (let i = 0; i < 2; i++) {
        b.add('stone', -6.3 + i * 1.15, 0.43, -2.2, 0.98, 0.79, 0.84, 0x8c715c, 0, 0.08);
        b.add('box', -6.3 + i * 1.15, 0.45, -1.8, 0.91, 0.11, 0.07, 0x504c48, 0, 0, 0.1);
      }
      b.add('pole', -2.0, 0.39, -4.3, 0.62, 2.55, 0.62, 0x655347, Math.PI / 2, 0.94);
      b.add('box', -4.1, 1.16, -1.7, 1.89, 0.16, 0.88, 0x896e59);
      for (const side of [-1, 1])
        b.add('stem', -4.1 + side * 0.64, 0.59, -1.7, 0.16, 1.12, 0.17, 0x66554e, 0, 0, side * 0.09);
      b.add('pole', -4.1, 1.35, -1.55, 0.16, 0.79, 0.16, 0xd6c9aa, 0.1, 0, Math.PI / 2);
      [
        [-10, -1, 7.4],
        [-13, -6.3, 9.2],
        [12, -10, 7.6],
        [9, -17, 5.8],
        [14, -25, 10.2],
        [-12, -20, 7]
      ].forEach(([x, z, h]) => {
        b.add('stem', x, h * 0.13, z, h * 0.1, h * 0.26, h * 0.1, 0x493e43);
        b.add('pine', x, 0, z, h, h, h, choose(r, theme.tree), 0, r() * TAU);
      });
    } else if (level === 1) {
      for (let z = -6; z > -96; z -= 12) {
        const side = Math.round(z) % 4 === 0 ? 1 : -1;
        const x = side * (9 + Math.sin(z) * 4);
        b.add('stone', x, 0.44, z, 2.1, 0.94, 1.5, 0x636b71, 0, r() * 0.44);
        b.add('stone', x + 0.13, 1.21, z, 1.22, 0.63, 0.92, 0x778282, 0, r() * 0.54);
        b.add('rock', x - 0.1, 1.65, z, 0.4, 0.26, 0.36, 0x95988d);
      }
    } else if (level === 2) water = waterSurface(parent, b, r);
    else caveWalls(b, r);
    b.flush();
    return { root: parent, horizon, water };
  }
  function motes() {
    const count = 180,
      a = [],
      colors = [],
      r = random(718);
    for (let i = 0; i < count; i++) {
      a.push((r() - 0.5) * 48, r() ** 1.4 * 6 + 0.28, (r() - 0.5) * 42);
      color.set(choose(r, [0xf6cf82, 0xffddb0, 0xb8e6ca, 0xd7c0f1]));
      colors.push(color.r, color.g, color.b);
    }
    const g = new T.BufferGeometry();
    g.setAttribute('position', new T.Float32BufferAttribute(a, 3));
    g.setAttribute('color', new T.Float32BufferAttribute(colors, 3));
    const mat = new T.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      vertexColors: true,
      blending: T.AdditiveBlending,
      uniforms: { t: { value: 0 }, scale: { value: 1 }, offset: { value: new T.Vector2() } },
      vertexShader: `uniform float t; uniform float scale; uniform vec2 offset; varying vec3 c; varying float blink;
        void main(){vec3 p=position; p.x=mod(p.x-offset.x+24.,48.)-24.+offset.x;p.z=mod(p.z-offset.y+21.,42.)-21.+offset.y;
          p.x+=sin(t*.39+position.z)*.43;p.y+=sin(t*.54+position.x*2.)*.24;
          vec4 mv=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*mv;gl_PointSize=clamp(49.*scale/-mv.z,1.3,7.);
          blink=.39+.60*pow(.5+.5*sin(t*1.7+position.z*2.),2.);c=color;}`,
      fragmentShader: `varying vec3 c;varying float blink;void main(){float d=length(gl_PointCoord-.5)*2.;if(d>1.)discard;gl_FragColor=vec4(c,(1.-d*d)*blink);}`
    });
    const pts = new T.Points(g, mat);
    pts.frustumCulled = false;
    return pts;
  }
  function disposeLand(root) {
    const core = new Set(Object.values(geo));
    root.traverse((o) => {
      if (o.isInstancedMesh) o.dispose();
      if (o.geometry && !core.has(o.geometry)) o.geometry.dispose();
      if (o.material && ![matte, greenery, luminous, groundShadow].includes(o.material)) o.material.dispose();
    });
  }
  function makeTrail() {
    const geometry = new T.BufferGeometry();
    const positions = new T.BufferAttribute(new Float32Array(150 * 3), 3);
    positions.setUsage(T.DynamicDrawUsage);
    geometry.setAttribute('position', positions);
    geometry.setDrawRange(0, 0);
    const material = new T.ShaderMaterial({
      transparent: true, depthWrite: false,
      uniforms: { size: { value: 150 } },
      vertexShader: 'uniform float size; void main(){vec4 v=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp(size/max(1.,-v.z),2.5,19.);}',
      fragmentShader: 'void main(){float d=length(gl_PointCoord-.5)*2.; if(d>1.)discard; gl_FragColor=vec4(mix(vec3(1.,.64,.27),vec3(1.,.95,.72),1.-d),.92*(1.-d*d));}'
    });
    const dots = new T.Points(geometry, material);
    dots.frustumCulled = false;
    dots.renderOrder = 2;
    return dots;
  }
  class AndesWorld {
    constructor(canvas) {
      initShapes();
      this.canvas = canvas;
      this.renderer = new T.WebGLRenderer({
        canvas,
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
      this.renderer.outputColorSpace = T.SRGBColorSpace;
      this.renderer.setClearColor(0x7c7296);
      this.scene = new T.Scene();
      this.camera = new T.PerspectiveCamera(53, 1, 0.085, 400);
      this.sky = new T.Mesh(
        new T.SphereGeometry(250, 24, 14),
        new T.ShaderMaterial({
          vertexShader: skyVert,
          fragmentShader: skyFrag,
          side: T.BackSide,
          depthWrite: false,
          depthTest: false,
          uniforms: {
            highCol: { value: new T.Color() },
            midCol: { value: new T.Color() },
            lowCol: { value: new T.Color() },
            moonDir: { value: new T.Vector3(0.31, 0.255, -1).normalize() },
            cave: { value: 0 }
          }
        })
      );
      this.sky.frustumCulled = false;
      this.sky.renderOrder = -100;
      this.scene.add(this.sky);
      this.hemi = new T.HemisphereLight(0xe0def3, 0xaaa0af, 1.69);
      this.sun = new T.DirectionalLight(0xffdbc0, 2.21);
      this.sun.position.set(-23, 16, 12);
      this.rim = new T.DirectionalLight(0xc4d8ff, 1.0);
      this.rim.position.set(9, 13, -20);
      this.scene.add(this.hemi, this.sun, this.rim);
      this.hero = figure();
      this.heroShadow = shadow(1.5, 1.0);
      this.scene.add(this.hero.root, this.heroShadow);
      this.lamp = new T.PointLight(0xffc67c, 1.3, 9, 1.5);
      this.scene.add(this.lamp);
      this.lampHalo = halo(0xffc178, 0.7);
      this.lampHalo.position.y = 0.03;
      this.hero.lantern.add(this.lampHalo);
      this.beam = new T.SpotLight(0xffdf9a, 8, 12, 0.44, 0.74, 1.0);
      this.scene.add(this.beam, this.beam.target);
      this.particles = motes();
      this.scene.add(this.particles);
      this.temp = new T.Vector3();
      this.eye = new T.Vector3();
      this.focus = new T.Vector3();
      this.clock = 0;
      this.step = 0;
      this.shake = 0;
      this.lastHealth = 10;
      this.level = -1;
      this.title = null;
      this.land = null;
      this.preview = null;
      this.entities = new Map();
      this.enemies = new Map();
      this.debugShapes = [];
      this.flags = {};
      this.worldObjects = new T.Group();
      this.scene.add(this.worldObjects);
      this.wave = simpleModel('ring', 1, 1, 1, 0xe2adfa, 0, 0.13, 0, -Math.PI / 2, 0, 0, true);
      this.wave.visible = false;
      this.scene.add(this.wave);
      this.followingWave = simpleModel('thinRing', 1, 1, 1, 0xcfb6fd, 0, 0.13, 0, -Math.PI / 2, 0, 0, true);
      this.arenaLight = new T.Group();
      const spark = simpleModel('oct', 0.28, 0.55, 0.28, 0xffdd81, 0, 0.82, 0, 0, 0, 0, true);
      const lightHalo = halo(0xffca6a, 2.8);
      lightHalo.position.y = 0.82;
      this.arenaLight.add(spark, lightHalo, simpleModel('thinRing', 3, 3, 3, 0xffdb83, 0, 0.07, 0, -Math.PI / 2, 0, 0, true));
      this.hotStone = simpleModel('disc', 6.6, 0.04, 6.6, 0xe6a354, 0, 0.14, 0, 0, 0, 0, true);
      this.hotStone.material.transparent = true;
      this.hotStone.material.depthWrite = false;
      this.itzel = portraitOfItzel();
      this.followingWave.visible = this.arenaLight.visible = this.hotStone.visible = false;
      this.scene.add(this.followingWave, this.arenaLight, this.hotStone, this.itzel);
      this.vision = apparition();
      this.scene.add(this.vision);
      this.marker = new T.Group();
      const markerInk = new Batch(this.marker);
      diamond(markerInk, 0, 0, 0, 0.17, 0xffd48d, 0.026);
      markerInk.add('oct', 0, 0, 0, 0.055, 0.078, 0.041, 0xffe7ad, 0, 0, 0, false);
      markerInk.flush();
      this.marker.add(halo(0xffcd7c, 0.85));
      this.marker.visible = false;
      this.scene.add(this.marker);
      this.guide = new AndesNavigation.Guide();
      this.moth = creature('moth');
      this.mothGlow = halo(0xffc871, 1.5);
      this.moth.add(this.mothGlow);
      this.trail = makeTrail();
      this.scene.add(this.moth, this.trail);
      this.splash = new T.Group();
      this.splash.add(simpleModel('disc', 2.9, 0.025, 2.4, 0x73a3a3, 0, 0.071, 0));
      for (let n = 0; n < 3; n++)
        this.splash.add(simpleModel('thinRing', 1, 1, 1, 0xbde1d4, 0, 0.19, 0, -Math.PI / 2, 0, 0, true));
      this.splash.visible = false;
      this.scene.add(this.splash);
      this.trapGlow = simpleModel('box', 64, 0.017, 4.6, 0xdfa4a4, 0, 0.17, -47, 0, 0, 0, true);
      this.trapGlow.material.transparent = true;
      this.trapGlow.material.depthWrite = false;
      this.trapGlow.visible = false;
      this.scene.add(this.trapGlow);
      this.seal = sealedPassage();
      this.seal.visible = false;
      this.arena = arenaBoundary();
      this.arena.visible = false;
      this.scene.add(this.seal, this.arena);
      this.falling = [];
      this.lastWidth = 0;
      this.lastHeight = 0;
      this.lastDpr = 0;
      this.applyTheme(0);
      this.resize();
    }
    applyTheme(level) {
      const theme = themes[level],
        u = this.sky.material.uniforms;
      [u.highCol, u.midCol, u.lowCol].forEach((slot, i) => slot.value.set(theme.sky[i]).convertLinearToSRGB());
      u.cave.value = level === 3 ? 1 : 0;
      this.scene.fog = new T.Fog(theme.fog, theme.near, theme.far);
      this.hemi.color.set(level === 3 ? 0xd6bfea : level === 2 ? 0xdef3ed : 0xe0def3);
      this.sun.color.set(level === 3 ? 0xe9c2ae : 0xffd5ac);
      this.sun.intensity = level === 3 ? 1.58 : 2.21;
    }
    setLevel(level, entities = []) {
      level = clamp(Number(level) || 0, 0, 3);
      this.level = level;
      this.guide = new AndesNavigation.Guide();
      this.moth.visible = false;
      this.lastHealth = 10;
      if (this.land) {
        this.scene.remove(this.land.root);
        disposeLand(this.land.root);
      }
      this.land = setupLand(level, entities, false);
      this.scene.add(this.land.root);
      this.scene.remove(this.worldObjects);
      disposeLand(this.worldObjects);
      this.worldObjects = new T.Group();
      this.scene.add(this.worldObjects);
      this.entities.clear();
      this.enemies.clear();
      this.debugShapes = [];
      for (const data of entities) {
        const obj = makeEntity(data, level);
        obj.position.set(data.x, height(data.x, data.z, false), data.z);
        this.entities.set(data.id, obj);
        this.worldObjects.add(obj);
      }
      const edgeZ = level === 0 ? -26 : -98,
        corners = [
          [-32, 12],
          [32, 12],
          [32, edgeZ],
          [-32, edgeZ]
        ];
      const vertices = corners.map(([x, z]) => new T.Vector3(x, 0.19, z));
      vertices.push(vertices[0]);
      this.debugBounds = new T.Line(
        new T.BufferGeometry().setFromPoints(vertices),
        new T.LineBasicMaterial({ color: 0xffcc83 })
      );
      this.debugBounds.visible = false;
      this.worldObjects.add(this.debugBounds);
      this.flags.debug = false;
      this.resetCamera = true;
      this.land.root.visible = !this.title;
      this.worldObjects.visible = !this.title;
      if (!this.title) this.applyTheme(level);
    }
    ground(x, z) {
      return height(x, z, !!this.title);
    }
    resize() {
      const w = Math.max(1, this.canvas.clientWidth || innerWidth),
        h = Math.max(1, this.canvas.clientHeight || innerHeight);
      const dpr = Math.min(window.devicePixelRatio || 1, 1.55, Math.sqrt(1950000 / (w * h)));
      if (w === this.lastWidth && h === this.lastHeight && dpr === this.lastDpr) return;
      this.lastWidth = w;
      this.lastHeight = h;
      this.lastDpr = dpr;
      this.renderer.setPixelRatio(dpr);
      this.renderer.setSize(w, h, false);
      this.camera.aspect = w / h;
      this.camera.updateProjectionMatrix();
      this.particles.material.uniforms.scale.value = (dpr * h) / 720;
    }
    syncEntities(view, t) {
      if (this.level === 1) {
        this.scene.fog.near = view.chaseMist ? 6 : themes[1].near;
        this.scene.fog.far = view.chaseMist ? 45 : themes[1].far;
      }
      for (const data of view.entities || []) {
        const obj = this.entities.get(data.id);
        if (!obj) continue;
        obj.visible = !data.hidden;
        if (data.type === 'memory')
          obj.visible =
            !data.hidden &&
            (!!data.revealed || (!!view.lantern && Math.hypot(view.x - data.x, view.z - data.z) < 8));
        obj.position.set(data.x, height(data.x, data.z, false), data.z);
        if (data.type === 'raft') obj.position.y += view.flags?.east ? 0.32 : 0.04;
        if (data.id === 'moonShard') obj.position.y += 1.65;
        if (data.type === 'mirror')
          obj.rotation.y =
            Math.atan2(-7, 1) + (((view.flags?.mirror ? 2 : view.mirrorTurns || 0) - 2) * Math.PI) / 3;
        if (obj.userData.crystalGlow) {
          const beat = Math.sin((view.stageTime || 0) * 3.4 - (Number(data.id.slice(-1)) - 1) * 1.8);
          obj.userData.crystalGlow.material.opacity = data.done ? 0.6 : Math.max(0.03, beat * 0.9);
        }
        if (data.type === 'bell') {
          const lit = view.bellGlow === Number(data.id.slice(-1));
          obj.userData.bellGlow.visible = lit;
          obj.rotation.z = lit ? Math.sin(t * 11) * 0.085 : 0;
        }
        if (obj.userData.door) {
          const progress = view.opening?.id === data.id ? clamp((view.opening.t-0.59)/0.44,0,1) : 0;
          obj.userData.door.visible = !view.flags?.['unlock'+data.id];
          obj.userData.door.position.y = -2.9*progress;
        }
        if (obj.userData.key) {
          const opening = view.opening;
          const key = obj.userData.key;
          key.visible = opening?.id === data.id;
          if (key.visible) {
            key.position.set(0, 1.62, 1.9 - Math.min(1, opening.t * 2.3) * 1.45);
            key.rotation.z = (Math.PI / 2) * Math.min(1, Math.max(0, opening.t - 0.45) * 2.1);
            if (!obj.userData.door) obj.position.y -= Math.min(1, Math.max(0, opening.t - 0.65) * 2.4) * 1.3;
          }
        }
        if (obj.userData.arm) {
          const setting =
            data.type === 'sluice' ? (Number(view[data.id]) - 1) * -0.82 : data.done ? -0.71 : 0.28;
          const rotation = Number.isFinite(setting) ? setting : 0;
          const target = data.type === 'sluice' && data.done ? rotation + Math.PI * 2 : rotation;
          if (view.reduced || !obj.userData.armReady) obj.userData.arm.rotation.z = target;
          else obj.userData.arm.rotation.z += (target - obj.userData.arm.rotation.z) * 0.09;
          obj.userData.armReady = true;
        }
        if (data.type === 'offering' || data.type === 'memory' || data.type === 'heart') {
          obj.position.y += 0.08 * Math.sin(t * 1.8 + data.x);
          obj.rotation.y = Math.sin(t * 0.63) * 0.36;
        }
        if (data.type === 'camp') {
          const glow = obj.children.find((o) => o.isSprite);
          const lit = data.id !== 'fire3b' || !view.flags?.summon || view.flags?.waves;
          obj.userData.flames.visible = !!lit;
          if (glow) {
            glow.visible = !!lit;
            glow.material.opacity = 0.66 + 0.095 * Math.sin(t * 8.5) + 0.035 * Math.sin(t * 19);
          }
        }
      }
      for (const enemy of this.enemies.values()) enemy.visible = false;
      this.splash.visible = false;
      for (const e of view.enemy || []) {
        if (e.hidden || e.type === 'moth') continue;
        let obj = this.enemies.get(e.type);
        if (!obj) {
          obj = creature(e.type);
          this.worldObjects.add(obj);
          this.enemies.set(e.type, obj);
        }
        obj.visible = e.type !== 'mohan' || !!e.active;
        obj.position.set(
          e.x,
          height(e.x, e.z, false) + Math.sin(t * 1.4) * 0.035,
          e.z
        );
        obj.rotation.y =
          e.type === 'madremonte' ? Math.PI - (e.angle || 0) : Math.atan2(view.x - e.x, view.z - e.z);
        if (e.type === 'mohan' && (e.warning || e.active)) {
          this.splash.visible = true;
          this.splash.position.set(e.x, 0.01, e.z);
          for (let n = 1; n < 4; n++) {
            const radius = 0.79 + ((t * 0.85 + n * 0.49) % 1.48);
            this.splash.children[n].scale.setScalar(radius * 2);
          }
        }
      }
      const boss = (view.enemy || []).find((e) => e.type === 'guardian');
      this.wave.visible = !!boss && view.bossWave > 0;
      if (this.wave.visible) {
        this.wave.position.set(boss.x, 0.12, boss.z);
        this.wave.scale.setScalar(view.bossWave * 2);
      }
      this.followingWave.visible = !!boss && view.secondWave > 0;
      if (this.followingWave.visible) {
        this.followingWave.position.copy(this.wave.position);
        this.followingWave.scale.setScalar(view.secondWave * 2);
      }
      this.arenaLight.visible = !!view.arenaLight;
      if (view.arenaLight) {
        const light = view.arenaLight;
        this.arenaLight.position.set(light.x, height(light.x, light.z, false), light.z);
        this.arenaLight.children[0].rotation.y = t * 1.4;
      }
      this.hotStone.visible = !!view.hotStone;
      if (view.hotStone) {
        const stone = view.hotStone;
        this.hotStone.position.set(stone.x, height(stone.x, stone.z, false) + 0.14, stone.z);
        this.hotStone.material.opacity = stone.t < 1.2 ? 0.2 + 0.25 * (stone.t / 1.2) : 0.73;
        this.hotStone.material.color.setHex(stone.t < 1.2 ? 0xfbc26a : 0xde5533);
      }
      const rocks = view.rocks || [];
      while (this.falling.length < rocks.length) {
        const obj = new T.Group(),
          ring = simpleModel('thinRing', 4.2, 4.2, 4.2, 0xeeb17c, 0, 0.1, 0, -Math.PI / 2, 0, 0, true);
        const stone = simpleModel('rock', 0.57, 0.75, 0.63, 0xa39299);
        obj.add(ring, stone);
        this.scene.add(obj);
        this.falling.push(obj);
      }
      this.falling.forEach((obj, i) => {
        const rock = rocks[i];
        obj.visible = !!rock;
        if (rock) {
          obj.position.set(rock.x, 0, rock.z);
          obj.children[1].position.y = Math.max(0.25, rock.t * 3.0);
        }
      });
      if (view.debug) {
        const collisions = view.collision || [];
        while (this.debugShapes.length < collisions.length) {
          const ring = simpleModel('thinRing', 1, 1, 1, 0x7affe8, 0, 0.17, 0, -Math.PI / 2, 0, 0, true);
          this.worldObjects.add(ring);
          this.debugShapes.push(ring);
        }
        this.debugShapes.forEach((ring, i) => {
          const c = collisions[i];
          ring.visible = !!c;
          if (c) {
            ring.position.set(c.x, 0.17, c.z);
            ring.scale.setScalar(c.r * 2);
          }
        });
      } else if (this.flags.debug)
        this.debugShapes.forEach((ring) => {
          ring.visible = false;
        });
      this.flags.debug = !!view.debug;
      if (this.debugBounds) this.debugBounds.visible = !!view.debug;
      this.vision.visible = !!view.vision && view.vision.id !== 'memoria';
      const reveal = view.vision?.id === 'memoria' || view.ended === 'reunir';
      if (reveal && !this.itzel.visible) this.revealTime = this.clock;
      this.itzel.visible = reveal;
      if (reveal) {
        this.itzel.position.set(view.x + 1.1, this.ground(view.x, view.z), view.z - 1.1);
        this.itzel.quaternion.copy(this.camera.quaternion);
        const n = this.itzel.userData.length;
        this.itzel.userData.stroke.setDrawRange(0, view.reduced ? n : Math.min(n, 2 * Math.floor((this.clock - this.revealTime) * 25)));
      }
      this.seal.visible = this.level === 3 && !view.flags?.seal;
      this.seal.material.uniforms.t.value = t;
      this.arena.visible = this.level === 3 && !!view.flags?.summon && !view.flags?.waves;
      const target = view.target;
      this.marker.visible = !!target && !view.vision;
      if (this.marker.visible) {
        const h =
          target.type === 'gate' ? 5.68 : target.type === 'star' ? 2.9 : target.type === 'note' ? 2.22 : 2.12;
        this.marker.position.set(target.x, h + Math.sin(t * 1.9) * 0.095, target.z);
        this.marker.quaternion.copy(this.camera.quaternion);
      }
      this.trapGlow.visible = this.level === 3;
      if (this.trapGlow.visible) this.trapGlow.material.opacity = 0.045 + 0.44 * (view.trapPulse || 0);
      if (view.vision) {
        this.vision.position.set(view.x + 1.88, 0.08 + Math.sin(t * 1.5) * 0.045, view.z - 3.3);
        this.vision.rotation.y = -0.24;
      }
    }
    guideAruna(view, t, dt) {
      const guide = this.guide.update(view, AndesGame.terrainAt);
      const track = this.trail.geometry.attributes.position;
      const path = guide.path, spacing = 0.8;
      let count = 0, offset = 0.55;
      for (let i = 1; i < path.length && count < track.count; i++) {
        const a = path[i - 1], b = path[i], dx = b.x - a.x, dz = b.z - a.z;
        const span = Math.hypot(dx, dz);
        for (; offset < span && count < track.count; offset += spacing) {
          const fraction = offset / span, x = a.x + dx * fraction, z = a.z + dz * fraction;
          const surface = AndesGame.terrainAt(view, x, z);
          const lift = surface === 'log' || surface === 'stone' || surface === 'raft' ? 0.28 : 0;
          track.setXYZ(count++, x, height(x, z, false) + 0.12 + lift, z);
        }
        offset -= span;
      }
      this.trail.geometry.setDrawRange(0, count);
      track.needsUpdate = true;
      this.trail.visible = !view.vision && !view.ended;
      this.trail.material.uniforms.size.value = (guide.lost ? 200 : 150) * this.lastDpr;
      const p = guide.focus, moth = this.moth;
      const radius = guide.perched ? 0 : guide.secret || guide.voice ? 0.52 : 0.25;
      let x = p.x + Math.sin(t * 2.1) * radius, z = p.z + Math.cos(t * 2.1) * radius;
      let y = height(x, z, false) + (guide.perched ? (p.y ?? 1.15) : 1.4 + Math.sin(t * 3.1) * 0.18);
      if (view.ended !== this.mothEnding) {
        this.mothEnding = view.ended;
        this.mothEndingTime = this.clock;
      }
      const endingPhase = view.ended ? (view.reduced ? 1 : Math.min(1, (this.clock - this.mothEndingTime) / 4)) : 0;
      if (view.ended === 'devolver') {
        x += endingPhase * 3.2;
        z -= endingPhase * 10;
        y += endingPhase * 4.5;
      } else if (view.ended === 'reunir') {
        x += (this.itzel.position.x - x) * endingPhase;
        z += (this.itzel.position.z - z) * endingPhase;
        y += (this.itzel.position.y + 1.55 - y) * endingPhase;
      }
      moth.scale.setScalar(1 - endingPhase * (view.ended === 'devolver' ? 0.82 : 0.96));
      const ease = moth.visible ? 1 - Math.exp(-dt * 5.2) : 1;
      moth.position.x += (x - moth.position.x) * ease;
      moth.position.y += (y - moth.position.y) * ease;
      moth.position.z += (z - moth.position.z) * ease;
      moth.visible = true;
      moth.quaternion.copy(this.camera.quaternion);
      moth.userData.wings.forEach((wing, i) => {
        wing.rotation.y = (i ? 1 : -1) * (0.45 + Math.sin(t * (guide.perched ? 5 : 18)) * 0.54);
      });
      const glow = this.mothGlow;
      const strength = view.mothLight ?? 1;
      const signal = guide.voice ? 0x98f9d6 : guide.danger ? 0xff644d : guide.secret ? 0x98f9d6 : 0xffcd74;
      glow.material.color.set(signal);
      glow.material.opacity = (guide.voice || guide.danger ? 0.96 : 0.77) * strength;
      glow.scale.setScalar((guide.lost || guide.danger ? 2.7 : 1.82) * (0.67 + strength * 0.53));
    }
    render(view = {}, dt = 1 / 60) {
      this.resize();
      dt = clamp(Number(dt) || 1 / 60, 0.001, 0.1);
      const preview = !!view.title,
        reduced = !!view.reduced;
      if (this.title !== preview) {
        this.title = preview;
        this.resetCamera = true;
        if (preview && !this.preview) {
          this.preview = setupLand(0, [], true);
          this.scene.add(this.preview.root);
        }
        if (this.preview) this.preview.root.visible = preview;
        if (this.land) this.land.root.visible = !preview;
        this.worldObjects.visible = !preview;
        this.applyTheme(preview ? 0 : Math.max(0, this.level));
      }
      this.clock += dt;
      const t = reduced ? 0 : this.clock;
      const x = preview ? 3.65 : Number(view.x) || 0,
        z = preview ? 5.25 : Number(view.z) || 0;
      const heading = preview ? 0.22 : Number(view.angle) || 0,
        walk = !preview && !!view.moving;
      let terrain = height(x, z, preview);
      if (!preview) {
        const surface = window.AndesGame.terrainAt(view, x, z);
        if (['stone', 'log', 'island'].includes(surface)) terrain += 0.66;
        if (surface === 'raft' || view.ride) terrain += 0.79;
        if (this.level === 3 && window.AndesRegions.crystals.some((p) => Math.hypot(p.x - x, p.z - z) < p.r))
          terrain += 0.4;
        terrain += view.perchHeight || 0;
      }
      if (preview) sightAnchor.value.set(0, 1, -10000);
      else sightAnchor.value.set(x, terrain + 1.22, z);
      const actor = this.hero;
      actor.mantle.material.color.set(view.memories?.length === 6 ? 0x39787e : 0xc45147);
      actor.root.position.set(x, terrain + 0.06 + (view.jumpHeight || 0), z);
      actor.root.scale.setScalar(preview ? 1.28 : 1);
      const desired = -heading,
        old = actor.root.rotation.y;
      actor.root.rotation.y = preview
        ? desired
        : old + Math.atan2(Math.sin(desired - old), Math.cos(desired - old)) * Math.min(1, dt * 15);
      if (walk) this.step += dt * (view.running ? 12.4 : 8.6);
      const swing = walk && !reduced ? Math.sin(this.step) * (view.running ? 0.69 : 0.45) : 0;
      actor.legs[0].rotation.x = swing;
      actor.legs[1].rotation.x = -swing;
      actor.arms[0].rotation.x = -swing * 0.78;
      actor.arms[1].rotation.x = swing * 0.66 - (view.lantern ? 0.62 : 0.1);
      actor.body.position.y =
        (walk ? Math.abs(swing) * 0.09 : Math.sin(t * 1.6) * 0.009) - (view.dodge > 0 ? 0.23 : 0);
      actor.body.rotation.x = view.dodge > 0 ? -0.4 : walk && view.running ? -0.09 : 0;
      actor.root.visible = reduced || !view.invulnerable || Math.sin(this.clock * 32) > -0.24;
      this.heroShadow.position.set(x, terrain + 0.072, z);
      this.heroShadow.scale.setScalar(preview ? 1.29 : 1);
      const flash = (view.flashPulse || 0) / 0.55;
      const lit = !!view.lantern || preview || flash > 0;
      actor.lantern.visible = true;
      this.lampHalo.visible = lit;
      const jade = view.flags?.tejedoras && view.flags?.cauce && view.flags?.firma;
      this.lampHalo.material.color.set(jade ? 0x84ffcf : 0xffc178);
      this.lamp.color.set(jade ? 0x8effd5 : 0xffc67c);
      this.beam.color.set(jade ? 0xafffe4 : 0xffdf9a);
      actor.lantern.getWorldPosition(this.lamp.position);
      this.lamp.intensity = lit ? 7.6 + (reduced ? 5 : 26) * flash : 0.75;
      this.beam.angle = 0.44 + flash * 0.6;
      this.beam.intensity = 8 + flash * 24;
      this.beam.visible = lit;
      this.beam.position.copy(this.lamp.position);
      this.beam.target.position.set(x + Math.sin(heading) * 6, 0.02, z - Math.cos(heading) * 6);
      const land = preview ? this.preview : this.land;
      if (land) {
        land.horizon.position.set(preview ? 0 : x * 0.84, 0, preview ? 0 : z * 0.95);
        if (land.water) {
          land.water.t.value = t;
          land.water.level.value += ((view.flags?.east ? 1.2 : view.flags?.west ? 0 : 2.15) - land.water.level.value) * Math.min(1,dt*2);
        }
      }
      if (!preview) {
        this.syncEntities(view, t);
        this.guideAruna(view, t, dt);
      } else {
        this.moth.visible = this.trail.visible = false;
        this.wave.visible = false;
        this.followingWave.visible = this.arenaLight.visible = this.hotStone.visible = this.itzel.visible = false;
        this.vision.visible = false;
        this.marker.visible = false;
        this.splash.visible = false;
        this.trapGlow.visible = false;
        this.seal.visible = false;
        this.arena.visible = false;
        this.falling.forEach((m) => {
          m.visible = false;
        });
      }
      this.particles.visible = !reduced;
      this.particles.material.uniforms.t.value = t;
      this.particles.material.uniforms.offset.value.set(x, z - 6);
      const portrait = this.camera.aspect < 1;
      if (preview) {
        this.eye.set((portrait ? 4.1 : 0) + Math.sin(t * 0.08) * 0.13, 4.45, 16.4);
        this.focus.set(portrait ? 6.5 : 0.36, 3.58, -18.0);
      } else {
        const yaw = view.cameraYaw || 0, back = portrait ? 11 : 9.9;
        this.eye.set(x - back * Math.sin(yaw), terrain + (portrait ? 5.7 : 4.94), z + back * Math.cos(yaw));
        this.focus.set(x + 4.6 * Math.sin(yaw), terrain + 2.49, z - 4.6 * Math.cos(yaw));
        if (yaw !== this.previousYaw) this.resetCamera = true;
        this.previousYaw = yaw;
      }
      if (this.resetCamera) {
        this.camera.position.copy(this.eye);
        this.temp.copy(this.focus);
        this.resetCamera = false;
      } else {
        const a = 1 - Math.exp(-dt * 8.5);
        this.camera.position.lerp(this.eye, a);
        this.temp.lerp(this.focus, a);
      }
      if (Number.isFinite(view.health) && view.health < this.lastHealth && !reduced) this.shake = 0.16;
      if (Number.isFinite(view.health)) this.lastHealth = view.health;
      if (this.shake > 0) {
        this.camera.position.x += Math.sin(t * 78) * this.shake * 0.28;
        this.shake = Math.max(0, this.shake - dt);
      }
      this.camera.lookAt(this.temp);
      this.renderer.render(this.scene, this.camera);
    }
  }
  window.AndesWorld = AndesWorld;
})();
