import {
  AdditiveBlending,
  BufferGeometry,
  Float32BufferAttribute,
  PerspectiveCamera,
  Mesh,
  PlaneGeometry,
  DoubleSide,
  Points,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';

// Each point travels down a strand of the trefoil. Store just its starting
// phase, strand angle, radius and light level. Motion lives on the GPU.
function makeCloud(compact) {
  const geometry = new BufferGeometry();
  const coordinates = [],
    lights = [];
  let seed = 7109;
  const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const tau = 2 * Math.PI;
  const strands = compact ? 46 : 84;
  const steps = compact ? 630 : 1450;
  for (let i = 0; i < strands; i++) {
    const a = (tau * (i + rand() * 0.35)) / strands;
    const intensity = 0.56 + 0.85 * rand() ** 2;
    const start = rand();
    for (let j = 0; j < steps; j++) {
      const spread = rand() ** 12;
      coordinates.push(
        (tau * (j + start + 0.29 * rand())) / steps,
        a + (rand() - 0.5) * 0.012,
        0.71 + 0.008 * rand() + spread * (rand() - 0.38),
      );
      lights.push(intensity * (0.28 + rand()) * (1 - spread * 0.45), 0.75 + rand() ** 4, rand());
    }
  }
  // Loose points around the outside break the silhouette into motes.
  for (let i = 0; i < (compact ? 2300 : 7500); i++) {
    coordinates.push(rand() * tau, rand() * tau, 0.8 + 3.2 * rand() ** 3);
    lights.push(0.1 + 0.85 * rand() ** 3, 0.7 + 2.8 * rand() ** 6, rand());
  }
  geometry.setAttribute('position', new Float32BufferAttribute(coordinates, 3));
  geometry.setAttribute('light', new Float32BufferAttribute(lights, 3));
  return geometry;
}

const vertexShader = `
uniform float time, scale, compact;
attribute vec3 light;
varying vec3 tint;
void main() {
  #ifdef SHELL
    float a = uv.y * 6.283185;
    float t = uv.x * 6.283185;
    float size = .655;
  #else
    float size = position.z;
    float a = position.y;
    float t = position.x + time * (.074 + .005 * sin(a * 4.));
  #endif
  float s = sin(t), c = cos(t), s2 = sin(2.*t), c2 = cos(2.*t);
  vec3 center = vec3(s + 2.*s2, c - 2.*c2, -1.14*sin(3.*t));
  vec3 tangent = normalize(vec3(c + 4.*c2, -s + 4.*s2, -3.42*cos(3.*t)));
  vec3 side = normalize(vec3(-tangent.y, tangent.x, 0.));
  vec3 up = cross(tangent, side);
  float twist = a + t * 3. + .4 * sin(3.*t - time*.46);
  vec3 normal = up * cos(twist) + side * sin(twist);
  float radius = size * (1. + .12 * cos(3.*a + t*5. + time*.34) + .09*sin(3.*t-time*.36));
  vec4 mv = modelViewMatrix * vec4(center + radius * normal, 1.);
  gl_Position = projectionMatrix * mv;
  #ifndef SHELL
  float depth = clamp((mv.z + 13.)*.235 + .5, .06, 1.);
  float face = (normalMatrix * normal).z;
  float glint = pow(1. - abs(face), 3.);
  float band = pow(.5 + .5 * cos(a*6. + t*3. - time*.65), 3.);
  float lum = (.21 + 1.2*depth*depth) * (.43 + 1.2*glint + 1.15*band + .52*face);
  float dust = smoothstep(.84, 1.5, position.z);
  lum = mix(lum, .73 + .39*sin(time*1.6 + light.z*80.), dust);
  tint = mix(vec3(.50,.88,.035),vec3(.78,1.,.48), depth * .7 + glint*.26);
  tint *= light.x * lum * (1. + .18 * sin(time * 2. + light.z * 75.));
  gl_PointSize = max(1., scale * (1.32 + depth*.94 + compact*1.21) * light.y);
  #endif
}
`;
const fragmentShader = `
varying vec3 tint;
void main() {
  float r = length(gl_PointCoord - .5) * 2.;
  gl_FragColor = vec4(tint, 1. - smoothstep(.28, 1., r));
}
`;

function init() {
  const host = document.querySelector('#scene');
  const hero = document.querySelector('#hero');
  const controls = document.querySelector('.controls');
  const button = document.querySelector('#motion');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const compact = innerWidth < 800 || navigator.hardwareConcurrency <= 4;
  const canvas = document.createElement('canvas');
  const context = canvas.getContext('webgl2', { alpha: true, antialias: false, depth: true });
  if (!context) return;
  const renderer = new WebGLRenderer({ canvas, context, alpha: true });
  const scene = new Scene();
  const camera = new PerspectiveCamera(49, 1, 0.1, 40);
  camera.position.z = 13;
  const uniforms = { time: { value: 0 }, scale: { value: 1 }, compact: { value: +compact } };
  const material = new ShaderMaterial({
    uniforms,
    vertexShader,
    fragmentShader,
    transparent: true,
    blending: AdditiveBlending,
    depthTest: true,
    depthWrite: false,
  });
  const cloud = new Points(makeCloud(compact), material);
  cloud.frustumCulled = false;
  // An inset surface hides the far side where loops cross, while leaving
  // the edges translucent. It uses the exact same animated centerline.
  const core = new Mesh(
    new PlaneGeometry(1, 1, compact ? 120 : 200, compact ? 16 : 32),
    new ShaderMaterial({
      uniforms,
      defines: { SHELL: 1 },
      vertexShader,
      side: DoubleSide,
      fragmentShader: 'void main(){gl_FragColor=vec4(.032,.047,.016,1.);}',
    }),
  );
  core.frustumCulled = false;
  cloud.add(core);
  scene.add(cloud);

  let visible = true,
    paused = reduced.matches,
    lost = false;
  let frame = 0,
    last = 0,
    time = 0,
    drag = null;
  let yaw = 0,
    pitch = 0,
    targetX = 0,
    targetY = 0,
    x = 0,
    y = 0;
  function request() {
    if (!frame && visible && !document.hidden && !lost) frame = requestAnimationFrame(draw);
  }
  function draw(now) {
    frame = 0;
    // Mobile idle motion only needs 30 fps. Dragging still uses every frame.
    if (compact && !paused && !drag && now - last < 31) {
      request();
      return;
    }
    const dt = Math.min(0.08, (now - last) / 1000);
    last = now;
    if (!paused) time += dt;
    if (!paused) {
      x += (targetX - x) * (1 - Math.exp(-dt * 5));
      y += (targetY - y) * (1 - Math.exp(-dt * 5));
    }
    uniforms.time.value = time;
    cloud.rotation.set(
      -0.15 + pitch + y + Math.sin(time * 0.29) * 0.12,
      -0.16 + yaw + x + Math.sin(time * 0.24) * 0.15,
      0.23 + Math.sin(time * 0.15) * 0.18,
      'YXZ',
    );
    renderer.render(scene, camera);
    if (!host.classList.contains('ready')) host.classList.add('ready');
    if (!paused) request();
  }
  function resize() {
    const size = Math.round(
      Math.min(compact ? 800 : 2000, canvas.clientWidth * Math.min(devicePixelRatio, 2)),
    );
    renderer.setSize(size, size, false);
    uniforms.scale.value = size / 1110;
    request();
  }
  function setPaused(value) {
    paused = value;
    button.classList.toggle('stopped', paused);
    button.setAttribute('aria-label', paused ? 'Play animation' : 'Pause animation');
    request();
  }
  function reset() {
    yaw = pitch = x = y = targetX = targetY = time = 0;
    request();
  }
  host.append(canvas);
  host.tabIndex = 0;
  host.setAttribute('role', 'group');
  host.setAttribute('aria-describedby', 'instructions');
  controls.hidden = false;
  setPaused(paused);
  resize();
  new ResizeObserver(resize).observe(host);
  new IntersectionObserver(([entry]) => {
    visible = entry.isIntersecting;
    request();
  }).observe(hero);
  document.addEventListener('visibilitychange', request);
  canvas.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
    lost = true;
    host.classList.remove('ready');
    cancelAnimationFrame(frame);
    frame = 0;
    controls.hidden = true;
    canvas.style.visibility = 'hidden';
    host.removeAttribute('tabindex');
  });
  canvas.addEventListener('webglcontextrestored', () => {
    lost = false;
    controls.hidden = false;
    canvas.style.visibility = '';
    host.tabIndex = 0;
    resize();
  });
  button.onclick = () => setPaused(!paused);
  reduced.onchange = (event) => setPaused(event.matches);
  hero.addEventListener('pointermove', (event) => {
    if (drag || paused || reduced.matches || event.pointerType !== 'mouse') return;
    targetX = (event.clientX / innerWidth - 0.5) * 0.38;
    targetY = (event.clientY / innerHeight - 0.5) * 0.32;
  });
  hero.addEventListener('pointerleave', () => {
    if (!paused) targetX = targetY = 0;
  });
  host.onpointerdown = (e) => {
    if (!e.isPrimary || e.button !== 0) return;
    host.setPointerCapture(e.pointerId);
    drag = { x: e.clientX, y: e.clientY, yaw, pitch };
  };
  host.onpointermove = (e) => {
    if (!drag || !e.isPrimary) return;
    yaw = drag.yaw + ((e.clientX - drag.x) * 5) / host.clientWidth;
    pitch = drag.pitch + ((e.clientY - drag.y) * 5) / host.clientWidth;
    request();
  };
  host.onlostpointercapture = () => {
    drag = null;
  };
  host.ondblclick = reset;
  host.onkeydown = (e) => {
    switch (e.key) {
      case 'ArrowLeft':
        yaw -= 0.18;
        break;
      case 'ArrowRight':
        yaw += 0.18;
        break;
      case 'ArrowUp':
        pitch -= 0.18;
        break;
      case 'ArrowDown':
        pitch += 0.18;
        break;
      case 'Home':
        reset();
        break;
      default:
        return;
    }
    e.preventDefault();
    request();
  };
}
function start() {
  try {
    init();
  } catch (error) {
    console.warn('Using the still particle artwork.', error);
  }
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
else start();
