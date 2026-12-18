(function () {
  const scene = document.getElementById("motivation-scene");
  const bubblesRoot = document.getElementById("motivation-bubbles");
  const modeToggle = document.getElementById("motivation-mode-toggle");
  const motionToggle = document.getElementById("motivation-motion-toggle");
  const focusSelect = document.getElementById("motivation-focus-select");
  const sortSelect = document.getElementById("motivation-sort-select");
  if (!scene || !bubblesRoot) return;

  const MODE_STORAGE_KEY = "goal3-display-mode";
  const MOTION_STORAGE_KEY = "motivation-cards-lab-motion-stopped";
  const FOCUS_STORAGE_KEY = "motivation-cards-lab-focus-mode";
  const SORT_STORAGE_KEY = "motivation-cards-lab-sort-mode";
  const circles = [
    { gradient: "motivationGradient1", r: 238, speed: -0.028, ox: 0.16, oy: 0.26, amp: 9, freq: 3 },
    { gradient: "motivationGradient2", r: 194, speed: -0.052, ox: 0.74, oy: 0.28, amp: 12, freq: 4 },
    { gradient: "motivationGradient3", r: 278, speed: -0.012, ox: 0.46, oy: 0.7, amp: 10, freq: 3 },
    { gradient: "motivationGradient4", r: 212, speed: -0.024, ox: 0.72, oy: 0.82, amp: 11, freq: 5 }
  ];
  const MOBILE_BREAKPOINT = 760;
  const mobilePattern = [
    { x: 0.03, y: 0, w: 0.62, scale: 1.02, rot: -7 },
    { x: 0.48, y: 0.78, w: 0.38, scale: 0.9, rot: 6 },
    { x: 0.08, y: 1.48, w: 0.46, scale: 0.94, rot: -3 },
    { x: 0.34, y: 2.16, w: 0.54, scale: 0.99, rot: 5 },
    { x: 0.14, y: 2.92, w: 0.58, scale: 0.97, rot: -6 },
    { x: 0.5, y: 3.58, w: 0.36, scale: 0.88, rot: 4 }
  ];
  const narrowPattern = [
    { x: 0.02, y: 0, w: 0.72, scale: 1.01, rot: -6 },
    { x: 0.42, y: 0.88, w: 0.46, scale: 0.9, rot: 6 },
    { x: 0.08, y: 1.68, w: 0.56, scale: 0.95, rot: -2 },
    { x: 0.3, y: 2.42, w: 0.6, scale: 0.98, rot: 4 }
  ];
  const points = 320;
  let width = window.innerWidth;
  let height = window.innerHeight;
  let pointer = null;
  let bubbleInstances = [];
  let layoutMode = "";
  let motionStopped = readStorage(MOTION_STORAGE_KEY) === "true";
  let frozenTime = performance.now();
  let focusMode = normalizeFocusMode(readStorage(FOCUS_STORAGE_KEY) || "all");
  let sortMode = normalizeSortMode(readStorage(SORT_STORAGE_KEY) || "signal");
  let shuffleOrder = [];

  const signals = [
    { type: "idea", title: "calendar portfolio mode", detail: "Daylight, timeline, sorted samples" },
    { type: "idea", title: "memory-making kits", detail: "DubStubs as branding plus event keepsakes" },
    { type: "idea", title: "local proof dashboard", detail: "Reviews, photos, Maps, and reach signals" },
    { type: "idea", title: "hyper cool", detail: "Green light, keep the energy" },
    { type: "idea", title: "hundo p", detail: "Absolutely yes, no hesitation" },
    { type: "idea", title: "skateboarding", detail: "Motion, balance, style, and persistence" },
    { type: "idea", title: "DNS is hard", detail: "Nameservers, records, propagation, and small mysteries" },
    { type: "channel", title: "build notes", detail: "Small weekly posts about what changed" },
    { type: "channel", title: "prototype clips", detail: "Short videos from motion and UI tests" },
    { type: "channel", title: "case-study lanes", detail: "Print, web, AI, 3D, and systems" },
    { type: "repo", title: "Remotion", detail: "Programmatic video and portfolio motion" },
    { type: "repo", title: "Three.js", detail: "3D experiments and material studies" },
    { type: "repo", title: "OpenSCAD", detail: "Parametric part logic for leveler concepts" },
    { type: "repo", title: "Playwright", detail: "Browser checks for local UI work" },
    { type: "concept", title: "wavy line field", detail: "Moving background without blocking reading" },
    { type: "concept", title: "taggable image atlas", detail: "Colour, multi-media, metadata, search" },
    { type: "concept", title: "dual-mode portfolio", detail: "Expressive orbit plus calm scroll view" },
    { type: "active", title: "Goal 3 homepage", detail: "Day/night coordination and sorted samples" },
    { type: "active", title: "image tagger app", detail: "AI labels, colour groups, media review" },
    { type: "active", title: "foot leveler studies", detail: "Blender, OpenSCAD, and print tests" },
    { type: "active", title: "Google reviews story", detail: "50M+ photos, reviews, and map views" },
    { type: "active", title: "brochure system", detail: "InDesign, ENV, and process management" }
  ];

  const typeLabels = {
    idea: "Idea",
    channel: "Channel",
    repo: "Starred repo",
    concept: "Concept",
    active: "Working on"
  };

  const cards = signals.map((signal, index) => {
    const node = document.createElement("article");
    node.className = "motivation-card";
    node.style.setProperty("--card-hue", String(176 + (index % 6) * 14));
    node.dataset.type = signal.type;
    node.innerHTML = `
      <p class="motivation-card__label">${typeLabels[signal.type]} ${String(index + 1).padStart(2, "0")}</p>
      <p class="motivation-card__quote">${signal.title}</p>
      <p class="motivation-card__tone">${signal.detail}</p>
    `;
    scene.appendChild(node);
    return {
      node,
      originalIndex: index,
      type: signal.type,
      quote: signal.title,
      tone: signal.detail,
      baseX: 0,
      baseY: 0,
      offsetX: 0,
      offsetY: 0,
      floatX: 0,
      floatY: 0,
      currentX: 0,
      currentY: 0,
      scaleBase: 1,
      ampX: 16 + (index % 5) * 4,
      ampY: 10 + (index % 4) * 5,
      rotBase: -8 + (index % 6) * 3,
      speed: 0.45 + index * 0.03,
      phase: Math.random() * Math.PI * 2,
      dragging: false,
      dragPointerId: null,
      dragHoldX: 0,
      dragHoldY: 0,
      dragDeltaX: 0,
      dragDeltaY: 0,
      pointerOriginX: 0,
      pointerOriginY: 0
    };
  });

  class BubbleField {
    constructor(config) {
      this.config = config;
      this.cx = width * config.ox;
      this.cy = height * config.oy;
      this.r = config.r;
      this.phase = Math.random() * Math.PI * 2;
      this.mouseInfl = 0;
      this.node = document.createElement("div");
      this.node.className = "motivation-bubble";
      this.svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      this.svg.setAttribute("width", width);
      this.svg.setAttribute("height", height);
      this.path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      this.path.classList.add("motivation-bubble-path");
      this.path.setAttribute("stroke", `url(#${config.gradient})`);
      this.svg.appendChild(this.path);
      this.node.appendChild(this.svg);
      bubblesRoot.appendChild(this.node);
    }

    draw(time, masses) {
      const drift = Math.sin(time * this.config.speed * 0.08 + this.phase) * 0.75;
      this.cx += Math.cos(this.phase) * 0.02 + drift * 0.18;
      this.cy += Math.sin(this.phase) * 0.014 + drift * 0.12;

      if (this.cx < -this.r) this.cx = width + this.r;
      if (this.cx > width + this.r) this.cx = -this.r;
      if (this.cy < -this.r) this.cy = height + this.r;
      if (this.cy > height + this.r) this.cy = -this.r;

      let distance = Number.MAX_SAFE_INTEGER;
      let pointerAngle = 0;
      if (pointer) {
        distance = Math.hypot(pointer.x - this.cx, pointer.y - this.cy);
        pointerAngle = Math.atan2(pointer.y - this.cy, pointer.x - this.cx);
      }

      const influence = distance < this.r * 1.45 ? Math.max(0, 1 - distance / (this.r * 1.55)) : 0;
      this.mouseInfl += (influence - this.mouseInfl) * 0.16;

      let dominantMass = null;
      let dominantStrength = 0;
      masses.forEach((mass) => {
        const dx = mass.x - this.cx;
        const dy = mass.y - this.cy;
        const dist = Math.hypot(dx, dy) || 1;
        const strength = Math.max(0, 1 - dist / (this.r + 260)) * mass.weight;
        if (strength > dominantStrength) {
          dominantStrength = strength;
          dominantMass = { angle: Math.atan2(dy, dx), strength };
        }
      });

      const coords = [];
      for (let index = 0; index < points; index += 1) {
        const angle = (Math.PI * 2 * index) / points;
        const morph = Math.sin(time * 0.06 + this.phase + angle * this.config.freq) * this.config.amp;
        const angleDelta = normalizeAngle(angle - pointerAngle);
        const mouseMorph = Math.exp(-(angleDelta * angleDelta) / 0.55) * this.mouseInfl * this.r * 0.14;
        const fieldAngleDelta = dominantMass ? normalizeAngle(angle - dominantMass.angle) : 0;
        const fieldMorph = dominantMass
          ? Math.exp(-(fieldAngleDelta * fieldAngleDelta) / 0.8) * dominantMass.strength * this.r * 0.1 * Math.sin(time * 0.9 + angle * 3.2)
          : 0;
        const radius = this.r + morph + mouseMorph + fieldMorph;
        coords.push([this.cx + radius * Math.cos(angle), this.cy + radius * Math.sin(angle)]);
      }

      let d = "";
      coords.forEach((point, index) => {
        d += `${index === 0 ? "M" : "L"}${point[0]},${point[1]}`;
      });
      d += "Z";
      this.path.setAttribute("d", d);
    }
  }

  function normalizeAngle(delta) {
    let value = delta;
    while (value > Math.PI) value -= Math.PI * 2;
    while (value < -Math.PI) value += Math.PI * 2;
    return value;
  }

  function clamp(value, min, max) {
    return Math.min(max, Math.max(min, value));
  }

  function readStorage(key) {
    try {
      return window.localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

  function writeStorage(key, value) {
    try {
      window.localStorage.setItem(key, value);
    } catch (error) {
      // Ignore storage issues and keep the UI responsive.
    }
  }

  function normalizeSortMode(value) {
    return ["signal", "single-file", "quote", "tone", "type", "shuffle"].includes(value) ? value : "signal";
  }

  function normalizeFocusMode(value) {
    return ["all", "idea", "channel", "repo", "concept", "active"].includes(value) ? value : "all";
  }

  function activeCards() {
    return cards.filter((card) => focusMode === "all" || card.type === focusMode);
  }

  function applyFocusFilter() {
    cards.forEach((card) => {
      card.node.hidden = focusMode !== "all" && card.type !== focusMode;
      if (card.node.hidden) {
        card.dragging = false;
        card.node.classList.remove("is-dragging");
      }
    });
  }

  function shuffleIndices(sourceCards = activeCards()) {
    const order = sourceCards.map((card) => card.originalIndex);
    for (let index = order.length - 1; index > 0; index -= 1) {
      const swapIndex = Math.floor(Math.random() * (index + 1));
      [order[index], order[swapIndex]] = [order[swapIndex], order[index]];
    }
    return order;
  }

  function orderedCards() {
    const visibleCards = activeCards();
    if (sortMode === "single-file") {
      return visibleCards.slice().sort((left, right) => left.originalIndex - right.originalIndex);
    }

    if (sortMode === "shuffle") {
      const visibleKeys = visibleCards.map((card) => card.originalIndex).join(",");
      const currentKeys = shuffleOrder.slice().sort((left, right) => left - right).join(",");
      if (currentKeys !== visibleKeys) {
        shuffleOrder = shuffleIndices(visibleCards);
      }
      return shuffleOrder.map((cardIndex) => cards[cardIndex]).filter((card) => visibleCards.includes(card));
    }

    const ordered = visibleCards.slice();
    if (sortMode === "quote") {
      ordered.sort((left, right) => left.quote.localeCompare(right.quote));
      return ordered;
    }
    if (sortMode === "tone") {
      ordered.sort((left, right) => left.tone.localeCompare(right.tone));
      return ordered;
    }
    if (sortMode === "type") {
      ordered.sort((left, right) => left.type.localeCompare(right.type) || left.quote.localeCompare(right.quote));
      return ordered;
    }
    ordered.sort((left, right) => left.originalIndex - right.originalIndex);
    return ordered;
  }

  function clearCardOffsets() {
    cards.forEach((card) => {
      card.offsetX = 0;
      card.offsetY = 0;
      card.dragging = false;
      card.dragPointerId = null;
      card.dragDeltaX = 0;
      card.dragDeltaY = 0;
      card.node.classList.remove("is-dragging");
    });
  }

  function updateMotionToggleUi() {
    if (!motionToggle) return;
    motionToggle.textContent = motionStopped ? "Resume motion" : "Stop motion";
    motionToggle.setAttribute("aria-pressed", motionStopped ? "true" : "false");
    motionToggle.classList.toggle("is-stopped", motionStopped);
  }

  function updateModeToggleUi() {
    if (!modeToggle) return;
    const isNight = document.documentElement.dataset.mode === "night";
    modeToggle.textContent = isNight ? "Day Mode" : "Night Mode";
    modeToggle.setAttribute("aria-pressed", isNight ? "true" : "false");
  }

  function setMode(mode) {
    const nextMode = mode === "night" ? "night" : "day";
    document.documentElement.dataset.mode = nextMode;
    try {
      window.localStorage.setItem(MODE_STORAGE_KEY, nextMode);
    } catch (error) {
      // Mode still changes for the current session when storage is unavailable.
    }
    updateModeToggleUi();
  }

  function setMotionStopped(nextState) {
    motionStopped = nextState;
    frozenTime = performance.now();
    writeStorage(MOTION_STORAGE_KEY, motionStopped ? "true" : "false");
    document.body.classList.toggle("is-motion-stopped", motionStopped);
    updateMotionToggleUi();
  }

  function updateSortUi() {
    if (sortSelect) {
      sortSelect.value = sortMode;
    }
  }

  function updateFocusUi() {
    if (focusSelect) {
      focusSelect.value = focusMode;
    }
  }

  function setSortMode(nextMode) {
    sortMode = normalizeSortMode(nextMode);
    if (sortMode === "shuffle") {
      shuffleOrder = shuffleIndices(activeCards());
    }
    writeStorage(SORT_STORAGE_KEY, sortMode);
    updateSortUi();
    clearCardOffsets();
    layout();
  }

  function setFocusMode(nextMode) {
    focusMode = normalizeFocusMode(nextMode);
    shuffleOrder = [];
    writeStorage(FOCUS_STORAGE_KEY, focusMode);
    updateFocusUi();
    applyFocusFilter();
    clearCardOffsets();
    layout();
  }

  function initBubbles() {
    bubblesRoot.innerHTML = "";
    bubbleInstances = [];
    width = window.innerWidth;
    height = window.innerHeight;
    circles.forEach((config) => {
      bubbleInstances.push(new BubbleField(config));
    });
  }

  function layout() {
    const rect = scene.getBoundingClientRect();
    const sceneWidth = rect.width || scene.clientWidth;
    if (!sceneWidth) return;

    const nextMode = window.innerWidth <= MOBILE_BREAKPOINT ? "mobile" : "desktop";
    if (layoutMode !== nextMode) {
      clearCardOffsets();
      layoutMode = nextMode;
    }

    if (nextMode === "desktop") {
      if (sortMode === "single-file") {
        const ordered = orderedCards();
        const widthTarget = clamp(sceneWidth * 0.2, 178, 238);
        let currentY = 16;

        ordered.forEach((card, index) => {
          card.node.style.setProperty("--card-width", `${widthTarget}px`);
          card.scaleBase = 0.95 + (index % 3) * 0.02;
          card.rotBase = (index % 2 === 0 ? -4.6 : 4.4) + Math.sin(index * 0.7) * 1.4;
        });

        ordered.forEach((card, index) => {
          const cardWidth = card.node.offsetWidth || widthTarget;
          const cardHeight = card.node.offsetHeight || 120;
          const swing = Math.sin(index * 0.82) * Math.min(120, sceneWidth * 0.1);
          const sideBias = index % 2 === 0 ? -sceneWidth * 0.08 : sceneWidth * 0.08;
          card.baseX = clamp((sceneWidth - cardWidth) / 2 + swing + sideBias, 12, sceneWidth - cardWidth - 12);
          card.baseY = currentY;
          currentY += cardHeight * 0.74 + 48;
        });

        const sceneHeight = Math.max(880, Math.ceil(currentY + 80));
        scene.style.setProperty("--scene-height", `${sceneHeight}px`);
        scene.style.height = `${sceneHeight}px`;
        return;
      }

      const columns = 4;
      const ordered = orderedCards();
      const rows = Math.ceil(ordered.length / columns);
      const baseSceneHeight = Math.max(520, window.innerHeight - 220);
      const sceneHeight = Math.max(baseSceneHeight, 18 + Math.max(0, rows - 1) * 130 + 190);
      const gapX = sceneWidth / (columns + 0.2);
      const gapY = Math.max(130, baseSceneHeight / (rows + 0.5));
      scene.style.setProperty("--scene-height", `${sceneHeight}px`);
      scene.style.height = `${sceneHeight}px`;

      ordered.forEach((card, index) => {
        const col = index % columns;
        const row = Math.floor(index / columns);
        card.node.style.setProperty("--card-width", `${clamp(sceneWidth * 0.18, 170, 236)}px`);
        card.baseX = 20 + col * gapX + (row % 2 ? 28 : 0);
        card.baseY = 18 + row * gapY;
        card.scaleBase = 0.97 + ((index + row) % 3) * 0.02;
        card.rotBase = -8 + (index % 6) * 3;
      });
      return;
    }

    if (sortMode === "single-file") {
      const ordered = orderedCards();
      const widthTarget = clamp(sceneWidth * (window.innerWidth <= 520 ? 0.68 : 0.56), 160, Math.min(228, sceneWidth - 20));
      let currentY = 10;

      ordered.forEach((card, index) => {
        card.node.style.setProperty("--card-width", `${widthTarget}px`);
        card.scaleBase = 0.95 + (index % 3) * 0.02;
        card.rotBase = (index % 2 === 0 ? -4.4 : 4.2) + Math.sin(index * 0.8) * 1.2;
      });

      ordered.forEach((card, index) => {
        const cardWidth = card.node.offsetWidth || widthTarget;
        const cardHeight = card.node.offsetHeight || 120;
        const sideBias = index % 2 === 0 ? -sceneWidth * 0.08 : sceneWidth * 0.08;
        const swing = Math.sin(index * 0.7) * Math.min(30, sceneWidth * 0.08);
        card.baseX = clamp((sceneWidth - cardWidth) / 2 + sideBias + swing, 8, sceneWidth - cardWidth - 8);
        card.baseY = currentY;
        currentY += cardHeight * 0.76 + 34;
      });

      const sceneHeight = Math.max(840, Math.ceil(currentY + 52));
      scene.style.setProperty("--scene-height", `${sceneHeight}px`);
      scene.style.height = `${sceneHeight}px`;
      return;
    }

    const pattern = window.innerWidth <= 520 ? narrowPattern : mobilePattern;
    const stepY = clamp(sceneWidth * 0.34, 86, 118);
    const ordered = orderedCards();
    let sectionTop = 8;

    for (let start = 0; start < ordered.length; start += pattern.length) {
      const group = ordered.slice(start, start + pattern.length);
      let sectionBottom = sectionTop;

      group.forEach((card, localIndex) => {
        const slot = pattern[localIndex];
        const widthTarget = clamp(sceneWidth * slot.w, 148, Math.min(228, sceneWidth - 20));
        card.node.style.setProperty("--card-width", `${widthTarget}px`);
        card.scaleBase = slot.scale;
        card.rotBase = slot.rot;
      });

      group.forEach((card, localIndex) => {
        const slot = pattern[localIndex];
        const cardWidth = card.node.offsetWidth || clamp(sceneWidth * slot.w, 148, Math.min(228, sceneWidth - 20));
        const cardHeight = card.node.offsetHeight || 120;
        const x = clamp(sceneWidth * slot.x, 2, sceneWidth - cardWidth - 2);
        const y = sectionTop + slot.y * stepY;
        card.baseX = x;
        card.baseY = y;
        sectionBottom = Math.max(sectionBottom, y + cardHeight * slot.scale);
      });

      sectionTop = sectionBottom - stepY * 0.34;
    }

    const sceneHeight = Math.max(820, Math.ceil(sectionTop + 40));
    scene.style.setProperty("--scene-height", `${sceneHeight}px`);
    scene.style.height = `${sceneHeight}px`;
  }

  function tick(now) {
    const masses = [];
    const effectiveNow = motionStopped ? frozenTime : now;
    const time = effectiveNow * 0.0005;
    const isMobile = window.innerWidth <= MOBILE_BREAKPOINT;
    const sceneRect = scene.getBoundingClientRect();

    cards.forEach((card, index) => {
      if (card.node.hidden) return;
      const ampFactorX = isMobile ? 0.44 : 1;
      const ampFactorY = isMobile ? 0.62 : 1;
      card.floatX = card.baseX + Math.cos(time * card.speed + card.phase) * card.ampX * ampFactorX;
      card.floatY = card.baseY + Math.sin(time * (card.speed + 0.12) + card.phase) * card.ampY * ampFactorY;
      const x = card.dragging
        ? card.dragHoldX + card.dragDeltaX
        : card.floatX + card.offsetX;
      const y = card.dragging
        ? card.dragHoldY + card.dragDeltaY
        : card.floatY + card.offsetY;
      const r = card.dragging
        ? card.rotBase
        : card.rotBase + Math.sin(time * (card.speed + 0.08) + index) * (isMobile ? 2.8 : 4);
      const scale = card.dragging
        ? Math.max(card.scaleBase, 1.02)
        : card.scaleBase + Math.sin(time * (card.speed + 0.06) + index * 0.7) * (isMobile ? 0.022 : 0.014);
      card.currentX = x;
      card.currentY = y;
      card.node.style.setProperty("--x", `${x.toFixed(2)}px`);
      card.node.style.setProperty("--y", `${y.toFixed(2)}px`);
      card.node.style.setProperty("--r", `${r.toFixed(2)}deg`);
      card.node.style.setProperty("--s", `${scale.toFixed(3)}`);

      masses.push({
        x: sceneRect.left + x + (card.node.offsetWidth * scale) / 2,
        y: sceneRect.top + y + (card.node.offsetHeight * scale) / 2,
        weight: card.dragging ? 1.1 : isMobile ? 0.68 : 0.55
      });
    });

    const bubbleTime = effectiveNow * 0.0009;
    bubbleInstances.forEach((bubble) => bubble.draw(bubbleTime, masses));

    requestAnimationFrame(tick);
  }

  function attachDrag(card) {
    card.node.addEventListener("pointerdown", (event) => {
      if (event.pointerType === "mouse" && event.button !== 0) return;

      card.dragging = true;
      card.dragPointerId = event.pointerId;
      card.pointerOriginX = event.clientX;
      card.pointerOriginY = event.clientY;
      card.dragHoldX = card.currentX;
      card.dragHoldY = card.currentY;
      card.dragDeltaX = 0;
      card.dragDeltaY = 0;
      card.node.classList.add("is-dragging");
      card.node.setPointerCapture(event.pointerId);
      event.preventDefault();
    });
  }

  function handlePointerMove(event) {
    pointer = { x: event.clientX, y: event.clientY };

    cards.forEach((card) => {
      if (card.node.hidden) return;
      if (!card.dragging || card.dragPointerId !== event.pointerId) return;
      card.dragDeltaX = event.clientX - card.pointerOriginX;
      card.dragDeltaY = event.clientY - card.pointerOriginY;
    });
  }

  function handlePointerUp(event) {
    cards.forEach((card) => {
      if (card.node.hidden) return;
      if (!card.dragging || card.dragPointerId !== event.pointerId) return;
      if (card.node.hasPointerCapture(event.pointerId)) {
        card.node.releasePointerCapture(event.pointerId);
      }
      card.offsetX = card.currentX - card.floatX;
      card.offsetY = card.currentY - card.floatY;
      card.dragging = false;
      card.dragPointerId = null;
      card.dragDeltaX = 0;
      card.dragDeltaY = 0;
      card.node.classList.remove("is-dragging");
    });
  }

  cards.forEach(attachDrag);
  window.addEventListener("resize", () => {
    layout();
    initBubbles();
  });
  window.addEventListener("pointermove", handlePointerMove);
  window.addEventListener("pointerup", handlePointerUp);
  window.addEventListener("pointercancel", handlePointerUp);
  window.addEventListener("mouseleave", () => {
    pointer = null;
  });
  if (motionToggle) {
    motionToggle.addEventListener("click", () => {
      setMotionStopped(!motionStopped);
    });
  }
  if (modeToggle) {
    modeToggle.addEventListener("click", () => {
      setMode(document.documentElement.dataset.mode === "night" ? "day" : "night");
    });
  }
  if (focusSelect) {
    focusSelect.addEventListener("change", (event) => {
      setFocusMode(event.target.value);
    });
  }
  if (sortSelect) {
    sortSelect.addEventListener("change", (event) => {
      setSortMode(event.target.value);
    });
  }
  setMode(document.documentElement.dataset.mode);
  updateMotionToggleUi();
  updateFocusUi();
  updateSortUi();
  document.body.classList.toggle("is-motion-stopped", motionStopped);
  applyFocusFilter();
  layout();
  initBubbles();
  tick(performance.now());
})();
