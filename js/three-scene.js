/**
 * Maislaser Conceito — Cena Three.js interativa no Hero
 * Prisma óptico / lente de safira + anéis de precisão + partículas fotônicas
 * Muda de cor suavemente conforme a variação selecionada (laser / omer / reju).
 */
(function () {
  const canvas = document.getElementById('three-hero-canvas');
  if (!canvas || typeof THREE === 'undefined') return;

  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const PALETTES = {
    laser: { primary: 0x26b6b4, soft: 0x9bf0ec, rim: 0x0f7578 },
    omer: { primary: 0xd4a24c, soft: 0xf7e5bc, rim: 0x2f6b5c },
    reju: { primary: 0xe49aa6, soft: 0xfce4e8, rim: 0x8d4758 },
  };

  let targetPrimary = new THREE.Color(PALETTES.laser.primary);
  let targetSoft = new THREE.Color(PALETTES.laser.soft);
  let targetRim = new THREE.Color(PALETTES.laser.rim);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.1, 100);
  camera.position.set(0, 0, 8.2);

  let renderer;
  try {
    renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, powerPreference: 'high-performance' });
  } catch (err) {
    return;
  }
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setSize(window.innerWidth, window.innerHeight);

  // Lights
  const ambient = new THREE.AmbientLight(0xffffff, 0.65);
  scene.add(ambient);

  const keyLight = new THREE.PointLight(PALETTES.laser.soft, 2.8, 26);
  keyLight.position.set(4.5, 3.2, 5.2);
  scene.add(keyLight);

  const accentLight = new THREE.PointLight(PALETTES.laser.primary, 3.2, 24);
  accentLight.position.set(-4.2, -2.5, 4.0);
  scene.add(accentLight);

  const rimLight = new THREE.DirectionalLight(PALETTES.laser.rim, 1.4);
  rimLight.position.set(0, 5, -4);
  scene.add(rimLight);

  // Group for the sapphire prism centerpiece (positioned softly behind right/center)
  const prismGroup = new THREE.Group();
  prismGroup.position.set(0.35, 0.2, -1.2);
  scene.add(prismGroup);

  // Core sapphire crystal (icosahedron)
  const crystalGeo = new THREE.IcosahedronGeometry(1.55, 1);
  const crystalMat = new THREE.MeshPhysicalMaterial({
    color: PALETTES.laser.primary,
    emissive: PALETTES.laser.rim,
    emissiveIntensity: 0.35,
    roughness: 0.12,
    metalness: 0.18,
    transparent: true,
    opacity: 0.56,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
  });
  const crystalMesh = new THREE.Mesh(crystalGeo, crystalMat);
  prismGroup.add(crystalMesh);

  // Subtle wireframe geodesic shell
  const wireMat = new THREE.MeshBasicMaterial({
    color: PALETTES.laser.soft,
    wireframe: true,
    transparent: true,
    opacity: 0.22,
  });
  const wireMesh = new THREE.Mesh(new THREE.IcosahedronGeometry(1.9, 1), wireMat);
  prismGroup.add(wireMesh);

  // Two precision orbiting metallic rings (RF 3D & cooling aperture vibe)
  const ringMat1 = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    emissive: PALETTES.laser.primary,
    emissiveIntensity: 0.25,
    metalness: 0.85,
    roughness: 0.22,
    transparent: true,
    opacity: 0.65,
  });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(2.55, 0.025, 16, 120), ringMat1);
  ring1.rotation.set(Math.PI * 0.36, 0.4, 0);
  prismGroup.add(ring1);

  const ringMat2 = new THREE.MeshStandardMaterial({
    color: PALETTES.laser.soft,
    emissive: PALETTES.laser.soft,
    emissiveIntensity: 0.4,
    metalness: 0.7,
    roughness: 0.25,
    transparent: true,
    opacity: 0.45,
  });
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.1, 0.015, 12, 120), ringMat2);
  ring2.rotation.set(-Math.PI * 0.28, -0.35, 0.2);
  prismGroup.add(ring2);

  // Floating Photon Particles
  const count = 160;
  const positions = new Float32Array(count * 3);
  const sizes = new Float32Array(count);
  for (let i = 0; i < count; i++) {
    positions[i * 3] = (Math.random() - 0.5) * 16;
    positions[i * 3 + 1] = (Math.random() - 0.5) * 10;
    positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1.2;
    sizes[i] = Math.random() * 0.04 + 0.015;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  const pMat = new THREE.PointsMaterial({
    color: PALETTES.laser.soft,
    size: 0.075,
    transparent: true,
    opacity: 0.72,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);

  let mouseX = 0, mouseY = 0;
  let scrollFrac = 0;

  window.addEventListener('pointermove', (e) => {
    mouseX = (e.clientX / window.innerWidth - 0.5) * 2;
    mouseY = (e.clientY / window.innerHeight - 0.5) * 2;
  }, { passive: true });

  window.addEventListener('scroll', () => {
    scrollFrac = Math.min(window.scrollY / Math.max(window.innerHeight, 1), 1.4);
  }, { passive: true });

  window.addEventListener('resize', () => {
    camera.aspect = window.innerWidth / window.innerHeight;
    camera.updateProjectionMatrix();
    renderer.setSize(window.innerWidth, window.innerHeight);
  });

  // Expose variant hook for main.js
  window.setHeroVariant3D = function (variant) {
    const p = PALETTES[variant] || PALETTES.laser;
    targetPrimary.setHex(p.primary);
    targetSoft.setHex(p.soft);
    targetRim.setHex(p.rim);
  };

  const clock = new THREE.Clock();
  function animate() {
    if (!reduceMotion) requestAnimationFrame(animate);
    const t = clock.getElapsedTime();

    // Smooth color interpolation
    crystalMat.color.lerp(targetPrimary, 0.05);
    crystalMat.emissive.lerp(targetRim, 0.05);
    wireMat.color.lerp(targetSoft, 0.05);
    ringMat1.emissive.lerp(targetPrimary, 0.05);
    ringMat2.color.lerp(targetSoft, 0.05);
    ringMat2.emissive.lerp(targetSoft, 0.05);
    pMat.color.lerp(targetSoft, 0.05);
    keyLight.color.lerp(targetSoft, 0.05);
    accentLight.color.lerp(targetPrimary, 0.05);
    rimLight.color.lerp(targetRim, 0.05);

    // Subtle precision rotation + pointer & scroll parallax
    prismGroup.rotation.y = t * 0.16 + mouseX * 0.35 + scrollFrac * 1.1;
    prismGroup.rotation.x = Math.sin(t * 0.24) * 0.12 + mouseY * 0.22 + scrollFrac * 0.4;
    prismGroup.position.y = 0.2 + Math.sin(t * 0.6) * 0.16 - scrollFrac * 0.85;
    prismGroup.scale.setScalar(1 + scrollFrac * 0.18);

    ring1.rotation.z = t * 0.22;
    ring2.rotation.z = -t * 0.18;
    wireMesh.rotation.y = -t * 0.08;

    particles.rotation.y = t * 0.03 + mouseX * 0.08;
    particles.rotation.x = mouseY * 0.05;

    renderer.render(scene, camera);
  }
  animate();
})();
