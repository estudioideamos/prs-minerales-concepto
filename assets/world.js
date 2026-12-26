(() => {
  const assetRoot = new URL('.', document.currentScript.src);
  const sceneFiles = ['caverna-cian.jpg', 'recorrido-empresa.jpg', 'recorrido-materiales.jpg', 'recorrido-contacto.jpg'];
  const stations = [
    {name: 'Quiénes somos', short: 'Empresa', copy: 'Comercializamos y distribuimos cargas minerales, pigmentos y aditivos nacionales e importados.', href: '#sobre'},
    {name: 'Lista de materiales', short: 'Materiales', copy: 'Explorá las 35 fichas y buscá por producto, origen, malla o categoría.', href: 'lista-de-materiales/'},
    {name: 'Contacto', short: 'Contacto', copy: 'Consultanos por materiales, presentaciones y asesoramiento para tu industria.', href: '#contacto'},
  ];
  const dialog = document.querySelector('#expedition');
  const canvas = document.querySelector('#world');
  const fallback = document.querySelector('#world-fallback');
  const enter = document.querySelector('#enter');
  const exit = document.querySelector('#exit');
  const hint = document.querySelector('#world-hint');
  const panel = document.querySelector('#station-panel');
  const marker = document.querySelector('#station-marker');
  const markerLabel = marker.querySelector('b');
  const advance = document.querySelector('#advance');
  const stopButtons = [...document.querySelectorAll('[data-stop]')];
  const progress = document.querySelector('#world-progress');
  const distance = document.querySelector('#world-distance');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = matchMedia('(pointer: coarse)');
  const camera = {position: 0, yaw: 0, pitch: 0, side: 0, phase: 0, bob: 0};
  const keys = new Set();
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  let render, images, frame, travel, pointer, held, lastTime, activeStation, fallbackIndex;

  function loadImages() {
    if (images) return images;
    images = sceneFiles.map((file) => {
      const image = new Image();
      image.decoding = 'async';
      image.src = new URL(file, assetRoot).href;
      return image;
    });
    return images;
  }

  // Each view is projected through a perspective camera. The relief controls
  // how strongly the near floor and walls shift relative to the distant trail.
  function createRenderer(gl) {
    const vertexSource = `
      attribute vec2 aPosition;
      varying vec2 vPosition;
      void main() {
        vPosition = aPosition;
        gl_Position = vec4(aPosition, 0.0, 1.0);
      }
    `;
    const fragmentSource = `
      precision mediump float;
      varying vec2 vPosition;
      uniform sampler2D uFrom;
      uniform sampler2D uTo;
      uniform vec2 uAspect;
      uniform vec4 uCamera;
      uniform vec4 uTravel;

      vec2 project(vec2 screen, float aspect, float dolly) {
        float viewport = uTravel.w;
        vec2 aperture = vec2(min(1.0, viewport / aspect), min(1.0, aspect / viewport));
        vec2 plane = screen * aperture * .78;
        vec3 ray = vec3(plane.x * aspect, plane.y, 1.4);
        float yaw = uCamera.x, pitch = uCamera.y;
        ray.xz = mat2(cos(yaw), -sin(yaw), sin(yaw), cos(yaw)) * ray.xz;
        ray.yz = mat2(cos(pitch), -sin(pitch), sin(pitch), cos(pitch)) * ray.yz;
        vec2 perspective = ray.xy * 1.4 / max(.58, ray.z) / vec2(aspect, 1.0);
        float wall = smoothstep(.12, .78, abs(perspective.x));
        float floorDepth = smoothstep(.1, .75, -perspective.y);
        float relief = .34 + max(wall, floorDepth) * .60;
        vec2 offset = vec2(uCamera.z, uCamera.w) * relief;
        vec2 shift = (perspective + offset) / (1.0 + dolly * relief);
        return clamp(.5 + shift * vec2(.5, -.5), .003, .997);
      }

      void main() {
        vec2 nearUv = project(vPosition, uAspect.x, uTravel.x);
        vec2 farUv = project(vPosition, uAspect.y, uTravel.y);
        vec3 nearView = texture2D(uFrom, nearUv).rgb;
        vec3 farView = texture2D(uTo, farUv).rgb;
        float fade = smoothstep(.37, .69, uTravel.z);
        float passage = 1.0 - .36 * sin(fade * 3.14159);
        float rim = smoothstep(.26, 1.52, length(vPosition * vec2(.72, .94)));
        gl_FragColor = vec4(mix(nearView, farView, fade) * passage * (1.0 - rim * .2), 1.0);
      }
    `;

    function compile(type, source) {
      const shader = gl.createShader(type);
      gl.shaderSource(shader, source);
      gl.compileShader(shader);
      if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader));
      return shader;
    }

    const program = gl.createProgram();
    gl.attachShader(program, compile(gl.VERTEX_SHADER, vertexSource));
    gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragmentSource));
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program));
    gl.useProgram(program);
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
    const position = gl.getAttribLocation(program, 'aPosition');
    gl.enableVertexAttribArray(position);
    gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0);
    const aspect = gl.getUniformLocation(program, 'uAspect');
    const pose = gl.getUniformLocation(program, 'uCamera');
    const motion = gl.getUniformLocation(program, 'uTravel');
    gl.uniform1i(gl.getUniformLocation(program, 'uFrom'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'uTo'), 1);

    const textures = loadImages().map((image) => {
      const texture = gl.createTexture();
      const state = {texture, aspect: 1, ready: false};
      function attach() {
        if (!image.naturalWidth || gl.isContextLost()) return;
        gl.bindTexture(gl.TEXTURE_2D, texture);
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, image);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        state.aspect = image.naturalWidth / image.naturalHeight;
        state.ready = true;
      }
      if (image.complete) attach();
      else image.addEventListener('load', attach, {once: true});
      return state;
    });

    return (start, end, mix, reduced) => {
      if (gl.isContextLost()) return false;
      const first = textures[start], second = textures[end];
      if (!first.ready || (mix > .37 && !second.ready)) return false;
      const target = second.ready ? second : first;
      const ratio = Math.min(devicePixelRatio, 1.5, 1700 / Math.max(1, canvas.clientWidth));
      const width = Math.max(1, Math.round(canvas.clientWidth * ratio));
      const height = Math.max(1, Math.round(canvas.clientHeight * ratio));
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }
      gl.viewport(0, 0, width, height);
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, first.texture);
      gl.activeTexture(gl.TEXTURE1);
      gl.bindTexture(gl.TEXTURE_2D, target.texture);
      gl.uniform2f(aspect, first.aspect, target.aspect);
      gl.uniform4f(pose, camera.yaw, camera.pitch, camera.side, reduced ? 0 : camera.bob);
      gl.uniform4f(motion, reduced ? 0 : mix * .57, reduced ? 0 : (mix - 1) * .23, mix, width / height);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    };
  }

  function drawScene() {
    const start = Math.floor(camera.position);
    const end = Math.min(3, start + 1);
    const mix = camera.position - start;
    // Keep the canvas measurable while it waits for its first image.
    const painted = render?.(start, end, mix, reducedMotion.matches) ?? false;
    canvas.style.visibility = painted ? 'visible' : 'hidden';
    const index = mix < .52 ? start : end;
    if (index !== fallbackIndex) {
      fallbackIndex = index;
      const url = new URL(sceneFiles[index], assetRoot).href;
      fallback.style.backgroundImage = 'url("' + url + '")';
    }
  }

  function updateInterface() {
    const nearest = Math.round(camera.position);
    const here = nearest > 0 && Math.abs(camera.position - nearest) < .13 ? nearest - 1 : -1;
    if (here !== activeStation) {
      activeStation = here;
      panel.hidden = here < 0;
      for (const [index, button] of stopButtons.entries()) {
        if (index === here) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
      if (here >= 0) {
        const station = stations[here];
        document.querySelector('#station-count').textContent = 'PARADA 0' + nearest + ' / 03';
        document.querySelector('#station-title').textContent = station.name;
        document.querySelector('#station-copy').textContent = station.copy;
        document.querySelector('#station-link').href = station.href;
      }
    }
    const next = Math.min(3, Math.floor(camera.position + .13) + 1);
    progress.value = camera.position;
    distance.textContent = '0' + Math.floor(camera.position + .13) + ' / 03';
    advance.firstChild.textContent = camera.position > 2.87 ? 'Volver al acceso ' : 'Caminar a la siguiente parada ';
    marker.hidden = activeStation >= 0 || !render;
    if (!marker.hidden) {
      marker.style.left = (50 - camera.yaw * 48 - camera.side * 14) + '%';
      marker.style.top = (46 + camera.pitch * 72) + '%';
      markerLabel.textContent = stations[next - 1].short;
    }
  }

  function tick(time) {
    if (!dialog.open) return;
    const dt = Math.min(.12, (time - lastTime) / 1000);
    lastTime = time;
    const forward = Number(keys.has('w') || keys.has('arrowup') || held === 'forward')
      - Number(keys.has('s') || keys.has('arrowdown') || held === 'back');
    const strafe = Number(keys.has('d')) - Number(keys.has('a'));
    const turn = Number(keys.has('arrowright') || held === 'right') - Number(keys.has('arrowleft') || held === 'left');

    if (forward || strafe || turn) travel = null;
    if (travel) {
      const elapsed = clamp((time - travel.start) / travel.duration, 0, 1);
      const eased = elapsed * elapsed * (3 - 2 * elapsed);
      camera.position = travel.from + (travel.to - travel.from) * eased;
      camera.yaw = travel.yaw * (1 - eased);
      camera.pitch = travel.pitch * (1 - eased);
      camera.side = travel.side * (1 - eased);
      if (elapsed === 1) travel = null;
    } else {
      camera.position = clamp(camera.position + forward * dt * .58, 0, 3);
      camera.yaw = clamp(camera.yaw + turn * dt * .43, -.29, .29);
      camera.side = clamp(camera.side + strafe * dt * .16, -.13, .13);
    }
    if (travel || forward) camera.phase += dt * 9;
    const goalBob = travel || forward ? Math.sin(camera.phase) * .013 : 0;
    camera.bob += (goalBob - camera.bob) * Math.min(1, dt * 12);
    drawScene();
    updateInterface();
    frame = requestAnimationFrame(tick);
  }

  function goTo(index) {
    if (reducedMotion.matches || !render) {
      Object.assign(camera, {position: index, yaw: 0, pitch: 0, side: 0, bob: 0});
      travel = null;
      drawScene();
      updateInterface();
      return;
    }
    travel = {
      from: camera.position, to: index,
      yaw: camera.yaw, pitch: camera.pitch, side: camera.side,
      start: performance.now(), duration: Math.max(650, 1150 * Math.abs(index - camera.position)),
    };
  }

  enter.addEventListener('pointerenter', loadImages, {once: true});
  enter.addEventListener('focus', loadImages, {once: true});
  enter.addEventListener('click', () => {
    loadImages();
    Object.assign(camera, {position: 0, yaw: 0, pitch: 0, side: 0, phase: 0, bob: 0});
    activeStation = undefined;
    dialog.showModal();
    if (!render) {
      try {
        const gl = canvas.getContext('webgl', {alpha: false, antialias: false, depth: false});
        if (gl) render = createRenderer(gl);
      } catch (error) {
        console.warn('Se abrió el recorrido alternativo sin WebGL.', error);
      }
    }
    hint.textContent = render
      ? coarsePointer.matches
        ? 'Arrastrá para mirar · Usá las flechas para avanzar o retroceder'
        : 'W / S para caminar · A / D para desplazarte · Arrastrá para mirar'
      : 'Elegí una parada para explorar las escenas del recorrido.';
    exit.focus();
    lastTime = performance.now();
    frame = requestAnimationFrame(tick);
  });

  exit.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    keys.clear();
    travel = null;
    held = null;
    pointer = null;
  });
  advance.addEventListener('click', () => {
    const current = travel?.to ?? camera.position;
    goTo(current > 2.87 ? 0 : Math.min(3, Math.floor(current + .13) + 1));
  });
  stopButtons.forEach((button, index) => button.addEventListener('click', () => goTo(index + 1)));
  document.querySelector('#station-link').addEventListener('click', () => dialog.close());

  window.addEventListener('keydown', (event) => {
    if (!dialog.open || !render || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => { keys.clear(); held = null; });

  canvas.addEventListener('pointerdown', (event) => {
    pointer = {id: event.pointerId, x: event.clientX, y: event.clientY};
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    if (pointer?.id !== event.pointerId) return;
    travel = null;
    camera.yaw = clamp(camera.yaw + (pointer.x - event.clientX) * .0023, -.29, .29);
    camera.pitch = clamp(camera.pitch + (pointer.y - event.clientY) * .0015, -.16, .16);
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
