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
  // Game of Life — fine monochrome dot matrix with smooth easing
  // ==========================================================================
  const golCanvas = document.getElementById("golCanvas");
  const golCtx = golCanvas?.getContext("2d");
  const golMeta = document.getElementById("golMeta");
  const golToggle = document.getElementById("golToggle");
  const golSeed = document.getElementById("golSeed");
  const golClear = document.getElementById("golClear");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const isDarkActive = () => {
    const c = META?.content || "light dark";
    if (c === "dark") return true;
    if (c === "light") return false;
    return window.matchMedia("(prefers-color-scheme: dark)").matches;
  };

  const palette = () =>
    isDarkActive()
      ? { ink: "#ededec", rest: "#3a3936" }
      : { ink: "#1a1a19", rest: "#d8d5ce" };

  if (golCanvas && golCtx) {
    const COLS = 68;
    const ROWS = 17;
    const TOTAL = COLS * ROWS;
    const STEP_INTERVAL = 0.36; // calm, readable breathing pace (seconds per gen)

    let grid = new Uint8Array(TOTAL);
    let display = new Float32Array(TOTAL); // smooth interpolated [0, 1] per cell
    let running = !reducedMotion;
    let gen = 0;
    let aliveCount = 0;
    let accum = 0;
    let drawing = false;
    let canvasW = 620;
    let canvasH = 152;

    const resizeGol = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = golCanvas.getBoundingClientRect();
      canvasW = Math.max(240, Math.round(rect.width));
      canvasH = Math.round(rect.height || 152);
      if (golCanvas.width !== canvasW * dpr || golCanvas.height !== canvasH * dpr) {
        golCanvas.width = canvasW * dpr;
        golCanvas.height = canvasH * dpr;
      }
      golCtx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const updateMeta = () => {
      if (golMeta) golMeta.textContent = `gen ${gen} · ${aliveCount} alive`;
    };

    const countAlive = () => {
      let n = 0;
      for (let i = 0; i < TOTAL; i++) n += grid[i];
      aliveCount = n;
    };

    const seed = (density = 0.21) => {
      gen = 0;
      accum = 0;
      for (let i = 0; i < TOTAL; i++) {
        grid[i] = Math.random() < density ? 1 : 0;
      }
      countAlive();
      updateMeta();
    };

    const step = () => {
      const next = new Uint8Array(TOTAL);
      let alive = 0;
      for (let y = 0; y < ROWS; y++) {
        const yUp = (y - 1 + ROWS) % ROWS;
        const yDn = (y + 1) % ROWS;
        for (let x = 0; x < COLS; x++) {
          const xL = (x - 1 + COLS) % COLS;
          const xR = (x + 1) % COLS;
          const n =
            grid[yUp * COLS + xL] +
            grid[yUp * COLS + x] +
            grid[yUp * COLS + xR] +
            grid[y * COLS + xL] +
            grid[y * COLS + xR] +
            grid[yDn * COLS + xL] +
            grid[yDn * COLS + x] +
            grid[yDn * COLS + xR];
          const idx = y * COLS + x;
          const live = grid[idx] ? (n === 2 || n === 3 ? 1 : 0) : n === 3 ? 1 : 0;
          next[idx] = live;
          alive += live;
        }
      }
      grid = next;
      gen += 1;
      aliveCount = alive;
      updateMeta();
    };

    const draw = () => {
      const c = palette();
      golCtx.clearRect(0, 0, canvasW, canvasH);

      const cw = canvasW / COLS;
      const ch = canvasH / ROWS;
      const cell = Math.min(cw, ch);
      const rRest = Math.max(0.75, cell * 0.11);
      const rLive = Math.max(1.8, cell * 0.27);
      const twoPi = Math.PI * 2;

      // Resting grid pinpricks (single fill pass for crispness & speed)
      golCtx.fillStyle = c.rest;
      golCtx.globalAlpha = 0.65;
      golCtx.beginPath();
      for (let y = 0; y < ROWS; y++) {
        const cy = y * ch + ch * 0.5;
        for (let x = 0; x < COLS; x++) {
          const cx = x * cw + cw * 0.5;
          golCtx.moveTo(cx + rRest, cy);
          golCtx.arc(cx, cy, rRest, 0, twoPi);
        }
      }
      golCtx.fill();

      // Living & smoothly fading dots
      golCtx.fillStyle = c.ink;
      for (let y = 0; y < ROWS; y++) {
        const cy = y * ch + ch * 0.5;
        for (let x = 0; x < COLS; x++) {
          const v = display[y * COLS + x];
          if (v < 0.015) continue;
          const eased = v * v * (3 - 2 * v); // smoothstep curve
          const r = rRest + (rLive - rRest) * eased;
          const cx = x * cw + cw * 0.5;
          golCtx.globalAlpha = eased * 0.92;
          golCtx.beginPath();
          golCtx.arc(cx, cy, r, 0, twoPi);
          golCtx.fill();
        }
      }
      golCtx.globalAlpha = 1;
    };

    const paintCell = (e) => {
      const rect = golCanvas.getBoundingClientRect();
      const x = Math.max(0, Math.min(COLS - 1, Math.floor(((e.clientX - rect.left) / rect.width) * COLS)));
      const y = Math.max(0, Math.min(ROWS - 1, Math.floor(((e.clientY - rect.top) / rect.height) * ROWS)));
      const idx = y * COLS + x;
      if (!grid[idx]) {
        grid[idx] = 1;
        aliveCount += 1;
        updateMeta();
      }
      // Subtle 3x3 cross chance makes dragging feel organic
      if (Math.random() < 0.35) {
        const nx = (x + (Math.random() < 0.5 ? 1 : -1) + COLS) % COLS;
        const nIdx = y * COLS + nx;
        if (!grid[nIdx]) {
          grid[nIdx] = 1;
          aliveCount += 1;
          updateMeta();
        }
      }
    };

    golCanvas.addEventListener("pointerdown", (e) => {
      drawing = true;
      golCanvas.setPointerCapture(e.pointerId);
      paintCell(e);
    });
    golCanvas.addEventListener("pointermove", (e) => {
      if (drawing) paintCell(e);
    });
    golCanvas.addEventListener("pointerup", () => {
      drawing = false;
    });

    golToggle?.addEventListener("click", () => {
      running = !running;
      golToggle.textContent = running ? "Pause" : "Resume";
    });
    golSeed?.addEventListener("click", () => seed(0.21));
    golClear?.addEventListener("click", () => {
      grid.fill(0);
      gen = 0;
      aliveCount = 0;
      updateMeta();
    });

    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      if (running) {
        accum += dt;
        if (accum >= STEP_INTERVAL) {
          accum -= STEP_INTERVAL;
          step();
        }
      }

      // Smooth per-cell bloom & fade toward binary state
      const easeRate = Math.min(1, dt * 8.5);
      for (let i = 0; i < TOTAL; i++) {
        display[i] += (grid[i] - display[i]) * easeRate;
      }

      draw();
      requestAnimationFrame(tick);
    };

    resizeGol();
    seed(0.21);
    for (let i = 0; i < TOTAL; i++) display[i] = grid[i];
    if (!running && golToggle) golToggle.textContent = "Resume";
    window.addEventListener("resize", () => { resizeGol(); draw(); });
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
    { label: "ECG Signal Processing Pipeline", group: "Project", run: () => (location.href = "projects.html#ecg-pipeline") },
    { label: "TriageNet", group: "Project", run: () => (location.href = "projects.html#triagenet") },
    { label: "EEG / Brain-Wave Classification", group: "Project", run: () => (location.href = "projects.html#eeg-classification") },
    ...Object.entries(POSTS).map(([slug, post]) => ({
      label: post.title,
      group: "Note",
      run: () => openPost(slug)
    })),
    { label: "Game of Life", group: "Interactive", run: () => (location.href = "index.html#life") },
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
