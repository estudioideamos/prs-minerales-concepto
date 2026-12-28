(() => {
  const assetRoot = new URL('.', document.currentScript.src);
  const sceneNames = ['caverna-cian', 'recorrido-empresa', 'recorrido-materiales', 'recorrido-contacto'];
  const stations = [
    {name: 'Quiénes somos', short: 'Empresa', copy: 'Comercializamos y distribuimos cargas minerales, pigmentos y aditivos nacionales e importados.', href: '#sobre'},
    {name: 'Lista de materiales', short: 'Materiales', copy: 'Explorá las 35 fichas y buscá por producto, origen, malla o categoría.', href: 'lista-de-materiales/'},
    {name: 'Contacto', short: 'Contacto', copy: 'Consultanos por materiales, presentaciones y asesoramiento para tu industria.', href: '#contacto'},
  ];
  const routePoints = [{x:.63,y:.72}, {x:.52,y:.69}, {x:.54,y:.70}, {x:.52,y:.68}];
  const portraitOffsets = [.34, .04, .08, .08];
  const samples = [
    {id:'cuarzo-molido', name:'Cuarzo molido', spec:'Distintos cortes de granulometría. Origen: Argentina.'},
    {id:'ultramar-u456', name:'Pigmento azul de ultramar U-456', spec:'Dispersable. Marca Nubiola®. Origen: Colombia.'},
    {id:'antiespumantes', name:'Antiespumantes', spec:'DQ-62 y DQ-73. Consultá las presentaciones de cada variante.'},
  ];
  const dialog = document.querySelector('#expedition');
  const cover = document.querySelector('.hero-image img');
  const canvas = document.querySelector('#world');
  const fallback = document.querySelector('#world-fallback');
  const enter = document.querySelector('#enter');
  const exit = document.querySelector('#exit');
  const hint = document.querySelector('#world-hint');
  const worldTitle = document.querySelector('#world-title');
  const panel = document.querySelector('#station-panel');
  const stationCount = document.querySelector('#station-count');
  const stationTitle = document.querySelector('#station-title');
  const stationCopy = document.querySelector('#station-copy');
  const stationLink = document.querySelector('#station-link');
  const stationInfoToggle = document.querySelector('#station-info-toggle');
  const marker = document.querySelector('#station-marker');
  const markerLabel = marker.querySelector('b');
  const sampleMarker = document.querySelector('#sample-marker');
  const sampleToggle = document.querySelector('#sample-toggle');
  const samplePanel = document.querySelector('#world-samples');
  const sampleImage = document.querySelector('#world-sample-image');
  const sampleName = document.querySelector('#world-sample-name');
  const sampleSpec = document.querySelector('#world-sample-spec');
  const sampleLink = document.querySelector('#world-sample-link');
  const sampleButtons = [...samplePanel.querySelectorAll('[data-sample]')];
  const advance = document.querySelector('#advance');
  const advanceLabel = advance.querySelector('span');
  const cameraToggle = document.querySelector('#camera-toggle');
  const cameraControls = document.querySelector('#world-camera-controls');
  const zoomControls = document.querySelector('#world-zoom');
  const zoomIn = document.querySelector('#zoom-in');
  const zoomOut = document.querySelector('#zoom-out');
  const zoomReset = document.querySelector('#zoom-reset');
  const touchControls = dialog.querySelector('.touch-controls');
  const stopButtons = [...document.querySelectorAll('[data-stop]')];
  const progress = document.querySelector('#world-progress');
  const distance = document.querySelector('#world-distance');
  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  const coarsePointer = matchMedia('(pointer: coarse)');
  const camera = {position: 0, yaw: 0, pitch: 0, side: 0, phase: 0, bob: 0, sway: 0, zoom: 1};
  const targetView = {yaw: 0, pitch: 0, zoom: 1};
  const zoomLimits = {min: 1, max: 2.8};
  const keys = new Set();
  const pointers = new Map();
  const clamp = (value, min, max) => Math.max(min, Math.min(value, max));
  const images = sceneNames.map(() => {
    const image = new Image();
    image.decoding = 'async';
    image.addEventListener('load', requestFrame);
    image.addEventListener('error', requestFrame);
    return image;
  });
  let render, travel, held, lastTime, activeStation, fallbackIndex, previousPose;
  let frame = 0;
  let nextStation = 1;
  let lastTravelWheel = -Infinity;
  let sceneError = false;

  function sceneReady(index) {
    return images[index].complete && images[index].naturalWidth > 0;
  }

  function sceneFailed(index) {
    return images[index].src && images[index].complete && !images[index].naturalWidth;
  }

  function portraitOffset(index, viewport) {
    return portraitOffsets[index] * clamp((1.05 - viewport) / .58, 0, 1);
  }

  function requestScene(index, priority = 'low') {
    const image = images[index];
    if (!image.src) {
      const avif = cover.currentSrc.endsWith('.avif');
      const original = new URL(sceneNames[index] + '.jpg', assetRoot).href;
      image.fetchPriority = priority;
      if (avif) image.addEventListener('error', () => { image.src = original; }, {once: true});
      image.src = avif ? new URL(sceneNames[index] + '.avif', assetRoot).href : original;
    } else if (!image.complete && priority === 'high' && image.fetchPriority !== priority) {
      image.fetchPriority = priority;
    }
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
      #ifdef GL_FRAGMENT_PRECISION_HIGH
      precision highp float;
      #else
      precision mediump float;
      #endif
      varying vec2 vPosition;
      uniform sampler2D uFrom;
      uniform sampler2D uTo;
      uniform vec2 uAspect;
      uniform vec2 uFraming;
      uniform vec4 uCamera;
      uniform vec4 uTravel;
      uniform float uZoom;

      vec2 project(vec2 screen, float aspect, float framing, float dolly) {
        float viewport = uTravel.w;
        vec2 aperture = vec2(min(1.0, viewport / aspect), min(1.0, aspect / viewport));
        vec2 offset = uCamera.zw;
        vec2 look = tan(uCamera.xy) * vec2(1.4 / aspect, 1.4);
        vec2 center = look + offset * .4 + vec2(framing, 0.0);
        vec2 parallax = offset + look * .24;
        vec2 extent = aperture * .80 / uZoom;
        vec2 skew = uCamera.xy * .24;
        // Fit the field of view inside the plate, including the strongest
        // possible parallax. Sampling outside would stretch the edge pixels.
        vec2 room = vec2(.985) - abs(center) - abs(parallax) * .6;
        float safety = (1.0 + min(dolly, 0.0) * .94) * (1.0 - dot(extent, abs(skew)));
        vec2 fit = room * safety / extent;
        vec2 plane = screen * extent * min(1.0, min(fit.x, fit.y));
        float wall = smoothstep(.12, .78, abs(center.x + plane.x));
        float floorDepth = smoothstep(.1, .75, -center.y - plane.y);
        float ceiling = .58 * smoothstep(.22, .84, center.y + plane.y);
        float relief = .28 + max(max(wall, floorDepth), ceiling) * .65;
        float perspective = (1.0 - dot(plane, skew)) * (1.0 + dolly * relief);
        vec2 shift = center + plane / perspective + parallax * (relief - .4);
        return .5 + shift * vec2(.5, -.5);
      }

      void main() {
        float fade = smoothstep(.30, .76, uTravel.z + vPosition.x * .034);
        vec3 view;
        if (fade <= 0.0) {
          view = texture2D(uFrom, project(vPosition, uAspect.x, uFraming.x, uTravel.x)).rgb;
        } else if (fade >= 1.0) {
          view = texture2D(uTo, project(vPosition, uAspect.y, uFraming.y, uTravel.y)).rgb;
        } else {
          vec3 nearView = texture2D(uFrom, project(vPosition, uAspect.x, uFraming.x, uTravel.x)).rgb;
          vec3 farView = texture2D(uTo, project(vPosition, uAspect.y, uFraming.y, uTravel.y)).rgb;
          view = mix(nearView, farView, fade);
        }
        float middle = sin(smoothstep(.22, .85, uTravel.z) * 3.14159);
        float passage = 1.0 - middle * (.10 + .13 * abs(vPosition.x));
        float rim = smoothstep(.26, 1.52, length(vPosition * vec2(.72, .94)));
        gl_FragColor = vec4(view * passage * (1.0 - rim * .2), 1.0);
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
    const framing = gl.getUniformLocation(program, 'uFraming');
    const pose = gl.getUniformLocation(program, 'uCamera');
    const motion = gl.getUniformLocation(program, 'uTravel');
    const zoom = gl.getUniformLocation(program, 'uZoom');
    gl.uniform1i(gl.getUniformLocation(program, 'uFrom'), 0);
    gl.uniform1i(gl.getUniformLocation(program, 'uTo'), 1);

    const textures = images.map((image) => {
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
      if (image.complete && image.naturalWidth) attach();
      else image.addEventListener('load', attach, {once: true});
      return state;
    });

    let previousView;
    return (start, end, mix, reduced, direction) => {
      if (gl.isContextLost()) return false;
      const first = textures[start], second = textures[end];
      if (!first.ready) return false;
      const target = second.ready ? second : first;
      if (!second.ready) mix = Math.min(mix, .25);
      const cssWidth = Math.max(1, canvas.clientWidth);
      const cssHeight = Math.max(1, canvas.clientHeight);
      // Increase detail on dense displays within a practical GPU pixel budget.
      const ratio = Math.min(devicePixelRatio, Math.max(1, Math.sqrt(4_800_000 / (cssWidth * cssHeight))));
      const width = Math.max(1, Math.round(cssWidth * ratio));
      const height = Math.max(1, Math.round(cssHeight * ratio));
      const bob = reduced ? 0 : camera.bob;
      const side = camera.side + (reduced ? 0 : camera.sway);
      const view = [start, end, mix, width, height, reduced, direction, camera.yaw, camera.pitch, side, bob, camera.zoom];
      if (canvas.style.visibility === 'visible' && previousView && view.every((value, index) => value === previousView[index])) return true;
      previousView = view;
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
      gl.uniform2f(framing, portraitOffset(start, width / height), portraitOffset(end, width / height));
      gl.uniform4f(pose, camera.yaw, camera.pitch, side, bob);
      gl.uniform4f(motion, reduced ? 0 : mix * .51 * direction, reduced ? 0 : (mix - 1) * .23 * direction, mix, width / height);
      gl.uniform1f(zoom, camera.zoom);
      gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      return true;
    };
  }

  function drawScene() {
    const crossing = travel?.start !== undefined;
    const start = crossing ? travel.fromScene : Math.floor(camera.position);
    const end = crossing ? travel.to : Math.min(3, start + 1);
    const mix = crossing ? travel.mix : camera.position - start;
    const direction = crossing && travel.to < travel.from ? -1 : 1;
    requestScene(start, 'high');
    requestScene(end);
    if (render?.(start, end, mix, reducedMotion.matches, direction)) {
      canvas.style.visibility = 'visible';
      dialog.classList.add('scene-ready');
    }
    const index = mix < .52 ? start : end;
    if (index !== fallbackIndex && sceneReady(index)) {
      fallbackIndex = index;
      fallback.style.backgroundImage = 'url("' + images[index].src + '")';
    }
  }

  function placeMarker(element, point) {
    const scene = fallbackIndex ?? 0;
    const source = images[scene];
    const aspect = source?.naturalWidth ? source.naturalWidth / source.naturalHeight : 1.78;
    const viewport = canvas.clientWidth / Math.max(1, canvas.clientHeight);
    const spanX = Math.min(1, viewport / aspect) * .8 / camera.zoom;
    const spanY = Math.min(1, aspect / viewport) * .8 / camera.zoom;
    const viewX = Math.tan(camera.yaw) * 1.4 / aspect + camera.side * .4 + portraitOffset(scene, viewport);
    const viewY = Math.tan(camera.pitch) * 1.4;
    const screenX = 50 + 50 * (point.x * 2 - 1 - viewX) / spanX;
    const screenY = 50 - 50 * (1 - point.y * 2 - viewY) / spanY;
    element.style.left = 'clamp(var(--marker-gutter, 13%), ' + screenX + '%, calc(100% - var(--marker-gutter, 13%)))';
    element.style.top = clamp(screenY, 31, coarsePointer.matches ? 60 : 79) + '%';
  }

  function setCameraOpen(expanded) {
    if (expanded) setStationOpen(false);
    if (!expanded && dialog.classList.contains('camera-open') && cameraControls.contains(document.activeElement)) {
      cameraToggle.focus({preventScroll: true});
    }
    dialog.classList.toggle('camera-open', expanded);
    cameraToggle.setAttribute('aria-expanded', String(expanded));
  }

  function setStationOpen(expanded) {
    if (expanded) setCameraOpen(false);
    else if (!samplePanel.hidden) showSamples(false);
    panel.classList.toggle('station-open', expanded);
    stationInfoToggle.setAttribute('aria-expanded', String(expanded));
  }

  function showSamples(expanded) {
    if (expanded) setStationOpen(true);
    samplePanel.hidden = !expanded;
    panel.classList.toggle('samples-open', expanded);
    sampleMarker.setAttribute('aria-expanded', String(expanded));
    sampleToggle.setAttribute('aria-expanded', String(expanded));
    sampleToggle.textContent = expanded ? 'Volver a la parada' : 'Ver muestras';
    requestFrame();
  }

  function selectSample(index) {
    const sample = samples[index];
    const base = new URL('materiales/' + sample.id, assetRoot).href;
    sampleImage.srcset = base + '-128.webp 128w, ' + base + '.webp 224w, ' + base + '-320.webp 320w, ' + base + '@2x.webp 448w';
    sampleImage.src = base + '.webp';
    sampleName.textContent = sample.name;
    sampleSpec.textContent = sample.spec;
    sampleLink.href = 'lista-de-materiales/#' + sample.id;
    for (const [position, button] of sampleButtons.entries()) {
      button.setAttribute('aria-pressed', String(position === index));
    }
  }

  function updateHint() {
    const loading = (travel && travel.start === undefined)
      || (render && canvas.style.visibility !== 'visible' && !sceneFailed(0));
    const message = sceneError ? 'No se pudo cargar la parada. Volvé a intentarlo.'
      : loading ? 'Cargando la escena…'
      : !render ? 'Elegí una parada para recorrer la caverna.'
      : coarsePointer.matches ? 'Arrastrá para mirar · Pellizcá para acercar'
      : 'Arrastrá para mirar · Rueda para acercar · Mayús + rueda para avanzar';
    hint.toggleAttribute('data-status', Boolean(loading || sceneError));
    if (hint.textContent !== message) hint.textContent = message;
  }

  function updateInterface() {
    const nearest = Math.round(camera.position);
    const here = !travel && nearest > 0 && Math.abs(camera.position - nearest) < .13 ? nearest - 1 : -1;
    if (here !== activeStation) {
      activeStation = here;
      if (panel.contains(document.activeElement)) advance.focus({preventScroll: true});
      panel.hidden = here < 0;
      sampleToggle.hidden = here !== 1;
      setStationOpen(false);
      for (const [index, button] of stopButtons.entries()) {
        if (index === here) button.setAttribute('aria-current', 'step');
        else button.removeAttribute('aria-current');
      }
      if (here >= 0) {
        const station = stations[here];
        stationCount.textContent = 'PARADA 0' + nearest + ' / 03';
        stationTitle.textContent = station.name;
        stationCopy.textContent = station.copy;
        stationLink.href = station.href;
      }
    }
    const atEnd = camera.position > 2.87;
    nextStation = Math.min(3, Math.floor(camera.position + .13) + 1);
    if (progress.value !== camera.position) progress.value = camera.position;
    const progressLabel = '0' + Math.floor(camera.position + .13) + ' / 03';
    if (distance.textContent !== progressLabel) distance.textContent = progressLabel;
    const location = travel ? 'Hacia ' + (travel.to ? stations[travel.to - 1].short : 'el acceso')
      : here >= 0 ? stations[here].name
      : camera.position < .13 ? 'Acceso a la caverna' : 'Sendero de la caverna';
    if (worldTitle.textContent !== location) worldTitle.textContent = location;
    const nextLabel = 'Ir a ' + stations[nextStation - 1].short;
    const actionLabel = travel ? 'En camino…' : atEnd ? 'Volver al acceso' : nextLabel;
    if (advanceLabel.textContent !== actionLabel) advanceLabel.textContent = actionLabel;
    const disabled = String(Boolean(travel));
    if (advance.getAttribute('aria-disabled') !== disabled) advance.setAttribute('aria-disabled', disabled);
    marker.hidden = atEnd || !render || Boolean(travel) || canvas.style.visibility !== 'visible';
    if (marker.hidden && document.activeElement === marker) advance.focus({preventScroll: true});
    if (!marker.hidden) {
      const point = routePoints[fallbackIndex] ?? routePoints[0];
      placeMarker(marker, coarsePointer.matches ? {x:point.x,y:Math.min(point.y,.55)} : point);
      if (markerLabel.textContent !== nextLabel) markerLabel.textContent = nextLabel;
    }
    sampleMarker.hidden = here !== 1 || !render || panel.classList.contains('station-open');
    if (!sampleMarker.hidden) placeMarker(sampleMarker, {x:coarsePointer.matches ? .57 : .73, y:.41});
    updateHint();
  }

  function requestFrame() {
    if (frame || !dialog.open) return;
    lastTime ??= performance.now();
    frame = requestAnimationFrame(tick);
  }

  function smoothValue(value, target, amount) {
    return Math.abs(target - value) < .0002 ? target : value + (target - value) * amount;
  }

  function updateTravel(time) {
    if (sceneFailed(travel.to)) {
      travel = null;
      sceneError = true;
      return;
    }
    if (!sceneReady(travel.to)) return;
    if (reducedMotion.matches || !render || sceneFailed(travel.fromScene)) {
      Object.assign(camera, {position: travel.to, yaw: 0, pitch: 0, side: 0, bob: 0, sway: 0});
      targetView.yaw = targetView.pitch = 0;
      travel = null;
      return;
    }
    if (!sceneReady(travel.fromScene)) return;
    travel.start ??= time;
    const elapsed = clamp((time - travel.start) / travel.duration, 0, 1);
    const eased = elapsed * elapsed * (3 - 2 * elapsed);
    travel.mix = eased;
    camera.position = travel.from + (travel.to - travel.from) * eased;
    camera.yaw = targetView.yaw = travel.yaw * (1 - eased);
    camera.pitch = targetView.pitch = travel.pitch * (1 - eased);
    camera.side = travel.side * (1 - eased);
    if (elapsed === 1) travel = null;
  }

  function publishView() {
    const pose = {yaw: camera.yaw, pitch: camera.pitch, position: camera.position, zoom: camera.zoom};
    if (previousPose && Object.keys(pose).every((key) => pose[key] === previousPose[key])) return;
    previousPose = pose;
    dialog.dispatchEvent(new CustomEvent('expeditionview', {detail: pose}));
  }

  function tick(time) {
    frame = 0;
    if (!dialog.open) return;
    const dt = clamp((time - lastTime) / 1000, 0, .12);
    lastTime = time;
    const forward = Number(keys.has('w') || keys.has('arrowup') || held === 'forward')
      - Number(keys.has('s') || keys.has('arrowdown') || held === 'back');
    const strafe = Number(keys.has('d')) - Number(keys.has('a'));
    const turn = Number(keys.has('arrowright') || held === 'right') - Number(keys.has('arrowleft') || held === 'left');
    const reduced = reducedMotion.matches;
    const easing = reduced ? 1 : 1 - Math.exp(-19 * dt);

    if (forward || strafe || turn) travel = null;
    if (travel) updateTravel(time);
    else {
      camera.position = clamp(camera.position + forward * dt * .58, 0, 3);
      targetView.yaw = clamp(targetView.yaw + turn * dt * .43, -.38, .38);
      camera.yaw = smoothValue(camera.yaw, targetView.yaw, easing);
      camera.pitch = smoothValue(camera.pitch, targetView.pitch, easing);
      camera.side = clamp(camera.side + strafe * dt * .16, -.13, .13);
    }
    camera.zoom = smoothValue(camera.zoom, targetView.zoom, easing);
    const moving = travel?.start !== undefined;
    const walking = !reduced && (moving || forward);
    if (walking) camera.phase += dt * 8.5;
    camera.bob = smoothValue(camera.bob, walking ? Math.sin(camera.phase) * .010 : 0, easing);
    camera.sway = smoothValue(camera.sway, walking ? Math.sin(camera.phase * .5) * .008 : 0, easing);
    drawScene();
    updateInterface();
    publishView();
    const settling = camera.zoom !== targetView.zoom || (!travel && (camera.yaw !== targetView.yaw || camera.pitch !== targetView.pitch));
    if (moving || held || keys.size || camera.bob || camera.sway || settling) requestFrame();
    else if (!frame) lastTime = undefined;
  }

  function goTo(index) {
    if (!travel && index === camera.position && sceneReady(index)) {
      if (index > 0) setStationOpen(true);
      requestFrame();
      return;
    }
    if (sceneFailed(index)) images[index].removeAttribute('src');
    requestScene(index, 'high');
    const fromScene = fallbackIndex ?? Math.round(camera.position);
    requestScene(fromScene);
    setCameraOpen(false);
    sceneError = false;
    dialog.classList.add('has-explored');
    travel = {
      from: camera.position, to: index,
      fromScene, mix: 0,
      yaw: camera.yaw, pitch: camera.pitch, side: camera.side,
      duration: clamp(640 + 620 * Math.abs(index - camera.position), 780, 2380),
    };
    requestFrame();
  }

  function moveOneStop(direction, wrap = false) {
    const current = travel?.to ?? camera.position;
    if (current > 2.87 && direction > 0 && wrap) {
      goTo(0);
      return;
    }
    const next = direction > 0 ? Math.floor(current + .13) + 1 : Math.ceil(current - .13) - 1;
    const target = clamp(next, 0, stations.length);
    if (target !== current) goTo(target);
  }

  function updateZoomControls() {
    zoomReset.textContent = Math.round(targetView.zoom * 100) + '%';
    zoomOut.setAttribute('aria-disabled', String(targetView.zoom <= zoomLimits.min));
    zoomIn.setAttribute('aria-disabled', String(targetView.zoom >= zoomLimits.max));
  }

  function changeZoom(scale, focus) {
    const previous = targetView.zoom;
    targetView.zoom = clamp(previous * scale, zoomLimits.min, zoomLimits.max);
    if (focus && targetView.zoom !== previous) {
      const bounds = canvas.getBoundingClientRect();
      const x = (focus.x - bounds.left) / bounds.width - .5;
      const y = .5 - (focus.y - bounds.top) / bounds.height;
      const change = 1 / previous - 1 / targetView.zoom;
      targetView.yaw = clamp(targetView.yaw + x * change * .72, -.38, .38);
      targetView.pitch = clamp(targetView.pitch + y * change * .65, -.21, .21);
    }
    dialog.classList.add('has-explored');
    updateZoomControls();
    requestFrame();
  }

  function syncCameraControls() {
    if (!render) setCameraOpen(false);
    for (const buttonGroup of [cameraToggle, zoomControls, touchControls]) buttonGroup.hidden = !render;
  }

  enter.addEventListener('click', () => {
    Object.assign(camera, {position: 0, yaw: 0, pitch: 0, side: 0, phase: 0, bob: 0, sway: 0, zoom: 1});
    Object.assign(targetView, {yaw: 0, pitch: 0, zoom: 1});
    sceneError = false;
    previousPose = undefined;
    activeStation = undefined;
    fallbackIndex = undefined;
    dialog.classList.remove('has-explored', 'is-looking', 'scene-ready');
    setCameraOpen(false);
    setStationOpen(false);
    panel.hidden = marker.hidden = sampleMarker.hidden = true;
    worldTitle.textContent = 'Acceso a la caverna';
    distance.textContent = '00 / 03';
    progress.value = 0;
    fallback.style.backgroundImage = cover.currentSrc ? 'url("' + cover.currentSrc + '")' : '';
    lastTravelWheel = -Infinity;
    dialog.returnValue = '';
    dialog.showModal();
    if (!render) {
      try {
        const gl = canvas.getContext('webgl', {alpha: false, antialias: false, depth: false});
        if (gl) render = createRenderer(gl);
      } catch (error) {
        console.warn('Se abrió el recorrido alternativo sin WebGL.', error);
      }
    }
    syncCameraControls();
    updateZoomControls();
    updateHint();
    exit.focus();
    requestFrame();
  });

  exit.addEventListener('click', () => dialog.close());
  dialog.addEventListener('close', () => {
    cancelAnimationFrame(frame);
    frame = 0;
    lastTime = undefined;
    canvas.style.visibility = 'hidden';
    keys.clear();
    travel = null;
    held = null;
    pointers.clear();
    if (dialog.returnValue !== 'navigate') enter.focus({preventScroll: true});
  });
  advance.addEventListener('click', () => { if (!travel) moveOneStop(1, true); });
  marker.addEventListener('click', () => goTo(nextStation));
  sampleMarker.addEventListener('click', () => {
    showSamples(true);
    sampleToggle.focus({preventScroll:true});
  });
  sampleToggle.addEventListener('click', () => showSamples(samplePanel.hidden));
  stationInfoToggle.addEventListener('click', () => {
    setStationOpen(!panel.classList.contains('station-open'));
    requestFrame();
  });
  cameraToggle.addEventListener('click', (event) => {
    const expanded = !dialog.classList.contains('camera-open');
    setCameraOpen(expanded);
    if (expanded && event.detail === 0) zoomReset.focus({preventScroll: true});
    requestFrame();
  });
  sampleButtons.forEach((button, index) => button.addEventListener('click', () => selectSample(index)));
  sampleLink.addEventListener('click', () => dialog.close('navigate'));
  canvas.addEventListener('dblclick', () => moveOneStop(1));
  zoomIn.addEventListener('click', () => changeZoom(1.25));
  zoomOut.addEventListener('click', () => changeZoom(1 / 1.25));
  zoomReset.addEventListener('click', () => {
    travel = null;
    Object.assign(targetView, {zoom: 1, yaw: 0, pitch: 0});
    camera.side = 0;
    updateZoomControls();
    requestFrame();
  });
  stopButtons.forEach((button, index) => button.addEventListener('click', () => goTo(index + 1)));
  stationLink.addEventListener('click', () => dialog.close('navigate'));

  dialog.addEventListener('wheel', (event) => {
    if (!render) return;
    if (!event.shiftKey && !event.ctrlKey && panel.contains(event.target) && panel.scrollHeight > panel.clientHeight) return;
    const raw = event.deltaY || event.deltaX;
    if (!raw) return;
    event.preventDefault();
    const units = event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? canvas.clientHeight : 1;
    const delta = clamp(raw * units, -160, 160);
    if (event.shiftKey) {
      const now = performance.now();
      if (now - lastTravelWheel > 240) moveOneStop(Math.sign(delta));
      lastTravelWheel = now;
      return;
    }
    const focus = event.target === canvas ? {x: event.clientX, y: event.clientY} : undefined;
    changeZoom(Math.exp(-delta * .0019), focus);
  }, {passive: false});

  window.addEventListener('keydown', (event) => {
    if (!dialog.open || !render || event.ctrlKey || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (['w', 'a', 's', 'd', 'arrowup', 'arrowdown', 'arrowleft', 'arrowright'].includes(key)) {
      event.preventDefault();
      keys.add(key);
      dialog.classList.add('has-explored');
      requestFrame();
    }
  });
  window.addEventListener('keyup', (event) => keys.delete(event.key.toLowerCase()));
  window.addEventListener('blur', () => { keys.clear(); held = null; });
  window.addEventListener('resize', requestFrame, {passive: true});
  reducedMotion.addEventListener('change', requestFrame);
  canvas.addEventListener('webglcontextlost', () => {
    render = null;
    canvas.style.visibility = 'hidden';
    keys.clear();
    held = null;
    pointers.clear();
    dialog.classList.remove('is-looking', 'scene-ready');
    syncCameraControls();
    requestFrame();
  });

  canvas.addEventListener('pointerdown', (event) => {
    if (event.button !== 0) return;
    pointers.set(event.pointerId, {x: event.clientX, y: event.clientY});
    dialog.classList.add('is-looking');
    canvas.setPointerCapture(event.pointerId);
  });
  canvas.addEventListener('pointermove', (event) => {
    const pointer = pointers.get(event.pointerId);
    if (!pointer) return;
    const moved = {x: event.clientX, y: event.clientY};
    const other = [...pointers.values()].find((candidate) => candidate !== pointer);
    pointers.set(event.pointerId, moved);
    travel = null;
    dialog.classList.add('has-explored');
    if (other) {
      const previousSpan = Math.hypot(pointer.x - other.x, pointer.y - other.y);
      const span = Math.hypot(moved.x - other.x, moved.y - other.y);
      if (previousSpan > 0) changeZoom(span / previousSpan, {x: (moved.x + other.x) / 2, y: (moved.y + other.y) / 2});
      return;
    }
    targetView.yaw = clamp(targetView.yaw + (pointer.x - moved.x) * .0023 / Math.sqrt(camera.zoom), -.38, .38);
    targetView.pitch = clamp(targetView.pitch + (pointer.y - moved.y) * .0015 / Math.sqrt(camera.zoom), -.21, .21);
    requestFrame();
  });
  canvas.addEventListener('lostpointercapture', (event) => {
    pointers.delete(event.pointerId);
    if (!pointers.size) dialog.classList.remove('is-looking');
  });

  function nudgeCamera(move) {
    travel = null;
    const direction = move === 'left' || move === 'back' ? -1 : 1;
    if (move === 'left' || move === 'right') targetView.yaw = clamp(targetView.yaw + direction * .045, -.38, .38);
    else camera.position = clamp(camera.position + direction * .07, 0, 3);
    dialog.classList.add('has-explored');
    requestFrame();
  }

  document.querySelectorAll('[data-move]').forEach((button) => {
    button.addEventListener('pointerdown', (event) => {
      if (event.button !== 0) return;
      held = button.dataset.move;
      button.setPointerCapture(event.pointerId);
      nudgeCamera(held);
    });
    button.addEventListener('lostpointercapture', () => { held = null; });
    button.addEventListener('click', (event) => {
      if (event.detail === 0) nudgeCamera(button.dataset.move);
    });
  });
})();
