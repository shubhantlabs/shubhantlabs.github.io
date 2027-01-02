/* Shubhant Labs 4D hero: floating 3D shapes orbiting the brand core,
   plus a time slider that changes light and speed (3D space + time). */
(function initLabsScene() {
  const canvas = document.getElementById("labs-3d");
  if (!canvas || typeof THREE === "undefined") return;

  const renderer = new THREE.WebGLRenderer({
    canvas,
    alpha: true,
    antialias: true,
  });
  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 100);
  camera.position.set(0, 2.4, 11);
  camera.lookAt(0, 0, 0);

  scene.add(new THREE.AmbientLight(0xffffff, 0.75));
  const keyLight = new THREE.PointLight(0xff8a5c, 1.8, 50);
  keyLight.position.set(6, 6, 6);
  scene.add(keyLight);
  const fillLight = new THREE.PointLight(0x8b5cf6, 1.2, 50);
  fillLight.position.set(-6, -3, 5);
  scene.add(fillLight);

  /* Brand core */
  const core = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.25, 1),
    new THREE.MeshStandardMaterial({
      color: 0xff5e8a,
      roughness: 0.3,
      metalness: 0.35,
      flatShading: true,
    }),
  );
  scene.add(core);
  const wire = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.65, 1),
    new THREE.MeshBasicMaterial({
      color: 0x8b5cf6,
      wireframe: true,
      transparent: true,
      opacity: 0.5,
    }),
  );
  scene.add(wire);

  /* Orbiting product shapes: store, restaurant, coaching, logistics, astro */
  const SHAPES = [
    [new THREE.TorusGeometry(0.42, 0.16, 14, 32), 0xf5c451, 3.1, 1.0],
    [new THREE.ConeGeometry(0.45, 0.9, 24), 0xff8a5c, 3.9, 0.8],
    [new THREE.OctahedronGeometry(0.5), 0x4da3ff, 4.7, 0.65],
    [new THREE.BoxGeometry(0.7, 0.7, 0.7), 0x2ecc71, 5.5, 0.52],
    [new THREE.TorusKnotGeometry(0.34, 0.12, 64, 10), 0x8b5cf6, 6.3, 0.42],
  ];
  const orbiters = SHAPES.map(([geo, color, radius, speed], i) => {
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(radius - 0.01, radius + 0.01, 128),
      new THREE.MeshBasicMaterial({
        color: 0xd9c8ff,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.45,
      }),
    );
    ring.rotation.x = Math.PI / 2.25;
    scene.add(ring);
    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshStandardMaterial({
        color,
        roughness: 0.35,
        metalness: 0.25,
        flatShading: true,
      }),
    );
    scene.add(mesh);
    return { mesh, radius, speed, angle: i * 1.3 };
  });

  /* Sparkle particles */
  const geo = new THREE.BufferGeometry();
  const pos = [];
  for (let i = 0; i < 500; i++)
    pos.push(
      (Math.random() - 0.5) * 34,
      (Math.random() - 0.5) * 18,
      (Math.random() - 0.5) * 20,
    );
  geo.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3));
  scene.add(
    new THREE.Points(
      geo,
      new THREE.PointsMaterial({ color: 0xffb3c8, size: 0.06 }),
    ),
  );

  /* 4D time controls: slider = hour of day, play = fast-forward */
  let hour = 12,
    playing = false;
  const slider = document.getElementById("labs-time-slider");
  const label = document.getElementById("labs-time-label");
  const playBtn = document.getElementById("labs-time-play");
  function showHour() {
    const h = Math.floor(hour),
      m = Math.floor((hour - h) * 60);
    const phase =
      h < 6
        ? "🌙 Night"
        : h < 12
          ? "🌅 Morning"
          : h < 17
            ? "☀️ Afternoon"
            : h < 20
              ? "🌇 Evening"
              : "🌙 Night";
    if (label)
      label.textContent = `${phase} · ${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
    const day = Math.max(0.25, Math.sin(((hour - 6) / 12) * Math.PI));
    keyLight.intensity = 0.7 + day * 1.6;
    fillLight.intensity = 1.7 - day * 0.9;
  }
  if (slider)
    slider.addEventListener("input", () => {
      hour = Number(slider.value);
      showHour();
    });
  if (playBtn)
    playBtn.addEventListener("click", () => {
      playing = !playing;
      playBtn.textContent = playing ? "⏸ Pause time" : "▶ Time travel";
    });
  showHour();

  let targetX = 0;
  window.addEventListener("pointermove", (e) => {
    targetX = (e.clientX / window.innerWidth - 0.5) * 2.6;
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

  const clock = new THREE.Clock();
  (function animate() {
    requestAnimationFrame(animate);
    const t = clock.getElapsedTime();
    if (playing) {
      hour = (hour + 0.035) % 24;
      if (slider) slider.value = hour;
      showHour();
    }
    const speedBoost = 0.6 + hour / 24;
    core.rotation.y = t * 0.45 * speedBoost;
    core.rotation.x = Math.sin(t * 0.6) * 0.25;
    core.position.y = Math.sin(t * 1.3) * 0.16;
    wire.rotation.y = -t * 0.3;
    wire.position.y = core.position.y;
    orbiters.forEach((o) => {
      const a = o.angle + t * o.speed * 0.55 * speedBoost + hour * 0.12;
      o.mesh.position.set(
        Math.cos(a) * o.radius,
        Math.sin(a) * o.radius * 0.34,
        Math.sin(a) * o.radius * 0.55,
      );
      o.mesh.rotation.x = t * 0.9;
      o.mesh.rotation.y = t * 1.1;
    });
    camera.position.x += (targetX - camera.position.x) * 0.04;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  })();
})();
