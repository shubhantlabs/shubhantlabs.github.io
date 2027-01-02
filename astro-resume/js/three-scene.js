/* Astro Resume 3D scene: Sun, orbiting planets, zodiac ring and stars.
   Uses Three.js. Falls back silently if WebGL is unavailable. */
(function initAstroScene() {
  const canvas = document.getElementById("astro-3d");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 200);
  camera.position.set(0, 4.2, 13);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0x8888ff, 0.7));
  const sunLight = new THREE.PointLight(0xffcc66, 2.2, 60);
  scene.add(sunLight);

  /* Sun */
  const sun = new THREE.Mesh(
    new THREE.SphereGeometry(1.15, 40, 40),
    new THREE.MeshBasicMaterial({ color: 0xf5c451 }),
  );
  scene.add(sun);
  const glow = new THREE.Mesh(
    new THREE.SphereGeometry(1.45, 40, 40),
    new THREE.MeshBasicMaterial({
      color: 0xff8a5c,
      transparent: true,
      opacity: 0.22,
    }),
  );
  scene.add(glow);

  /* Planets: name, orbit radius, size, colour, speed */
  const PLANETS = [
    ["Budh", 2.1, 0.16, 0xb8b8d0, 1.6],
    ["Shukra", 2.9, 0.26, 0xffd9a0, 1.15],
    ["Prithvi", 3.8, 0.28, 0x4da3ff, 0.9],
    ["Mangal", 4.7, 0.22, 0xff6b4a, 0.72],
    ["Guru", 5.8, 0.5, 0xe8b07d, 0.45],
    ["Shani", 7.0, 0.42, 0xd8c690, 0.32],
  ];
  const planets = PLANETS.map(([name, radius, size, color, speed], i) => {
    const orbit = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.012, radius + 0.012, 128),
      new THREE.MeshBasicMaterial({
        color: 0x4a3a8a,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.55,
      }),
    );
    orbit.rotation.x = Math.PI / 2;
    scene.add(orbit);
    const mesh = new THREE.Mesh(
      new THREE.SphereGeometry(size, 28, 28),
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.55,
        metalness: 0.15,
      }),
    );
    scene.add(mesh);
    if (name === "Shani") {
      const ring = new THREE.Mesh(
        new THREE.RingGeometry(size * 1.5, size * 2.25, 64),
        new THREE.MeshBasicMaterial({
          color: 0xf5c451,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.75,
        }),
      );
      ring.rotation.x = Math.PI / 2.4;
      mesh.add(ring);
    }
    return { mesh, radius, speed, angle: i * 1.15 };
  });

  /* Zodiac ring: 12 glowing markers */
  const zodiac = new THREE.Group();
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.14),
      new THREE.MeshBasicMaterial({ color: i % 2 ? 0x8b5cf6 : 0xf5c451 }),
    );
    marker.position.set(Math.cos(a) * 8.4, 0, Math.sin(a) * 8.4);
    zodiac.add(marker);
  }
  const zodiacRing = new THREE.Mesh(
    new THREE.RingGeometry(8.32, 8.48, 160),
    new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0.35,
    }),
  );
  zodiacRing.rotation.x = Math.PI / 2;
  zodiac.add(zodiacRing);
  scene.add(zodiac);

  /* Stars */
  const starGeo = new THREE.BufferGeometry();
  const positions = [];
  for (let i = 0; i < 900; i++) {
    positions.push(
      (Math.random() - 0.5) * 70,
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 70,
    );
  }
  starGeo.setAttribute(
    "position",
    new THREE.Float32BufferAttribute(positions, 3),
  );
  scene.add(
    new THREE.Points(
      starGeo,
      new THREE.PointsMaterial({ color: 0xffffff, size: 0.07 }),
    ),
  );

  /* Mouse / touch parallax */
  let targetX = 0,
    targetY = 4.2;
  window.addEventListener("pointermove", (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 3;
    targetY = 4.2 + (0.5 - e.clientY / window.innerHeight) * 2;
  });

  function resize() {
    const w = canvas.clientWidth,
      h = canvas.clientHeight;
    renderer.setSize(w, h, false);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
  }
  window.addEventListener("resize", resize);
  resize();

  /* 4D: time offset in days, controlled by slider / play button */
  let dayOffset = 0;
  let playing = false;
  const slider = document.getElementById("time-slider");
  const label = document.getElementById("time-label");
  const playBtn = document.getElementById("time-play");
  function showDate() {
    const d = new Date(Date.now() + dayOffset * 86400000);
    label.textContent =
      d.toLocaleDateString("en-IN", {
        day: "numeric",
        month: "short",
        year: "numeric",
      }) +
      (dayOffset === 0
        ? " (Today)"
        : dayOffset > 0
          ? ` (+${Math.round(dayOffset)}d)`
          : ` (${Math.round(dayOffset)}d)`);
  }
  if (slider) {
    slider.addEventListener("input", () => {
      dayOffset = Number(slider.value);
      showDate();
    });
    showDate();
  }
  if (playBtn) {
    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸ Pause time" : "▶ Time travel";
    });
  }

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    sun.rotation.y = t * 0.15;
    glow.scale.setScalar(1 + Math.sin(t * 2) * 0.04);
    if (playing) {
      dayOffset += 2.2;
      if (dayOffset > 3650) dayOffset = -3650;
      if (slider) slider.value = dayOffset;
      showDate();
    }
    planets.forEach((p) => {
      const a = p.angle + t * p.speed * 0.35 + dayOffset * p.speed * 0.017;
      p.mesh.position.set(
        Math.cos(a) * p.radius,
        Math.sin(t + p.radius) * 0.08,
        Math.sin(a) * p.radius,
      );
      p.mesh.rotation.y = t * 0.8;
    });
    zodiac.rotation.y = t * 0.05;
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.position.y += (targetY - camera.position.y) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
})();
