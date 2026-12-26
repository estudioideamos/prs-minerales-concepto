(() => {
  const textureUrl = document.currentScript.src;
  const dialog = document.querySelector('#expedition');
  const canvas = document.querySelector('#world');
  const hint = document.querySelector('#world-hint');
  const panel = document.querySelector('#station-panel');
  const marker = document.querySelector('#station-marker');
  const advance = document.querySelector('#advance');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const stations = [
    {z: 13, name: 'Quiénes somos', short: 'Empresa', copy: 'Comercializamos y distribuimos cargas minerales, pigmentos y aditivos de origen nacional e importado.', href: '#sobre', color: [0.48, 0.87, 0.43]},
    {z: 34, name: 'Lista de materiales', short: 'Materiales', copy: 'Recorré las 35 fichas y buscá por producto, origen, malla o categoría.', href: 'lista-de-materiales/', color: [0.43, 0.81, 0.91]},
    {z: 55, name: 'Contacto', short: 'Contacto', copy: 'Consultanos por materiales, presentaciones y asesoramiento para tu industria.', href: '#contacto', color: [0.99, 0.65, 0.37]},
  ];
  const position = {x: 0, z: 0, yaw: 0, pitch: 0};
  const keys = new Set();
  const stopButtons = [...document.querySelectorAll('[data-stop]')];
  let gl, scene, frame, trip, shown, lastTime, held, pointer, walkingPhase = 0;

  function createScene(context) {
    const vertexSource = `
      attribute vec3 aPoint;
      attribute vec3 aColor;
      attribute vec3 aNormal;
      uniform vec4 uCamera;
      uniform vec3 uLens;
      uniform mediump vec3 uView;
      varying vec3 vColor;
      varying vec3 vPoint;
      varying vec3 vRock;
      varying vec3 vNormal;
      varying float vDepth;

      void main() {
        vec3 offset = aPoint - uCamera.xyz;
        float c = cos(uCamera.w), s = sin(uCamera.w);
        vec3 view = vec3(c * offset.x - s * offset.z, offset.y, s * offset.x + c * offset.z);
        float pc = cos(uView.x), ps = sin(uView.x);
        view.yz = mat2(pc, -ps, ps, pc) * view.yz;
        vPoint = offset;
        vRock = aPoint;
        vColor = aColor;
        vNormal = aNormal;
        vDepth = view.z;
        gl_Position = vec4(view.x * uLens.x, view.y * uLens.y, 1.002 * view.z - .16, view.z);
        gl_PointSize = clamp(uLens.z / (view.z + 1.0), 1.0, 4.5);
      }
    `;
    const fragmentSource = `
      precision mediump float;
      varying vec3 vColor;
      varying vec3 vPoint;
      varying vec3 vRock;
      varying vec3 vNormal;
      varying float vDepth;
      uniform mediump vec3 uView;
      uniform sampler2D uSlate;

      vec3 slate(vec3 point, vec3 normal) {
        vec3 blend = pow(abs(normal), vec3(4.0));
        blend /= max(.01, blend.x + blend.y + blend.z);
        return texture2D(uSlate, point.zy).rgb * blend.x
          + texture2D(uSlate, point.xz).rgb * blend.y
          + texture2D(uSlate, point.xy).rgb * blend.z;
      }

      void main() {
        vec3 fog = vec3(.052, .105, .087);
        float mist = 1.0 - exp(-max(vDepth, 0.0) * .036);
        if (uView.y > .5) {
          float shape = 1.0 - smoothstep(.05, .5, length(gl_PointCoord - .5));
          float flicker = .6 + .3 * sin(uView.z + vRock.x * 3.0);
          gl_FragColor = vec4(.65, .91, .73, shape * flicker * (1.0 - mist));
          return;
        }

        vec3 eye = normalize(-vPoint);
        vec3 normal = faceforward(normalize(vNormal), -eye, normalize(vNormal));
        vec3 toKey = vec3(.6, 4.3, vRock.z + 3.0 + 2.0 * sin(vRock.z * .22)) - vRock;
        vec3 key = normalize(toKey);
        float diffuse = max(dot(normal, key), 0.0);
        float localLight = 1.0 / (1.0 + .045 * dot(toKey, toKey));
        float lantern = .23 + .64 * exp(-length(vPoint * vec3(.55, .7, .24)) * .38);
        float contact = mix(.45, 1.0, smoothstep(0.0, 1.15, vRock.y));
        float wallShadow = mix(.55, 1.0, 1.0 - smoothstep(2.8, 5.4, abs(vRock.x)));
        float mineral = smoothstep(.13, .40, max(vColor.g, vColor.b) - min(vColor.r, vColor.b));

        vec3 surface = slate(vRock * vec3(.43, .68, .43), normal);
        vec3 largeGrain = slate(vRock * .13 + vec3(.38, .12, .41), normal);
        vec3 rock = vColor * (.31 + surface * 1.22) * (.63 + largeGrain * .67);
        float seam = pow(.5 + .5 * sin(vRock.y * 18.0 + vRock.z * 7.0 + surface.r * 14.0), 20.0);
        vec3 crystal = vColor * (.5 + surface * .35 + seam * .1);
        vec3 albedo = mix(rock, crystal, mineral);
        float highlight = pow(max(dot(normal, normalize(key + eye)), 0.0), mix(12.0, 65.0, mineral));
        float fresnel = pow(1.0 - max(dot(normal, eye), 0.0), 4.0);
        vec3 light = vec3(.76, 1.0, .86) * diffuse * localLight * 1.55;
        vec3 lit = albedo * (lantern + light * contact * wallShadow);
        lit += vec3(.67, .96, .83) * highlight * localLight * mix(.035, .6, mineral);
        lit += crystal * mineral * (.18 + fresnel * .92 + seam * .18);
        lit = pow(max(lit, vec3(0.0)), vec3(.84));
        gl_FragColor = vec4(mix(lit, fog, mist), 1.0);
      }
    `;
    function shader(type, source) {
      const object = context.createShader(type);
      context.shaderSource(object, source);
      context.compileShader(object);
      if (!context.getShaderParameter(object, context.COMPILE_STATUS)) throw Error(context.getShaderInfoLog(object));
      return object;
    }
    const program = context.createProgram();
    context.attachShader(program, shader(context.VERTEX_SHADER, vertexSource));
    context.attachShader(program, shader(context.FRAGMENT_SHADER, fragmentSource));
    context.linkProgram(program);
    if (!context.getProgramParameter(program, context.LINK_STATUS)) throw Error(context.getProgramInfoLog(program));
    context.useProgram(program);
    const camera = context.getUniformLocation(program, 'uCamera');
    const lens = context.getUniformLocation(program, 'uLens');
    const view = context.getUniformLocation(program, 'uView');
    const pointAttribute = context.getAttribLocation(program, 'aPoint');
    const colorAttribute = context.getAttribLocation(program, 'aColor');
    const normalAttribute = context.getAttribLocation(program, 'aNormal');
    const slateTexture = context.createTexture();
    context.bindTexture(context.TEXTURE_2D, slateTexture);
    context.texImage2D(context.TEXTURE_2D, 0, context.RGB, 1, 1, 0, context.RGB, context.UNSIGNED_BYTE, new Uint8Array([145, 145, 145]));
    context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR);
    const textureImage = new Image();
    textureImage.addEventListener('load', () => {
      context.bindTexture(context.TEXTURE_2D, slateTexture);
      context.texImage2D(context.TEXTURE_2D, 0, context.RGB, context.RGB, context.UNSIGNED_BYTE, textureImage);
      context.generateMipmap(context.TEXTURE_2D);
      context.texParameteri(context.TEXTURE_2D, context.TEXTURE_MIN_FILTER, context.LINEAR_MIPMAP_LINEAR);
    });
    textureImage.src = new URL('pizarra.jpg', textureUrl).href;
    let seed = 62973;
    const random = () => {
      seed = (Math.imul(1664525, seed) + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const range = (min, max) => min + (max - min) * random();
    const geometry = [];
    const dust = [];
    const shade = (color, factor) => color.map((channel) => channel * factor);
    const triangle = (a, b, c, color) => {
      const [ux, uy, uz] = b.map((coordinate, index) => coordinate - a[index]);
      const [vx, vy, vz] = c.map((coordinate, index) => coordinate - a[index]);
      const normal = [uy * vz - uz * vy, uz * vx - ux * vz, ux * vy - uy * vx];
      const length = Math.hypot(...normal) || 1;
      const unit = normal.map((coordinate) => coordinate / length);
      for (const p of [a, b, c]) geometry.push(...p, ...color, ...unit);
    };
    const quad = (a, b, c, d, color) => {
      triangle(a, b, c, color);
      triangle(a, c, d, shade(color, range(.82, 1.1)));
    };
    const ground = (x, z) => .11 * Math.sin(z * 1.2 + x * 3) + .13 * Math.cos(x * 2 - z * .81);
    const rock = [0.20, 0.267, 0.24];
    for (let z = -8; z < 70; z++) {
      for (let x = -7; x < 7; x++) {
        const a = [x, ground(x, z), z], b = [x + 1, ground(x + 1, z), z];
        const c = [x + 1, ground(x + 1, z + 1), z + 1], d = [x, ground(x, z + 1), z + 1];
        const color = Math.abs(x + .5) < 2 ? [0.21, 0.279, 0.235] : rock;
        quad(a, b, c, d, shade(color, range(.44, 1.29)));
      }
    }
    // A jagged ring mesh forms continuous walls and ceiling around the walkable corridor.
    const rings = [];
    for (let z = -9; z <= 72; z += 1.8) {
      const ring = [];
      for (let part = 0; part <= 15; part++) {
        const theta = Math.PI * part / 15;
        const x = Math.cos(theta) * range(4.9, 6.8) + .3 * Math.sin(z * .24);
        const y = Math.sin(theta) * range(4.7, 7.4) - .25;
        ring.push([x, y, z + range(-.4, .4)]);
      }
      rings.push(ring);
    }
    for (let row = 1; row < rings.length; row++) {
      for (let side = 1; side < rings[row].length; side++) {
        quad(rings[row - 1][side - 1], rings[row - 1][side], rings[row][side], rings[row][side - 1], shade(rock, range(.35, 1.25)));
      }
    }
    quad([-7, -.4, 70], [7, -.4, 70], [7, 8, 70], [-7, 8, 70], shade(rock, .43));
    quad([-7, -.4, -8], [-7, 8, -8], [7, 8, -8], [7, -.4, -8], shade(rock, .43));

    function crystal(x, y, z, width, height, lean, color) {
      const points = [];
      const rotation = range(0, 6.28);
      for (let i = 0; i < 6; i++) {
        const angle = rotation + i * Math.PI / 3;
        const dx = Math.sin(angle) * width, dz = Math.cos(angle) * width;
        points.push([[x + dx, y, z + dz], [x + dx * .74 + lean, y + height * .7, z + dz * .74]]);
      }
      const tip = [x + lean * 1.4, y + height, z + width * .26];
      for (let i = 0; i < points.length; i++) {
        const [a, b] = points[i];
        const [d, c] = points[(i + 1) % points.length];
        const face = shade(color, range(.23, .95));
        quad(a, b, c, d, face);
        triangle(b, tip, c, shade(color, range(.68, 1.35)));
        const edge = [b[0] * .98 + c[0] * .02, b[1], b[2] * .98 + c[2] * .02];
        triangle(b, tip, edge, shade(color, 1.65));
      }
    }
    for (let z = -3; z < 70; z += range(.9, 2.1)) {
      for (const side of [-1, 1]) {
        const nearest = stations.reduce((a, b) => Math.abs(a.z - z) < Math.abs(b.z - z) ? a : b);
        const color = Math.abs(z - nearest.z) < 7 ? nearest.color : [.28, .69, .50];
        const x = side * range(3.2, 5.5);
        for (let i = 0; i < 4; i++) {
          crystal(x + range(-.45, .45), -.17, z + range(-.5, .5), range(.17, .62),
            range(.5, 3.1), -side * range(.1, 1.12), shade(color, range(.49, 1)));
        }
      }
      for (let i = 0; i < 3; i++) {
        crystal(range(-4.1, 4.1), -.16, z + range(-.6, .6), range(.13, .38), range(.1, .42), range(-.22, .22), shade(rock, .9));
      }
    }
    for (const station of stations) {
      for (const side of [-1, 1]) {
        for (let i = 0; i < 6; i++) {
          crystal(side * range(3.2, 4.3), -.17, station.z + range(.6, 2.2), range(.29, .63),
            range(2.3, 4.7), -side * range(.1, .62), station.color);
        }
      }
    }
    for (let z = -.5; z < 64; z += 1.48) {
      const light = [0.36, 0.68, 0.44];
      for (const x of [-1.33, 1.33]) {
        const y = Math.max(ground(x, z), ground(x, z + .32)) + .064;
        quad([x - .035,y,z],[x + .035,y,z],[x + .035,y,z + .32],[x - .035,y,z + .32],light);
      }
    }
    for (let i = 0; i < 390; i++) dust.push(range(-5, 5), range(.22, 5), range(-5, 70), .62, .86, .7, 0, 1, 0);
    const buffer = context.createBuffer();
    context.bindBuffer(context.ARRAY_BUFFER, buffer);
    context.bufferData(context.ARRAY_BUFFER, new Float32Array(geometry.concat(dust)), context.STATIC_DRAW);
    context.enableVertexAttribArray(pointAttribute);
    context.enableVertexAttribArray(colorAttribute);
    context.enableVertexAttribArray(normalAttribute);
    context.vertexAttribPointer(pointAttribute, 3, context.FLOAT, false, 36, 0);
    context.vertexAttribPointer(colorAttribute, 3, context.FLOAT, false, 36, 12);
    context.vertexAttribPointer(normalAttribute, 3, context.FLOAT, false, 36, 24);
    context.enable(context.DEPTH_TEST);
    return {camera, lens, view, triangles: geometry.length / 9, points: dust.length / 9};
  }

  const clamp = (value, low, high) => Math.max(low, Math.min(value, high));
  function updateStation() {
    const nearby = stations.findIndex((station) => Math.abs(station.z - position.z) < 2.9);
    if (shown !== nearby) {
      shown = nearby;
      panel.hidden = nearby < 0;
      stopButtons.forEach((button, index) => {
        if (index === nearby) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      });
      if (nearby >= 0) {
        const station = stations[nearby];
        document.querySelector('#station-count').textContent = 'PARADA 0' + (nearby + 1) + ' / 03';
        document.querySelector('#station-title').textContent = station.name;
        document.querySelector('#station-copy').textContent = station.copy;
        document.querySelector('#station-link').href = station.href;
      }
    }
    const next = stations.find((station) => station.z > position.z + 2.9) || stations[0];
    const distance = Math.abs(next.z - position.z);
    const dx = -position.x, dz = next.z + 2 - position.z;
    const depth = dx * Math.sin(position.yaw) + dz * Math.cos(position.yaw);
    const lateral = dx * Math.cos(position.yaw) - dz * Math.sin(position.yaw);
    const screenX = 50 + 50 * lateral / depth * lensX();
    const vertical = .8 - (reducedMotion.matches ? 0 : Math.sin(walkingPhase) * .045);
    const screenY = 50 - 50 * (vertical * Math.cos(position.pitch) + depth * Math.sin(position.pitch)) / depth * 1.28;
    marker.hidden = nearby >= 0 || depth <= 0 || screenX < 8 || screenX > 92 || screenY < 10 || screenY > 86;
    if (!marker.hidden) {
      marker.style.left = screenX + '%';
      marker.style.top = screenY + '%';
      marker.querySelector('b').textContent = next.short + ' · ' + Math.round(distance) + ' m';
    }
  }

  function lensX() {
    return 1.28 / Math.max(.48, canvas.width / Math.max(1, canvas.height));
  }
  function tick(time) {
    if (!dialog.open || !scene) return;
    const dt = Math.min((time - lastTime) / 1000, .12);
    lastTime = time;
    const forward = Number(keys.has('w') || keys.has('arrowup') || held === 'forward')
      - Number(keys.has('s') || keys.has('arrowdown') || held === 'back');
    const strafe = Number(keys.has('d')) - Number(keys.has('a'));
    const turn = Number(keys.has('arrowright') || held === 'right') - Number(keys.has('arrowleft') || held === 'left');
    if (forward || strafe || turn) trip = null;
    if (trip) {
      const t = clamp((time - trip.start) / trip.duration, 0, 1);
      const eased = t * t * (3 - 2 * t);
      position.z = trip.from.z + (trip.to - trip.from.z) * eased;
      position.x = trip.from.x * (1 - eased);
      position.yaw = trip.from.yaw * (1 - eased);
      position.pitch = trip.from.pitch * (1 - eased);
      walkingPhase += dt * 9;
      if (t === 1) trip = null;
    } else {
      position.yaw += turn * dt * 1.7;
      position.x = clamp(position.x + (Math.sin(position.yaw) * forward + Math.cos(position.yaw) * strafe) * dt * 4.7, -2.65, 2.65);
      position.z = clamp(position.z + (Math.cos(position.yaw) * forward - Math.sin(position.yaw) * strafe) * dt * 4.7, -3, 63);
      if (forward || strafe) walkingPhase += dt * 9;
    }
    const ratio = Math.min(devicePixelRatio, 1.4, 1350 / canvas.clientWidth);
    const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
    const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
    }
    gl.viewport(0, 0, width, height);
    gl.clearColor(.052, .105, .087, 1);
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    const bob = reducedMotion.matches ? 0 : Math.sin(walkingPhase) * .045;
    gl.uniform4f(scene.camera, position.x, 1.57 + bob, position.z, position.yaw);
    gl.uniform3f(scene.lens, lensX(), 1.28, 25 * ratio);
    gl.uniform3f(scene.view, position.pitch, 0, 0);
    gl.drawArrays(gl.TRIANGLES, 0, scene.triangles);
    if (!reducedMotion.matches) {
      gl.uniform3f(scene.view, position.pitch, 1, time / 1100);
      gl.enable(gl.BLEND);
      gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      gl.depthMask(false);
      gl.drawArrays(gl.POINTS, scene.triangles, scene.points);
      gl.depthMask(true);
      gl.disable(gl.BLEND);
    }
    updateStation();
    frame = requestAnimationFrame(tick);
  }

  function goTo(index) {
    const to = stations[index].z;
    if (!scene || reducedMotion.matches) {
      Object.assign(position, {x: 0, z: to, yaw: 0, pitch: 0});
      trip = null;
      updateStation();
      if (!scene) marker.hidden = true;
      return;
    }
    const yaw = Math.atan2(Math.sin(position.yaw), Math.cos(position.yaw));
    trip = {from: {...position, yaw}, to, start: performance.now(), duration: clamp(Math.abs(to - position.z) * 65, 450, 2500)};
  }

  document.querySelector('#enter').addEventListener('click', () => {
    Object.assign(position, {x: 0, z: 0, yaw: 0, pitch: 0});
    shown = undefined;
    dialog.showModal();
    if (!scene && !canvas.hidden) {
      try {
        gl = canvas.getContext('webgl', {alpha: false, antialias: false});
        if (gl) scene = createScene(gl);
      } catch (error) {
        console.warn('No se pudo iniciar WebGL.', error);
      }
    }
    canvas.hidden = !scene;
    hint.textContent = scene
      ? matchMedia('(pointer: coarse)').matches
        ? 'Arrastrá para mirar · Usá las flechas para caminar'
        : 'W A S D para caminar · Arrastrá para mirar · Esc para salir'
      : 'Elegí una parada para conocer la empresa, el catálogo y el contacto.';
    if (scene) {
      lastTime = performance.now();
      frame = requestAnimationFrame(tick);
    } else goTo(0);
    document.querySelector('#exit').focus();
  });
  document.querySelector('#exit').addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    trip = null;
    keys.clear();
    held = null;
    pointer = null;
  });
  advance.addEventListener('click', () => {
    const destination = stations.findIndex((station) => station.z > (trip?.to ?? position.z) + 2.9);
    goTo(destination < 0 ? 0 : destination);
  });
  stopButtons.forEach((button) => button.addEventListener('click', () => goTo(Number(button.dataset.stop))));
  document.querySelector('#station-link').addEventListener('click', () => dialog.close());
  window.addEventListener('keydown', (event) => {
    if (!dialog.open || !scene || event.ctrlKey || event.metaKey || event.altKey) return;
    const key = event.key.toLowerCase();
    if (['w','a','s','d','arrowup','arrowdown','arrowleft','arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => {keys.clear(); held = null;});
  canvas.addEventListener('pointerdown', (event) => {
    pointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
    canvas.setPointerCapture(pointer.id);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    trip = null;
    position.yaw += (event.clientX - pointer.x) * .004;
    position.pitch = clamp(position.pitch + (event.clientY - pointer.y) * .003, -.66, .66);
    pointer.x = event.clientX;
    pointer.y = event.clientY;
  });
  canvas.addEventListener('lostpointercapture', () => { pointer = null; });
  document.querySelectorAll('[data-move]').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
      held = button.dataset.move;
      button.setPointerCapture(event.pointerId);
    });
    button.addEventListener('lostpointercapture', () => { held = null; });
  });
})();
