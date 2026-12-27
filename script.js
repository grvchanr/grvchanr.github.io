(() => {
  const META = document.querySelector('meta[name="color-scheme"]');
  const EMAIL = "grvchanr@gmail.com";

  // Seed notes & open questions (humble student perspective)
  const POSTS = {
    "signals-biology": {
      title: "How much can we learn about biology from its signals?",
      category: "signals",
      status: "question",
      body: [
        "So much of physiology shows up as a time series—ECG, EEG, EMG, heart rate variability, respiration. As I study signal processing, I keep wondering how much underlying structure math can uncover inside noisy biological recordings.",
        "This is just a rough note for now. I'm hoping to revisit it as I get more comfortable working with real datasets."
      ]
    },
    "useful-biomedical-ml": {
      title: "What actually makes a healthcare ML model helpful?",
      category: "ml",
      status: "question",
      body: [
        "Something I've been reading about lately is the gap between a good accuracy score on a benchmark dataset and a model that is actually dependable in a real clinical setting.",
        "Whenever I study a paper or work on a project like TriageNet, I'm trying to get better at asking how interpretable and reliable an approach really is—not just how high its score looks."
      ]
    },
    "undergrad-research": {
      title: "Learning how to do research as an undergrad",
      category: "research",
      status: "learning note",
      body: [
        "I'm realizing that coding tutorials and running models are quite different from carefully reading a paper, understanding its methodology, and reproducing an experiment cleanly.",
        "For now I'm just trying to take it step by step: start with smaller problems, keep my notebooks organized, and ask lots of questions."
      ]
    },
    "sp-vs-ml": {
      title: "How signal processing and machine learning fit together",
      category: "signals",
      status: "question",
      body: [
        "Classical filtering, Fourier analysis, and hand-crafted features feel very intuitive once they click, while learned representations seem useful for patterns that are hard to describe manually.",
        "I'm still learning how to balance the two—and how much domain structure helps before bringing in a model."
      ]
    },
    "computational-healthcare": {
      title: "Where computational tools can help in healthcare",
      category: "research",
      status: "question",
      body: [
        "I've been curious about how much engineering and computational methods—like medical imaging, physiological signals, and decision-support tools—can contribute to healthcare alongside traditional lab and clinical work.",
        "There is a lot I still need to learn from clinicians and domain experts to keep my thinking grounded."
      ]
    },
    "preprocessing-matters": {
      title: "Why I've been paying more attention to preprocessing",
      category: "signals",
      status: "learning note",
      body: [
        "Spending time with multi-lead ECG recordings has made me appreciate how messy real physiological data can be—baseline wander, powerline noise, motion artifacts, and lead-specific quirks all show up quickly.",
        "It's pushed me to slow down and spend more effort understanding filtering and inspection before jumping into modeling."
      ]
    }
  };

  // --- Theme management ---
  const getSystemScheme = () =>
    window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";

  const getStoredScheme = () => {
    try {
      return localStorage.getItem("color-scheme");
    } catch (_) {
      return null;
    }
  };

  const applyScheme = (value) => {
    META.content = value || "light dark";
  };

  const setExplicitScheme = (target) => {
    const sys = getSystemScheme();
    try {
      if (target === sys) {
        localStorage.removeItem("color-scheme");
        applyScheme("light dark");
      } else {
        localStorage.setItem("color-scheme", target);
        applyScheme(target);
      }
    } catch (_) {
      applyScheme(target);
    }
  };

  const setThemeMode = (mode) => {
    try {
      if (mode === "system") {
        localStorage.removeItem("color-scheme");
        applyScheme("light dark");
      } else {
        localStorage.setItem("color-scheme", mode);
        applyScheme(mode);
      }
    } catch (_) {
      applyScheme(mode === "system" ? "light dark" : mode);
    }
  };

  const toggleTheme = () => {
    const current = getStoredScheme() || getSystemScheme();
    setExplicitScheme(current === "dark" ? "light" : "dark");
  };

  document.getElementById("themeToggle")?.addEventListener("click", toggleTheme);

  window.addEventListener("storage", (e) => {
    if (e.key === "color-scheme") {
      applyScheme(e.newValue || "light dark");
    }
  });

  // --- Copy email feedback ---
  const copyStatus = document.getElementById("copyStatus");
  let statusTimer;

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      if (copyStatus) {
        copyStatus.textContent = "Email copied";
        clearTimeout(statusTimer);
        statusTimer = setTimeout(() => {
          copyStatus.textContent = "";
        }, 2200);
      }
    } catch (_) {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  document.querySelectorAll("[data-copy-email]").forEach((el) => {
    el.addEventListener("click", copyEmail);
  });

  // --- Footer total visit counter (GoatCounter public JSON) ---
  const visitCountEl = document.getElementById("visitCount");
  if (visitCountEl) {
    fetch("https://grvchanr.goatcounter.com/counter/TOTAL.json")
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data && data.count) {
          const n = String(data.count).trim();
          visitCountEl.textContent = `${n} ${n === "1" ? "visit" : "visits"}`;
        }
      })
      .catch(() => {});
  }

  // --- Notes topic filter pills ---
  const filterPills = document.querySelectorAll(".filter-pill");
  const writingItems = document.querySelectorAll(".writing-item");

  filterPills.forEach((pill) => {
    pill.addEventListener("click", () => {
      const filter = pill.dataset.filter;
      filterPills.forEach((p) => {
        const active = p === pill;
        p.classList.toggle("is-active", active);
        p.setAttribute("aria-pressed", String(active));
      });
      writingItems.forEach((item) => {
        item.hidden = filter !== "all" && item.dataset.category !== filter;
      });
    });
  });

  // --- Light-dismiss fallback for <dialog closedby="any"> ---
  const attachLightDismissFallback = (dialog) => {
    if (!dialog || "closedBy" in HTMLDialogElement.prototype) return;
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) return;
      const rect = dialog.getBoundingClientRect();
      const inside =
        rect.top <= event.clientY &&
        event.clientY <= rect.top + rect.height &&
        rect.left <= event.clientX &&
        event.clientX <= rect.left + rect.width;
      if (!inside) dialog.close();
    });
  };

  // --- Reader Dialog ---
  const readerDialog = document.getElementById("readerDialog");
  const readerTitle = document.getElementById("readerTitle");
  const readerCategory = document.getElementById("readerCategory");
  const readerDate = document.getElementById("readerDate");
  const readerBody = document.getElementById("readerBody");
  attachLightDismissFallback(readerDialog);

  const openPost = (slug) => {
    const post = POSTS[slug];
    if (!post || !readerDialog) return;
    readerTitle.textContent = post.title;
    readerCategory.textContent = post.category;
    readerDate.textContent = post.status;
    readerBody.innerHTML = post.body.map((p) => `<p>${p}</p>`).join("");
    readerDialog.showModal();
  };

  document.querySelectorAll(".writing-row").forEach((btn) => {
    btn.addEventListener("click", () => openPost(btn.dataset.post));
  });

  // ==========================================================================
  // Flocking Dots (Boids) — calm monochrome motion with gentle cursor steer
  // ==========================================================================
  const boidsCanvas = document.getElementById("boidsCanvas");
  const boidsCtx = boidsCanvas?.getContext("2d");
  const boidsToggle = document.getElementById("boidsToggle");
  const boidsScatter = document.getElementById("boidsScatter");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isDarkActive = () => {
    const c = META?.content || "light dark";
    if (c === "dark") return true;
    if (c === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const palette = () =>
    isDarkActive()
      ? { ink: "#ededec" }
      : { ink: "#1a1a19" };

  if (boidsCanvas && boidsCtx) {
    const COUNT = 52;
    const TWO_PI = Math.PI * 2;
    let canvasW = 620;
    let canvasH = 156;
    let running = !reducedMotion;
    let pointer = null;

    const resizeBoids = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = boidsCanvas.getBoundingClientRect();
      canvasW = Math.max(240, Math.round(rect.width));
      canvasH = Math.round(rect.height || 156);
      if (boidsCanvas.width !== canvasW * dpr || boidsCanvas.height !== canvasH * dpr) {
        boidsCanvas.width = canvasW * dpr;
        boidsCanvas.height = canvasH * dpr;
      }
      boidsCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resizeBoids();

    const boids = Array.from({ length: COUNT }, () => ({
      x: Math.random() * canvasW,
      y: Math.random() * canvasH,
      vx: (Math.random() - 0.5) * 68,
      vy: (Math.random() - 0.5) * 40
    }));

    const updatePointer = (e) => {
      const rect = boidsCanvas.getBoundingClientRect();
      pointer = { x: e.clientX - rect.left, y: e.clientY - rect.top };
    };

    boidsCanvas.addEventListener("pointermove", updatePointer);
    boidsCanvas.addEventListener("pointerdown", updatePointer);
    boidsCanvas.addEventListener("pointerleave", () => { pointer = null; });
    boidsCanvas.addEventListener("pointerup", () => { pointer = null; });

    boidsScatter?.addEventListener("click", () => {
      boids.forEach((b) => {
        b.vx = (Math.random() - 0.5) * 185;
        b.vy = (Math.random() - 0.5) * 135;
      });
    });

    boidsToggle?.addEventListener("click", () => {
      running = !running;
      boidsToggle.textContent = running ? "Pause" : "Resume";
    });

    const stepBoids = (dt) => {
      for (let i = 0; i < COUNT; i++) {
        const b = boids[i];
        let ax = 0, ay = 0, cx = 0, cy = 0, sx = 0, sy = 0, neighbors = 0;

        for (let j = 0; j < COUNT; j++) {
          if (i === j) continue;
          const o = boids[j];
          const dx = o.x - b.x;
          const dy = o.y - b.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 2400 && d2 > 0.01) {
            neighbors++;
            ax += o.vx;
            ay += o.vy;
            cx += o.x;
            cy += o.y;
            if (d2 < 380) {
              sx -= dx / d2;
              sy -= dy / d2;
            }
          }
        }

        if (neighbors > 0) {
          b.vx += ((ax / neighbors - b.vx) * 1.35 + (cx / neighbors - b.x) * 0.45 + sx * 95) * dt;
          b.vy += ((ay / neighbors - b.vy) * 1.35 + (cy / neighbors - b.y) * 0.45 + sy * 95) * dt;
        }

        if (pointer) {
          const dx = b.x - pointer.x;
          const dy = b.y - pointer.y;
          const d = Math.hypot(dx, dy);
          if (d < 72 && d > 1) {
            b.vx += (dx / d) * 155 * dt;
            b.vy += (dy / d) * 155 * dt;
          }
        }

        const speed = Math.hypot(b.vx, b.vy) || 1;
        const minS = 28;
        const maxS = 70;
        if (speed > maxS) { b.vx = (b.vx / speed) * maxS; b.vy = (b.vy / speed) * maxS; }
        if (speed < minS) { b.vx = (b.vx / speed) * minS; b.vy = (b.vy / speed) * minS; }

        b.x = (b.x + b.vx * dt + canvasW) % canvasW;
        b.y = (b.y + b.vy * dt + canvasH) % canvasH;
      }
    };

    const drawBoids = () => {
      const c = palette();
      boidsCtx.clearRect(0, 0, canvasW, canvasH);
      boidsCtx.fillStyle = c.ink;
      boidsCtx.strokeStyle = c.ink;
      boidsCtx.lineWidth = 1;
      boidsCtx.lineCap = "round";

      for (let i = 0; i < COUNT; i++) {
        const b = boids[i];
        const ang = Math.atan2(b.vy, b.vx);

        boidsCtx.globalAlpha = 0.24;
        boidsCtx.beginPath();
        boidsCtx.moveTo(b.x, b.y);
        boidsCtx.lineTo(b.x - Math.cos(ang) * 7, b.y - Math.sin(ang) * 7);
        boidsCtx.stroke();

        boidsCtx.globalAlpha = 0.78;
        boidsCtx.beginPath();
        boidsCtx.arc(b.x, b.y, 1.8, 0, TWO_PI);
        boidsCtx.fill();
      }
      boidsCtx.globalAlpha = 1;
    };

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (running) stepBoids(dt);
      drawBoids();
      requestAnimationFrame(tick);
    };

    if (!running && boidsToggle) boidsToggle.textContent = "Resume";
    window.addEventListener("resize", () => { resizeBoids(); drawBoids(); });
    requestAnimationFrame(tick);
  }

  // --- Cross-page Command Palette ---
  const cmdkDialog = document.getElementById("cmdkDialog");
  const cmdkInput = document.getElementById("cmdkInput");
  const cmdkResults = document.getElementById("cmdkResults");
  attachLightDismissFallback(cmdkDialog);

  const actions = [
    { label: "Home", group: "Page", run: () => (location.href = "index.html") },
    { label: "Projects", group: "Page", run: () => (location.href = "projects.html") },
    { label: "Notes & Open Questions", group: "Page", run: () => (location.href = "notes.html") },
    { label: "Now", group: "Page", run: () => (location.href = "now.html") },
    { label: "About", group: "Page", run: () => (location.href = "about.html") },
    { label: "when providing becomes an identity", group: "Essay", run: () => (location.href = "when-providing-becomes-an-identity.html") },
    { label: "ECG Signal Processing Pipeline", group: "Project", run: () => (location.href = "projects.html#ecg-pipeline") },
    { label: "TriageNet", group: "Project", run: () => (location.href = "projects.html#triagenet") },
    { label: "EEG / Brain-Wave Classification", group: "Project", run: () => (location.href = "projects.html#eeg-classification") },
    ...Object.entries(POSTS).map(([slug, post]) => ({
      label: post.title,
      group: "Note",
      run: () => openPost(slug)
    })),
    { label: "Flocking Dots", group: "Interactive", run: () => (location.href = "index.html#flock") },
    { label: "Copy email (grvchanr@gmail.com)", group: "Action", run: copyEmail },
    { label: "Open LinkedIn", group: "Link", run: () => window.open("https://linkedin.com/in/grvchanr", "_blank", "noopener") },
    { label: "Open X (@grvchanr)", group: "Link", run: () => window.open("https://x.com/grvchanr", "_blank", "noopener") },
    { label: "Theme: Light", group: "Appearance", run: () => setThemeMode("light") },
    { label: "Theme: Dark", group: "Appearance", run: () => setThemeMode("dark") },
    { label: "Theme: Follow System", group: "Appearance", run: () => setThemeMode("system") }
  ];

  let filtered = actions;
  let activeIndex = 0;

  const renderResults = () => {
    cmdkResults.innerHTML = "";
    if (!filtered.length) {
      const li = document.createElement("li");
      li.className = "cmdk-empty";
      li.textContent = "No matching commands.";
      cmdkResults.appendChild(li);
      return;
    }

    filtered.forEach((item, idx) => {
      const li = document.createElement("li");
      li.className = "cmdk-item";
      li.setAttribute("role", "option");
      li.setAttribute("aria-selected", String(idx === activeIndex));

      const label = document.createElement("span");
      label.textContent = item.label;

      const group = document.createElement("span");
      group.className = "cmdk-item-group";
      group.textContent = item.group;

      li.append(label, group);
      li.addEventListener("mouseenter", () => {
        activeIndex = idx;
        updateActive();
      });
      li.addEventListener("click", () => runAction(item));
      cmdkResults.appendChild(li);
    });
  };

  const updateActive = () => {
    cmdkResults.querySelectorAll(".cmdk-item").forEach((el, idx) => {
      const selected = idx === activeIndex;
      el.setAttribute("aria-selected", String(selected));
      if (selected) el.scrollIntoView({ block: "nearest" });
    });
  };

  const runAction = (item) => {
    cmdkDialog.close();
    item.run();
  };

  const openCmdk = () => {
    cmdkInput.value = "";
    filtered = actions;
    activeIndex = 0;
    renderResults();
    if (!cmdkDialog.open) cmdkDialog.showModal();
    cmdkInput.focus();
  };

  document.getElementById("openCmdk")?.addEventListener("click", openCmdk);

  cmdkInput.addEventListener("input", () => {
    const q = cmdkInput.value.trim().toLowerCase();
    filtered = q
      ? actions.filter(
          (a) =>
            a.label.toLowerCase().includes(q) || a.group.toLowerCase().includes(q)
        )
      : actions;
    activeIndex = 0;
    renderResults();
  });

  cmdkInput.addEventListener("keydown", (e) => {
    if (!filtered.length) return;
    if (e.key === "ArrowDown") {
      e.preventDefault();
      activeIndex = (activeIndex + 1) % filtered.length;
      updateActive();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      activeIndex = (activeIndex - 1 + filtered.length) % filtered.length;
      updateActive();
    } else if (e.key === "Enter") {
      e.preventDefault();
      runAction(filtered[activeIndex]);
    }
  });

  document.addEventListener("keydown", (e) => {
    const tag = document.activeElement?.tagName;
    const isMetaK = (e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k";
    const isSlash = e.key === "/" && !["INPUT", "TEXTAREA"].includes(tag);

    if (isMetaK || (isSlash && !cmdkDialog.open && !readerDialog.open)) {
      e.preventDefault();
      if (cmdkDialog.open) cmdkDialog.close();
      else openCmdk();
    }
  });
})();
