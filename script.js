/* =========================================================
   cutie's big day — candles, wishes, confetti, and a tiny
   music box. Everything is generated in the browser; no
   external images, audio, or libraries.
   ========================================================= */

(() => {
  "use strict";

  const root = document.documentElement;
  root.classList.add("js-ready");

  const letterSection = document.getElementById("letter");
  const photoSection = document.getElementById("memories");
  if (letterSection && photoSection) {
    letterSection.before(photoSection);
  }

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");

  /* -------------------------------------------------------
     A name from the URL, if there is one: ?name=Ava
     ------------------------------------------------------- */
  const params = new URLSearchParams(window.location.search);
  const requestedName = (params.get("name") || "").replace(/\s+/g, " ").trim().slice(0, 28);

  if (requestedName) {
    document.querySelectorAll(".js-name").forEach((el) => {
      el.textContent = requestedName;
    });
    document.title = `Happy Birthday, ${requestedName}! 🎂`;
    const description = document.querySelector('meta[name="description"]');
    if (description) {
      description.setAttribute(
        "content",
        `A tiny, confetti-filled birthday corner of the internet, made just for ${requestedName}.`
      );
    }
    const socialTitle = document.querySelector('meta[property="og:title"]');
    if (socialTitle) socialTitle.setAttribute("content", `Happy Birthday, ${requestedName}! 🎂`);
  }

  const yearEl = document.getElementById("year");
  if (yearEl) yearEl.textContent = String(new Date().getFullYear());

  /* -------------------------------------------------------
     Age counter
     Change BIRTH_DATE to the real birth date.
     Format: "YYYY-MM-DD".
     ------------------------------------------------------- */
  const BIRTH_DATE = "2006-06-04";

  const ageNumber = document.getElementById("age-count-number");
  const ageUnit = document.getElementById("age-count-unit");
  const ageSince = document.getElementById("age-count-since");

  const birthMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(BIRTH_DATE);
  const birthDate = (() => {
    if (!birthMatch) return null;
    const [, year, month, day] = birthMatch;
    const date = new Date(Number(year), Number(month) - 1, Number(day));
    const isValid =
      date.getFullYear() === Number(year) &&
      date.getMonth() === Number(month) - 1 &&
      date.getDate() === Number(day);
    return isValid ? date : null;
  })();

  function ageInYears() {
    if (!birthDate) return null;
    const now = new Date();
    let years = now.getFullYear() - birthDate.getFullYear();
    const monthDelta = now.getMonth() - birthDate.getMonth();
    if (monthDelta < 0 || (monthDelta === 0 && now.getDate() < birthDate.getDate())) {
      years -= 1;
    }
    return Math.max(0, years);
  }

  function daysAlive() {
    if (!birthDate) return null;
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const start = new Date(birthDate.getFullYear(), birthDate.getMonth(), birthDate.getDate());
    const elapsed = Math.round((today - start) / 86400000);
    return Math.max(0, elapsed + 1);
  }

  let ageYears = ageInYears();
  let ageDays = daysAlive();

  if (ageNumber && ageYears === null) {
    // A typo in BIRTH_DATE shouldn't leave an em dash on the page.
    ageNumber.textContent = "∞";
    if (ageUnit) ageUnit.textContent = "years";
    if (ageSince) ageSince.textContent = "every day counts.";
  } else if (ageNumber) {
    const numberFormatter = new Intl.NumberFormat();
    const birthLabel = new Intl.DateTimeFormat(undefined, {
      day: "numeric",
      month: "long",
      year: "numeric",
    }).format(birthDate);

    const renderUnit = () => {
      if (ageUnit) ageUnit.textContent = ageYears === 1 ? "year" : "years";
    };

    const renderSummary = () => {
      if (!ageSince) return;
      const dayWord = ageDays === 1 ? "day" : "days";
      ageSince.textContent = `${numberFormatter.format(ageDays)} ${dayWord} of you — since ${birthLabel}.`;
    };

    const renderAge = () => {
      ageNumber.textContent = numberFormatter.format(ageYears);
      renderUnit();
      renderSummary();
    };

    renderAge();

    const countUp = () => {
      if (reducedMotion.matches) return;
      const target = ageYears;
      const duration = 1200;
      const startedAt = performance.now();

      const tick = (now) => {
        const progress = Math.min((now - startedAt) / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        ageNumber.textContent = numberFormatter.format(Math.round(target * eased));
        if (progress < 1) requestAnimationFrame(tick);
      };

      requestAnimationFrame(tick);
    };

    const ageCard = document.getElementById("age-count-card");
    if (ageCard && "IntersectionObserver" in window && !reducedMotion.matches) {
      const ageObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            ageObserver.unobserve(entry.target);
            countUp();
          });
        },
        { threshold: 0.4 }
      );
      ageObserver.observe(ageCard);
    }

    const refreshAge = () => {
      if (document.visibilityState !== "visible") return;
      const nextYears = ageInYears();
      const nextDays = daysAlive();
      if (nextYears === null || nextDays === null) return;
      if (nextYears === ageYears && nextDays === ageDays) return;
      ageYears = nextYears;
      ageDays = nextDays;
      renderAge();
    };

    document.addEventListener("visibilitychange", refreshAge);
    window.addEventListener("focus", refreshAge);
  }

  /* -------------------------------------------------------
     Reveal-on-scroll
     ------------------------------------------------------- */
  document
    .querySelectorAll(".section-head, .balloon-garden, .wish-board, .finale-card, .gift-surprise")
    .forEach((el) => el.classList.add("reveal"));

  const revealEls = Array.from(document.querySelectorAll(".reveal"));

  if ("IntersectionObserver" in window && !reducedMotion.matches) {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -36px 0px" }
    );

    revealEls.forEach((el, index) => {
      el.style.transitionDelay = `${Math.min(index * 55, 220)}ms`;
      observer.observe(el);
    });
  } else {
    revealEls.forEach((el) => el.classList.add("in-view"));
  }

  /* -------------------------------------------------------
     Confetti
     ------------------------------------------------------- */
  const canvas = document.getElementById("confetti");
  const canvasCtx = canvas ? canvas.getContext("2d") : null;
  const confettiPalette = ["#FF6F91", "#FF9DB8", "#FFD66B", "#B79CED", "#9FE3D2", "#FFB38A", "#FFF9F1"];
  let particles = [];
  let confettiFrame = null;
  let pixelRatio = Math.min(window.devicePixelRatio || 1, 2);

  function sizeCanvas() {
    if (!canvas || !canvasCtx) return;
    pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(window.innerWidth * pixelRatio);
    canvas.height = Math.floor(window.innerHeight * pixelRatio);
    canvas.style.width = `${window.innerWidth}px`;
    canvas.style.height = `${window.innerHeight}px`;
    canvasCtx.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
  }

  sizeCanvas();
  window.addEventListener("resize", sizeCanvas);

  function addParticles(x, y, count, options = {}) {
    const colors = options.colors || confettiPalette;
    const spread = options.spread === undefined ? Math.PI * 2 : options.spread;
    const angle = options.angle === undefined ? 0 : options.angle;
    const speed = options.speed === undefined ? 9 : options.speed;
    const lift = options.lift === undefined ? 2 : options.lift;
    const gravity = options.gravity === undefined ? 0.24 : options.gravity;

    for (let i = 0; i < count; i += 1) {
      const direction = angle + (Math.random() - 0.5) * spread;
      const velocity = speed * (0.35 + Math.random() * 0.9);
      const round = Math.random() < 0.24;

      particles.push({
        x,
        y,
        vx: Math.cos(direction) * velocity,
        vy: Math.sin(direction) * velocity - lift,
        size: 4 + Math.random() * 7,
        width: 4 + Math.random() * 6,
        height: 6 + Math.random() * 8,
        color: colors[(Math.random() * colors.length) | 0],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.32,
        gravity,
        drag: 0.985,
        life: 0,
        ttl: 80 + Math.random() * 70,
        shape: round ? "circle" : "rect",
      });
    }

    if (!confettiFrame) confettiFrame = requestAnimationFrame(drawConfetti);
  }

  function drawConfetti() {
    if (!canvasCtx) return;

    canvasCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);

    for (let i = particles.length - 1; i >= 0; i -= 1) {
      const p = particles[i];
      p.life += 1;
      p.vx *= p.drag;
      p.vy = p.vy * p.drag + p.gravity;
      p.x += p.vx;
      p.y += p.vy;
      p.rotation += p.spin;

      const fadeStart = p.ttl * 0.62;
      const fade = p.life < fadeStart ? 1 : Math.max(0, 1 - (p.life - fadeStart) / (p.ttl - fadeStart));

      canvasCtx.save();
      canvasCtx.globalAlpha = fade;
      canvasCtx.translate(p.x, p.y);
      canvasCtx.rotate(p.rotation);
      canvasCtx.fillStyle = p.color;

      if (p.shape === "circle") {
        canvasCtx.beginPath();
        canvasCtx.arc(0, 0, p.size * 0.58, 0, Math.PI * 2);
        canvasCtx.fill();
      } else {
        canvasCtx.fillRect(-p.width / 2, -p.height / 2, p.width, p.height);
      }

      canvasCtx.restore();

      if (p.life > p.ttl || p.y > window.innerHeight + 50) {
        particles.splice(i, 1);
      }
    }

    if (particles.length) {
      confettiFrame = requestAnimationFrame(drawConfetti);
    } else {
      canvasCtx.clearRect(0, 0, window.innerWidth, window.innerHeight);
      confettiFrame = null;
    }
  }

  function burstAt(element, count = 60, options = {}) {
    if (!canvasCtx || !element || reducedMotion.matches) return;
    const rect = element.getBoundingClientRect();
    addParticles(rect.left + rect.width / 2, rect.top + rect.height / 2, count, options);
  }

  function rainConfetti(count = 100) {
    if (!canvasCtx || reducedMotion.matches) return;

    for (let i = 0; i < count; i += 1) {
      const round = Math.random() < 0.24;
      particles.push({
        x: Math.random() * window.innerWidth,
        y: -20 - Math.random() * window.innerHeight * 0.5,
        vx: (Math.random() - 0.5) * 2.4,
        vy: 2 + Math.random() * 4,
        size: 4 + Math.random() * 7,
        width: 4 + Math.random() * 6,
        height: 6 + Math.random() * 8,
        color: confettiPalette[(Math.random() * confettiPalette.length) | 0],
        rotation: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.25,
        gravity: 0.07,
        drag: 0.998,
        life: 0,
        ttl: 300 + Math.random() * 130,
        shape: round ? "circle" : "rect",
      });
    }

    if (!confettiFrame) confettiFrame = requestAnimationFrame(drawConfetti);
  }

  /* -------------------------------------------------------
     Tiny web-audio music box + sound effects
     ------------------------------------------------------- */
  let audioCtx = null;
  let musicOn = false;
  let musicBus = null;
  let musicTimer = null;

  // Optional: drop the requested "HBD Kmeng Toch" track into the folder as
  // music.mp3 to use it instead of the generated music-box melody. Only use
  // audio you have the right to share. If the file is absent, the generated
  // melody takes over.
  const backgroundSongUrl = "music.mp3";
  let backgroundSong = null;
  let usingBackgroundSong = false;
  let songUnavailable = false;

  const notes = {
    G4: 392.0,
    A4: 440.0,
    B4: 493.88,
    C5: 523.25,
    D5: 587.33,
    E5: 659.25,
    F5: 698.46,
    G5: 783.99,
  };

  // "Happy Birthday to You" — the melody is in the public domain.
  const melody = [
    ["G4", 0.5], ["G4", 0.5], ["A4", 1], ["G4", 1], ["C5", 1], ["B4", 2],
    ["G4", 0.5], ["G4", 0.5], ["A4", 1], ["G4", 1], ["D5", 1], ["C5", 2],
    ["G4", 0.5], ["G4", 0.5], ["G5", 1], ["E5", 1], ["C5", 1], ["B4", 1], ["A4", 2],
    ["F5", 0.5], ["F5", 0.5], ["E5", 1], ["C5", 1], ["D5", 1], ["C5", 2],
  ];

  function getAudioContext() {
    if (!audioCtx) {
      const AudioContextClass = window.AudioContext || window["webkitAudioContext"];
      if (!AudioContextClass) return null;
      audioCtx = new AudioContextClass();
    }
    return audioCtx;
  }

  function tone(frequency, when, duration, options = {}) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const destination = options.destination || ctx.destination;
    const peak = options.peak === undefined ? 0.06 : options.peak;
    const type = options.type || "triangle";
    const attack = options.attack === undefined ? 0.012 : options.attack;
    const overtone = options.overtone === undefined ? 0 : options.overtone;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, when);
    gain.gain.exponentialRampToValueAtTime(peak, when + attack);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    const oscillator = ctx.createOscillator();
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, when);
    oscillator.connect(gain);
    gain.connect(destination);
    oscillator.start(when);
    oscillator.stop(when + duration + 0.03);

    if (overtone > 0) {
      const shimmerGain = ctx.createGain();
      shimmerGain.gain.setValueAtTime(0.0001, when);
      shimmerGain.gain.exponentialRampToValueAtTime(peak * overtone, when + attack);
      shimmerGain.gain.exponentialRampToValueAtTime(0.0001, when + duration * 0.78);

      const shimmer = ctx.createOscillator();
      shimmer.type = "sine";
      shimmer.frequency.setValueAtTime(frequency * 2, when);
      shimmer.connect(shimmerGain);
      shimmerGain.connect(destination);
      shimmer.start(when);
      shimmer.stop(when + duration + 0.03);
    }
  }

  function noise(when, duration, options = {}) {
    const ctx = getAudioContext();
    if (!ctx) return;

    const length = Math.max(1, Math.ceil(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < length; i += 1) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / length);
    }

    const source = ctx.createBufferSource();
    source.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = options.filterType || "bandpass";
    filter.frequency.setValueAtTime(options.frequency || 1200, when);
    filter.Q.value = options.q === undefined ? 0.8 : options.q;
    if (options.sweepTo) {
      filter.frequency.exponentialRampToValueAtTime(options.sweepTo, when + duration);
    }

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(options.peak === undefined ? 0.12 : options.peak, when);
    gain.gain.exponentialRampToValueAtTime(0.0001, when + duration);

    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(when);
    source.stop(when + duration + 0.02);
  }

  function sfxWhoosh() {
    if (!musicOn) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.001;
    noise(now, 0.32, { filterType: "lowpass", frequency: 1700, q: 0.6, peak: 0.1, sweepTo: 220 });
  }

  function sfxPop() {
    if (!musicOn) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.001;
    noise(now, 0.08, { frequency: 1100, q: 0.7, peak: 0.16, sweepTo: 260 });
    tone(620, now, 0.1, { type: "sine", peak: 0.045, overtone: 0 });
  }

  function sfxSparkle() {
    if (!musicOn) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.001;
    [1174.66, 1567.98, 2093.0].forEach((frequency, index) => {
      tone(frequency, now + index * 0.07, 0.5, { type: "sine", peak: 0.03, overtone: 0.2 });
    });
  }

  function sfxDing() {
    if (!musicOn) return;
    const ctx = getAudioContext();
    if (!ctx) return;
    const now = ctx.currentTime + 0.001;
    tone(880, now, 0.65, { type: "sine", peak: 0.045, overtone: 0.4 });
    tone(1318.51, now + 0.09, 0.9, { type: "sine", peak: 0.035, overtone: 0.3 });
  }

  function scheduleMelody(startAt, bus) {
    const beat = 60 / 108;
    let time = startAt;

    melody.forEach(([name, beats]) => {
      const duration = beats * beat;
      tone(notes[name], time, Math.max(0.4, duration * 1.22), {
        type: "triangle",
        peak: 0.042,
        attack: 0.008,
        overtone: 0.35,
        destination: bus,
      });
      time += duration;
    });

    const total = time - startAt;
    clearTimeout(musicTimer);
    musicTimer = window.setTimeout(() => {
      if (!musicOn || musicBus !== bus) return;
      startMelody();
    }, (total + 1.6) * 1000);
  }

  function stopMelody() {
    clearTimeout(musicTimer);
    musicTimer = null;
    if (musicBus) {
      try {
        musicBus.disconnect();
      } catch (error) {
        /* the bus may already be disconnected */
      }
      musicBus = null;
    }
  }

  function startMelody() {
    const ctx = getAudioContext();
    if (!ctx) return;
    stopMelody();
    usingBackgroundSong = false;
    musicBus = ctx.createGain();
    musicBus.gain.value = 1;
    musicBus.connect(ctx.destination);
    scheduleMelody(ctx.currentTime + 0.2, musicBus);
  }

  function getBackgroundSong() {
    if (!backgroundSong) {
      backgroundSong = new Audio(backgroundSongUrl);
      backgroundSong.loop = true;
      backgroundSong.preload = "auto";
      backgroundSong.volume = 0.48;
    }
    return backgroundSong;
  }

  async function startBackgroundSong() {
    if (songUnavailable) return "unavailable";

    const song = getBackgroundSong();
    try {
      song.currentTime = 0;
      await song.play();
      usingBackgroundSong = true;
      return "playing";
    } catch (error) {
      // Autoplay policy: the file may be fine, but it needs a real gesture.
      if (error && error.name === "NotAllowedError") return "blocked";
      songUnavailable = true;
      return "unavailable";
    }
  }

  function stopBackgroundSong(reset = true) {
    if (backgroundSong) {
      backgroundSong.pause();
      if (reset) {
        try {
          backgroundSong.currentTime = 0;
        } catch (error) {
          /* some browsers dislike seeking before metadata is available */
        }
      }
    }
    usingBackgroundSong = false;
  }

  function stopMusic() {
    stopMelody();
    stopBackgroundSong();
  }

  const soundToggle = document.getElementById("sound-toggle");
  const soundIcon = soundToggle ? soundToggle.querySelector(".sound-icon") : null;
  const soundLabel = soundToggle ? soundToggle.querySelector(".sound-label") : null;

  async function setMusic(on) {
    musicOn = on;

    if (soundToggle) {
      soundToggle.classList.remove("is-waiting");
      soundToggle.setAttribute("aria-pressed", String(on));
      soundToggle.setAttribute("aria-label", on ? "Turn music off" : "Turn music on");
    }
    if (soundLabel) soundLabel.textContent = on ? "music on" : "music off";
    if (soundIcon) soundIcon.textContent = on ? "🔊" : "🔈";

    if (!on) {
      stopMusic();
      return;
    }

    const ctx = getAudioContext();
    if (!ctx) {
      musicOn = false;
      if (soundToggle) {
        soundToggle.setAttribute("aria-pressed", "false");
        soundToggle.setAttribute("aria-label", "Turn music on");
      }
      if (soundLabel) soundLabel.textContent = "no audio";
      if (soundIcon) soundIcon.textContent = "🔈";
      return;
    }

    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (error) {
        /* if the browser refuses, the page still works silently */
      }
    }

    if (!musicOn) return;

    const songState = await startBackgroundSong();
    if (!musicOn) {
      if (songState === "playing") stopBackgroundSong();
      return;
    }

    if (songState !== "playing") startMelody();
    sfxSparkle();
  }

  /* -------------------------------------------------------
     Best-effort autoplay, then first-gesture fallback
     ------------------------------------------------------- */
  let autoMusicArmed = false;
  let autoMusicAttempted = false;
  const autoMusicEvents = ["pointerdown", "keydown", "touchstart"];

  function disarmAutoMusic() {
    if (!autoMusicArmed) return;
    autoMusicArmed = false;
    autoMusicEvents.forEach((type) => {
      window.removeEventListener(type, handleAutoMusicGesture, true);
    });
  }

  function handleAutoMusicGesture(event) {
    const target = event.target;
    if (target instanceof Element && target.closest("#sound-toggle")) {
      return; // let the actual button click handle its own toggle
    }

    disarmAutoMusic();
    if (!musicOn) setMusic(true);
  }

  function armAutoMusic() {
    if (autoMusicArmed) return;
    autoMusicArmed = true;
    autoMusicEvents.forEach((type) => {
      window.addEventListener(type, handleAutoMusicGesture, {
        capture: true,
        passive: type !== "keydown",
        once: true,
      });
    });
  }

  async function attemptAutoMusic() {
    if (autoMusicAttempted || musicOn) return;
    autoMusicAttempted = true;

    const songState = await startBackgroundSong();

    if (songState === "playing") {
      musicOn = true;
      if (soundToggle) {
        soundToggle.classList.remove("is-waiting");
        soundToggle.setAttribute("aria-pressed", "true");
        soundToggle.setAttribute("aria-label", "Turn music off");
      }
      if (soundLabel) soundLabel.textContent = "music on";
      if (soundIcon) soundIcon.textContent = "🔊";
      return;
    }

    // Browsers usually refuse audible autoplay. Arm the first real gesture
    // and make the toggle visibly inviting in the meantime.
    if (soundToggle) {
      soundToggle.classList.add("is-waiting");
      soundToggle.setAttribute("aria-pressed", "false");
      soundToggle.setAttribute("aria-label", "Tap anywhere to start the music");
    }
    if (soundLabel) soundLabel.textContent = "tap for music";
    if (soundIcon) soundIcon.textContent = "♪";
    armAutoMusic();
  }

  if (soundToggle) {
    soundToggle.addEventListener("click", () => {
      disarmAutoMusic();
      setMusic(!musicOn);
    });
  }

  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stopMelody();
      if (backgroundSong) backgroundSong.pause();
    } else if (musicOn) {
      if (usingBackgroundSong && backgroundSong) {
        backgroundSong.play().catch(() => {
          stopBackgroundSong(false);
          startMelody();
        });
      } else {
        startMelody();
      }
    }
  });

  /* -------------------------------------------------------
     Candles
     ------------------------------------------------------- */
  const candles = Array.from(document.querySelectorAll(".candle"));
  const cakeCard = document.getElementById("cake-card");
  const cakeStatus = document.getElementById("cake-status");
  const cakeTip = document.getElementById("cake-tip");
  const blowBtn = document.getElementById("blow-btn");
  const micBtn = document.getElementById("mic-btn");
  const wishBtn = document.getElementById("wish-btn");

  const micSupported = Boolean(
    micBtn &&
      navigator.mediaDevices &&
      navigator.mediaDevices.getUserMedia &&
      (window.AudioContext || window["webkitAudioContext"])
  );

  if (micBtn && !micSupported) micBtn.hidden = true;

  let micActive = false;
  let micStream = null;
  let micFrame = null;
  let micAnalyser = null;

  function candleCount() {
    return candles.filter((candle) => !candle.classList.contains("out")).length;
  }

  function candleLabel(candle) {
    const index = candles.indexOf(candle) + 1;
    return `Blow out candle ${index}`;
  }

  function completeWish() {
    if (!cakeCard) return;

    stopMic();
    cakeCard.classList.add("is-wished");
    if (cakeStatus) {
      cakeStatus.textContent = "Wish sent! ✨ The universe is on it.";
      cakeStatus.classList.add("is-magic");
    }
    if (blowBtn) {
      blowBtn.innerHTML = 'Light them again <span aria-hidden="true">🕯️</span>';
    }
    if (micBtn) micBtn.hidden = true;
    if (cakeTip) cakeTip.textContent = "wish made — light them again to do it twice";

    sfxSparkle();

    if (!reducedMotion.matches) {
      burstAt(cakeCard, 90, {
        speed: 11,
        spread: Math.PI * 1.25,
        angle: -Math.PI / 2,
        lift: 4,
      });
      window.setTimeout(() => {
        burstAt(cakeCard, 65, {
          speed: 9,
          spread: Math.PI * 1.5,
          angle: -Math.PI / 2,
          colors: ["#FFD66B", "#FFF9F1", "#FF9DB8"],
        });
      }, 260);
      window.setTimeout(() => rainConfetti(80), 480);
    }
  }

  function blowOutCandle(candle, options = {}) {
    if (!candle || candle.classList.contains("out")) return false;

    candle.classList.add("out");
    candle.disabled = true;
    candle.setAttribute("aria-label", `Candle ${candles.indexOf(candle) + 1}, blown out`);

    const remaining = candleCount();

    if (remaining > 0 && cakeStatus) {
      cakeStatus.textContent =
        remaining === 1
          ? "One little flame left. Big wish energy."
          : `${remaining} candles to go… keep blowing!`;
    }

    if (!options.silent) sfxWhoosh();

    if (remaining === 0) completeWish();
    return true;
  }

  function relightCandles() {
    stopMic();
    candles.forEach((candle) => {
      candle.classList.remove("out");
      candle.disabled = false;
      candle.setAttribute("aria-label", candleLabel(candle));
    });

    if (cakeCard) cakeCard.classList.remove("is-wished");
    if (cakeStatus) {
      cakeStatus.textContent = "Five candles, one very big wish.";
      cakeStatus.classList.remove("is-magic");
    }
    if (blowBtn) {
      blowBtn.innerHTML = 'Blow them out <span aria-hidden="true">💨</span>';
    }
    if (micBtn) micBtn.hidden = !micSupported;
    if (cakeTip) cakeTip.textContent = "or tap each little flame";
  }

  candles.forEach((candle) => {
    candle.addEventListener("click", () => {
      blowOutCandle(candle);
    });
  });

  if (blowBtn) {
    blowBtn.addEventListener("click", () => {
      if (cakeCard && cakeCard.classList.contains("is-wished")) {
        relightCandles();
        return;
      }

      stopMic();
      const remaining = candles.filter((candle) => !candle.classList.contains("out"));
      if (!remaining.length) return;

      sfxWhoosh();
      remaining.forEach((candle, index) => {
        window.setTimeout(() => {
          blowOutCandle(candle, { silent: true });
        }, index * 150);
      });
    });
  }

  if (wishBtn) {
    wishBtn.addEventListener("click", () => {
      if (!cakeCard) return;

      cakeCard.scrollIntoView({
        behavior: reducedMotion.matches ? "auto" : "smooth",
        block: "center",
      });

      cakeCard.classList.remove("pulse");
      // Force a reflow so the animation can restart.
      void cakeCard.offsetWidth;
      cakeCard.classList.add("pulse");
      window.setTimeout(() => cakeCard.classList.remove("pulse"), 1000);

      sfxSparkle();
      burstAt(wishBtn, 24, { speed: 6 });
      if (!reducedMotion.matches) {
        window.setTimeout(() => burstAt(cakeCard, 30, { speed: 7 }), 450);
      }
    });
  }

  /* -------------------------------------------------------
     Blow into the microphone (optional, never automatic)
     ------------------------------------------------------- */
  async function startMic() {
    if (micActive) {
      stopMic();
      return;
    }
    if (!micSupported) {
      if (cakeStatus) cakeStatus.textContent = "This browser has no mic superpowers — tap the flames instead!";
      return;
    }

    // Wake audio while we still have the click's user activation.
    const ctx = getAudioContext();
    if (!ctx) {
      if (cakeStatus) cakeStatus.textContent = "Audio is taking a nap — tap the flames instead!";
      return;
    }
    if (ctx.state === "suspended") {
      try {
        await ctx.resume();
      } catch (error) {
        /* keep going; the analyser can still read the stream */
      }
    }

    try {
      micStream = await navigator.mediaDevices.getUserMedia({
        audio: {
          echoCancellation: false,
          noiseSuppression: false,
          autoGainControl: false,
        },
      });
    } catch (error) {
      if (cakeStatus) cakeStatus.textContent = "No mic? No problem — just tap the flames!";
      return;
    }

    const source = ctx.createMediaStreamSource(micStream);
    micAnalyser = ctx.createAnalyser();
    micAnalyser.fftSize = 512;
    source.connect(micAnalyser);

    const data = new Uint8Array(micAnalyser.fftSize);
    micActive = true;
    if (micBtn) {
      micBtn.setAttribute("aria-pressed", "true");
      micBtn.textContent = "🎤 listening… (tap to stop)";
    }
    if (cakeStatus) cakeStatus.textContent = "Blow at your mic — really! 🌬️";

    let blowFrames = 0;
    let lastBlowAt = 0;
    const startedAt = performance.now();

    const listen = () => {
      if (!micActive || !micAnalyser) return;

      micAnalyser.getByteTimeDomainData(data);
      let sum = 0;
      for (let i = 0; i < data.length; i += 1) {
        const value = (data[i] - 128) / 128;
        sum += value * value;
      }
      const rms = Math.sqrt(sum / data.length);
      const now = performance.now();

      if (rms > 0.052) {
        blowFrames += 1;
      } else {
        blowFrames = Math.max(0, blowFrames - 2);
      }

      if (blowFrames > 4 && now - lastBlowAt > 260) {
        const candle = candles.find((item) => !item.classList.contains("out"));
        if (candle) {
          lastBlowAt = now;
          blowFrames = 0;
          blowOutCandle(candle);
        }
      }

      if (candleCount() === 0) {
        stopMic();
        return;
      }

      if (now - startedAt > 20000) {
        stopMic();
        if (cakeStatus && cakeCard && !cakeCard.classList.contains("is-wished")) {
          cakeStatus.textContent = "Mic nap time. The flames are all yours!";
        }
        return;
      }

      micFrame = requestAnimationFrame(listen);
    };

    listen();
  }

  function stopMic() {
    micActive = false;
    if (micFrame) cancelAnimationFrame(micFrame);
    micFrame = null;
    micAnalyser = null;

    if (micStream) {
      micStream.getTracks().forEach((track) => track.stop());
      micStream = null;
    }

    if (micBtn) {
      micBtn.setAttribute("aria-pressed", "false");
      micBtn.textContent = "🎤 blow for real";
    }
  }

  if (micBtn) {
    micBtn.addEventListener("click", () => {
      if (micActive) {
        stopMic();
        if (cakeStatus && cakeCard && !cakeCard.classList.contains("is-wished")) {
          cakeStatus.textContent = "Mic off. The flames are all yours.";
        }
      } else {
        startMic();
      }
    });
  }

  /* -------------------------------------------------------
     The secret compartment behind the wax seal
     ------------------------------------------------------- */
  const sealButton = document.getElementById("seal");
  const secretNote = document.getElementById("secret-note");

  if (sealButton && secretNote) {
    sealButton.addEventListener("click", () => {
      if (sealButton.getAttribute("aria-expanded") === "true") return;

      sealButton.setAttribute("aria-expanded", "true");
      sealButton.setAttribute("aria-label", "Secret postscript revealed");
      sealButton.classList.add("is-open");
      secretNote.hidden = false;

      sfxSparkle();
      burstAt(sealButton, 30, { speed: 7 });
      window.setTimeout(() => {
        burstAt(secretNote, 22, { speed: 6, colors: ["#FFD66B", "#FF9DB8", "#FFF9F1"] });
        secretNote.scrollIntoView({
          behavior: reducedMotion.matches ? "auto" : "smooth",
          block: "nearest",
        });
      }, 260);
    });
  }

  /* -------------------------------------------------------
     Cake sprinkles (purely decorative)
     ------------------------------------------------------- */
  const sprinkleColors = ["#FFF9F1", "#FF6F91", "#B79CED", "#FFD66B", "#9FE3D2", "#FFFFFF"];

  document.querySelectorAll(".tier").forEach((tier) => {
    const isTop = tier.classList.contains("tier--top");
    const count = isTop ? 11 : 20;

    for (let i = 0; i < count; i += 1) {
      const sprinkle = document.createElement("span");
      sprinkle.className = "sprinkle";
      sprinkle.style.left = `${8 + Math.random() * 84}%`;
      sprinkle.style.top = `${34 + Math.random() * 46}%`;
      sprinkle.style.background = sprinkleColors[(Math.random() * sprinkleColors.length) | 0];
      sprinkle.style.transform = `rotate(${Math.random() * 180}deg)`;
      sprinkle.style.opacity = (0.65 + Math.random() * 0.35).toFixed(2);
      tier.appendChild(sprinkle);
    }
  });

  /* -------------------------------------------------------
     Photo carousel
     ------------------------------------------------------- */
  const photoCarousel = document.getElementById("photo-carousel");
  const photoViewport = document.getElementById("photo-viewport");
  const photoTrack = document.getElementById("photo-track");
  const photoPrev = document.getElementById("photo-prev");
  const photoNext = document.getElementById("photo-next");
  const photoStatus = document.getElementById("photo-status");
  const photoPosition = document.getElementById("photo-position");
  const photoTotal = document.getElementById("photo-total");
  const photoAutoplay = document.getElementById("photo-autoplay");
  const carouselAutoIcon = photoAutoplay ? photoAutoplay.querySelector(".carousel-auto-icon") : null;
  const memoryCards = photoTrack ? Array.from(photoTrack.querySelectorAll(".memory-card")) : [];
  const startingMemoryIndex = Math.min(6, Math.max(0, memoryCards.length - 1));
  const memoryCaptions = memoryCards.map((card) => {
    const caption = card.querySelector(".memory-caption");
    return caption ? caption.textContent.trim() : "A birthday memory";
  });
  let activeMemory = startingMemoryIndex;
  let carouselScrollTimer = null;
  let carouselScrollFrame = null;
  let carouselScrollBehavior = null;
  let carouselResizeTimer = null;
  let autoSlidePaused = reducedMotion.matches;
  let autoSlideHovered = false;
  let autoSlideFocused = false;
  let autoSlideInView = false;
  let autoSlideTimer = null;
  const AUTO_SLIDE_DELAY = 3000;
  const CAROUSEL_SCROLL_DURATION = 900;

  function setActiveMemory(index, announce = true) {
    if (!memoryCards.length) return;
    activeMemory = Math.max(0, Math.min(memoryCards.length - 1, index));

    memoryCards.forEach((card, cardIndex) => {
      card.classList.toggle("is-active", cardIndex === activeMemory);
      card.classList.toggle("is-before", cardIndex < activeMemory);
      card.classList.toggle("is-after", cardIndex > activeMemory);
    });

    if (photoPrev) photoPrev.disabled = activeMemory === 0;
    if (photoNext) photoNext.disabled = activeMemory === memoryCards.length - 1;
    if (photoPosition) photoPosition.textContent = String(activeMemory + 1).padStart(2, "0");
    if (photoTotal) photoTotal.textContent = String(memoryCards.length).padStart(2, "0");

    if (announce && photoStatus) {
      photoStatus.textContent = `Photo ${activeMemory + 1} of ${memoryCards.length}: ${memoryCaptions[activeMemory]}`;
    }
  }

  function updateCarouselGeometry() {
    if (!photoViewport || !photoTrack || !memoryCards.length) return;
    const styles = window.getComputedStyle(photoTrack);
    const gap = parseFloat(styles.columnGap || styles.gap) || 0;
    const cardWidth = memoryCards[0].offsetWidth;
    const edge = Math.max(0, (photoViewport.clientWidth - cardWidth) / 2 - gap);
    photoTrack.style.setProperty("--carousel-edge", `${edge}px`);
  }

  function cancelCarouselScroll() {
    if (carouselScrollFrame !== null) {
      cancelAnimationFrame(carouselScrollFrame);
    }
    carouselScrollFrame = null;
    if (carouselScrollBehavior !== null && photoViewport) {
      photoViewport.style.scrollBehavior = carouselScrollBehavior;
      carouselScrollBehavior = null;
    }
  }

  function goToMemory(index, options = {}) {
    if (!photoViewport || !memoryCards.length) return;

    const targetIndex = Math.max(0, Math.min(memoryCards.length - 1, index));
    const card = memoryCards[targetIndex];
    const targetLeft = card.offsetLeft - (photoViewport.clientWidth - card.offsetWidth) / 2;

    cancelCarouselScroll();
    if (reducedMotion.matches || options.instant) {
      photoViewport.scrollTo({ left: targetLeft, behavior: "auto" });
    } else {
      const startLeft = photoViewport.scrollLeft;
      const startTime = performance.now();
      carouselScrollBehavior = photoViewport.style.scrollBehavior;
      photoViewport.style.scrollBehavior = "auto";
      const animate = (now) => {
        const progress = Math.min((now - startTime) / CAROUSEL_SCROLL_DURATION, 1);
        const eased = progress < 0.5
          ? 4 * progress ** 3
          : 1 - Math.pow(-2 * progress + 2, 3) / 2;
        photoViewport.scrollLeft = startLeft + (targetLeft - startLeft) * eased;
        if (progress < 1) {
          carouselScrollFrame = requestAnimationFrame(animate);
        } else {
          cancelCarouselScroll();
        }
      };
      carouselScrollFrame = requestAnimationFrame(animate);
    }

    setActiveMemory(targetIndex, options.announce !== false);
    scheduleAutoSlide();
  }

  function syncActiveFromScroll() {
    if (!photoViewport || !memoryCards.length) return;
    const viewportRect = photoViewport.getBoundingClientRect();
    const viewportCenter = viewportRect.left + viewportRect.width / 2;
    let closestIndex = 0;
    let closestDistance = Infinity;

    memoryCards.forEach((card, index) => {
      const rect = card.getBoundingClientRect();
      const distance = Math.abs(rect.left + rect.width / 2 - viewportCenter);
      if (distance < closestDistance) {
        closestDistance = distance;
        closestIndex = index;
      }
    });

    if (closestIndex !== activeMemory) {
      setActiveMemory(closestIndex);
      scheduleAutoSlide();
    }
  }

  function canAutoSlide() {
    return Boolean(
      !autoSlidePaused &&
        !autoSlideHovered &&
        !autoSlideFocused &&
        autoSlideInView &&
        !document.hidden &&
        memoryCards.length > 1 &&
        photoViewport
    );
  }

  function updateAutoSlideButton() {
    if (!photoAutoplay) return;
    const playing = !autoSlidePaused;
    photoAutoplay.setAttribute("aria-pressed", String(playing));
    photoAutoplay.setAttribute("aria-label", playing ? "Pause automatic slideshow" : "Play automatic slideshow");
    photoAutoplay.setAttribute("title", playing ? "Pause automatic slideshow" : "Play automatic slideshow");
    if (carouselAutoIcon) carouselAutoIcon.textContent = playing ? "❚❚" : "▶";
  }

  function scheduleAutoSlide() {
    clearTimeout(autoSlideTimer);
    autoSlideTimer = null;
    if (!canAutoSlide()) return;

    autoSlideTimer = window.setTimeout(() => {
      if (!canAutoSlide()) return;
      goToMemory((activeMemory + 1) % memoryCards.length, { announce: false });
    }, AUTO_SLIDE_DELAY);
  }

  if (photoAutoplay) {
    photoAutoplay.addEventListener("click", () => {
      autoSlidePaused = !autoSlidePaused;
      if (!autoSlidePaused) autoSlideHovered = false;
      updateAutoSlideButton();
      scheduleAutoSlide();
    });
  }

  if (photoCarousel) {
    photoCarousel.addEventListener("pointerenter", (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      autoSlideHovered = true;
      scheduleAutoSlide();
    });

    photoCarousel.addEventListener("pointerleave", (event) => {
      if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
      autoSlideHovered = false;
      scheduleAutoSlide();
    });

    photoCarousel.addEventListener("focusin", (event) => {
      const target = event.target;
      if (target instanceof Element && target.closest("#photo-autoplay")) {
        autoSlideFocused = false;
      } else if (target instanceof Element && target.matches(":focus-visible")) {
        autoSlideFocused = true;
      }
      scheduleAutoSlide();
    });

    photoCarousel.addEventListener("focusout", () => {
      window.setTimeout(() => {
        if (!photoCarousel.contains(document.activeElement)) {
          autoSlideFocused = false;
          scheduleAutoSlide();
        }
      }, 0);
    });
  }

  if (photoPrev) {
    photoPrev.addEventListener("click", () => goToMemory(activeMemory - 1));
  }

  if (photoNext) {
    photoNext.addEventListener("click", () => goToMemory(activeMemory + 1));
  }

  if (photoViewport && memoryCards.length) {
    ["pointerdown", "touchstart", "wheel"].forEach((eventName) => {
      photoViewport.addEventListener(eventName, cancelCarouselScroll, { passive: true });
    });

    photoViewport.addEventListener(
      "scroll",
      () => {
        clearTimeout(carouselScrollTimer);
        carouselScrollTimer = window.setTimeout(syncActiveFromScroll, 90);
      },
      { passive: true }
    );

    photoViewport.addEventListener("keydown", (event) => {
      if (event.key === "ArrowLeft") {
        event.preventDefault();
        goToMemory(activeMemory - 1);
      } else if (event.key === "ArrowRight") {
        event.preventDefault();
        goToMemory(activeMemory + 1);
      } else if (event.key === "Home") {
        event.preventDefault();
        goToMemory(0);
      } else if (event.key === "End") {
        event.preventDefault();
        goToMemory(memoryCards.length - 1);
      }
    });

    window.addEventListener("resize", () => {
      clearTimeout(carouselResizeTimer);
      carouselResizeTimer = window.setTimeout(() => {
        updateCarouselGeometry();
        goToMemory(activeMemory, { instant: true, announce: false });
      }, 140);
    });

    updateCarouselGeometry();
    requestAnimationFrame(() => {
      updateCarouselGeometry();
      goToMemory(startingMemoryIndex, { instant: true, announce: false });
      setActiveMemory(startingMemoryIndex, false);
    });
  }

  updateAutoSlideButton();

  if ("IntersectionObserver" in window && photoCarousel) {
    const autoSlideObserver = new IntersectionObserver(
      (entries) => {
        autoSlideInView = entries.some((entry) => entry.isIntersecting);
        scheduleAutoSlide();
      },
      { threshold: 0.18 }
    );
    autoSlideObserver.observe(photoCarousel);
  } else {
    autoSlideInView = true;
    scheduleAutoSlide();
  }

  document.addEventListener("visibilitychange", scheduleAutoSlide);

  /* -------------------------------------------------------
     Balloon wishes
     ------------------------------------------------------- */
  const wishes = [
    "a year full of tiny, perfect moments",
    "the courage to chase the silly dreams",
    "more belly laughs than your ribs can handle",
    "soft mornings, warm drinks, zero alarms",
    "everyone you love, close enough to hug",
    "a little luck whenever you need it most",
  ];

  const balloonColors = ["#FF9DB8", "#B79CED", "#FFD66B", "#9FE3D2", "#FFB38A", "#8FC7FF"];
  const garden = document.getElementById("balloon-garden");
  const wishNotes = document.getElementById("wish-notes");
  const wishEmpty = document.getElementById("wish-empty");
  const wishProgress = document.getElementById("wish-progress");
  const wishBoard = document.getElementById("wish-board");
  let poppedCount = 0;

  function addWishNote(text, index, gold = false) {
    if (!wishNotes) return;

    const note = document.createElement("p");
    note.className = gold ? "wish-note wish-note--gold" : "wish-note";
    note.style.setProperty("--note-rot", `${((index % 5) - 2) * 1.25}deg`);
    note.textContent = `${gold ? "✨ " : "✦ "}${text}`;
    wishNotes.appendChild(note);
  }

  function popBalloon(balloon, wish) {
    if (!balloon || balloon.disabled) return;

    balloon.disabled = true;
    balloon.setAttribute("aria-label", "Balloon popped");
    if (wishEmpty) wishEmpty.remove();

    burstAt(balloon, 34, {
      speed: 7,
      colors: [balloon.style.getPropertyValue("--balloon"), "#FFF9F1", "#FFD66B"],
    });
    sfxPop();

    addWishNote(wish, poppedCount);
    poppedCount += 1;

    balloon.classList.add("popped");

    if (wishProgress) {
      wishProgress.textContent = `${poppedCount} of ${wishes.length} wishes released`;
    }

    if (poppedCount === wishes.length) {
      if (wishBoard) wishBoard.classList.add("is-complete");
      if (garden) garden.classList.add("is-complete");

      window.setTimeout(() => {
        addWishNote("the big one: every quiet wish you didn't say out loud, too", poppedCount, true);
        if (wishProgress) {
          wishProgress.textContent = "All six wishes released. Consider the universe officially nudged. 🎉";
        }
        sfxDing();

        if (!reducedMotion.matches) {
          window.setTimeout(() => rainConfetti(100), 120);
          window.setTimeout(() => rainConfetti(70), 600);
        }
      }, 420);
    }
  }

  if (garden) {
    wishes.forEach((wish, index) => {
      const balloon = document.createElement("button");
      balloon.type = "button";
      balloon.className = "balloon";
      balloon.style.setProperty("--balloon", balloonColors[index % balloonColors.length]);
      balloon.style.setProperty("--delay", `${(index * -0.7).toFixed(2)}s`);
      balloon.setAttribute("aria-label", `Pop balloon ${index + 1} for a birthday wish`);
      balloon.addEventListener("click", () => popBalloon(balloon, wish));
      garden.appendChild(balloon);
    });
  }

  /* -------------------------------------------------------
     Birthday hug
     ------------------------------------------------------- */
  const hugBtn = document.getElementById("hug-btn");
  const hugStatus = document.getElementById("hug-status");
  const heartGlyphs = ["💖", "🩷", "❤️", "💕", "💗", "✨", "🫶"];
  let hugCount = 0;

  function spawnHearts(origin, count) {
    if (!origin || reducedMotion.matches) return;
    const rect = origin.getBoundingClientRect();

    for (let i = 0; i < count; i += 1) {
      const heart = document.createElement("span");
      heart.className = "heart-burst";
      heart.setAttribute("aria-hidden", "true");
      heart.textContent = heartGlyphs[(Math.random() * heartGlyphs.length) | 0];
      heart.style.setProperty("--x", `${rect.left + rect.width / 2}px`);
      heart.style.setProperty("--y", `${rect.top + rect.height / 2}px`);
      heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 280}px`);
      heart.style.setProperty("--dy", `${-120 - Math.random() * 320}px`);
      heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 80}deg`);
      heart.style.setProperty("--scale", (0.7 + Math.random() * 1.3).toFixed(2));
      heart.style.setProperty("--dur", `${(1.4 + Math.random() * 1.4).toFixed(2)}s`);
      document.body.appendChild(heart);
      window.setTimeout(() => heart.remove(), 3200);
    }
  }

  if (hugBtn) {
    hugBtn.addEventListener("click", () => {
      hugCount += 1;

      const messages = [
        "hugs sent: 1 — delivered with confetti",
        "hugs sent: 2 — now you're being spoiled",
        "hugs sent: 3 — okay, that's a lot of hugs. still not enough.",
      ];
      if (hugStatus) {
        hugStatus.textContent =
          hugCount <= 3 ? messages[hugCount - 1] : `hugs sent: ${hugCount} — infinite supply, clearly.`;
      }

      spawnHearts(hugBtn, 12 + Math.min(hugCount * 2, 20));
      sfxSparkle();
      burstAt(hugBtn, 20, { speed: 6, colors: ["#FF6F91", "#FF9DB8", "#FFD66B", "#B79CED"] });
    });
  }

  /* -------------------------------------------------------
     Scratch-off birthday fortune
     ------------------------------------------------------- */
  const scratchCard = document.getElementById("scratch-card");
  const scratchCanvas = document.getElementById("scratch-canvas");
  const scratchMessage = document.getElementById("scratch-message");
  const scratchText = document.getElementById("scratch-text");
  const scratchReveal = document.getElementById("scratch-reveal");
  const scratchReset = document.getElementById("scratch-reset");

  const fortunes = [
    "A year of soft mornings, loud laughs, and always getting the last slice.",
    "Something you've been quietly hoping for is already on its way.",
    "You'll make a stranger's day without even noticing. Probably on a Tuesday.",
    "The best part of this year hasn't happened yet — and it's already looking forward to meeting you.",
    "Good news is coming in a form you didn't expect. Probably with snacks.",
  ];

  let scratchCtx = null;
  let scratchDpr = 1;
  let scratchRevealed = false;
  let scratchTouched = false;
  let scratching = false;
  let lastScratchPoint = null;
  let lastScratchCheck = 0;
  let lastFortuneIndex = -1;
  let scratchPaintTimer = null;

  function chooseFortune() {
    if (!scratchText) return;
    let index = Math.floor(Math.random() * fortunes.length);
    while (fortunes.length > 1 && index === lastFortuneIndex) {
      index = Math.floor(Math.random() * fortunes.length);
    }
    lastFortuneIndex = index;
    scratchText.textContent = fortunes[index];
  }

  function sizeScratchCanvas() {
    if (!scratchCanvas || !scratchCard) return false;
    const width = scratchCard.clientWidth;
    const height = scratchCard.clientHeight;
    if (!width || !height) return false;

    scratchDpr = Math.min(window.devicePixelRatio || 1, 2);
    scratchCanvas.width = Math.round(width * scratchDpr);
    scratchCanvas.height = Math.round(height * scratchDpr);
    scratchCtx = scratchCanvas.getContext("2d");
    if (!scratchCtx) return false;
    scratchCtx.setTransform(scratchDpr, 0, 0, scratchDpr, 0, 0);
    return true;
  }

  function paintScratchLayer() {
    if (!scratchCanvas || !scratchCard || scratchRevealed) return;
    if (!sizeScratchCanvas() || !scratchCtx) return;

    const ctx = scratchCtx;
    const width = scratchCard.clientWidth;
    const height = scratchCard.clientHeight;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, width, height);

    const foil = ctx.createLinearGradient(0, 0, width, height);
    foil.addColorStop(0, "#FFD98E");
    foil.addColorStop(0.3, "#FFB8C9");
    foil.addColorStop(0.56, "#FFE6A8");
    foil.addColorStop(0.82, "#D9BDF2");
    foil.addColorStop(1, "#FFC4D3");
    ctx.fillStyle = foil;
    ctx.fillRect(0, 0, width, height);

    ctx.save();
    ctx.globalAlpha = 0.16;
    ctx.strokeStyle = "#FFFDF6";
    ctx.lineWidth = 16;
    for (let x = -height; x < width + height; x += 48) {
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x + height, height);
      ctx.stroke();
    }
    ctx.restore();

    ctx.save();
    ctx.fillStyle = "rgba(255, 253, 247, 0.62)";
    for (let i = 0; i < 18; i += 1) {
      const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
      const y = (Math.sin(i * 78.233) * 12345.6789) % 1;
      ctx.beginPath();
      ctx.arc(Math.abs(x) * width, Math.abs(y) * height, 1.5 + (i % 3), 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();

    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = `700 ${Math.max(26, Math.min(42, width * 0.064))}px "Baloo 2", "Trebuchet MS", sans-serif`;
    ctx.strokeStyle = "rgba(255, 253, 247, 0.6)";
    ctx.lineWidth = 5;
    ctx.lineJoin = "round";
    ctx.strokeText("scratch me ♡", width / 2, height / 2 - 9);
    ctx.fillStyle = "#63283E";
    ctx.fillText("scratch me ♡", width / 2, height / 2 - 9);
    ctx.font = `600 ${Math.max(13, Math.min(17, width * 0.023))}px "Quicksand", "Avenir Next", sans-serif`;
    ctx.fillStyle = "rgba(99, 40, 62, 0.82)";
    ctx.fillText("something lucky is hiding here", width / 2, height / 2 + 28);
    ctx.restore();
  }

  function getScratchPoint(event) {
    const rect = scratchCanvas.getBoundingClientRect();
    return {
      x: event.clientX - rect.left,
      y: event.clientY - rect.top,
    };
  }

  function scratchAt(x, y) {
    if (!scratchCtx || scratchRevealed) return;

    const ctx = scratchCtx;
    ctx.globalCompositeOperation = "destination-out";
    ctx.lineCap = "round";
    ctx.lineJoin = "round";
    ctx.lineWidth = 46;

    if (lastScratchPoint) {
      ctx.beginPath();
      ctx.moveTo(lastScratchPoint.x, lastScratchPoint.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    }

    ctx.beginPath();
    ctx.arc(x, y, 23, 0, Math.PI * 2);
    ctx.fill();
    lastScratchPoint = { x, y };

    const now = performance.now();
    if (now - lastScratchCheck > 130) {
      lastScratchCheck = now;
      checkScratchProgress();
    }
  }

  function checkScratchProgress() {
    if (!scratchCtx || scratchRevealed) return;

    const width = scratchCanvas.width;
    const height = scratchCanvas.height;
    if (!width || !height) return;

    let data;
    try {
      data = scratchCtx.getImageData(0, 0, width, height).data;
    } catch (error) {
      return;
    }

    let cleared = 0;
    let total = 0;
    const step = Math.max(4, Math.floor(Math.min(width, height) / 90));

    for (let y = 0; y < height; y += step) {
      for (let x = 0; x < width; x += step) {
        total += 1;
        if (data[(y * width + x) * 4 + 3] < 40) cleared += 1;
      }
    }

    if (total && cleared / total > 0.42) revealScratch();
  }

  function revealScratch() {
    if (scratchRevealed || !scratchCard) return;

    scratchRevealed = true;
    scratching = false;
    lastScratchPoint = null;
    scratchCard.classList.add("is-revealed");
    if (scratchMessage) scratchMessage.removeAttribute("aria-hidden");
    if (scratchReveal) scratchReveal.hidden = true;
    if (scratchReset) scratchReset.hidden = false;

    sfxSparkle();
    if (!reducedMotion.matches) {
      burstAt(scratchCard, 80, {
        speed: 10,
        spread: Math.PI * 1.6,
        colors: ["#FFD66B", "#FF9DB8", "#FFF9F1", "#C6B2F2"],
      });
    }

    if (document.activeElement === scratchReveal && scratchReset) {
      scratchReset.focus();
    }
  }

  function resetScratch() {
    if (!scratchCard) return;

    scratchRevealed = false;
    scratchTouched = false;
    scratching = false;
    lastScratchPoint = null;
    scratchCard.classList.remove("is-revealed");
    chooseFortune();
    if (scratchMessage) scratchMessage.setAttribute("aria-hidden", "true");
    if (scratchReveal) scratchReveal.hidden = false;
    if (scratchReset) scratchReset.hidden = true;

    requestAnimationFrame(paintScratchLayer);
    if (document.activeElement === scratchReset && scratchReveal) {
      scratchReveal.focus();
    }
  }

  if (scratchCard && scratchCanvas && scratchMessage) {
    chooseFortune();
    scratchMessage.setAttribute("aria-hidden", "true");
    requestAnimationFrame(paintScratchLayer);

    if ("ResizeObserver" in window) {
      const scratchObserver = new ResizeObserver(() => {
        if (scratchRevealed) return;
        clearTimeout(scratchPaintTimer);
        scratchPaintTimer = window.setTimeout(paintScratchLayer, 120);
      });
      scratchObserver.observe(scratchCard);
    } else {
      window.addEventListener("resize", () => {
        clearTimeout(scratchPaintTimer);
        scratchPaintTimer = window.setTimeout(paintScratchLayer, 120);
      });
    }

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(() => {
        if (!scratchRevealed && !scratchTouched) paintScratchLayer();
      });
    }

    scratchCanvas.addEventListener("pointerdown", (event) => {
      if (scratchRevealed) return;
      event.preventDefault();
      scratchTouched = true;
      scratching = true;
      lastScratchPoint = null;
      if (scratchCanvas.setPointerCapture) {
        try {
          scratchCanvas.setPointerCapture(event.pointerId);
        } catch (error) {
          /* pointer capture is a nice-to-have here */
        }
      }
      const point = getScratchPoint(event);
      scratchAt(point.x, point.y);
    });

    scratchCanvas.addEventListener("pointermove", (event) => {
      if (!scratching || scratchRevealed) return;
      event.preventDefault();
      const point = getScratchPoint(event);
      scratchAt(point.x, point.y);
    });

    const endScratch = () => {
      if (!scratching) return;
      scratching = false;
      lastScratchPoint = null;
      checkScratchProgress();
    };

    scratchCanvas.addEventListener("pointerup", endScratch);
    scratchCanvas.addEventListener("pointercancel", endScratch);
    scratchCanvas.addEventListener("pointerleave", () => {
      if (scratching) {
        scratching = false;
        lastScratchPoint = null;
        checkScratchProgress();
      }
    });
  }

  if (scratchReveal) {
    scratchReveal.addEventListener("click", revealScratch);
  }

  if (scratchReset) {
    scratchReset.addEventListener("click", resetScratch);
  }

  /* -------------------------------------------------------
     The wrapped surprise
     ------------------------------------------------------- */
  const giftBox = document.getElementById("gift-box");
  const surpriseDialog = document.getElementById("surprise-dialog");
  const surpriseClose = document.getElementById("surprise-close");
  const surpriseHug = document.getElementById("surprise-hug");
  const surprisePhotoImage = surpriseDialog ? surpriseDialog.querySelector(".surprise-photo img") : null;
  const surprisePhotoCaption = surpriseDialog
    ? surpriseDialog.querySelector(".surprise-photo figcaption")
    : null;
  let surprisePhotoIndex = -1;
  const extraSurpriseButton = document.getElementById("extra-surprise-button");
  const extraSurpriseNote = document.getElementById("extra-surprise-note");
  const extraSurpriseMessages = [
    "A little bonus: today's first slice of cake is officially yours. 🎂",
    "Secret permission: your birthday celebration can last all week. ✨",
    "Plot twist: somebody's favorite part of every day is you. ♡",
    "One bonus coupon: a snack run of your choice, no expiry. 🍓",
  ];
  let extraSurpriseIndex = 0;

  function showRandomSurprisePhoto() {
    if (!surprisePhotoImage || memoryCards.length === 0) return;

    const photoCount = memoryCards.length;
    let nextIndex = Math.floor(Math.random() * photoCount);
    if (photoCount > 1 && nextIndex === surprisePhotoIndex) {
      nextIndex = (nextIndex + 1 + Math.floor(Math.random() * (photoCount - 1))) % photoCount;
    }
    surprisePhotoIndex = nextIndex;

    const nextCard = memoryCards[surprisePhotoIndex];
    const nextImage = nextCard.querySelector(".photo-frame img");
    const nextCaption = nextCard.querySelector(".memory-caption");

    if (!nextImage) {
      console.error("A birthday memory card is missing its photo.");
      return;
    }

    surprisePhotoImage.src = nextImage.getAttribute("src");
    surprisePhotoImage.alt = nextImage.alt;
    if (surprisePhotoCaption && nextCaption) {
      surprisePhotoCaption.textContent = nextCaption.textContent.trim();
    }
  }

  function closeSurprise() {
    if (!surpriseDialog) return;
    if (typeof surpriseDialog.close === "function") surpriseDialog.close();
    else surpriseDialog.removeAttribute("open");
  }

  if (giftBox && surpriseDialog) {
    giftBox.addEventListener("click", () => {
      if (surpriseHug) {
        surpriseHug.innerHTML = 'claim a hug <span aria-hidden="true">🫂</span>';
      }

      showRandomSurprisePhoto();

      if (typeof surpriseDialog.showModal === "function") surpriseDialog.showModal();
      else surpriseDialog.setAttribute("open", "");

      sfxSparkle();
    });
  }

  if (surpriseClose) {
    surpriseClose.addEventListener("click", closeSurprise);
  }

  if (surpriseDialog) {
    surpriseDialog.addEventListener("click", (event) => {
      if (event.target === surpriseDialog) closeSurprise();
    });
  }

  if (surpriseHug) {
    surpriseHug.addEventListener("click", () => {
      surpriseHug.innerHTML = 'hug delivered <span aria-hidden="true">💖</span>';
      surpriseHug.classList.remove("hug-pop");
      void surpriseHug.offsetWidth;
      surpriseHug.classList.add("hug-pop");
      sfxSparkle();
    });
  }

  if (extraSurpriseButton && extraSurpriseNote) {
    extraSurpriseButton.addEventListener("click", () => {
      extraSurpriseNote.textContent = extraSurpriseMessages[extraSurpriseIndex];
      extraSurpriseNote.hidden = false;
      extraSurpriseButton.setAttribute("aria-expanded", "true");
      extraSurpriseIndex = (extraSurpriseIndex + 1) % extraSurpriseMessages.length;
      burstAt(extraSurpriseButton, 24, {
        speed: 6,
        colors: ["#FF6F91", "#FF9DB8", "#FFD66B", "#B79CED"],
      });
      sfxSparkle();
    });
  }

  /* -------------------------------------------------------
     The "cake" secret
     ------------------------------------------------------- */
  const secretToast = document.getElementById("secret-toast");
  const cakeTrigger = document.getElementById("cake-trigger");
  let typedKeys = "";
  let toastTimer = null;
  let toastHideTimer = null;

  function showSecretToast() {
    if (!secretToast) return;

    clearTimeout(toastTimer);
    clearTimeout(toastHideTimer);
    secretToast.hidden = false;
    requestAnimationFrame(() => secretToast.classList.add("is-visible"));

    if (!reducedMotion.matches) {
      window.setTimeout(() => {
        burstAt(secretToast, 30, {
          speed: 6,
          colors: ["#FFD66B", "#FF9DB8", "#B79CED", "#FFF9F1"],
        });
      }, 80);
    }
    sfxSparkle();

    toastTimer = window.setTimeout(() => {
      secretToast.classList.remove("is-visible");
      toastHideTimer = window.setTimeout(() => {
        secretToast.hidden = true;
      }, 320);
    }, 4400);
  }

  if (cakeTrigger) {
    cakeTrigger.addEventListener("click", showSecretToast);
  }

  window.addEventListener("keydown", (event) => {
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (surpriseDialog && surpriseDialog.open) return;

    const target = event.target;
    if (
      target instanceof HTMLElement &&
      (target.matches("input, textarea, select") || target.isContentEditable)
    ) {
      return;
    }
    if (event.key.length !== 1) return;

    typedKeys = (typedKeys + event.key.toLowerCase()).slice(-8);
    if (typedKeys.endsWith("cake")) {
      typedKeys = "";
      showSecretToast();
    }
  });

  /* -------------------------------------------------------
     The cartoon meadow
     ------------------------------------------------------- */
  const cartoonScene = document.getElementById("cartoon-scene");
  const cartoonHearts = document.getElementById("cartoon-hearts");

  if (cartoonScene && cartoonHearts) {
    const cartoonStatus = document.getElementById("cartoon-status");
    const heartGlyphs = ["♥", "♡", "✦", "✿"];
    const heartColors = ["#FF6F91", "#FF9DB8", "#B79CED", "#F2B233", "#31BFA0"];
    let cartoonTimer = null;

    const spawnCartoonHearts = (count) => {
      if (reducedMotion.matches) return;
      for (let i = 0; i < count; i += 1) {
        const heart = document.createElement("span");
        heart.className = "cartoon-heart";
        heart.setAttribute("aria-hidden", "true");
        heart.textContent = heartGlyphs[(Math.random() * heartGlyphs.length) | 0];
        heart.style.setProperty("--x", `${12 + Math.random() * 76}%`);
        heart.style.setProperty("--y", `${16 + Math.random() * 30}%`);
        heart.style.setProperty("--dx", `${(Math.random() - 0.5) * 70}px`);
        heart.style.setProperty("--rise", `${70 + Math.random() * 90}px`);
        heart.style.setProperty("--rot", `${(Math.random() - 0.5) * 70}deg`);
        heart.style.setProperty("--size", `${(0.9 + Math.random() * 0.8).toFixed(2)}rem`);
        heart.style.setProperty("--dur", `${(1.2 + Math.random() * 0.7).toFixed(2)}s`);
        heart.style.setProperty("--c", heartColors[(Math.random() * heartColors.length) | 0]);
        cartoonHearts.appendChild(heart);
        window.setTimeout(() => heart.remove(), 2100);
      }
    };

    const dance = () => {
      cartoonScene.classList.remove("is-dancing");
      void cartoonScene.offsetWidth;
      cartoonScene.classList.add("is-dancing");
      spawnCartoonHearts(9);
      sfxSparkle();
      if (cartoonStatus) cartoonStatus.textContent = "The birthday cartoon is dancing!";

      window.clearTimeout(cartoonTimer);
      cartoonTimer = window.setTimeout(() => {
        cartoonScene.classList.remove("is-dancing");
      }, 2000);
    };

    cartoonScene.addEventListener("click", dance);

    if ("IntersectionObserver" in window && !reducedMotion.matches) {
      const cartoonObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (!entry.isIntersecting) return;
            cartoonObserver.disconnect();
            window.setTimeout(() => {
              if (!cartoonScene.classList.contains("is-dancing")) spawnCartoonHearts(5);
            }, 900);
          });
        },
        { threshold: 0.55 }
      );
      cartoonObserver.observe(cartoonScene);
    }
  }

  /* -------------------------------------------------------
     A little sparkle under the cursor
     ------------------------------------------------------- */
  const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
  const sparkGlyphs = ["✦", "✧", "♡", "✿"];
  const sparkColors = ["#FF4F81", "#F0A21A", "#9A72E8", "#31BFA0", "#FF7FA4"];
  let lastSparkAt = 0;
  let lastSparkX = -1000;
  let lastSparkY = -1000;

  function spawnClickRipple(x, y) {
    if (reducedMotion.matches) return;
    const ripple = document.createElement("span");
    ripple.className = "click-ripple";
    ripple.setAttribute("aria-hidden", "true");
    ripple.style.setProperty("--x", `${x}px`);
    ripple.style.setProperty("--y", `${y}px`);
    document.body.appendChild(ripple);
    window.setTimeout(() => ripple.remove(), 750);
  }

  function spawnCursorSpark(x, y, burst = false) {
    if (reducedMotion.matches) return;

    const spark = document.createElement("span");
    spark.className = burst ? "cursor-spark cursor-spark--burst" : "cursor-spark";
    spark.setAttribute("aria-hidden", "true");
    spark.textContent = sparkGlyphs[(Math.random() * sparkGlyphs.length) | 0];
    spark.style.setProperty("--x", `${x}px`);
    spark.style.setProperty("--y", `${y}px`);
    spark.style.setProperty("--spark-color", sparkColors[(Math.random() * sparkColors.length) | 0]);
    spark.style.setProperty("--size", `${(0.8 + Math.random() * 0.75).toFixed(2)}rem`);
    spark.style.setProperty("--dur", `${(0.65 + Math.random() * 0.45).toFixed(2)}s`);
    spark.style.setProperty("--rot", `${(Math.random() - 0.5) * 160}deg`);

    if (burst) {
      const angle = Math.random() * Math.PI * 2;
      const distance = 28 + Math.random() * 46;
      spark.style.setProperty("--dx", `${Math.cos(angle) * distance}px`);
      spark.style.setProperty("--dy", `${Math.sin(angle) * distance}px`);
    } else {
      spark.style.setProperty("--dx", `${(Math.random() - 0.5) * 24}px`);
      spark.style.setProperty("--dy", `${-18 - Math.random() * 30}px`);
    }

    document.body.appendChild(spark);
    window.setTimeout(() => spark.remove(), 1100);
  }

  if (finePointer.matches) {
    window.addEventListener(
      "pointermove",
      (event) => {
        if (reducedMotion.matches || (surpriseDialog && surpriseDialog.open)) return;
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;

        const now = performance.now();
        const distance = Math.hypot(event.clientX - lastSparkX, event.clientY - lastSparkY);
        if (now - lastSparkAt < 45 || distance < 4) return;

        lastSparkAt = now;
        lastSparkX = event.clientX;
        lastSparkY = event.clientY;
        spawnCursorSpark(event.clientX, event.clientY);
      },
      { passive: true }
    );

    document.addEventListener(
      "pointerdown",
      (event) => {
        if (reducedMotion.matches || (surpriseDialog && surpriseDialog.open)) return;
        if (event.pointerType !== "mouse" && event.pointerType !== "pen") return;
        if (event.button !== 0) return;

        spawnClickRipple(event.clientX, event.clientY);
        for (let i = 0; i < 9; i += 1) {
          spawnCursorSpark(event.clientX, event.clientY, true);
        }
      },
      { passive: true }
    );
  }

  /* -------------------------------------------------------
     A little hello-confetti on arrival, and a music try
     ------------------------------------------------------- */
  window.setTimeout(() => {
    if (!reducedMotion.matches && cakeCard) {
      burstAt(cakeCard, 34, { speed: 7 });
    }
  }, 800);

  window.setTimeout(() => {
    attemptAutoMusic();
  }, 250);
})();
