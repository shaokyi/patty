(() => {
  const canvas = document.getElementById("game");
  const ctx = canvas.getContext("2d");

  const menuEl = document.getElementById("menu");
  const gridEl = document.getElementById("character-grid");
  const startBtn = document.getElementById("start-btn");
  const hudEl = document.getElementById("hud");
  const scoreEl = document.getElementById("hud-score");
  const healthEl = document.getElementById("hud-health");
  const timeEl = document.getElementById("hud-time");
  const runnerEl = document.getElementById("hud-runner");
  const gameOverEl = document.getElementById("game-over");
  const gameOverTitleEl = document.getElementById("game-over-title");
  const gameOverTextEl = document.getElementById("game-over-text");
  const restartBtn = document.getElementById("restart-btn");

  const TILE = 48;
  const WORLD_W = canvas.width;
  const WORLD_H = canvas.height;

  const characters = [
    {
      id: "niko",
      name: "Niko",
      skin: "#f1bf99",
      shirt: "#155a8a",
      hair: "#2d2018",
      accent: "#f4f4f4",
      vibe: "cap"
    },
    {
      id: "shaokyi",
      name: "Shaokyi",
      skin: "#e4b18b",
      shirt: "#f6eee6",
      hair: "#2f1d18",
      accent: "#8e69d9",
      vibe: "bun"
    },
    {
      id: "taya",
      name: "Taya",
      skin: "#f1c7ab",
      shirt: "#0d0f13",
      hair: "#594132",
      accent: "#93d4ff",
      vibe: "long"
    },
    {
      id: "edie",
      name: "Edie",
      skin: "#f2c9a8",
      shirt: "#93b7d7",
      hair: "#c98655",
      accent: "#2f4c96",
      vibe: "glasses"
    },
    {
      id: "laurie",
      name: "Laurie",
      skin: "#ebbf9e",
      shirt: "#1f2b53",
      hair: "#8f603f",
      accent: "#f2d067",
      vibe: "waves"
    }
  ];

  const input = { up: false, down: false, left: false, right: false, sprint: false };

  const state = {
    mode: "menu",
    selectedId: characters[0].id,
    player: null,
    burgers: [],
    hazards: [],
    score: 0,
    health: 3,
    timeLeft: 60,
    spawnBurgerCd: 0,
    spawnHazardCd: 0,
    flash: 0,
    quoteText: "",
    quoteTimer: 0
  };

  const quotes = {
    burger: {
      edie: "OMG",
      niko: "OH FRESH",
      taya: "DAMN THATS CRAZY",
      shaokyi: "SWEET",
      laurie: "HARUMPH"
    },
    hazard: {
      edie: "OMFG",
      niko: "SHIIIIIEEEEEEETTTTT",
      taya: "DAMN THATS CRAZY",
      shaokyi: "AUR NAUR",
      laurie: "DANG IT"
    }
  };

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function rand(min, max) {
    return Math.random() * (max - min) + min;
  }

  function distSq(a, b) {
    const dx = a.x - b.x;
    const dy = a.y - b.y;
    return dx * dx + dy * dy;
  }

  function selectedCharacter() {
    return characters.find((c) => c.id === state.selectedId) || characters[0];
  }

  function drawPixelPortrait(char, targetCtx, x, y, size) {
    const p = Math.floor(size / 16);

    const px = (ix, iy, w, h, color) => {
      targetCtx.fillStyle = color;
      targetCtx.fillRect(x + ix * p, y + iy * p, w * p, h * p);
    };

    const line = "#2b2630";
    // Chibi base: oversized head, tiny body, softer outlines.
    px(4, 1, 8, 2, char.hair);
    px(3, 2, 10, 7, char.hair);
    px(4, 4, 8, 7, char.skin);
    px(4, 11, 8, 2, char.shirt);
    px(3, 13, 10, 2, char.shirt);
    px(3, 15, 2, 1, "#34424f");
    px(11, 15, 2, 1, "#34424f");
    px(6, 14, 1, 2, line);
    px(9, 14, 1, 2, line);

    if (char.vibe === "cap") {
      px(4, 1, 8, 2, char.accent);
      px(3, 3, 10, 1, char.accent);
      px(4, 2, 2, 1, "#d6d6d6");
      px(8, 2, 1, 1, "#8fb3d8");
    } else if (char.vibe === "glasses") {
      px(5, 6, 2, 2, char.accent);
      px(9, 6, 2, 2, char.accent);
      px(7, 7, 2, 1, char.accent);
      px(3, 10, 2, 2, char.hair);
      px(11, 10, 2, 2, char.hair);
      px(9, 5, 1, 1, "#f7f7ff");
    } else if (char.vibe === "bun") {
      px(3, 8, 2, 3, char.hair);
      px(12, 7, 1, 2, char.hair);
      px(12, 8, 1, 1, "#cfa3ff");
    } else if (char.vibe === "long" || char.vibe === "waves") {
      px(3, 8, 2, 6, char.hair);
      px(11, 8, 2, 6, char.hair);
      px(2, 11, 1, 3, char.hair);
      px(13, 11, 1, 3, char.hair);
      if (char.vibe === "waves") {
        px(2, 12, 1, 1, "#c7956a");
        px(13, 12, 1, 1, "#c7956a");
      }
      if (char.vibe === "long") {
        px(7, 11, 2, 1, "#121416");
      }
    }

    px(4, 5, 1, 2, "#f6dbc8");
    px(11, 5, 1, 2, "#f6dbc8");
    // Larger eyes + tiny highlights for a cuter expression.
    px(6, 6, 2, 2, line);
    px(9, 6, 2, 2, line);
    px(6, 6, 1, 1, "#f7f7ff");
    px(9, 6, 1, 1, "#f7f7ff");
    // Blush + small smile.
    px(5, 9, 1, 1, "#e89e9a");
    px(10, 9, 1, 1, "#e89e9a");
    px(7, 9, 2, 1, "#f9efe6");
    px(7, 10, 2, 1, "#b86b67");
    px(5, 12, 1, 1, char.accent);
    px(10, 12, 1, 1, char.accent);
    px(3, 3, 1, 1, line);
    px(12, 3, 1, 1, line);
  }

  function previewDataUrl(char) {
    const c = document.createElement("canvas");
    c.width = 96;
    c.height = 96;
    const cctx = c.getContext("2d");
    cctx.imageSmoothingEnabled = false;
    cctx.fillStyle = "#173b56";
    cctx.fillRect(0, 0, c.width, c.height);
    drawPixelPortrait(char, cctx, 0, 0, 96);
    return c.toDataURL("image/png");
  }

  function renderCharacterMenu() {
    gridEl.innerHTML = "";
    for (const char of characters) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "character-card";
      if (char.id === state.selectedId) card.classList.add("selected");

      const img = document.createElement("img");
      img.className = "character-preview";
      img.alt = `${char.name} pixel portrait`;
      img.src = previewDataUrl(char);

      const label = document.createElement("div");
      label.className = "character-name";
      label.textContent = char.name;

      card.append(img, label);
      card.addEventListener("click", () => {
        state.selectedId = char.id;
        renderCharacterMenu();
      });

      gridEl.appendChild(card);
    }
  }

  function randomSpawn(margin = 30) {
    return { x: rand(margin, WORLD_W - margin), y: rand(margin, WORLD_H - margin) };
  }

  function spawnBurger() {
    if (state.burgers.length >= 8) return;
    const p = randomSpawn(60);
    state.burgers.push({ ...p, r: 13, bob: rand(0, Math.PI * 2) });
  }

  function spawnHazard() {
    if (state.hazards.length >= 7) return;
    const p = randomSpawn(80);
    state.hazards.push({ ...p, r: 18, timer: 5.2, primed: 0.7, active: false, pulse: rand(0, 20) });
  }

  function startGame() {
    state.mode = "playing";
    state.score = 0;
    state.health = 3;
    state.timeLeft = 60;
    state.burgers = [];
    state.hazards = [];
    state.spawnBurgerCd = 0.3;
    state.spawnHazardCd = 1.5;
    state.flash = 0;
    state.quoteText = "";
    state.quoteTimer = 0;

    const char = selectedCharacter();
    state.player = {
      x: WORLD_W * 0.5,
      y: WORLD_H * 0.52,
      vx: 0,
      vy: 0,
      r: 20,
      speed: 150,
      invuln: 0,
      char
    };

    menuEl.classList.remove("active");
    hudEl.classList.remove("hidden");
    gameOverEl.classList.add("hidden");

    runnerEl.textContent = char.name;
    updateHud();
  }

  function endGame() {
    state.mode = "gameOver";
    const wonByScore = state.score >= 18;
    const wonBySurvival = state.health > 0 && state.timeLeft <= 0;
    const won = wonByScore || wonBySurvival;
    gameOverTitleEl.textContent = won ? "Kitchen Hero" : "Shift Over";
    gameOverTextEl.textContent = `${selectedCharacter().name} collected ${state.score} burgers.`;
    gameOverEl.classList.remove("hidden");
  }

  function updateHud() {
    scoreEl.textContent = String(state.score);
    healthEl.textContent = String(state.health);
    timeEl.textContent = String(Math.ceil(Math.max(0, state.timeLeft)));
  }

  function triggerQuote(eventType) {
    const char = selectedCharacter();
    const text = quotes[eventType]?.[char.id] || "";
    state.quoteText = text;
    state.quoteTimer = text ? 3 : 0;
  }

  function update(dt) {
    if (state.mode !== "playing") return;

    const p = state.player;
    const xAxis = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    const yAxis = (input.down ? 1 : 0) - (input.up ? 1 : 0);

    const speedMul = input.sprint ? 1.55 : 1;
    p.vx = xAxis * p.speed * speedMul;
    p.vy = yAxis * p.speed * speedMul;

    p.x += p.vx * dt;
    p.y += p.vy * dt;

    p.x = clamp(p.x, p.r, WORLD_W - p.r);
    p.y = clamp(p.y, p.r + 14, WORLD_H - p.r);

    p.invuln = Math.max(0, p.invuln - dt);

    state.timeLeft -= dt;
    if (state.timeLeft <= 0) {
      state.timeLeft = 0;
      endGame();
      return;
    }

    state.spawnBurgerCd -= dt;
    if (state.spawnBurgerCd <= 0) {
      spawnBurger();
      state.spawnBurgerCd = rand(0.5, 1.2);
    }

    state.spawnHazardCd -= dt;
    if (state.spawnHazardCd <= 0) {
      spawnHazard();
      state.spawnHazardCd = rand(1.0, 2.5);
    }

    for (const b of state.burgers) b.bob += dt * 4;

    for (const h of state.hazards) {
      h.timer -= dt;
      if (!h.active && h.primed > 0) h.primed -= dt;
      if (!h.active && h.primed <= 0) h.active = true;
      h.pulse += dt * 10;

      if (h.active && p.invuln <= 0) {
        const rr = (h.r + p.r - 3) ** 2;
        if (distSq(h, p) <= rr) {
          state.health -= 1;
          p.invuln = 1.2;
          state.flash = 0.2;
          triggerQuote("hazard");
          if (state.health <= 0) {
            state.health = 0;
            endGame();
            return;
          }
        }
      }
    }

    state.hazards = state.hazards.filter((h) => h.timer > 0);

    const keptBurgers = [];
    for (const b of state.burgers) {
      const rr = (b.r + p.r - 7) ** 2;
      if (distSq(b, p) <= rr) {
        state.score += 1;
        triggerQuote("burger");
      } else {
        keptBurgers.push(b);
      }
    }
    state.burgers = keptBurgers;

    if (state.score >= 25) {
      endGame();
      return;
    }

    state.flash = Math.max(0, state.flash - dt);
    state.quoteTimer = Math.max(0, state.quoteTimer - dt);
    if (state.quoteTimer <= 0) state.quoteText = "";
    updateHud();
  }

  function drawCheckeredFloor() {
    for (let y = 0; y < WORLD_H; y += TILE) {
      for (let x = 0; x < WORLD_W; x += TILE) {
        const odd = ((x / TILE) + (y / TILE)) % 2 === 0;
        ctx.fillStyle = odd ? "#f1f1f1" : "#171717";
        ctx.fillRect(x, y, TILE, TILE);
      }
    }

    for (let x = 0; x < WORLD_W; x += TILE * 2) {
      ctx.fillStyle = "rgba(255, 255, 255, 0.06)";
      ctx.fillRect(x, 0, TILE, WORLD_H);
    }

    ctx.fillStyle = "rgba(0, 0, 0, 0.82)";
    ctx.fillRect(0, 0, WORLD_W, 44);
    ctx.fillStyle = "#f2f2f2";
    ctx.font = "bold 20px Courier New";
    ctx.fillText("AI LAND DINER", 18, 30);
  }

  function drawBurger(b) {
    const wobble = Math.sin(b.bob) * 2;
    ctx.save();
    ctx.translate(b.x, b.y + wobble);

    ctx.fillStyle = "#d98941";
    ctx.fillRect(-14, -9, 28, 7);
    ctx.fillStyle = "#4f2d1d";
    ctx.fillRect(-12, -2, 24, 6);
    ctx.fillStyle = "#4d9e35";
    ctx.fillRect(-12, -4, 24, 2);
    ctx.fillStyle = "#efb56d";
    ctx.fillRect(-14, 4, 28, 8);

    ctx.restore();
  }

  function drawHazard(h) {
    ctx.save();
    ctx.translate(h.x, h.y);

    if (!h.active) {
      const pulse = 10 + Math.sin(h.pulse) * 4;
      ctx.strokeStyle = "#ff5a36";
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, pulse, 0, Math.PI * 2);
      ctx.stroke();
    }

    ctx.fillStyle = h.active ? "#4a4a4a" : "#6a6a6a";
    ctx.fillRect(-11, -11, 22, 22);

    if (h.active) {
      ctx.fillStyle = "#ff8f00";
      ctx.beginPath();
      ctx.moveTo(-8, -11);
      ctx.lineTo(-1, -24);
      ctx.lineTo(4, -11);
      ctx.fill();

      ctx.fillStyle = "#ff2900";
      ctx.beginPath();
      ctx.moveTo(-2, -11);
      ctx.lineTo(4, -27);
      ctx.lineTo(10, -11);
      ctx.fill();
    }

    ctx.restore();
  }

  function drawPlayer() {
    const p = state.player;
    if (!p) return;

    if (p.invuln > 0 && Math.floor(p.invuln * 12) % 2 === 0) return;

    const movement = Math.abs(p.vx) + Math.abs(p.vy);
    const bob = Math.sin(performance.now() / 120) * (movement > 2 ? 2.6 : 1.4);
    drawPixelPortrait(p.char, ctx, p.x - 28, p.y - 42 + bob, 56);

    if (Math.abs(p.vx) + Math.abs(p.vy) > 6) {
      ctx.fillStyle = "rgba(255,255,255,0.5)";
      ctx.fillRect(p.x - 9, p.y + 17, 6, 4);
      ctx.fillRect(p.x + 3, p.y + 17, 6, 4);
    }
  }

  function draw() {
    ctx.clearRect(0, 0, WORLD_W, WORLD_H);
    drawCheckeredFloor();

    for (const b of state.burgers) drawBurger(b);
    for (const h of state.hazards) drawHazard(h);
    drawPlayer();

    if (state.flash > 0) {
      ctx.fillStyle = "rgba(255, 80, 0, 0.25)";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
    }

    if (state.mode === "playing" && state.quoteText) {
      const padX = 18;
      const boxW = 370;
      const boxH = 40;
      const bx = (WORLD_W - boxW) * 0.5;
      const by = 56;
      ctx.fillStyle = "rgba(0, 0, 0, 0.8)";
      ctx.fillRect(bx, by, boxW, boxH);
      ctx.strokeStyle = "#f1f1f1";
      ctx.lineWidth = 2;
      ctx.strokeRect(bx, by, boxW, boxH);
      ctx.fillStyle = "#ffe37c";
      ctx.font = "bold 20px Courier New";
      ctx.fillText(state.quoteText, bx + padX, by + 27);
    }

    if (state.mode === "menu") {
      ctx.fillStyle = "rgba(0,0,0,0.6)";
      ctx.fillRect(0, 0, WORLD_W, WORLD_H);
      ctx.fillStyle = "#f9e6af";
      ctx.font = "bold 42px Courier New";
      ctx.fillText("PATTY TEAM", WORLD_W * 0.31, WORLD_H * 0.49);
      ctx.font = "18px Courier New";
      ctx.fillText("Select your runner above", WORLD_W * 0.35, WORLD_H * 0.56);
    }
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      canvas.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }

  function keyChange(e, isDown) {
    const code = e.code || "";
    const key = (e.key || "").toLowerCase();
    if (code === "ArrowUp" || code === "KeyW" || key === "arrowup" || key === "w") input.up = isDown;
    if (code === "ArrowDown" || code === "KeyS" || key === "arrowdown" || key === "s") input.down = isDown;
    if (code === "ArrowLeft" || code === "KeyA" || key === "arrowleft" || key === "a") input.left = isDown;
    if (code === "ArrowRight" || code === "KeyD" || key === "arrowright" || key === "d") input.right = isDown;
    if (code === "ShiftLeft" || code === "ShiftRight" || key === "shift") input.sprint = isDown;
  }

  window.addEventListener("keydown", (e) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) {
      e.preventDefault();
    }

    keyChange(e, true);

    if (e.code === "KeyF") {
      e.preventDefault();
      toggleFullscreen();
    }
  });

  window.addEventListener("keyup", (e) => {
    keyChange(e, false);
  });

  window.addEventListener("blur", () => {
    input.up = false;
    input.down = false;
    input.left = false;
    input.right = false;
    input.sprint = false;
  });

  startBtn.addEventListener("click", () => {
    startGame();
  });

  restartBtn.addEventListener("click", () => {
    startGame();
  });

  let lastTs = performance.now();
  let rafId = null;

  function frame(ts) {
    const dt = clamp((ts - lastTs) / 1000, 0, 0.05);
    lastTs = ts;
    update(dt);
    draw();
    rafId = requestAnimationFrame(frame);
  }

  function resetLoopClock() {
    lastTs = performance.now();
  }

  function visibleEntities(list, maxCount = 10) {
    return list.slice(0, maxCount).map((e) => ({
      x: Number(e.x.toFixed(1)),
      y: Number(e.y.toFixed(1)),
      r: Number(e.r.toFixed(1)),
      ...(typeof e.active === "boolean" ? { active: e.active } : {})
    }));
  }

  window.render_game_to_text = () => {
    const p = state.player || { x: 0, y: 0, vx: 0, vy: 0, r: 0, invuln: 0 };
    const payload = {
      coordinateSystem: "origin=(0,0) top-left; +x right; +y down; units are canvas pixels",
      mode: state.mode,
      selectedCharacter: selectedCharacter().name,
      player: {
        x: Number(p.x.toFixed(1)),
        y: Number(p.y.toFixed(1)),
        vx: Number(p.vx.toFixed(1)),
        vy: Number(p.vy.toFixed(1)),
        r: Number(p.r.toFixed(1)),
        invulnerableSeconds: Number((p.invuln || 0).toFixed(2))
      },
      burgersVisible: state.burgers.length,
      burgers: visibleEntities(state.burgers),
      flamingTrashCansVisible: state.hazards.length,
      flamingTrashCans: visibleEntities(state.hazards),
      score: state.score,
      health: state.health,
      timeLeftSeconds: Number(state.timeLeft.toFixed(2)),
      popupQuote: state.quoteText,
      popupQuoteSecondsLeft: Number(state.quoteTimer.toFixed(2)),
      controls: "WASD/Arrows move, Shift sprint, F fullscreen"
    };
    return JSON.stringify(payload);
  };

  window.advanceTime = (ms) => {
    const steps = Math.max(1, Math.round(ms / (1000 / 60)));
    const dt = (ms / 1000) / steps;
    for (let i = 0; i < steps; i += 1) update(dt);
    draw();
  };

  function boot() {
    renderCharacterMenu();
    draw();
    resetLoopClock();
    if (rafId) cancelAnimationFrame(rafId);
    rafId = requestAnimationFrame(frame);
  }

  boot();
})();
