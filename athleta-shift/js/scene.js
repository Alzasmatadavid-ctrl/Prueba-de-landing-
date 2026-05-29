(function () {
  if (typeof THREE === 'undefined') return;

  const container = document.getElementById('canvas-container');
  if (!container) return;

  const isMobile = window.innerWidth < 900;
  const PARTICLE_COUNT = isMobile ? 300 : 900;

  const renderer = new THREE.WebGLRenderer({
    antialias: !isMobile,
    alpha: true,
  });
  renderer.setPixelRatio(isMobile ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);
  renderer.setClearColor(0x000000, 0);
  container.appendChild(renderer.domElement);

  const scene = new THREE.Scene();
  scene.fog = new THREE.FogExp2(0x020913, 0.045);

  const camera = new THREE.PerspectiveCamera(65, window.innerWidth / window.innerHeight, 0.1, 200);
  camera.position.set(0, 0, 14);

  const cameraTarget = new THREE.Vector3(0, 0, 14);

  // ── Particles ──
  const positions = new Float32Array(PARTICLE_COUNT * 3);
  const colors = new Float32Array(PARTICLE_COUNT * 3);
  const sizes = new Float32Array(PARTICLE_COUNT);

  const colorBlue = new THREE.Color(0x1141A3);
  const colorPurple = new THREE.Color(0x8450EA);
  const colorWhite = new THREE.Color(0xEAF5FD);

  for (let i = 0; i < PARTICLE_COUNT; i++) {
    positions[i * 3]     = (Math.random() - 0.5) * 80;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 60;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 60 - 10;

    const r = Math.random();
    let c;
    if (r < 0.45) c = colorBlue;
    else if (r < 0.75) c = colorPurple;
    else c = colorWhite;

    colors[i * 3]     = c.r;
    colors[i * 3 + 1] = c.g;
    colors[i * 3 + 2] = c.b;

    sizes[i] = Math.random() * 2.5 + 0.5;
  }

  const particleGeo = new THREE.BufferGeometry();
  particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  particleGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  particleGeo.setAttribute('size', new THREE.BufferAttribute(sizes, 1));

  const particleMat = new THREE.PointsMaterial({
    size: 0.12,
    vertexColors: true,
    transparent: true,
    opacity: 0.7,
    sizeAttenuation: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });

  const particles = new THREE.Points(particleGeo, particleMat);
  scene.add(particles);

  // ── Central Icosahedron wireframe ──
  const icoGeo = new THREE.IcosahedronGeometry(3.2, 1);
  const icoMat = new THREE.MeshBasicMaterial({
    color: 0x1141A3,
    wireframe: true,
    transparent: true,
    opacity: 0.18,
  });
  const icosahedron = new THREE.Mesh(icoGeo, icoMat);
  icosahedron.position.set(2, 0, -4);
  scene.add(icosahedron);

  // ── Torus wireframe ──
  const torusGeo = new THREE.TorusGeometry(2.2, 0.04, 16, 80);
  const torusMat = new THREE.MeshBasicMaterial({
    color: 0x8450EA,
    wireframe: false,
    transparent: true,
    opacity: 0.22,
  });
  const torus = new THREE.Mesh(torusGeo, torusMat);
  torus.position.set(-3, 0, -6);
  torus.rotation.x = Math.PI / 5;
  scene.add(torus);

  // ── Second torus ──
  const torus2Geo = new THREE.TorusGeometry(1.4, 0.025, 12, 60);
  const torus2Mat = new THREE.MeshBasicMaterial({
    color: 0x1141A3,
    transparent: true,
    opacity: 0.15,
  });
  const torus2 = new THREE.Mesh(torus2Geo, torus2Mat);
  torus2.position.set(2, 0, -4);
  torus2.rotation.y = Math.PI / 3;
  scene.add(torus2);

  // ── Point lights ──
  const lightBlue = new THREE.PointLight(0x1141A3, 3, 30);
  lightBlue.position.set(-5, 5, 0);
  scene.add(lightBlue);

  const lightPurple = new THREE.PointLight(0x8450EA, 2.5, 30);
  lightPurple.position.set(5, -5, -5);
  scene.add(lightPurple);

  const ambientLight = new THREE.AmbientLight(0x020913, 1);
  scene.add(ambientLight);

  // ── Scroll state ──
  let scrollY = 0;
  let currentCamY = 0;

  window.addEventListener('scroll', function () {
    scrollY = window.scrollY;
  }, { passive: true });

  // ── Clock ──
  const clock = new THREE.Clock();

  function animate() {
    requestAnimationFrame(animate);

    const elapsed = clock.getElapsedTime();
    const delta = clock.getDelta ? 0.016 : 0.016;

    icosahedron.rotation.y = elapsed * 0.12;
    icosahedron.rotation.x = elapsed * 0.07;

    torus.rotation.z = elapsed * 0.09;
    torus.rotation.y = elapsed * 0.05;

    torus2.rotation.x = elapsed * 0.11;
    torus2.rotation.z = elapsed * 0.08;

    particles.rotation.y = elapsed * 0.015;
    particles.rotation.x = elapsed * 0.007;

    // Smooth camera scroll
    const targetY = -scrollY * 0.006;
    currentCamY += (targetY - currentCamY) * 0.06;
    camera.position.y = currentCamY;

    // Light orbit
    lightBlue.position.x = Math.sin(elapsed * 0.4) * 8;
    lightBlue.position.z = Math.cos(elapsed * 0.4) * 8;
    lightPurple.position.x = Math.cos(elapsed * 0.3) * 8;
    lightPurple.position.z = Math.sin(elapsed * 0.3) * 8;

    renderer.render(scene, camera);
  }

  animate();

  // ── Resize ──
  window.addEventListener('resize', function () {
    const w = window.innerWidth;
    const h = window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
  });
})();
