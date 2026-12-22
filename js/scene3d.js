/* ==========================================================================
   3D Engines: WebGL Backdrop, 3D Tech Sphere, 3D Data Pipeline, 3D Cards & CV
   ========================================================================== */
(function () {
  const pointer = { nx: 0, ny: 0, sx: 0, sy: 0 };

  window.addEventListener("pointermove", (e) => {
    pointer.nx = (e.clientX / Math.max(1, window.innerWidth)) * 2 - 1;
    pointer.ny = (e.clientY / Math.max(1, window.innerHeight)) * 2 - 1;
  }, { passive: true });

  /* ------------------------------------------------------------------------
     1. Fullscreen 3D Backdrop (Three.js WebGL + Zero-Dep 3D Canvas Fallback)
     ------------------------------------------------------------------------ */
  function initBackdrop3D() {
    const canvas = document.getElementById("bg-3d");
    if (!canvas) return;

    const getPalette = () => {
      const isLight = document.documentElement.dataset.theme === "light";
      return {
        gold: isLight ? 0xb08515 : 0xe7c65a,
        muted: isLight ? 0x6f5a20 : 0xc9a227,
        particleOpacity: isLight ? 0.42 : 0.72,
        wireOpacity: isLight ? 0.14 : 0.18
      };
    };

    if (window.THREE) {
      try {
        const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true, preserveDrawingBuffer: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setSize(window.innerWidth, window.innerHeight, false);

        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 100);
        camera.position.z = 16;

        const group = new THREE.Group();
        scene.add(group);

        // Geodesic wireframe core
        const icoGeo = new THREE.IcosahedronGeometry(5.6, 1);
        const wireGeo = new THREE.WireframeGeometry(icoGeo);
        const wireMat = new THREE.LineBasicMaterial({
          color: getPalette().gold,
          transparent: true,
          opacity: getPalette().wireOpacity
        });
        const wireMesh = new THREE.LineSegments(wireGeo, wireMat);
        wireMesh.position.set(4.5, 0.5, -2);
        group.add(wireMesh);

        // Inner octahedron lattice
        const innerGeo = new THREE.WireframeGeometry(new THREE.OctahedronGeometry(2.8, 0));
        const innerMat = new THREE.LineBasicMaterial({
          color: getPalette().muted,
          transparent: true,
          opacity: getPalette().wireOpacity * 1.4
        });
        const innerMesh = new THREE.LineSegments(innerGeo, innerMat);
        innerMesh.position.copy(wireMesh.position);
        group.add(innerMesh);

        // 3D Particle Field
        const count = window.innerWidth < 768 ? 140 : 240;
        const positions = new Float32Array(count * 3);
        for (let i = 0; i < count; i++) {
          positions[i * 3] = (Math.random() - 0.5) * 34;
          positions[i * 3 + 1] = (Math.random() - 0.5) * 24;
          positions[i * 3 + 2] = (Math.random() - 0.5) * 20;
        }
        const pGeo = new THREE.BufferGeometry();
        pGeo.setAttribute("position", new THREE.BufferAttribute(positions, 3));
        const pMat = new THREE.PointsMaterial({
          color: getPalette().gold,
          size: 0.14,
          transparent: true,
          opacity: getPalette().particleOpacity
        });
        const points = new THREE.Points(pGeo, pMat);
        group.add(points);

        window.addEventListener("themechange", () => {
          const pal = getPalette();
          wireMat.color.setHex(pal.gold);
          wireMat.opacity = pal.wireOpacity;
          innerMat.color.setHex(pal.muted);
          innerMat.opacity = pal.wireOpacity * 1.4;
          pMat.color.setHex(pal.gold);
          pMat.opacity = pal.particleOpacity;
        });

        window.addEventListener("resize", () => {
          camera.aspect = window.innerWidth / window.innerHeight;
          camera.updateProjectionMatrix();
          renderer.setSize(window.innerWidth, window.innerHeight, false);
        });

        const clock = new THREE.Clock();
        function renderLoop() {
          const t = clock.getElapsedTime();
          const scrollRatio = window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight);

          if (!document.hidden) {
            wireMesh.rotation.y = t * 0.12 + scrollRatio * 2.2;
            wireMesh.rotation.x = t * 0.08;
            innerMesh.rotation.y = -t * 0.2;
            innerMesh.rotation.z = t * 0.14;
            points.rotation.y = t * 0.025 + pointer.nx * 0.08;
            points.rotation.x = pointer.ny * 0.06;
            group.position.x += (pointer.nx * 0.6 - group.position.x) * 0.04;
            group.position.y += (-pointer.ny * 0.45 - group.position.y) * 0.04;
          }
          renderer.render(scene, camera);
          requestAnimationFrame(renderLoop);
        }
        renderLoop();
        return;
      } catch (_) {
        // Falls back to Canvas 2D 3D projection below
      }
    }

    // Zero-dependency 3D projection fallback
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let w = 0, h = 0;
    const nodes = Array.from({ length: 70 }, () => ({
      x: (Math.random() - 0.5) * 18,
      y: (Math.random() - 0.5) * 12,
      z: Math.random() * 14 + 2
    }));

    function resize2D() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize2D();
    window.addEventListener("resize", resize2D);

    let angle = 0;
    function drawFallback() {
      ctx.clearRect(0, 0, w, h);
      const isLight = document.documentElement.dataset.theme === "light";
      const rgb = isLight ? "176, 133, 21" : "231, 198, 90";
      angle += 0.0025;
      const cosA = Math.cos(angle);
      const sinA = Math.sin(angle);

      for (const n of nodes) {
        const rx = n.x * cosA - (n.z - 8) * sinA;
        const rz = n.x * sinA + (n.z - 8) * cosA + 10;
        const scale = 420 / Math.max(2, rz);
        const sx = w * 0.5 + rx * scale + pointer.nx * 24;
        const sy = h * 0.5 + n.y * scale + pointer.ny * 18;
        const alpha = Math.max(0.1, Math.min(0.65, 1 - rz / 22));
        ctx.fillStyle = `rgba(${rgb}, ${alpha})`;
        ctx.beginPath();
        ctx.arc(sx, sy, Math.max(1.2, scale * 0.055), 0, Math.PI * 2);
        ctx.fill();
      }
      requestAnimationFrame(drawFallback);
    }
    drawFallback();
  }

  /* ------------------------------------------------------------------------
     2. 3D Fibonacci-Lattice Tech Sphere (#globe)
     ------------------------------------------------------------------------ */
  function initOrbitGlobe() {
    const stage = document.getElementById("globe");
    const hud = document.getElementById("globe-hud");
    const portrait = document.getElementById("portrait-3d");
    if (!stage || !window.PORTFOLIO_DATA) return;

    const iconBase = "https://cdn.jsdelivr.net/gh/devicons/devicon@2.16.0/icons/";
    const techs = window.PORTFOLIO_DATA.orbitTechs;
    const goldenAngle = Math.PI * (3 - Math.sqrt(5));

    const nodes = techs.map((tech, i) => {
      const y = 1 - (i / (techs.length - 1)) * 2;
      const radiusAtY = Math.sqrt(Math.max(0, 1 - y * y));
      const theta = goldenAngle * i;
      const x = Math.cos(theta) * radiusAtY;
      const z = Math.sin(theta) * radiusAtY;

      const el = document.createElement("button");
      el.type = "button";
      el.className = "orb-node";
      el.setAttribute("aria-label", `${tech.name}: ${tech.role}`);

      if (tech.icon) {
        const img = document.createElement("img");
        img.src = `${iconBase}${tech.icon}/${tech.icon}-original.svg`;
        img.alt = "";
        img.draggable = false;
        img.onerror = () => {
          img.remove();
          const fb = document.createElement("span");
          fb.className = "orb-fallback";
          fb.textContent = tech.name.slice(0, 2).toUpperCase();
          el.prepend(fb);
        };
        el.appendChild(img);
      } else {
        const fb = document.createElement("span");
        fb.className = "orb-fallback";
        fb.textContent = "ICE";
        el.appendChild(fb);
      }

      const label = document.createElement("span");
      label.textContent = tech.name;
      el.appendChild(label);

      el.addEventListener("click", (ev) => {
        ev.stopPropagation();
        nodes.forEach((n) => n.el.classList.remove("active"));
        el.classList.add("active");
        if (hud) hud.textContent = `${tech.name} — ${tech.role}`;
      });

      stage.appendChild(el);
      return { el, x, y, z };
    });

    let yaw = 0.4;
    let pitch = 0.22;
    let vYaw = 0.0045;
    let vPitch = 0;
    let dragging = null;

    stage.addEventListener("pointerdown", (e) => {
      if (e.target.closest(".orb-node")) return;
      dragging = [e.clientX, e.clientY];
      stage.setPointerCapture(e.pointerId);
    });

    stage.addEventListener("pointermove", (e) => {
      if (!dragging) return;
      const dx = e.clientX - dragging[0];
      const dy = e.clientY - dragging[1];
      vYaw = dx * 0.006;
      vPitch = dy * 0.004;
      yaw += vYaw;
      pitch = Math.max(-0.85, Math.min(0.85, pitch + vPitch));
      dragging = [e.clientX, e.clientY];
    });

    const release = () => {
      dragging = null;
    };
    stage.addEventListener("pointerup", release);
    stage.addEventListener("pointercancel", release);

    function renderSphere() {
      const w = stage.clientWidth;
      const h = stage.clientHeight;
      const rx = Math.min(w * 0.39, 205);
      const ry = Math.min(h * 0.36, 175);

      pointer.sx += (pointer.nx - pointer.sx) * 0.08;
      pointer.sy += (pointer.ny - pointer.sy) * 0.08;

      if (!dragging) {
        yaw += vYaw;
        pitch += vPitch;
        if (Math.abs(vYaw) > 0.0045) vYaw *= 0.95;
        vPitch *= 0.9;
        if (Math.abs(vYaw) < 0.0045) vYaw = 0.0045;
      }

      const cosY = Math.cos(yaw), sinY = Math.sin(yaw);
      const cosX = Math.cos(pitch), sinX = Math.sin(pitch);

      for (const n of nodes) {
        // Rotate around Y
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.x * sinY + n.z * cosY;
        // Rotate around X
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = n.y * sinX + z1 * cosX;

        const depth = (z2 + 1) * 0.5; // 0 (back) .. 1 (front)
        const scale = 0.68 + depth * 0.44;
        const px = x1 * rx;
        const py = y2 * ry;

        n.el.style.transform = `translate(-50%, -50%) translate3d(${px.toFixed(1)}px, ${py.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
        const nextZ = z2 > 0.08 ? "6" : "2";
        if (n._z !== nextZ) {
          n._z = nextZ;
          n.el.style.zIndex = nextZ;
        }
        n.el.style.opacity = (0.35 + depth * 0.65).toFixed(2);
      }

      if (portrait) {
        portrait.style.transform = `translate(-50%, -50%) rotateY(${(pointer.sx * 9).toFixed(1)}deg) rotateX(${(-pointer.sy * 9).toFixed(1)}deg)`;
      }

      requestAnimationFrame(renderSphere);
    }
    renderSphere();
  }

  /* ------------------------------------------------------------------------
     3. Interactive 3D Data Pipeline Canvas (#pipeline-3d)
     ------------------------------------------------------------------------ */
  function initPipeline3D() {
    const canvas = document.getElementById("pipeline-3d");
    const info = document.getElementById("pipeline-info");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const stages = [
      { id: "ingest", label: "API / Kafka", sub: "Ingestão", pos: [-2.85, 0.42, 0], labelDir: 1, color: "#e7c65a" },
      { id: "process", label: "Python / Docker", sub: "Transformação", pos: [-0.95, -0.42, 0.45], labelDir: -1, color: "#c9a227" },
      { id: "store", label: "PostgreSQL / Iceberg", sub: "Storage", pos: [0.95, 0.42, -0.45], labelDir: 1, color: "#e7c65a" },
      { id: "obs", label: "Prometheus / Grafana", sub: "Observabilidade", pos: [2.85, -0.42, 0], labelDir: -1, color: "#4ade80" }
    ];

    const cubeVerts = [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ];
    const cubeFaces = [
      { idx: [0, 1, 2, 3], shade: 0.72 },
      { idx: [4, 5, 6, 7], shade: 1.0 },
      { idx: [0, 1, 5, 4], shade: 0.85 },
      { idx: [2, 3, 7, 6], shade: 0.92 },
      { idx: [1, 2, 6, 5], shade: 0.78 },
      { idx: [0, 3, 7, 4], shade: 0.65 }
    ];

    const packets = [
      { edge: 0, t: 0.1, speed: 0.008 },
      { edge: 1, t: 0.45, speed: 0.008 },
      { edge: 2, t: 0.8, speed: 0.008 }
    ];

    let rotY = 0.32;
    let rotX = 0.42;
    let drag = null;
    let burstTimer = 0;

    function resize() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, rect.width * dpr);
      canvas.height = Math.max(1, rect.height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    canvas.addEventListener("pointerdown", (e) => {
      drag = [e.clientX, e.clientY];
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener("pointermove", (e) => {
      if (!drag) return;
      rotY += (e.clientX - drag[0]) * 0.01;
      rotX = Math.max(-0.9, Math.min(1.1, rotX + (e.clientY - drag[1]) * 0.008));
      drag = [e.clientX, e.clientY];
    });
    const endDrag = () => { drag = null; };
    canvas.addEventListener("pointerup", endDrag);
    canvas.addEventListener("pointercancel", endDrag);

    window.triggerPipelinePulse = function (label) {
      burstTimer = 90;
      for (let e = 0; e < 3; e++) {
        packets.push({ edge: e, t: 0, speed: 0.022 });
      }
      if (info && label) info.textContent = `Fluxo ativo: ${label}`;
    };

    const pulseBtn = document.getElementById("pulse-pipeline");
    if (pulseBtn) {
      pulseBtn.addEventListener("click", () => window.triggerPipelinePulse("Pacote simulado em 3D"));
    }

    function project(x, y, z, w, h) {
      const cy = Math.cos(rotY), sy = Math.sin(rotY);
      const cx = Math.cos(rotX), sx = Math.sin(rotX);

      const x1 = x * cy - z * sy;
      const z1 = x * sy + z * cy;
      const y2 = y * cx - z1 * sx;
      const z2 = y * sx + z1 * cx;

      const dist = 8.5;
      const spread = Math.max(Math.min(w, h) * 0.85, Math.min(w * 0.62, 370));
      const scale = spread / Math.max(2, dist + z2);
      return {
        x: w * 0.5 + x1 * scale,
        y: h * 0.48 + y2 * scale,
        z: z2,
        scale
      };
    }

    function drawFrame() {
      const w = canvas.clientWidth;
      const h = canvas.clientHeight;
      ctx.clearRect(0, 0, w, h);

      if (!drag) {
        rotY += 0.0035;
      }
      if (burstTimer > 0) burstTimer--;

      const isLight = document.documentElement.dataset.theme === "light";
      const lineStroke = isLight ? "rgba(176, 133, 21, 0.55)" : "rgba(231, 198, 90, 0.55)";
      const labelColor = isLight ? "#121318" : "#f5f1e8";
      const subColor = isLight ? "#5d5748" : "#b8aa88";

      // Draw 3D conduit lines between nodes
      const centers = stages.map((s) => project(s.pos[0], s.pos[1], s.pos[2], w, h));
      for (let i = 0; i < centers.length - 1; i++) {
        ctx.strokeStyle = burstTimer > 0 ? "#4ade80" : lineStroke;
        ctx.lineWidth = burstTimer > 0 ? 2.4 : 1.6;
        ctx.setLineDash([5, 5]);
        ctx.beginPath();
        ctx.moveTo(centers[i].x, centers[i].y);
        ctx.lineTo(centers[i + 1].x, centers[i + 1].y);
        ctx.stroke();
      }
      ctx.setLineDash([]);

      // Update & draw 3D data packets
      for (let i = packets.length - 1; i >= 0; i--) {
        const p = packets[i];
        p.t += p.speed;
        if (p.t >= 1) {
          if (packets.length > 3) {
            packets.splice(i, 1);
            continue;
          }
          p.t = 0;
        }
        const a = stages[p.edge].pos;
        const b = stages[p.edge + 1].pos;
        const px = a[0] + (b[0] - a[0]) * p.t;
        const py = a[1] + (b[1] - a[1]) * p.t;
        const pz = a[2] + (b[2] - a[2]) * p.t;
        const pt = project(px, py, pz, w, h);
        ctx.fillStyle = burstTimer > 0 ? "#4ade80" : "#e7c65a";
        ctx.shadowColor = burstTimer > 0 ? "#4ade80" : "#e7c65a";
        ctx.shadowBlur = 12;
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.shadowBlur = 0;
      }

      // Draw each 3D cube sorted back-to-front
      const sortedStages = stages
        .map((s, idx) => ({ stage: s, center: centers[idx] }))
        .sort((a, b) => b.center.z - a.center.z);

      for (const { stage } of sortedStages) {
        const half = 0.44;
        const worldVerts = cubeVerts.map(([vx, vy, vz]) =>
          project(stage.pos[0] + vx * half, stage.pos[1] + vy * half, stage.pos[2] + vz * half, w, h)
        );

        const facesSorted = cubeFaces
          .map((f) => ({
            ...f,
            avgZ: f.idx.reduce((acc, idx) => acc + worldVerts[idx].z, 0) / 4
          }))
          .sort((a, b) => b.avgZ - a.avgZ);

        for (const face of facesSorted.slice(3)) {
          ctx.beginPath();
          face.idx.forEach((vIdx, k) => {
            const pt = worldVerts[vIdx];
            if (k === 0) ctx.moveTo(pt.x, pt.y);
            else ctx.lineTo(pt.x, pt.y);
          });
          ctx.closePath();
          ctx.fillStyle = isLight
            ? `rgba(255, 255, 255, ${0.75 * face.shade})`
            : `rgba(22, 25, 34, ${0.88 * face.shade})`;
          ctx.fill();
          ctx.strokeStyle = stage.color;
          ctx.lineWidth = 1.4;
          ctx.stroke();
        }

        const labelYOffset = stage.labelDir > 0 ? 0.84 : -0.96;
        const c = project(stage.pos[0], stage.pos[1] + labelYOffset, stage.pos[2], w, h);
        ctx.textAlign = "center";
        ctx.font = "700 12px 'Plus Jakarta Sans', sans-serif";
        ctx.fillStyle = labelColor;
        ctx.fillText(stage.label, c.x, c.y);
        ctx.font = "600 10px 'JetBrains Mono', monospace";
        ctx.fillStyle = subColor;
        ctx.fillText(stage.sub, c.x, c.y + 14);
      }

      requestAnimationFrame(drawFrame);
    }
    drawFrame();
  }

  /* ------------------------------------------------------------------------
     4. Dynamic 3D Card Tilt & Specular Spotlight
     ------------------------------------------------------------------------ */
  function initCardTilt3D() {
    let activeCard = null;

    const resetActive = () => {
      if (!activeCard) return;
      activeCard.classList.remove("is-tilting");
      activeCard.style.transform = "";
      activeCard = null;
    };

    document.addEventListener("pointermove", (e) => {
      const card = e.target.closest(".card-3d");
      if (activeCard && activeCard !== card) {
        activeCard.classList.remove("is-tilting");
        activeCard.style.transform = "";
      }
      activeCard = card;
      if (!card || card.classList.contains("reveal-target")) return;

      card.classList.add("is-tilting");
      const rect = card.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      const rx = ((rect.height / 2 - y) / Math.max(1, rect.height)) * 7;
      const ry = ((x - rect.width / 2) / Math.max(1, rect.width)) * 7;

      card.style.setProperty("--gx", `${x.toFixed(0)}px`);
      card.style.setProperty("--gy", `${y.toFixed(0)}px`);
      card.style.transform = `perspective(1000px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) translateY(-2px)`;
    }, { passive: true });

    document.addEventListener("pointerleave", resetActive);
    window.addEventListener("scroll", resetActive, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. 3D CV Studio (#cv-scene, #cv-sheet)
     ------------------------------------------------------------------------ */
  function initCV3D() {
    const scene = document.getElementById("cv-scene");
    const sheet = document.getElementById("cv-sheet");
    const glare = document.getElementById("cv-glare");
    if (!scene || !sheet) return;

    let ry = -18;
    let rx = 6;
    let spinQueue = 0;
    let targetBack = false;
    let hold = null;

    scene.addEventListener("pointerdown", (e) => {
      hold = [e.clientX, e.clientY];
      scene.setPointerCapture(e.pointerId);
    });

    scene.addEventListener("pointermove", (e) => {
      if (!hold) return;
      ry += (e.clientX - hold[0]) * 0.55;
      rx = Math.max(-35, Math.min(35, rx - (e.clientY - hold[1]) * 0.35));
      hold = [e.clientX, e.clientY];
    });

    const stopHold = () => { hold = null; };
    scene.addEventListener("pointerup", stopHold);
    scene.addEventListener("pointercancel", stopHold);

    const spinBtn = document.getElementById("cv-spin");
    if (spinBtn) spinBtn.addEventListener("click", () => { spinQueue += 360; });

    const flipBtn = document.getElementById("cv-flip");
    if (flipBtn) {
      flipBtn.addEventListener("click", () => {
        targetBack = !targetBack;
        spinQueue += targetBack ? 180 : -180;
        flipBtn.textContent = targetBack ? "Ver frente" : "Virar verso";
      });
    }

    function animateCV(time = 0) {
      if (!hold) {
        const baseTarget = (targetBack ? 180 : 0) + Math.sin(time / 1500) * 14;
        const nearestTurn = Math.round((ry - baseTarget) / 360) * 360 + baseTarget;
        ry += (nearestTurn - ry) * 0.045;
        rx += (6 - rx) * 0.04;
      }

      if (Math.abs(spinQueue) > 0.2) {
        const step = spinQueue * 0.08;
        spinQueue -= step;
        ry += step;
      }

      const floatY = Math.sin(time / 950) * 9;
      sheet.style.transform = `translateY(${floatY.toFixed(2)}px) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg)`;

      if (glare) {
        const angle = 115 + ry * 0.6;
        glare.style.background = `linear-gradient(${angle.toFixed(1)}deg, rgba(255,255,255,0.28) 0%, transparent 45%, rgba(201,162,39,0.16) 100%)`;
      }
      requestAnimationFrame(animateCV);
    }
    animateCV();
  }

  document.addEventListener("DOMContentLoaded", () => {
    initBackdrop3D();
    initOrbitGlobe();
    initPipeline3D();
    initCardTilt3D();
    initCV3D();
  });
})();
