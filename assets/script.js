(function () {
  "use strict";
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ============ single stats source (verified live 2 Jan 2027, Asia/Kolkata) ============ */
  var STATS = { solved: 216, easy: 159, medium: 55, hard: 2, dsaSolved: 215, dsaEasy: 158, dsaMedium: 55, dsaHard: 2, dsaCommits: 368, activeDays: 75, publicRepos: 31, tinyChecks: 33, studyloopTests: 38, devTools: 25, asOf: "2 Jan 2027" };
  window.SPARSH_STATS = STATS;
  (function applyStats() {
    document.querySelectorAll("[data-stat]").forEach(function (el) {
      var key = el.getAttribute("data-stat");
      if (STATS[key] === undefined) return;
      el.textContent = String(STATS[key]);
      if (el.hasAttribute("data-count")) el.setAttribute("data-count", String(STATS[key]));
    });
  })();

  /* ============ opening gate (19 Dec 2026) ============ */
  (function initOpeningGate() {
    var gate = document.getElementById("openingGate");
    var enterBtn = document.getElementById("gateEnter");
    var gateCode = document.getElementById("gateCode");
    var progress = document.getElementById("gateProgress");
    var progressBar = document.getElementById("gateProgressBar");
    var bootItems = Array.prototype.slice.call(document.querySelectorAll("#gateBootList li"));
    var codeTexts = Array.prototype.slice.call(document.querySelectorAll(".gate-code-text"));
    var termStatus = document.getElementById("gateTermStatus");
    var state = { entered: false, entering: false, bypassed: false, ready: false };
    var timers = [];
    var finishTimer = null;
    var rainRaf = null;
    var rainRunning = false;

    function gateLater(fn, ms) {
      var id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    }
    function setProgress(pct) {
      if (progressBar) progressBar.style.width = pct + "%";
      if (progress) progress.setAttribute("aria-valuenow", String(Math.round(pct)));
    }
    function setBackgroundInert(on) {
      var els = document.querySelectorAll(".skip-link,.site-header,.chapter-nav,#main,.site-footer,.modal-backdrop,.palette-backdrop,#toast");
      Array.prototype.forEach.call(els, function (el) {
        if (on) {
          el.setAttribute("inert", "");
          el.setAttribute("aria-hidden", "true");
        } else {
          el.removeAttribute("inert");
          el.removeAttribute("aria-hidden");
        }
      });
    }
    function stopRain() {
      rainRunning = false;
      if (rainRaf !== null && window.cancelAnimationFrame) window.cancelAnimationFrame(rainRaf);
      rainRaf = null;
    }
    function stopGateLoops() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
      if (finishTimer !== null) { window.clearTimeout(finishTimer); finishTimer = null; }
      stopRain();
    }
    function showFullCode() {
      codeTexts.forEach(function (el) {
        if (el.dataset && el.dataset.html) el.innerHTML = el.dataset.html;
      });
      if (gateCode) gateCode.classList.add("is-complete");
    }
    function completeBoot() {
      bootItems.forEach(function (li) {
        li.classList.add("is-done");
        var mark = li.querySelector(".boot-state");
        if (mark) mark.textContent = "✓";
      });
      setProgress(100);
    }
    function hideGateNow() {
      if (!gate) return;
      gate.hidden = true;
      gate.setAttribute("aria-hidden", "true");
      if ("inert" in gate) gate.inert = true;
      gate.setAttribute("inert", "");
      document.documentElement.classList.remove("gate-locked", "gate-entering");
    }
    function dismissInstant() {
      if (state.entered) return;
      state.entered = true;
      state.entering = false;
      stopGateLoops();
      hideGateNow();
      setBackgroundInert(false);
    }
    function finishEntry() {
      if (state.entered) return;
      state.entered = true;
      state.entering = false;
      stopGateLoops();
      rememberEntry();
      hideGateNow();
      document.documentElement.classList.add("portfolio-entered");
      setBackgroundInert(false);
      window.scrollTo(0, 0);
      var heading = document.getElementById("mainHeading");
      if (heading && heading.focus) {
        try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
      }
    }
    function enterGate() {
      if (!gate || state.entered || state.entering) return false;
      state.entering = true;
      showFullCode();
      completeBoot();
      if (termStatus) termStatus.textContent = "launched ✓ portfolio opening";
      stopRain();
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
      document.documentElement.classList.add("gate-entering");
      finishTimer = window.setTimeout(finishEntry, prefersReduced ? 170 : 690);
      return true;
    }
    window.__enterOpeningGate = enterGate;
    window.__openingGate = { version: "opening-gate-2", enter: enterGate, state: state };

    function hashBypass() {
      var hash = window.location.hash || "";
      if (!hash || hash === "#top") return false;
      if (hash === "#portfolio" || hash === "#enter") return true;
      var id = hash.slice(1);
      try { id = decodeURIComponent(id); } catch (e) { id = hash.slice(1); }
      return !!document.getElementById(id);
    }
    var ENTERED_KEY = "sparsh-portfolio-entered";
    function hasEnteredBefore() { try { return !!(window.localStorage && window.localStorage.getItem(ENTERED_KEY) === "1"); } catch (e) { return false; } }
    function rememberEntry() { try { window.localStorage.setItem(ENTERED_KEY, "1"); } catch (e) {} }
    function shouldBypass() {
      return hasEnteredBefore() || /(?:^|[?&])enter=1(?:&|$)/.test(window.location.search || "") || hashBypass();
    }

    if (!gate) { window.__openingGateReady = true; state.ready = true; return; }

    codeTexts.forEach(function (el) {
      el.dataset.html = el.innerHTML;
      el.dataset.plain = el.textContent.replace(/\s+\n/g, "\n");
    });

    if (shouldBypass()) {
      state.bypassed = true;
      state.ready = true;
      window.__openingGateReady = true;
      dismissInstant();
      return;
    }

    document.documentElement.classList.add("gate-locked");
    setBackgroundInert(true);

    gate.addEventListener("click", function (e) {
      if (e.target && e.target.closest && e.target.closest("[data-gate-link],a")) return;
      enterGate();
    });
    if (enterBtn) enterBtn.addEventListener("click", function () { enterGate(); });
    gate.querySelectorAll("[data-gate-link]").forEach(function (link) {
      link.addEventListener("click", function (e) { e.stopPropagation(); });
    });
    document.addEventListener("keydown", function (e) {
      if (state.entered || state.entering) return;
      var target = e.target;
      var clickedControl = target && target.closest ? target.closest("button") : null;
      var link = target && target.closest ? target.closest("[data-gate-link]") : null;
      if (e.key === "Escape") {
        e.preventDefault();
        enterGate();
      } else if (e.key === "Enter") {
        if (link) return;
        if (clickedControl && clickedControl !== enterBtn) return;
        e.preventDefault();
        enterGate();
      }
    }, true);
    window.addEventListener("hashchange", function () {
      if (!state.entered && !state.entering && shouldBypass()) {
        state.bypassed = true;
        dismissInstant();
      }
    });

    function runBoot() {
      if (prefersReduced) { completeBoot(); return; }
      bootItems.forEach(function (li, idx) {
        gateLater(function () {
          li.classList.add("is-done");
          var mark = li.querySelector(".boot-state");
          if (mark) mark.textContent = "✓";
          setProgress(((idx + 1) / bootItems.length) * 100);
        }, 420 * (idx + 1));
      });
    }

    function typeCodeCycle() {
      if (state.entered || state.entering || prefersReduced) return;
      if (document.hidden) { gateLater(typeCodeCycle, 450); return; }
      codeTexts.forEach(function (el) { el.textContent = ""; });
      if (gateCode) gateCode.classList.remove("is-complete");
      var line = 0, ch = 0;
      (function step() {
        if (state.entered || state.entering) return;
        if (document.hidden) { gateLater(step, 450); return; }
        if (line >= codeTexts.length) {
          showFullCode();
          gateLater(typeCodeCycle, 6500);
          return;
        }
        var el = codeTexts[line];
        var plain = el.dataset.plain || el.textContent || "";
        ch += 1;
        el.textContent = plain.slice(0, ch);
        if (ch >= plain.length) {
          if (el.dataset.html) el.innerHTML = el.dataset.html;
          line += 1;
          ch = 0;
          gateLater(step, 95);
        } else {
          gateLater(step, 16 + (ch % 5) * 3);
        }
      })();
    }

    function initGateRain() {
      if (prefersReduced) return;
      var canvas = document.getElementById("gateRain");
      if (!canvas) return;
      var ctx = null;
      try { ctx = canvas.getContext("2d"); } catch (e) { ctx = null; }
      if (!ctx) { canvas.style.display = "none"; return; }
      var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      var drops = [];
      var width = 0, height = 0;
      var chars = "{}()=>=+-*/;_S>Java01";
      function resize() {
        width = window.innerWidth;
        height = window.innerHeight;
        canvas.width = Math.max(1, Math.floor(width * dpr));
        canvas.height = Math.max(1, Math.floor(height * dpr));
        canvas.style.width = width + "px";
        canvas.style.height = height + "px";
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
        var count = Math.max(18, Math.min(72, Math.floor(width / 22)));
        drops = [];
        for (var i = 0; i < count; i++) {
          drops.push({
            x: Math.random() * width,
            y: Math.random() * height,
            s: 0.45 + Math.random() * 1.15,
            c: chars[Math.floor(Math.random() * chars.length)],
            a: 0.08 + Math.random() * 0.22
          });
        }
      }
      var last = 0;
      function draw(ts) {
        if (!rainRunning || state.entered || state.entering) return;
        if (ts - last < 33) { rainRaf = window.requestAnimationFrame(draw); return; }
        last = ts;
        ctx.clearRect(0, 0, width, height);
        ctx.font = "14px 'JetBrains Mono', monospace";
        ctx.textBaseline = "top";
        for (var i = 0; i < drops.length; i++) {
          var d = drops[i];
          ctx.globalAlpha = d.a;
          ctx.fillStyle = i % 7 === 0 ? "#a3e635" : "#22d3ee";
          ctx.fillText(d.c, d.x, d.y);
          d.y += d.s * 14;
          if (d.y > height + 20) {
            d.y = -20;
            d.x = Math.random() * width;
            d.c = chars[Math.floor(Math.random() * chars.length)];
          }
        }
        ctx.globalAlpha = 1;
        rainRaf = window.requestAnimationFrame(draw);
      }
      function startRain() {
        if (rainRunning || state.entered || state.entering || document.hidden) return;
        rainRunning = true;
        rainRaf = window.requestAnimationFrame(draw);
      }
      function onVisibility() {
        if (document.hidden) stopRain();
        else startRain();
      }
      resize();
      window.addEventListener("resize", resize);
      document.addEventListener("visibilitychange", onVisibility);
      startRain();
    }

    if (!prefersReduced && window.matchMedia && window.matchMedia("(pointer: fine)").matches && enterBtn) {
      enterBtn.addEventListener("pointermove", function (e) {
        var r = enterBtn.getBoundingClientRect();
        var dx = ((e.clientX - (r.left + r.width / 2)) / Math.max(1, r.width)) * 10;
        var dy = ((e.clientY - (r.top + r.height / 2)) / Math.max(1, r.height)) * 6;
        enterBtn.style.transform = "translate(" + dx.toFixed(1) + "px," + dy.toFixed(1) + "px)";
      });
      enterBtn.addEventListener("pointerleave", function () { enterBtn.style.transform = ""; });
    }

    runBoot();
    if (prefersReduced) showFullCode();
    else typeCodeCycle();
    initGateRain();

    state.ready = true;
    window.__openingGateReady = true;
    if (enterBtn && enterBtn.focus) {
      try { enterBtn.focus({ preventScroll: true }); } catch (e) { enterBtn.focus(); }
    }
  })();


  /* ---------- mobile nav ---------- */
  var toggle = document.getElementById("navToggle");
  var nav = document.getElementById("siteNav");
  if (toggle && nav) {
    toggle.addEventListener("click", function () {
      var open = nav.classList.toggle("is-open");
      toggle.setAttribute("aria-expanded", String(open));
      toggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.tagName === "A") {
        nav.classList.remove("is-open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- rotating role line ---------- */
  var roles = [
    "a tiny computer in Java",
    "one LeetCode problem a day",
    "Python tools people can run",
    "open source, in public",
    "systems from scratch"
  ];
  var typedEl = document.getElementById("typedRole");
  if (typedEl && !prefersReduced) {
    var ri = 0, ci = roles[0].length, deleting = false;
    (function tickRole() {
      var word = roles[ri];
      if (!deleting) {
        ci++;
        typedEl.textContent = word.slice(0, ci);
        if (ci >= word.length) { deleting = true; return setTimeout(tickRole, 1900); }
        return setTimeout(tickRole, 52);
      }
      ci--;
      typedEl.textContent = word.slice(0, ci);
      if (ci <= 0) { deleting = false; ri = (ri + 1) % roles.length; return setTimeout(tickRole, 380); }
      setTimeout(tickRole, 26);
    })();
  } else if (typedEl) {
    typedEl.textContent = roles[0];
  }

  /* ---------- terminal typing demo (real commands + real output) ---------- */
  var termCmd = document.getElementById("termCmd");
  var termOut = document.getElementById("termOut");
  var demos = [
    { cmd: "make test", out: "All " + STATS.tinyChecks + " checks passed." },
    { cmd: "java -cp out computer.Main examples/hello.tc", out: "Hello from Tiny Computer!" },
    { cmd: "java -cp out computer.Main examples/debug-countdown.tc --debug", out: "break pc 2  ->  breakpoint set (line 7), [0200] = 5\ncontinue  ->  5 4 3 2 1 · halted in 28 steps" },
    { cmd: "studyloop due", out: "Process Scheduling (Operating Systems) — due today\nBinary Search Trees (DSA) — due today" },
    { cmd: "echo \"4 8 15 0\" | java -cp out computer.Main examples/sum-input.tc", out: "27" }
  ];
  if (termCmd && termOut) {
    if (prefersReduced) {
      termCmd.textContent = demos[0].cmd;
      termOut.textContent = demos[0].out;
    } else {
      var di = 0, ti = 0, phase = "type";
      (function tickTerm() {
        var d = demos[di];
        if (phase === "type") {
          ti++;
          termCmd.textContent = d.cmd.slice(0, ti);
          if (ti >= d.cmd.length) {
            phase = "show";
            termOut.textContent = "";
            return setTimeout(tickTerm, 320);
          }
          return setTimeout(tickTerm, 42);
        }
        if (phase === "show") {
          termOut.textContent = d.out;
          phase = "hold";
          return setTimeout(tickTerm, 2600);
        }
        // hold -> next demo
        ti = 0; phase = "type";
        termOut.textContent = "";
        di = (di + 1) % demos.length;
        setTimeout(tickTerm, 220);
      })();
    }
  }

  /* ---------- scroll reveal ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var revealIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          var el = entry.target;
          var parent = el.parentElement;
          var sibIdx = parent ? Array.prototype.indexOf.call(parent.children, el) : 0;
          var delay = Math.min(Math.max(sibIdx, 0), 5) * 90;
          if (delay && !prefersReduced) {
            el.style.transitionDelay = delay + "ms";
            setTimeout(function () { el.style.transitionDelay = ""; }, delay + 750);
          }
          el.classList.add("is-visible");
          revealIO.unobserve(el);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { revealIO.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("is-visible"); });
  }

  /* ---------- animated counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  function animateCount(el) {
    var target = parseInt(el.getAttribute("data-count"), 10) || 0;
    if (prefersReduced) { el.textContent = target; return; }
    var start = null, dur = 1300;
    function step(ts) {
      if (!start) start = ts;
      var p = Math.min((ts - start) / dur, 1);
      var eased = 1 - Math.pow(1 - p, 3);
      el.textContent = Math.round(target * eased);
      if (p < 1) requestAnimationFrame(step);
    }
    requestAnimationFrame(step);
  }
  if ("IntersectionObserver" in window) {
    var countIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          animateCount(entry.target);
          countIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.4 });
    counters.forEach(function (el) { countIO.observe(el); });
  } else {
    counters.forEach(animateCount);
  }

  /* LeetCode bars */
  var fills = document.querySelectorAll(".bar-fill");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var barIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("animate");
          barIO.unobserve(entry.target);
        }
      });
    }, { threshold: 0.35 });
    fills.forEach(function (el) { barIO.observe(el); });
  } else {
    fills.forEach(function (el) { el.classList.add("animate"); });
  }

  /* ---------- project filter ---------- */
  var filterBtns = document.querySelectorAll(".filter-btn");
  var cards = document.querySelectorAll(".project-card");
  filterBtns.forEach(function (btn) {
    btn.addEventListener("click", function () {
      filterBtns.forEach(function (b) {
        b.classList.remove("is-active");
        b.setAttribute("aria-pressed", "false");
      });
      btn.classList.add("is-active");
      btn.setAttribute("aria-pressed", "true");
      var f = btn.getAttribute("data-filter");
      var shownIndex = 0;
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        var show = f === "all" || cats.indexOf(f) !== -1;
        card.classList.toggle("is-hidden", !show);
        if (show && !prefersReduced) {
          card.classList.remove("card-enter");
          void card.offsetWidth;
          card.style.animationDelay = (shownIndex * 70) + "ms";
          card.classList.add("card-enter");
          shownIndex++;
        }
      });
    });
  });

  /* ---------- active nav link on scroll ---------- */
  var navLinks = document.querySelectorAll('.site-nav a[href^="#"]');
  var sections = ["stats", "about", "roadmap", "projects", "playground", "terminal", "labs", "skills", "connect"]
    .map(function (id) { return document.getElementById(id); })
    .filter(Boolean);
  if ("IntersectionObserver" in window && sections.length) {
    var navIO = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          navLinks.forEach(function (a) {
            a.classList.toggle("is-current", a.getAttribute("href") === "#" + entry.target.id);
          });
        }
      });
    }, { rootMargin: "-40% 0px -55% 0px" });
    sections.forEach(function (s) { navIO.observe(s); });
  }

  /* ---------- night skyline canvas (decorative) ---------- */
  var canvas = document.getElementById("skyline");
  if (canvas) {
    var ctx = canvas.getContext("2d");
    var buildings = [], stars = [], meteors = [], skyParallax = { x: 0, target: 0 }, meteorNext = 0, skyPartyUntil = 0, confetti = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    function buildSkyline() {
      var rect = canvas.getBoundingClientRect();
      W = Math.max(rect.width, 300); H = rect.height || 150;
      canvas.width = W * dpr; canvas.height = H * dpr;
      canvas.style.height = H + "px";
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      buildings = []; stars = [];
      var rand = seededRand(20261218);
      for (var i = 0; i < 90; i++) {
        stars.push({ x: rand() * W, y: rand() * H * 0.45, r: rand() * 1.2 + 0.3, p: rand() * Math.PI * 2 });
      }
      var x = 0;
      while (x < W) {
        var bw = 26 + rand() * 54;
        var bh = H * (0.32 + rand() * 0.55);
        var cols = Math.max(2, Math.floor(bw / 11));
        var rows = Math.max(3, Math.floor(bh / 13));
        var wins = [];
        for (var c = 0; c < cols; c++) {
          for (var r = 0; r < rows; r++) {
            if (rand() > 0.62) wins.push({ cx: c, ry: r, p: rand() * Math.PI * 2, warm: rand() > 0.3 });
          }
        }
        buildings.push({ x: x, w: bw, h: bh, wins: wins, cols: cols, rows: rows, depth: buildings.length % 2 ? 1 : 0.4 });
        x += bw + 2 + rand() * 5;
      }
      drawSkyline(0);
    }
    function seededRand(seed) {
      var s = seed;
      return function () {
        s = (s * 1664525 + 1013904223) % 4294967296;
        return s / 4294967296;
      };
    }
    function drawSkyline(t) {
      ctx.clearRect(0, 0, W, H);
      var isDay = document.body.classList.contains("day-sky");
      var party = t < skyPartyUntil;
      if (isDay) {
        var skyGrad = ctx.createLinearGradient(0, 0, 0, H);
        skyGrad.addColorStop(0, "#38bdf8");
        skyGrad.addColorStop(0.65, "#7dd3fc");
        skyGrad.addColorStop(1, "#e0f2fe");
        ctx.fillStyle = skyGrad;
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = "rgba(253,224,71,0.35)";
        ctx.beginPath(); ctx.arc(W * 0.84, H * 0.24, 22, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#fde047";
        ctx.beginPath(); ctx.arc(W * 0.84, H * 0.24, 12, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "rgba(255,255,255,0.85)";
        for (var ci = 0; ci < 4; ci++) {
          var span = W + 180;
          var cx = (((ci * W * 0.27 + (prefersReduced ? 0 : t * 0.008 * (ci + 1))) % span) + span) % span - 90;
          var cy = H * (0.14 + ci * 0.07);
          ctx.beginPath();
          ctx.ellipse(cx, cy, 34 + ci * 6, 9, 0, 0, Math.PI * 2);
          ctx.ellipse(cx + 22, cy + 3, 24, 7, 0, 0, Math.PI * 2);
          ctx.fill();
        }
      } else {
        stars.forEach(function (s) {
          var a = prefersReduced ? 0.7 : 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t / 900 + s.p));
          ctx.globalAlpha = a;
          ctx.fillStyle = "#bcd7ff";
          ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
        });
        ctx.globalAlpha = 1;
        ctx.fillStyle = "#e8f2ff";
        ctx.beginPath(); ctx.arc(W * 0.86, H * 0.22, 11, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = "#060a13";
        ctx.beginPath(); ctx.arc(W * 0.86 + 7, H * 0.22 - 3, 9, 0, Math.PI * 2); ctx.fill();
        if (!prefersReduced) {
          if (t > meteorNext && meteors.length < 2) {
            meteors.push({ x: W * (0.3 + Math.random() * 0.55), y: H * 0.08 + Math.random() * H * 0.18, vx: -(2.2 + Math.random() * 1.8), vy: 1.1 + Math.random() * 0.7, life: 1 });
            meteorNext = t + 3500 + Math.random() * 4500;
          }
          meteors = meteors.filter(function (m) { return m.life > 0; });
          meteors.forEach(function (m) {
            m.x += m.vx; m.y += m.vy; m.life -= 0.012;
            ctx.save();
            ctx.globalAlpha = Math.max(m.life, 0) * 0.9;
            var grad = ctx.createLinearGradient(m.x, m.y, m.x - m.vx * 14, m.y - m.vy * 14);
            grad.addColorStop(0, "#ffffff");
            grad.addColorStop(1, "rgba(125,211,252,0)");
            ctx.strokeStyle = grad; ctx.lineWidth = 2; ctx.lineCap = "round";
            ctx.beginPath(); ctx.moveTo(m.x, m.y); ctx.lineTo(m.x - m.vx * 14, m.y - m.vy * 14); ctx.stroke();
            ctx.restore();
          });
          ctx.globalAlpha = 1;
        }
      }
      buildings.forEach(function (b, idx) {
        var y = H - b.h;
        var bx = b.x + skyParallax.x * (b.depth || 0.7) * 10;
        ctx.fillStyle = isDay ? (idx % 2 ? "#3b4a63" : "#2c3a52") : (idx % 2 ? "#0a1322" : "#0d1830");
        ctx.fillRect(bx, y, b.w, b.h);
        if (idx % 5 === 0) ctx.fillRect(bx + b.w * 0.35, y - 7, 3, 7);
        b.wins.forEach(function (win) {
          if (isDay && !party) {
            ctx.fillStyle = "rgba(186,230,253,0.45)";
            ctx.fillRect(bx + 4 + win.cx * 11, y + 5 + win.ry * 13, 5, 7);
            return;
          }
          var lit = party || (prefersReduced ? true : (0.5 + 0.5 * Math.sin(t / 1600 + win.p)) > 0.18);
          if (!lit) return;
          ctx.fillStyle = win.warm ? "#ffd166" : "#7dd3fc";
          ctx.globalAlpha = 0.92;
          ctx.fillRect(bx + 4 + win.cx * 11, y + 5 + win.ry * 13, 5, 7);
          ctx.globalAlpha = 1;
        });
      });
      ctx.fillStyle = isDay ? "#22314d" : "#0d1830";
      ctx.fillRect(0, H - 3, W, 3);
      if (confetti.length) {
        confetti = confetti.filter(function (p) { return p.life > 0 && p.y < H + 40; });
        confetti.forEach(function (p) {
          if (!prefersReduced) { p.x += p.vx; p.y += p.vy; p.vy += 0.02; p.rot += p.vr; p.life -= 0.004; }
          ctx.save();
          ctx.globalAlpha = Math.max(Math.min(p.life, 1), 0);
          ctx.translate(p.x, p.y); ctx.rotate(p.rot);
          ctx.fillStyle = p.c;
          ctx.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2);
          ctx.restore();
        });
        ctx.globalAlpha = 1;
      }
    }
    var rafId = null, skyRunning = false, skyVisible = true, skyLast = 0;
    function startSkyline() {
      if (prefersReduced || skyRunning) return;
      skyRunning = true;
      rafId = requestAnimationFrame(loop);
    }
    function stopSkyline() {
      skyRunning = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null;
    }
    function loop(t) {
      if (prefersReduced || !skyVisible) { skyRunning = false; return; }
      if (t - skyLast < 33) { rafId = requestAnimationFrame(loop); return; }
      skyLast = t;
      skyParallax.x += (skyParallax.target - skyParallax.x) * 0.07;
      drawSkyline(t);
      rafId = requestAnimationFrame(loop);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          skyVisible = entry.isIntersecting;
          if (skyVisible) startSkyline(); else stopSkyline();
        });
      }, { threshold: 0.05 }).observe(canvas);
    }
    buildSkyline();
    startSkyline();
    window.__redrawSkyline = function () { drawSkyline(performance.now()); };
    window.__skyParty = function () {
      skyPartyUntil = performance.now() + 4500;
      if (!prefersReduced) {
        var colors = ["#22d3ee", "#a3e635", "#ffa116", "#fb7185"];
        for (var i = 0; i < 90; i++) {
          confetti.push({ x: W / 2 + (Math.random() - 0.5) * W * 0.6, y: -20 - Math.random() * H * 0.5, vx: (Math.random() - 0.5) * 2.4, vy: 1 + Math.random() * 2.2, s: 4 + Math.random() * 5, rot: Math.random() * 6.28, vr: (Math.random() - 0.5) * 0.25, c: colors[i % 4], life: 1 });
        }
        startSkyline();
      }
      drawSkyline(performance.now());
    };
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        stopSkyline();
        buildSkyline();
        if (skyVisible) startSkyline();
      }, 180);
    });
  }
  /* ---------- animated enhancement layer ---------- */
  var isSmallScreen = window.matchMedia("(max-width: 640px)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* scroll progress bar + header shadow */
  var progressEl = document.getElementById("scrollProgress");
  var headerEl = document.querySelector(".site-header");
  var scrollTicking = false;
  var chromeMax = 0;
  function measureChrome() {
    var doc = document.documentElement;
    chromeMax = doc.scrollHeight - doc.clientHeight;
  }
  function updateScrollChrome() {
    var doc = document.documentElement;
    if (!chromeMax) measureChrome();
    if (progressEl) progressEl.style.transform = "scaleX(" + (chromeMax > 0 ? Math.min(1, Math.max(0, doc.scrollTop / chromeMax)) : 0) + ")";
    if (headerEl) headerEl.classList.toggle("is-scrolled", doc.scrollTop > 10);
    scrollTicking = false;
  }
  window.addEventListener("resize", measureChrome, { passive: true });
  window.addEventListener("load", function () { measureChrome(); updateScrollChrome(); });
  window.addEventListener("scroll", function () {
    if (!scrollTicking) { scrollTicking = true; requestAnimationFrame(updateScrollChrome); }
  }, { passive: true });
  updateScrollChrome();

  /* clear filter-enter animation state so hover/tilt transforms stay clean */
  document.querySelectorAll(".project-card").forEach(function (card) {
    card.addEventListener("animationend", function () {
      card.classList.remove("card-enter");
      card.style.animationDelay = "";
    });
  });

  /* 3D tilt + shine tracking (desktop fine pointers only) */
  var tiltTargets = [];
  if (finePointer && !prefersReduced && !isSmallScreen) {
    document.querySelectorAll(".project-card").forEach(function (card) { tiltTargets.push({ el: card, power: 1 }); });
    var termEl = document.querySelector(".terminal");
    if (termEl) tiltTargets.push({ el: termEl, power: 0.35 });
  }
  tiltTargets.forEach(function (item) {
    var el = item.el;
    var tiltRaf = null, tiltX = 0, tiltY = 0;
    el.addEventListener("pointermove", function (e) {
      tiltX = e.clientX; tiltY = e.clientY;
      if (tiltRaf) return;
      tiltRaf = requestAnimationFrame(function () {
        tiltRaf = null;
        var r = el.getBoundingClientRect();
        if (!r.width || !r.height) return;
        var px = (tiltX - r.left) / r.width;
        var py = (tiltY - r.top) / r.height;
        var rx = (0.5 - py) * 7 * item.power;
        var ry = (px - 0.5) * 9 * item.power;
        el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
        el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
        el.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
        el.classList.add("is-tilting");
      });
    });
    el.addEventListener("pointerleave", function () {
      if (tiltRaf) { cancelAnimationFrame(tiltRaf); tiltRaf = null; }
      el.style.transform = "";
      el.classList.remove("is-tilting");
    });
  });

  /* pointer network background (DSA / contribution motif) */
  var netCanvas = document.getElementById("bgNetwork");
  var netMouse = { x: -9999, y: -9999 };
  if (netCanvas) {
    var nctx = netCanvas.getContext("2d");
    var netNodes = [], NW = 0, NH = 0, netRunning = false;
    var netPalette = ["34,211,238", "163,230,53", "255,161,22", "125,211,252"];
    function buildNetwork() {
      NW = window.innerWidth; NH = window.innerHeight;
      var netScale = 0.7;
      netCanvas.width = Math.floor(NW * netScale); netCanvas.height = Math.floor(NH * netScale);
      nctx.setTransform(netScale, 0, 0, netScale, 0, 0);
      var coarsePointer = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
      var count = (isSmallScreen || coarsePointer) ? 18 : (NW < 900 ? 30 : 38);
      netNodes = [];
      for (var i = 0; i < count; i++) {
        netNodes.push({
          x: Math.random() * NW, y: Math.random() * NH,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: 1 + Math.random() * 1.8, c: netPalette[i % netPalette.length]
        });
      }
    }
    function drawNetwork() {
      nctx.clearRect(0, 0, NW, NH);
      var i, j, dx, dy, d2;
      for (i = 0; i < netNodes.length; i++) {
        for (j = i + 1; j < netNodes.length; j++) {
          dx = netNodes[i].x - netNodes[j].x; dy = netNodes[i].y - netNodes[j].y; d2 = dx * dx + dy * dy;
          if (d2 < 16900) {
            nctx.strokeStyle = "rgba(34,211,238," + ((1 - Math.sqrt(d2) / 130) * 0.14).toFixed(3) + ")";
            nctx.lineWidth = 1;
            nctx.beginPath(); nctx.moveTo(netNodes[i].x, netNodes[i].y); nctx.lineTo(netNodes[j].x, netNodes[j].y); nctx.stroke();
          }
        }
        if (!prefersReduced) {
          dx = netNodes[i].x - netMouse.x; dy = netNodes[i].y - netMouse.y; d2 = dx * dx + dy * dy;
          if (d2 < 28900) {
            nctx.strokeStyle = "rgba(163,230,53," + ((1 - Math.sqrt(d2) / 170) * 0.25).toFixed(3) + ")";
            nctx.beginPath(); nctx.moveTo(netNodes[i].x, netNodes[i].y); nctx.lineTo(netMouse.x, netMouse.y); nctx.stroke();
          }
        }
      }
      netNodes.forEach(function (n) {
        if (!prefersReduced) {
          n.x += n.vx; n.y += n.vy;
          if (n.x < 0 || n.x > NW) n.vx *= -1;
          if (n.y < 0 || n.y > NH) n.vy *= -1;
          n.x = Math.max(0, Math.min(NW, n.x)); n.y = Math.max(0, Math.min(NH, n.y));
        }
        nctx.fillStyle = "rgba(" + n.c + ",0.75)";
        nctx.beginPath(); nctx.arc(n.x, n.y, n.r, 0, Math.PI * 2); nctx.fill();
      });
    }
    var netLast = 0;
    function netLoop(ts) {
      if (prefersReduced || document.hidden) { netRunning = false; return; }
      if (ts - netLast > 50) { drawNetwork(); netLast = ts; }
      requestAnimationFrame(netLoop);
    }
    function startNetwork() {
      if (prefersReduced || netRunning) return;
      netRunning = true;
      requestAnimationFrame(netLoop);
    }
    buildNetwork();
    drawNetwork();
    startNetwork();
    document.addEventListener("visibilitychange", function () { if (!document.hidden) startNetwork(); });
    var netResizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(netResizeTimer);
      netResizeTimer = setTimeout(function () { buildNetwork(); drawNetwork(); }, 200);
    });
  }

  /* pointer position feeds the network + skyline parallax; the visible cursor
     layer is the HUD tail below, which only runs while the pointer moves */
  if (finePointer && !prefersReduced && !isSmallScreen) {
    window.addEventListener("pointermove", function (e) {
      netMouse.x = e.clientX; netMouse.y = e.clientY;
      if (typeof skyParallax !== "undefined" && skyParallax) {
        skyParallax.target = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      }
    }, { passive: true });
  }


  /* ============ crazy layer: Tiny Computer playground engine (JS port of the Java assembler/CPU) ============ */
  var TC_REGS = { A: 0, B: 1, C: 2, D: 3 };
  var TC_OPS = {};
  ["LOAD","STORE","ADD","SUB","MUL","DIV","MOD","AND","OR","XOR","INC","DEC","CMP","JMP","JZ","JNZ","JLT","JLE","JGT","JGE","PUSH","POP","CALL","RET","OUT","PRINT","IN","NOP","HLT"].forEach(function (o) { TC_OPS[o] = true; });

  function tcStripComment(line) {
    var inChar = false;
    for (var i = 0; i < line.length; i++) {
      var ch = line.charAt(i);
      if (ch === "'" && (i === 0 || line.charAt(i - 1) !== "\\")) inChar = !inChar;
      if (!inChar && ch === ";") return line.substring(0, i);
    }
    return line;
  }

  function tcSplitOperands(text) {
    var result = [], current = "", inChar = false, depth = 0;
    for (var i = 0; i < text.length; i++) {
      var ch = text.charAt(i);
      if (ch === "'" && (i === 0 || text.charAt(i - 1) !== "\\")) inChar = !inChar;
      if (!inChar && ch === "[") depth++;
      else if (!inChar && ch === "]" && depth > 0) depth--;
      if (!inChar && depth === 0 && ch === ",") { result.push(current.trim()); current = ""; }
      else current += ch;
    }
    if (current.trim() !== "") result.push(current.trim());
    return result;
  }

  function tcParseImmediate(token, lineNo) {
    var v = String(token).trim();
    if (v.length >= 3 && v.charAt(0) === "'" && v.charAt(v.length - 1) === "'") {
      var inside = v.substring(1, v.length - 1);
      if (inside === "\\n") return 10;
      if (inside === "\\t") return 9;
      if (inside === "\\r") return 13;
      if (inside === "\\\\") return 92;
      if (inside === "\\'") return 39;
      if (inside.length !== 1) throw new Error("line " + lineNo + ": character literal must contain one character: " + token);
      return inside.charCodeAt(0);
    }
    var neg = false, s = v;
    if (s.charAt(0) === "-" || s.charAt(0) === "+") { neg = s.charAt(0) === "-"; s = s.substring(1); }
    var n;
    if (/^0[xX][0-9a-fA-F]+$/.test(s)) n = parseInt(s.substring(2), 16);
    else if (s.length > 1 && /^0[0-7]+$/.test(s)) n = parseInt(s, 8);
    else if (/^[0-9]+$/.test(s)) n = parseInt(s, 10);
    else throw new Error("line " + lineNo + ": invalid number: " + token);
    return (neg ? -n : n) | 0;
  }

  function tcParseOperand(token, dataLabels, lineNo) {
    var v = String(token).trim();
    if (/^[A-Da-d]$/.test(v)) return { kind: "reg", reg: TC_REGS[v.toUpperCase()] };
    if (v.charAt(0) === "[" && v.charAt(v.length - 1) === "]") {
      var inside = v.substring(1, v.length - 1).trim();
      if (/^[A-Da-d]$/.test(inside)) return { kind: "ind", reg: TC_REGS[inside.toUpperCase()] };
      if (Object.prototype.hasOwnProperty.call(dataLabels, inside)) return { kind: "mem", value: dataLabels[inside] };
      return { kind: "mem", value: tcParseImmediate(inside, lineNo) };
    }
    if (Object.prototype.hasOwnProperty.call(dataLabels, v)) return { kind: "imm", value: dataLabels[v] | 0 };
    return { kind: "imm", value: tcParseImmediate(v, lineNo) };
  }

  function tcAssembleLine(ln, dataLabels, instrLabels) {
    var text = ln.text;
    var sp = text.search(/\s/);
    var opText = sp < 0 ? text : text.substring(0, sp);
    var rest = sp < 0 ? "" : text.substring(sp).trim();
    var op = opText.toUpperCase();
    if (op === "MOV") op = "LOAD";
    if (!TC_OPS[op]) throw new Error("line " + ln.line + ": unknown opcode: " + opText);
    var ops = rest ? tcSplitOperands(rest) : [];
    function need(n) { if (ops.length !== n) throw new Error("line " + ln.line + ": expected " + n + " operand(s) but found " + ops.length); }
    function regOp(tok) {
      var o = tcParseOperand(tok, dataLabels, ln.line);
      if (o.kind !== "reg") throw new Error("line " + ln.line + ": expected a register (A, B, C or D): " + tok);
      return o;
    }
    function anyOp(tok) { return tcParseOperand(tok, dataLabels, ln.line); }
    var ins = { op: op, a: null, b: null, target: 0, source: text, line: ln.line };
    if (op === "LOAD") { need(2); ins.a = regOp(ops[0]); ins.b = anyOp(ops[1]); }
    else if (op === "STORE") {
      need(2);
      var dest = anyOp(ops[0]), srco = anyOp(ops[1]);
      var destIsMem = dest.kind === "mem" || dest.kind === "ind";
      var srcIsMem = srco.kind === "mem" || srco.kind === "ind";
      if (dest.kind === "reg" && srcIsMem) { ins.a = srco; ins.b = dest; }
      else if (destIsMem && srco.kind === "reg") { ins.a = dest; ins.b = srco; }
      else throw new Error("line " + ln.line + ": STORE syntax is STORE [address], register");
    }
    else if (["ADD","SUB","MUL","DIV","MOD","AND","OR","XOR","CMP"].indexOf(op) >= 0) { need(2); ins.a = regOp(ops[0]); ins.b = anyOp(ops[1]); }
    else if (["INC","DEC","POP","IN"].indexOf(op) >= 0) { need(1); ins.a = regOp(ops[0]); }
    else if (["PUSH","OUT","PRINT"].indexOf(op) >= 0) { need(1); ins.a = anyOp(ops[0]); }
    else if (["JMP","JZ","JNZ","JLT","JLE","JGT","JGE","CALL"].indexOf(op) >= 0) {
      need(1);
      var t = ops[0].trim();
      if (Object.prototype.hasOwnProperty.call(instrLabels, t)) ins.target = instrLabels[t];
      else ins.target = tcParseImmediate(t, ln.line);
    }
    else need(0);
    return ins;
  }

  function tcAssemble(source) {
    var rawLines = String(source).split(/\r\n|\r|\n/);
    var instrLabels = {}, dataLabels = {}, memoryImage = {}, lines = [];
    var nextInstr = 0, nextData = 0, memorySize = 4096;
    for (var i = 0; i < rawLines.length; i++) {
      var lineNo = i + 1;
      var line = tcStripComment(rawLines[i]).trim();
      if (!line) continue;
      var label = null;
      var m = line.match(/^([A-Za-z_][A-Za-z0-9_]*)\s*:\s*(.*)$/);
      if (m) { label = m[1]; line = m[2].trim(); }
      if (!line) { if (label) instrLabels[label] = nextInstr; continue; }
      if (/^MEMORY\s+/i.test(line)) {
        if (label) throw new Error("line " + lineNo + ": MEMORY cannot have a label");
        memorySize = tcParseImmediate(line.replace(/^MEMORY\s+/i, ""), lineNo);
        if (memorySize <= 0) throw new Error("line " + lineNo + ": MEMORY size must be positive");
        continue;
      }
      if (/^DB(\s|$)/i.test(line)) {
        if (label) dataLabels[label] = nextData;
        var vals = line.substring(2).trim();
        if (!vals) throw new Error("line " + lineNo + ": DB needs at least one value");
        tcSplitOperands(vals).forEach(function (tok) { memoryImage[nextData++] = tcParseImmediate(tok, lineNo); });
        continue;
      }
      if (label) instrLabels[label] = nextInstr;
      lines.push({ line: lineNo, text: line });
      nextInstr++;
    }
    var instructions = lines.map(function (ln) { return tcAssembleLine(ln, dataLabels, instrLabels); });
    return { instructions: instructions, memoryImage: memoryImage, instrLabels: instrLabels, dataLabels: dataLabels, memorySize: memorySize };
  }

  function tcCreateMachine(program, inputs) {
    var mem = new Int32Array(program.memorySize);
    Object.keys(program.memoryImage).forEach(function (k) { mem[+k] = program.memoryImage[k] | 0; });
    return { program: program, regs: [0, 0, 0, 0], mem: mem, stack: new Int32Array(256), sp: 256, pc: 0, steps: 0, halted: false, z: false, n: false, c: false, output: "", inputs: (inputs || []).slice(), inputIdx: 0 };
  }
  function tcFailure(ins, msg) { return new Error(msg + " (line " + ins.line + ": " + ins.source + ")"); }
  function tcCheckAddr(m, addr, ins) { if (addr < 0 || addr >= m.mem.length) throw tcFailure(ins, "memory address out of range: " + addr); }
  function tcResolve(m, o, ins) {
    if (!o) throw tcFailure(ins, "missing operand");
    if (o.kind === "imm") return o.value | 0;
    if (o.kind === "reg") return m.regs[o.reg] | 0;
    if (o.kind === "mem") { tcCheckAddr(m, o.value, ins); return m.mem[o.value]; }
    var addr = m.regs[o.reg] | 0; tcCheckAddr(m, addr, ins); return m.mem[addr];
  }
  function tcArith(m, regIdx, value) { var v = value | 0; m.regs[regIdx] = v; m.z = v === 0; m.n = v < 0; m.c = false; }
  function tcPush(m, v, ins) { if (m.sp <= 0) throw tcFailure(ins, "stack overflow"); m.stack[--m.sp] = v | 0; }
  function tcPop(m, ins) { if (m.sp >= 256) throw tcFailure(ins, "stack underflow"); return m.stack[m.sp++]; }

  function tcStep(m) {
    if (m.halted) return;
    var program = m.program.instructions;
    if (m.pc < 0 || m.pc >= program.length) throw new Error("program counter went out of range: " + m.pc);
    var ins = program[m.pc];
    m.steps++; m.pc++;
    var op = ins.op, r;
    if (op === "LOAD") { m.regs[ins.a.reg] = tcResolve(m, ins.b, ins); }
    else if (op === "STORE") {
      var addr = ins.a.kind === "mem" ? ins.a.value : (m.regs[ins.a.reg] | 0);
      tcCheckAddr(m, addr, ins);
      m.mem[addr] = tcResolve(m, ins.b, ins) | 0;
    }
    else if (op === "ADD") tcArith(m, ins.a.reg, m.regs[ins.a.reg] + tcResolve(m, ins.b, ins));
    else if (op === "SUB") tcArith(m, ins.a.reg, m.regs[ins.a.reg] - tcResolve(m, ins.b, ins));
    else if (op === "MUL") tcArith(m, ins.a.reg, m.regs[ins.a.reg] * tcResolve(m, ins.b, ins));
    else if (op === "DIV") { r = tcResolve(m, ins.b, ins); if (r === 0) throw tcFailure(ins, "division by zero"); tcArith(m, ins.a.reg, Math.trunc(m.regs[ins.a.reg] / r)); }
    else if (op === "MOD") { r = tcResolve(m, ins.b, ins); if (r === 0) throw tcFailure(ins, "modulo by zero"); tcArith(m, ins.a.reg, m.regs[ins.a.reg] % r); }
    else if (op === "AND") tcArith(m, ins.a.reg, m.regs[ins.a.reg] & tcResolve(m, ins.b, ins));
    else if (op === "OR") tcArith(m, ins.a.reg, m.regs[ins.a.reg] | tcResolve(m, ins.b, ins));
    else if (op === "XOR") tcArith(m, ins.a.reg, m.regs[ins.a.reg] ^ tcResolve(m, ins.b, ins));
    else if (op === "INC") tcArith(m, ins.a.reg, m.regs[ins.a.reg] + 1);
    else if (op === "DEC") tcArith(m, ins.a.reg, m.regs[ins.a.reg] - 1);
    else if (op === "CMP") { var l = tcResolve(m, ins.a, ins), rv = tcResolve(m, ins.b, ins); m.z = l === rv; m.n = l < rv; m.c = l < rv; }
    else if (op === "JMP") m.pc = ins.target;
    else if (op === "JZ") { if (m.z) m.pc = ins.target; }
    else if (op === "JNZ") { if (!m.z) m.pc = ins.target; }
    else if (op === "JLT") { if (m.n) m.pc = ins.target; }
    else if (op === "JLE") { if (m.n || m.z) m.pc = ins.target; }
    else if (op === "JGT") { if (!m.n && !m.z) m.pc = ins.target; }
    else if (op === "JGE") { if (!m.n) m.pc = ins.target; }
    else if (op === "PUSH") tcPush(m, tcResolve(m, ins.a, ins), ins);
    else if (op === "POP") m.regs[ins.a.reg] = tcPop(m, ins);
    else if (op === "CALL") { tcPush(m, m.pc, ins); m.pc = ins.target; }
    else if (op === "RET") m.pc = tcPop(m, ins);
    else if (op === "OUT") m.output += String.fromCharCode(tcResolve(m, ins.a, ins) & 0xffff);
    else if (op === "PRINT") m.output += String(tcResolve(m, ins.a, ins) | 0) + "\n";
    else if (op === "IN") {
      if (m.inputIdx >= m.inputs.length) throw tcFailure(ins, "input exhausted");
      var tok = m.inputs[m.inputIdx++];
      try { m.regs[ins.a.reg] = tcParseImmediate(tok, ins.line); }
      catch (e) { throw tcFailure(ins, "invalid integer input: " + tok); }
    }
    else if (op === "HLT") m.halted = true;
    // NOP: deliberately do nothing.
  }

  function tcRunSource(source, inputs, maxSteps) {
    var program = tcAssemble(source);
    var m = tcCreateMachine(program, inputs);
    var limit = maxSteps || 1000000, guard = 0;
    while (!m.halted) {
      if (guard++ > limit) throw new Error("step limit exceeded");
      tcStep(m);
    }
    return { output: m.output, steps: m.steps, machine: m, program: program };
  }

  var TinyComputerJS = { assemble: tcAssemble, createMachine: tcCreateMachine, step: tcStep, runSource: tcRunSource };
  if (typeof window !== "undefined") window.TinyComputerPlayground = TinyComputerJS;

  /* ---------- playground UI ---------- */
  var TC_EXAMPLES = {
    hello: ["; Print \"Hello!\" from data memory.", "LOAD B, message", "", "print_loop:", "    LOAD A, [B]", "    CMP A, 0", "    JZ done", "    OUT A", "    INC B", "    JMP print_loop", "", "done:", "    HLT", "", "message: DB 72, 101, 108, 108, 111, 33, 10, 0"].join("\n"),
    countdown: ["; Countdown stored to memory[200] each iteration — made for the debugger.", "; Try: the breakpoint at 'loop' is preset — press Continue, then step.", "LOAD A, 5", "LOAD D, 200", "", "loop:", "    STORE [D], A", "    PRINT A", "    DEC A", "    CMP A, 0", "    JNZ loop", "HLT"].join("\n"),
    factorial: ["; Recursive factorial. Input is in A; the result is returned in A.", "LOAD A, 8", "CALL factorial", "PRINT A", "HLT", "", "factorial:", "    CMP A, 1", "    JLE base", "    PUSH A", "    DEC A", "    CALL factorial", "    POP B", "    MUL A, B", "    RET", "", "base:", "    LOAD A, 1", "    RET"].join("\n"),
    fizzbuzz: ["; FizzBuzz from 1 to 15. C is the counter; A and B are scratch registers.", "LOAD C, 1", "", "loop:", "    LOAD A, C", "    CMP A, 15", "    JGT done", "    LOAD A, C", "    MOD A, 15", "    CMP A, 0", "    JZ fizzbuzz", "    LOAD A, C", "    MOD A, 3", "    CMP A, 0", "    JZ fizz", "    LOAD A, C", "    MOD A, 5", "    CMP A, 0", "    JZ buzz", "    PRINT C", "    INC C", "    JMP loop", "", "fizzbuzz:", "    LOAD B, fizzbuzz_text", "    CALL print_text", "    PRINT C", "    INC C", "    JMP loop", "", "fizz:", "    LOAD B, fizz_text", "    CALL print_text", "    INC C", "    JMP loop", "", "buzz:", "    LOAD B, buzz_text", "    CALL print_text", "    INC C", "    JMP loop", "", "print_text:", "    LOAD A, [B]", "    CMP A, 0", "    JZ print_done", "    OUT A", "    INC B", "    JMP print_text", "print_done:", "    RET", "", "done:", "    HLT", "", "fizz_text: DB 70, 105, 122, 122, 10, 0", "buzz_text: DB 66, 117, 122, 122, 10, 0", "fizzbuzz_text: DB 70, 105, 122, 122, 66, 117, 122, 122, 32, 0"].join("\n"),
    suminput: ["; Add integer tokens from standard input until 0 is entered.", "; Try it: input 4 8 15 0 (in the Input box) gives 27.", "LOAD B, 0", "", "loop:", "    IN A", "    CMP A, 0", "    JZ done", "    ADD B, A", "    JMP loop", "", "done:", "    PRINT B", "    HLT"].join("\n")
  };

  var pgEditor = document.getElementById("tcEditor");
  var pgInput = document.getElementById("tcInput");
  var pgListing = document.getElementById("tcListing");
  var pgStatus = document.getElementById("tcStatus");
  var pgRegs = document.getElementById("tcRegs");
  var pgMemAddr = document.getElementById("tcMemAddr");
  var pgMemVal = document.getElementById("tcMemVal");
  var pgStack = document.getElementById("tcStack");
  var pgOutput = document.getElementById("tcOutput");
  var pg = { program: null, machine: null, breakpoints: {}, source: null, example: "hello" };

  function pgTokens() {
    if (!pgInput) return [];
    return String(pgInput.value || "").split(/\s+/).filter(function (t) { return t !== ""; });
  }
  function pgSetStatus(msg, isError) {
    if (!pgStatus) return;
    pgStatus.textContent = msg;
    pgStatus.classList.toggle("is-error", !!isError);
  }
  function pgLabelAt(pc) {
    if (!pg.program) return "";
    var found = "";
    Object.keys(pg.program.instrLabels).forEach(function (k) { if (pg.program.instrLabels[k] === pc) found = k; });
    return found;
  }
  function pgRenderListing() {
    if (!pgListing) return;
    pgListing.innerHTML = "";
    if (!pg.program) return;
    var m = pg.machine;
    pg.program.instructions.forEach(function (ins, pc) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "tc-row" + (pg.breakpoints[pc] ? " has-bp" : "") + (m && !m.halted && m.pc === pc ? " is-current" : "");
      btn.setAttribute("data-pc", String(pc));
      btn.setAttribute("aria-label", "pc " + pc + ", line " + ins.line + ": " + ins.source + (pg.breakpoints[pc] ? " — breakpoint set, activate to remove" : " — activate to set breakpoint"));
      var label = pgLabelAt(pc);
      var marker = document.createElement("span"); marker.className = "tc-marker"; marker.textContent = (m && !m.halted && m.pc === pc) ? "=>" : "  ";
      var pcel = document.createElement("span"); pcel.className = "tc-pc"; pcel.textContent = ("000" + pc).slice(-3);
      var code = document.createElement("span"); code.className = "tc-code"; code.textContent = ins.source;
      var meta = document.createElement("span"); meta.className = "tc-meta"; meta.textContent = (label ? label + " · " : "") + "L" + ins.line;
      btn.appendChild(marker); btn.appendChild(pcel); btn.appendChild(code); btn.appendChild(meta);
      li.appendChild(btn);
      pgListing.appendChild(li);
    });
  }
  function pgHighlightEditor() {
    if (!pgEditor || !pg.program || !pg.machine || pg.machine.halted) return;
    var ins = pg.program.instructions[pg.machine.pc];
    if (!ins) return;
    try {
      var lines = pgEditor.value.split("\n");
      var start = 0;
      for (var i = 0; i < ins.line - 1 && i < lines.length; i++) start += lines[i].length + 1;
      var end = start + (lines[ins.line - 1] || "").length;
      pgEditor.setSelectionRange(start, end);
    } catch (e) { /* selection API unavailable — listing still shows the current pc */ }
  }
  function pgUpdatePanels(reason, highlight) {
    var m = pg.machine;
    if (!m) return;
    var ins = pg.program.instructions[m.pc];
    var where = m.halted ? "halted" : (ins ? "pc " + m.pc + " · line " + ins.line + " · " + ins.source : "pc " + m.pc);
    pgSetStatus((reason ? reason + " — " : "") + where + " · " + m.steps + " step(s)", false);
    if (pgRegs) pgRegs.textContent = "A=" + m.regs[0] + " B=" + m.regs[1] + " C=" + m.regs[2] + " D=" + m.regs[3] + " · PC=" + m.pc + " SP=" + m.sp + " · Z=" + (m.z ? 1 : 0) + " N=" + (m.n ? 1 : 0);
    if (pgMemAddr && pgMemVal) {
      var addr = parseInt(pgMemAddr.value, 10);
      if (isNaN(addr)) addr = 200;
      pgMemVal.textContent = "[" + addr + "] = " + (addr >= 0 && addr < m.mem.length ? m.mem[addr] : "?");
    }
    if (pgStack) {
      if (m.sp >= 256) pgStack.textContent = "stack: empty";
      else {
        var vals = [];
        for (var i = m.sp; i < Math.min(256, m.sp + 4); i++) vals.push(m.stack[i]);
        pgStack.textContent = "stack top: " + vals.join(", ");
      }
    }
    if (pgOutput) pgOutput.textContent = m.output !== "" ? m.output : "(nothing yet — press Run, Step or Continue)";
    pgRenderListing();
    if (highlight) pgHighlightEditor();
  }
  function pgAssemble() {
    if (!pgEditor) return false;
    try {
      pg.program = TinyComputerJS.assemble(pgEditor.value);
      pg.machine = TinyComputerJS.createMachine(pg.program, pgTokens());
      pg.source = pgEditor.value;
    } catch (e) {
      pg.program = null; pg.machine = null; pg.source = pgEditor.value;
      pgRenderListing();
      pgSetStatus("Assembly error: " + e.message, true);
      if (pgOutput) pgOutput.textContent = "(assembly failed — fix the line above)";
      return false;
    }
    pgUpdatePanels("Assembled — press Step, Continue or Run", false);
    return true;
  }
  function pgEnsure() {
    if (!pgEditor) return false;
    if (!pg.program || !pg.machine || pg.source !== pgEditor.value) return pgAssemble();
    return true;
  }
  function pgRunAll() {
    if (!pgEditor || !pgAssemble()) return;
    var m = pg.machine, guard = 0;
    try {
      while (!m.halted) {
        if (guard++ > 1000000) throw new Error("step limit exceeded (1,000,000)");
        TinyComputerJS.step(m);
      }
      pgUpdatePanels("Halted after " + m.steps + " step(s)", false);
    } catch (e) {
      pgUpdatePanels("Stopped: " + e.message, false);
      pgSetStatus("Stopped: " + e.message, true);
    }
  }
  function pgStepOnce() {
    if (!pgEnsure()) return;
    var m = pg.machine;
    if (m.halted) { pgSetStatus("Already halted — press Reset or Run to start again.", false); return; }
    try {
      TinyComputerJS.step(m);
      pgUpdatePanels(m.halted ? "Halted after " + m.steps + " step(s)" : "Stepped", true);
    } catch (e) {
      pgUpdatePanels("Stopped: " + e.message, false);
      pgSetStatus("Stopped: " + e.message, true);
    }
  }
  function pgContinue() {
    if (!pgEnsure()) return;
    var m = pg.machine;
    if (m.halted) { pgSetStatus("Already halted — press Reset or Run to start again.", false); return; }
    var skipFirst = !!pg.breakpoints[m.pc];
    var guard = 0, first = true;
    try {
      while (!m.halted) {
        if (pg.breakpoints[m.pc] && !(first && skipFirst)) {
          pgUpdatePanels("Breakpoint hit", true);
          return;
        }
        if (guard++ > 1000000) throw new Error("step limit exceeded (1,000,000)");
        TinyComputerJS.step(m);
        first = false;
      }
      pgUpdatePanels("Halted after " + m.steps + " step(s)", false);
    } catch (e) {
      pgUpdatePanels("Stopped: " + e.message, false);
      pgSetStatus("Stopped: " + e.message, true);
    }
  }
  function pgLoadExample(name) {
    if (!pgEditor || !TC_EXAMPLES[name]) return;
    pg.example = name;
    pgEditor.value = TC_EXAMPLES[name];
    pg.breakpoints = {};
    document.querySelectorAll("[data-tc-example]").forEach(function (b) {
      var active = b.getAttribute("data-tc-example") === name;
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
    if (!pgAssemble()) return;
    if (name === "countdown" && pg.program && Object.prototype.hasOwnProperty.call(pg.program.instrLabels, "loop")) {
      var bpPc = pg.program.instrLabels.loop;
      pg.breakpoints[bpPc] = true;
      pgRenderListing();
      pgSetStatus("Assembled — breakpoint preset at pc " + bpPc + " (line " + pg.program.instructions[bpPc].line + ", 'loop'). Press Continue, then Step through the countdown.", false);
    }
  }

  if (pgEditor) {
    var pgRunBtn = document.getElementById("tcRun");
    var pgStepBtn = document.getElementById("tcStep");
    var pgContinueBtn = document.getElementById("tcContinue");
    var pgResetBtn = document.getElementById("tcReset");
    if (pgRunBtn) pgRunBtn.addEventListener("click", pgRunAll);
    if (pgStepBtn) pgStepBtn.addEventListener("click", pgStepOnce);
    if (pgContinueBtn) pgContinueBtn.addEventListener("click", pgContinue);
    if (pgResetBtn) pgResetBtn.addEventListener("click", function () {
      pg.breakpoints = {};
      pgAssemble();
    });
    if (pgInput) pgInput.addEventListener("change", function () { pg.source = null; });
    if (pgMemAddr) pgMemAddr.addEventListener("change", function () { if (pg.machine) pgUpdatePanels("", false); });
    document.querySelectorAll("[data-tc-example]").forEach(function (btn) {
      btn.addEventListener("click", function () { pgLoadExample(btn.getAttribute("data-tc-example")); });
    });
    if (pgListing) pgListing.addEventListener("click", function (e) {
      var row = e.target.closest ? e.target.closest("[data-pc]") : null;
      if (!row || !pg.program) return;
      var pc = parseInt(row.getAttribute("data-pc"), 10);
      if (pg.breakpoints[pc]) {
        delete pg.breakpoints[pc];
        pgRenderListing();
        pgSetStatus("Breakpoint removed at pc " + pc + " (line " + pg.program.instructions[pc].line + ").", false);
      } else {
        pg.breakpoints[pc] = true;
        pgRenderListing();
        pgSetStatus("Breakpoint set at pc " + pc + " (line " + pg.program.instructions[pc].line + "): " + pg.program.instructions[pc].source, false);
      }
    });
    // initial state: assemble whatever is in the editor (the inline Hello program)
    pgAssemble();
    document.querySelectorAll("[data-tc-example]").forEach(function (b) {
      var active = b.getAttribute("data-tc-example") === "hello";
      b.classList.toggle("is-active", active);
      b.setAttribute("aria-pressed", String(active));
    });
  }

  /* ============ crazy layer: toast, day sky, easter egg, magnetic buttons, cursor trail ============ */
  var toastEl = document.getElementById("toast");
  var toastTimer = null;
  function showToast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove("is-show"); }, 3400);
  }

  function copyPageLink() {
    var url = window.location.href;
    function done() { showToast("Link copied — share it anywhere."); }
    function fallback() {
      try {
        var ta = document.createElement("textarea");
        ta.value = url;
        ta.setAttribute("readonly", "");
        ta.style.position = "fixed"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.select();
        var ok = document.execCommand && document.execCommand("copy");
        document.body.removeChild(ta);
        if (ok) done(); else showToast(url);
      } catch (e) { showToast(url); }
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(url).then(done, fallback);
    } else fallback();
  }

  var skyToggleBtn = document.getElementById("skyToggle");
  function applySkyTheme(day, save) {
    document.body.classList.toggle("day-sky", day);
    if (skyToggleBtn) {
      skyToggleBtn.setAttribute("aria-pressed", String(day));
      skyToggleBtn.textContent = day ? "☀ Day sky" : "🌙 Night sky";
    }
    var cap = document.getElementById("skylineCaption");
    if (cap) cap.textContent = day ? "day skyline — same streak, better lighting (toggle for night)" : "night skyline — every lit window is a day I shipped something";
    if (save !== false) { try { localStorage.setItem("sparsh-sky-theme", day ? "day" : "night"); } catch (e) {} }
    if (window.__redrawSkyline) window.__redrawSkyline();
  }
  (function initSkyTheme() {
    var saved = null;
    try { saved = localStorage.getItem("sparsh-sky-theme"); } catch (e) {}
    applySkyTheme(saved === "day", false);
  })();
  if (skyToggleBtn) skyToggleBtn.addEventListener("click", function () {
    applySkyTheme(!document.body.classList.contains("day-sky"), true);
  });

  /* Konami easter egg: ↑↑↓↓←→←→BA lights up the whole skyline */
  (function konami() {
    var seq = ["ArrowUp","ArrowUp","ArrowDown","ArrowDown","ArrowLeft","ArrowRight","ArrowLeft","ArrowRight","b","a"];
    var pos = 0;
    document.addEventListener("keydown", function (e) {
      var tag = e.target && e.target.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      var key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      if (key === seq[pos]) {
        pos++;
        if (pos === seq.length) {
          pos = 0;
          if (window.__skyParty) window.__skyParty();
          showToast("🎉 Konami code! The skyline is partying — every window lit. Nice one.");
          window.scrollTo({ top: 0, behavior: prefersReduced ? "auto" : "smooth" });
        }
      } else {
        pos = key === seq[0] ? 1 : 0;
      }
    });
  })();

  /* magnetic hero buttons (fine pointers only), one style write per frame */
  if (finePointer && !prefersReduced && !isSmallScreen) {
    document.querySelectorAll("[data-magnetic]").forEach(function (el) {
      var magRaf = null, magX = 0, magY = 0;
      el.addEventListener("pointermove", function (e) {
        magX = e.clientX; magY = e.clientY;
        if (magRaf) return;
        magRaf = requestAnimationFrame(function () {
          magRaf = null;
          var r = el.getBoundingClientRect();
          var dx = magX - (r.left + r.width / 2);
          var dy = magY - (r.top + r.height / 2);
          el.style.transform = "translate(" + (dx * 0.16).toFixed(1) + "px," + (dy * 0.22 - 2).toFixed(1) + "px)";
        });
      });
      el.addEventListener("pointerleave", function () {
        if (magRaf) { cancelAnimationFrame(magRaf); magRaf = null; }
        el.style.transform = "";
      });
    });
  }

  /* HUD cursor tail: one canvas, angular reticle brackets + a short fading
     chevron trail behind the pointer. Runs only while moving (the loop stops
     once settled), draws plain strokes (no blur/shadow), and is off for touch
     and reduced motion. The native cursor stays visible. */
  if (finePointer && !prefersReduced && !isSmallScreen) {
    var hudCanvas = document.getElementById("hudCursor");
    var hudCtx = hudCanvas && hudCanvas.getContext("2d");
    if (hudCanvas && hudCtx) {
      var hudW = window.innerWidth, hudH = window.innerHeight;
      var hudTarget = { x: -100, y: -100 }, hudHead = { x: -100, y: -100 };
      var hudTrail = [];
      var hudRunning = false, hudRaf = null, hudLastMove = 0, hudHover = false, hudSeen = false;
      var hudColors = ["#22d3ee", "#a3e635", "#ffa116"];
      function hudResize() {
        hudW = window.innerWidth; hudH = window.innerHeight;
        hudCanvas.width = Math.max(1, hudW); hudCanvas.height = Math.max(1, hudH);
      }
      hudResize();
      var hudResizeTimer = null;
      window.addEventListener("resize", function () {
        clearTimeout(hudResizeTimer);
        hudResizeTimer = setTimeout(hudResize, 160);
      });
      function hudBracket(x, y, r, arm) {
        hudCtx.beginPath();
        hudCtx.moveTo(x - r, y - r + arm); hudCtx.lineTo(x - r, y - r); hudCtx.lineTo(x - r + arm, y - r);
        hudCtx.moveTo(x + r - arm, y - r); hudCtx.lineTo(x + r, y - r); hudCtx.lineTo(x + r, y - r + arm);
        hudCtx.moveTo(x + r, y + r - arm); hudCtx.lineTo(x + r, y + r); hudCtx.lineTo(x + r - arm, y + r);
        hudCtx.moveTo(x - r + arm, y + r); hudCtx.lineTo(x - r, y + r); hudCtx.lineTo(x - r, y + r - arm);
        hudCtx.stroke();
      }
      function hudChevron(x, y, ang, s) {
        var ux = Math.cos(ang), uy = Math.sin(ang), px = -uy, py = ux;
        hudCtx.beginPath();
        hudCtx.moveTo(x - ux * s + px * s * 0.7, y - uy * s + py * s * 0.7);
        hudCtx.lineTo(x + ux * s * 0.3, y + uy * s * 0.3);
        hudCtx.lineTo(x - ux * s - px * s * 0.7, y - uy * s - py * s * 0.7);
        hudCtx.stroke();
      }
      function hudDraw(now) {
        hudCtx.clearRect(0, 0, hudW, hudH);
        var life = 380;
        hudTrail = hudTrail.filter(function (p) { return now - p.t < life; });
        hudCtx.lineWidth = 1.6; hudCtx.lineCap = "round"; hudCtx.lineJoin = "round";
        for (var i = hudTrail.length - 1; i >= 0; i--) {
          var p = hudTrail[i];
          hudCtx.globalAlpha = (1 - (now - p.t) / life) * 0.75;
          hudCtx.strokeStyle = hudColors[i % 3];
          hudChevron(p.x, p.y, p.ang, 4 + (hudTrail.length - i) * 0.35);
        }
        hudCtx.globalAlpha = 1;
        var r = hudHover ? 15 : 11;
        hudCtx.strokeStyle = hudHover ? "#a3e635" : "#22d3ee";
        hudCtx.lineWidth = 1.8;
        hudBracket(hudHead.x, hudHead.y, r, 6);
        hudCtx.fillStyle = "#a3e635";
        hudCtx.fillRect(hudHead.x - 1.2, hudHead.y - 1.2, 2.4, 2.4);
        hudCtx.strokeStyle = "rgba(34,211,238,.8)";
        hudCtx.lineWidth = 1.4;
        hudCtx.beginPath();
        hudCtx.moveTo(hudHead.x - r - 6, hudHead.y); hudCtx.lineTo(hudHead.x - r - 2, hudHead.y);
        hudCtx.moveTo(hudHead.x + r + 2, hudHead.y); hudCtx.lineTo(hudHead.x + r + 6, hudHead.y);
        hudCtx.moveTo(hudHead.x, hudHead.y - r - 6); hudCtx.lineTo(hudHead.x, hudHead.y - r - 2);
        hudCtx.moveTo(hudHead.x, hudHead.y + r + 2); hudCtx.lineTo(hudHead.x, hudHead.y + r + 6);
        hudCtx.stroke();
        hudSeen = true;
      }
      function hudStop() {
        hudRunning = false;
        if (hudRaf) cancelAnimationFrame(hudRaf);
        hudRaf = null;
        hudCtx.clearRect(0, 0, hudW, hudH);
      }
      function hudLoop(now) {
        if (!hudRunning) return;
        var dx = hudTarget.x - hudHead.x, dy = hudTarget.y - hudHead.y;
        hudHead.x += dx * 0.4; hudHead.y += dy * 0.4;
        hudDraw(now);
        if (now - hudLastMove > 420 && Math.abs(dx) < 0.6 && Math.abs(dy) < 0.6) { hudStop(); return; }
        hudRaf = requestAnimationFrame(hudLoop);
      }
      window.addEventListener("pointermove", function (e) {
        var now = performance.now();
        var px = hudTarget.x, py = hudTarget.y;
        hudTarget.x = e.clientX; hudTarget.y = e.clientY;
        if (!hudSeen) { hudHead.x = e.clientX; hudHead.y = e.clientY; }
        var ddx = e.clientX - px, ddy = e.clientY - py;
        if (Math.sqrt(ddx * ddx + ddy * ddy) > 6) {
          hudTrail.unshift({ x: e.clientX, y: e.clientY, t: now, ang: Math.atan2(ddy, ddx) });
          if (hudTrail.length > 14) hudTrail.length = 14;
        }
        hudHover = !!(e.target && e.target.closest && e.target.closest("a,button,input,textarea,select,label,[tabindex]"));
        hudLastMove = now;
        if (!hudRunning) { hudRunning = true; hudRaf = requestAnimationFrame(hudLoop); }
      }, { passive: true });
      document.addEventListener("pointerleave", hudStop);
      document.addEventListener("visibilitychange", function () { if (document.hidden) hudStop(); });
      window.__hudCursor = {
        isRunning: function () { return hudRunning; },
        hasDrawn: function () { return hudSeen; },
        trailLength: function () { return hudTrail.length; }
      };
    }
  }

  /* ============ DSA streak heatmap (GitHub API commit dates, embedded) ============ */
  var DSA_BY_DATE = {"2026-01-10":5,"2026-01-17":5,"2026-01-21":6,"2026-01-31":5,"2026-02-03":5,"2026-02-10":5,"2026-02-17":5,"2026-02-20":5,"2026-03-01":6,"2026-03-07":5,"2026-03-13":5,"2026-03-20":5,"2026-03-24":5,"2026-04-02":5,"2026-04-06":6,"2026-04-13":5,"2026-04-20":5,"2026-04-23":5,"2026-05-02":5,"2026-05-08":5,"2026-05-14":6,"2026-05-21":5,"2026-05-25":5,"2026-06-03":5,"2026-06-06":5,"2026-06-14":5,"2026-06-21":5,"2026-06-24":6,"2026-07-03":5,"2026-07-08":5,"2026-07-15":5,"2026-07-22":5,"2026-07-26":5,"2026-08-04":6,"2026-08-07":5,"2026-08-14":5,"2026-08-22":5,"2026-08-25":5,"2026-09-03":5,"2026-09-08":6,"2026-09-14":5,"2026-09-22":5,"2026-09-26":5,"2026-10-05":5,"2026-10-08":5,"2026-10-15":6,"2026-10-23":5,"2026-10-26":5,"2026-11-04":5,"2026-11-09":5,"2026-11-15":5,"2026-11-22":6,"2026-11-27":5,"2026-12-06":5,"2026-12-09":5,"2026-12-11":46,"2026-12-12":1,"2026-12-13":1,"2026-12-14":2,"2026-12-15":2,"2026-12-16":2,"2026-12-17":2,"2026-12-18":2,"2026-12-19":2,"2026-12-20":2,"2026-12-21":2,"2026-12-22":2,"2026-12-23":2,"2026-12-24":2,"2026-12-25":2,"2026-12-26":2,"2026-12-27":2,"2026-12-30":4,"2026-12-31":2,"2027-01-02":2};
  var HM_MONTHS = ["Jan","Feb","Mar","Apr","May","Jun","Jul","Aug","Sep","Oct","Nov","Dec"];
  var HM_DAYS = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
  function hmDateUTC(ms) { return new Date(ms); }
  function hmISO(ms) {
    var d = new Date(ms);
    function pad(n) { return (n < 10 ? "0" : "") + n; }
    return d.getUTCFullYear() + "-" + pad(d.getUTCMonth() + 1) + "-" + pad(d.getUTCDate());
  }
  function hmFmt(ms) {
    var d = new Date(ms);
    return HM_DAYS[d.getUTCDay()] + ", " + d.getUTCDate() + " " + HM_MONTHS[d.getUTCMonth()] + " " + d.getUTCFullYear();
  }
  function hmLevel(n) { return n <= 0 ? 0 : n === 1 ? 1 : n === 2 ? 2 : n <= 4 ? 3 : 4; }
  (function buildHeatmap() {
    var grid = document.getElementById("heatmapGrid");
    if (!grid) return;
    var detail = document.getElementById("heatmapDetail");
    var totalsEl = document.getElementById("heatmapTotals");
    var dates = Object.keys(DSA_BY_DATE).sort();
    var total = 0;
    dates.forEach(function (d) { total += DSA_BY_DATE[d] || 0; });
    function parseDay(s) { var p = s.split("-"); return Date.UTC(+p[0], +p[1] - 1, +p[2]); }
    var min = parseDay(dates[0]), max = parseDay(dates[dates.length - 1]);
    var start = min - new Date(min).getUTCDay() * 86400000;
    var end = max + (6 - new Date(max).getUTCDay()) * 86400000;
    if (totalsEl) totalsEl.textContent = total + " commits · " + dates.length + " active days · " + hmFmt(min).substring(5) + " — " + hmFmt(max).substring(5) + " · stats as of " + STATS.asOf;
    if (detail) detail.textContent = total + " commits on " + dates.length + " days — hover, tap or tab to a square for its count.";
    var prevMonth = -1;
    for (var w = start; w <= end; w += 7 * 86400000) {
      var col = document.createElement("div");
      col.className = "hm-col";
      var lab = document.createElement("span");
      lab.className = "hm-month";
      var mon = new Date(w).getUTCMonth();
      lab.textContent = mon !== prevMonth ? HM_MONTHS[mon] : "";
      prevMonth = mon;
      col.appendChild(lab);
      for (var d = 0; d < 7; d++) {
        var ms = w + d * 86400000;
        var iso = hmISO(ms);
        var n = DSA_BY_DATE[iso] || 0;
        var cell;
        if (n > 0) {
          cell = document.createElement("button");
          cell.type = "button";
        } else {
          cell = document.createElement("span");
        }
        cell.className = "hm-cell lvl" + hmLevel(n);
        cell.setAttribute("data-date", iso);
        cell.setAttribute("data-count", String(n));
        cell.setAttribute("aria-label", hmFmt(ms) + " — " + n + (n === 1 ? " commit" : " commits") + " in the DSA repo");
        cell.title = hmFmt(ms) + " · " + n + (n === 1 ? " commit" : " commits");
        col.appendChild(cell);
      }
      grid.appendChild(col);
    }
    function selectCell(cell) {
      grid.querySelectorAll(".hm-cell.is-selected").forEach(function (c) { c.classList.remove("is-selected"); });
      cell.classList.add("is-selected");
      if (!detail) return;
      var ms = parseDay(cell.getAttribute("data-date"));
      var n = parseInt(cell.getAttribute("data-count"), 10) || 0;
      detail.textContent = hmFmt(ms) + " — " + (n > 0 ? n + (n === 1 ? " commit" : " commits") + " in the DSA repo, one question per commit." : "0 commits — a quiet day (or an exam day).");
    }
    grid.addEventListener("pointerover", function (e) {
      var cell = e.target.closest ? e.target.closest(".hm-cell") : null;
      if (cell) selectCell(cell);
    });
    grid.addEventListener("focusin", function (e) {
      var cell = e.target.closest ? e.target.closest(".hm-cell") : null;
      if (cell) selectCell(cell);
    });
    grid.addEventListener("click", function (e) {
      var cell = e.target.closest ? e.target.closest(".hm-cell") : null;
      if (cell) selectCell(cell);
    });
  })();

  /* ============ project detail modal ============ */
  var PROJECT_DETAILS = {
    "tiny-computer": {
      title: "Tiny Computer in Java", path: "~/tiny-computer-java",
      desc: "A complete miniature computer in one dependency-free Java project: a two-pass assembler, a Harvard-architecture CPU with memory, stack and I/O — plus an interactive step-through debugger. Write assembly, set a breakpoint, watch registers change.",
      metrics: [STATS.tinyChecks + " checks passing (make test)", "CI green on Java 17 & 21", "5 examples: hello, factorial, fizzbuzz, sum-input, debug-countdown", "--debug debugger: breakpoints by label/pc/line, step, continue, regs/mem/stack, set, reset"],
      links: [["Live demo ↗", "https://the-sparsh-shukla.github.io/tiny-computer-java/"], ["Source code ↗", "https://github.com/the-sparsh-shukla/tiny-computer-java"], ["Try the in-browser playground ↓", "#playground"]]
    },
    "dsa": {
      title: "DSA — LeetCode in Java", path: "~/DSA",
      desc: "My daily problem-solving log: LeetCode problems solved in Java, organised in LeetHub-style folders by problem. One new problem every day, pushed the same day as exactly one commit — the commit history is the streak, and the heatmap above is drawn from it. Confident patterns so far: arrays/strings, hashing, two pointers, stacks/queues, linked lists, trees/heaps, binary search.",
      metrics: [STATS.solved + " solved — " + STATS.easy + " Easy · " + STATS.medium + " Medium · " + STATS.hard + " Hard", STATS.dsaCommits + " commits in the DSA repo (one question = one commit)", "Daily Java streak, running since December 2026", "Still learning: graphs & dynamic programming (next up, not mastered yet)"],
      links: [["Browse solutions ↗", "https://github.com/the-sparsh-shukla/DSA"], ["LeetCode profile ↗", "https://leetcode.com/u/sparsh-shukla"], ["See the streak heatmap ↓", "#stats"]]
    },
    "studyloop": {
      title: "StudyLoop", path: "~/studyloop",
      desc: "A spaced-repetition study planner that lives in your terminal. Add topics, grade yourself after each review, and StudyLoop schedules the next appearance with SM-2 — topics for near exams jump the queue. No accounts, no sync, no dependencies; one small JSON file you own.",
      metrics: [STATS.studyloopTests + " tests passing", "CI on Python 3.10–3.13", "SM-2 scheduling + exam-aware ordering", "Zero dependencies — pure standard library"],
      links: [["See it on GitHub ↗", "https://github.com/the-sparsh-shukla/studyloop"]]
    },
    "dev-toolkit": {
      title: "Dev Toolkit", path: "~/dev-toolkit",
      desc: "A growing box of small, focused developer utilities in pure Python standard library — JSON and CSV converters, a JWT decoder, password and hash tools, file organisers and duplicate finders, text and Markdown helpers. Run any tool straight away, nothing to install.",
      metrics: [STATS.devTools + " tools across 6 categories", "Pure Python standard library — nothing to install", "Data, security, files, docs, text & examples"],
      links: [["Grab a tool ↗", "https://github.com/the-sparsh-shukla/dev-toolkit"]]
    },
    "dsv-project": {
      title: "Data Science & Visualization Lab", path: "~/DSV-PROJECT",
      desc: "Coursework lab — eleven hands-on practical experiments walking the data-science path end to end: Python and NumPy foundations, data preparation and exploration, visualisation with Matplotlib, machine learning with scikit-learn, web data and time series — notebooks ready to run.",
      metrics: ["Coursework lab experiments (11 practicals)", "11 experiments", "Pandas · NumPy · Matplotlib · scikit-learn", "End-to-end workflow, notebooks ready to run"],
      links: [["Explore the lab ↗", "https://github.com/the-sparsh-shukla/DSV-PROJECT"]]
    },
    "student-performance-predictor": {
      title: "Student Performance Predictor", path: "~/Student-Performance-Predictor",
      desc: "Logistic-regression pass/fail predictor over 8 signals (study hours, attendance, previous grade, sleep, extracurriculars, internet access, family support, parent education). Dataset provenance: synthetic — generated in-repo by data/generate_dataset.py (seeded, 500 rows); it is not real institutional student data (using real institutional data is listed as future work in the repo roadmap). The metrics below are as reported in the repo README on that synthetic dataset.",
      metrics: ["80% accuracy · 0.83 ROC-AUC (repo-reported, on synthetic data)", "500-row synthetic dataset generated by data/generate_dataset.py · 8 signals", "Logistic regression pass/fail predictor — not trained on real students"],
      links: [["See the model ↗", "https://github.com/the-sparsh-shukla/Student-Performance-Predictor"]]
    },
    "playnest": {
      title: "PlayNest", path: "~/playnest",
      desc: "A YouTube-style video platform built jointly with Yatharth Kashyap (GitHub yatharthkashyap22-lab), co-author on the first commit. Plain HTML/CSS/JS, no build step: feed, playable watch page, search and categories, Shorts-style vertical feed, a miniplayer that moves the same video so playback continues while browsing, a play queue with autoplay, channel pages, subscriptions feed, library (history, liked, watch later, playlists) and upload (video file plays in-session; video URL uploads persist locally). Honest limits: this is a static local demo — no accounts, no server uploads, no cross-device sync yet; a real backend is later roadmap.",
      metrics: ["Joint build with Yatharth Kashyap — co-author on the first commit, credited by name here", "Feed + watch + search + Shorts + miniplayer + queue", "Channel pages, subscriptions feed, library and proper upload (file plays in-session, URL persists)", "Static HTML/CSS/JS demo — backend, accounts and server uploads are later, not claimed"],
      links: [["Live site ↗", "https://the-sparsh-shukla.github.io/playnest/"], ["Source code ↗", "https://github.com/the-sparsh-shukla/playnest"], ["Yatharth on GitHub ↗", "https://github.com/yatharthkashyap22-lab"]]
    }
  };

  var modalEl = document.getElementById("projectModal");
  var modalLastFocus = null;
  function openProject(slug) {
    var d = PROJECT_DETAILS[slug];
    if (!d || !modalEl) return;
    document.getElementById("modalTitle").textContent = d.title;
    document.getElementById("modalPath").textContent = d.path;
    document.getElementById("modalDesc").textContent = d.desc;
    var metricsEl = document.getElementById("modalMetrics");
    metricsEl.innerHTML = "";
    d.metrics.forEach(function (mtext) {
      var li = document.createElement("li");
      li.textContent = mtext;
      metricsEl.appendChild(li);
    });
    var linksEl = document.getElementById("modalLinks");
    linksEl.innerHTML = "";
    d.links.forEach(function (pair) {
      var a = document.createElement("a");
      a.href = pair[1];
      a.textContent = pair[0];
      if (pair[1].charAt(0) === "#") {
        a.addEventListener("click", function () { closeProject(); });
      } else {
        a.target = "_blank"; a.rel = "noopener";
      }
      linksEl.appendChild(a);
    });
    modalLastFocus = document.activeElement;
    modalEl.hidden = false;
    document.body.style.overflow = "hidden";
    var closeBtn = document.getElementById("modalClose");
    if (closeBtn) closeBtn.focus();
  }
  function closeProject() {
    if (!modalEl || modalEl.hidden) return;
    modalEl.hidden = true;
    document.body.style.overflow = "";
    if (modalLastFocus && modalLastFocus.focus) modalLastFocus.focus();
  }
  if (modalEl) {
    document.querySelectorAll("[data-project]").forEach(function (btn) {
      btn.addEventListener("click", function () { openProject(btn.getAttribute("data-project")); });
    });
    var modalCloseBtn = document.getElementById("modalClose");
    if (modalCloseBtn) modalCloseBtn.addEventListener("click", closeProject);
    modalEl.addEventListener("click", function (e) { if (e.target === modalEl) closeProject(); });
    document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeProject(); });
  }

  /* ============ Ctrl/⌘ K command palette ============ */
  var paletteEl = document.getElementById("palette");
  var paletteInput = document.getElementById("paletteInput");
  var paletteList = document.getElementById("paletteList");
  var paletteLastFocus = null;
  var paletteActive = 0;
  var paletteVisibleItems = [];
  function paletteJump(hash) {
    closePalette();
    var target = document.querySelector(hash);
    if (target) target.scrollIntoView({ behavior: prefersReduced ? "auto" : "smooth", block: "start" });
    try { history.pushState(null, "", hash); } catch (e) {}
  }
  function buildPaletteItems() {
    var items = [];
    [["Home", "#top", "top home hero"], ["Stats & streak heatmap", "#stats", "stats streak heatmap leetcode dsa commits"], ["About", "#about", "about sparsh bio"], ["My Journey roadmap", "#roadmap", "roadmap journey timeline milestones"], ["Projects", "#projects", "projects repos work"], ["Tiny Computer playground", "#playground", "playground tiny computer run code debug assembler"], ["Terminal", "#terminal", "terminal shell commandline help projects streak"], ["Live labs", "#labs", "labs studyloop sm2 json uuid base64 tools demo"], ["Skills", "#skills", "skills java python stack"], ["Connect", "#connect", "connect contact links github linkedin"]].forEach(function (s) {
      items.push({ title: s[0], type: "Section", keys: s[2], run: function () { paletteJump(s[1]); } });
    });
    Object.keys(PROJECT_DETAILS).forEach(function (slug) {
      var d = PROJECT_DETAILS[slug];
      items.push({ title: d.title + " — details", type: "Project", keys: slug + " " + d.path, run: function () { closePalette(); openProject(slug); } });
    });
    items.push({ title: "Playground — load Countdown (debugger preset)", type: "Playground", keys: "countdown breakpoint debug loop", run: function () { paletteJump("#playground"); pgLoadExample("countdown"); } });
    items.push({ title: "Playground — load Hello", type: "Playground", keys: "hello example run", run: function () { paletteJump("#playground"); pgLoadExample("hello"); } });
    items.push({ title: "Toggle day / night skyline", type: "Action", keys: "sky theme day night", run: function () { closePalette(); applySkyTheme(!document.body.classList.contains("day-sky"), true); paletteJump("#top"); } });
    items.push({ title: "Play my DSA streak as music", type: "Action", keys: "music play heatmap song streak sound melody", run: function () { paletteJump("#stats"); setTimeout(function () { playStreakMusic(); }, 400); } });
    items.push({ title: "Copy link to this page", type: "Action", keys: "copy share link url", run: function () { closePalette(); copyPageLink(); } });
    items.push({ title: "Download résumé (PDF)", type: "Action", keys: "resume cv pdf download", run: function () { closePalette(); window.open("assets/Sparsh-Shukla-Resume.pdf", "_blank"); } });
    items.push({ title: "Print résumé", type: "Action", keys: "print resume cv pdf", run: function () { closePalette(); window.print(); } });
    [["GitHub ↗", "https://github.com/the-sparsh-shukla"], ["LeetCode ↗", "https://leetcode.com/u/sparsh-shukla"], ["Codeforces ↗", "https://codeforces.com/profile/sparshshukla"], ["LinkedIn ↗", "https://www.linkedin.com/in/sparsh-shukla"]].forEach(function (l) {
      items.push({ title: l[0], type: "Link", keys: l[1], run: function () { closePalette(); window.open(l[1], "_blank", "noopener"); } });
    });
    return items;
  }
  var PALETTE_ITEMS = buildPaletteItems();
  function paletteFilter(q) {
    var needle = String(q || "").trim().toLowerCase();
    if (!needle) return PALETTE_ITEMS.slice();
    return PALETTE_ITEMS.filter(function (it) {
      return (it.title + " " + it.type + " " + it.keys).toLowerCase().indexOf(needle) >= 0;
    });
  }
  function paletteRender() {
    if (!paletteList) return;
    paletteVisibleItems = paletteFilter(paletteInput ? paletteInput.value : "");
    if (paletteActive >= paletteVisibleItems.length) paletteActive = Math.max(0, paletteVisibleItems.length - 1);
    paletteList.innerHTML = "";
    paletteVisibleItems.forEach(function (it, idx) {
      var li = document.createElement("li");
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "palette-item" + (idx === paletteActive ? " is-active" : "");
      btn.setAttribute("data-idx", String(idx));
      var t = document.createElement("span"); t.className = "palette-item-title"; t.textContent = it.title;
      var ty = document.createElement("span"); ty.className = "palette-item-type"; ty.textContent = it.type;
      btn.appendChild(t); btn.appendChild(ty);
      li.appendChild(btn);
      paletteList.appendChild(li);
    });
    if (!paletteVisibleItems.length) {
      var li2 = document.createElement("li");
      li2.className = "palette-empty";
      li2.textContent = "Nothing matches — try “play”, “sky” or “link”.";
      paletteList.appendChild(li2);
    }
  }
  function openPalette() {
    if (!paletteEl) return;
    paletteLastFocus = document.activeElement;
    paletteEl.hidden = false;
    document.body.style.overflow = "hidden";
    paletteActive = 0;
    if (paletteInput) { paletteInput.value = ""; paletteInput.focus(); }
    paletteRender();
  }
  function closePalette() {
    if (!paletteEl || paletteEl.hidden) return;
    paletteEl.hidden = true;
    document.body.style.overflow = "";
    if (paletteLastFocus && paletteLastFocus.focus) paletteLastFocus.focus();
  }
  function paletteRunActive() {
    var it = paletteVisibleItems[paletteActive];
    if (it) it.run();
  }
  if (paletteEl) {
    var paletteBtn = document.getElementById("paletteBtn");
    if (paletteBtn) paletteBtn.addEventListener("click", openPalette);
    paletteEl.addEventListener("click", function (e) { if (e.target === paletteEl) closePalette(); });
    if (paletteInput) {
      paletteInput.addEventListener("input", function () { paletteActive = 0; paletteRender(); });
      paletteInput.addEventListener("keydown", function (e) {
        if (e.key === "ArrowDown") { e.preventDefault(); paletteActive = Math.min(paletteVisibleItems.length - 1, paletteActive + 1); paletteRender(); }
        else if (e.key === "ArrowUp") { e.preventDefault(); paletteActive = Math.max(0, paletteActive - 1); paletteRender(); }
        else if (e.key === "Enter") { e.preventDefault(); paletteRunActive(); }
      });
    }
    if (paletteList) paletteList.addEventListener("click", function (e) {
      var btn = e.target.closest ? e.target.closest("[data-idx]") : null;
      if (!btn) return;
      paletteActive = parseInt(btn.getAttribute("data-idx"), 10) || 0;
      paletteRunActive();
    });
    document.addEventListener("keydown", function (e) {
      if ((e.ctrlKey || e.metaKey) && (e.key === "k" || e.key === "K")) {
        e.preventDefault();
        if (paletteEl.hidden) openPalette(); else closePalette();
      } else if (e.key === "Escape") {
        closePalette();
      }
    });
  }

  /* ============ My Journey roadmap: scroll-filled line + lighting nodes ============ */
  (function roadmap() {
    var section = document.getElementById("roadmap");
    if (!section) return;
    var fill = document.getElementById("roadmapFill");
    var items = Array.prototype.slice.call(section.querySelectorAll(".roadmap-item"));
    function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
    var cachedTop = 0, cachedHeight = 1, cachedItemTops = [];
    function measureRoadmap() {
      var sy = window.pageYOffset || 0;
      var sr = section.getBoundingClientRect();
      cachedTop = sr.top + sy;
      cachedHeight = Math.max(sr.height, 1);
      cachedItemTops = items.map(function (item) { return item.getBoundingClientRect().top + sy; });
    }
    function update() {
      if (!cachedItemTops.length) measureRoadmap();
      var anchor = (window.pageYOffset || 0) + window.innerHeight * 0.72;
      var progress = clamp01((anchor - cachedTop) / cachedHeight);
      if (fill) fill.style.height = (progress * 100).toFixed(1) + "%";
      items.forEach(function (item, idx) {
        var lit = (anchor - cachedItemTops[idx]) >= 8;
        if (item.classList.contains("is-lit") !== lit) item.classList.toggle("is-lit", lit);
      });
    }
    if (prefersReduced) {
      if (fill) fill.style.height = "100%";
      items.forEach(function (item) { item.classList.add("is-lit"); });
      return;
    }
    var running = false, ticking = false;
    function requestUpdate() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(function () { ticking = false; if (running && !document.hidden) update(); });
    }
    function onScroll() { requestUpdate(); }
    function onResize() { cachedItemTops = []; measureRoadmap(); requestUpdate(); }
    function start() {
      if (running) return;
      running = true;
      measureRoadmap();
      window.addEventListener("scroll", onScroll, { passive: true });
      window.addEventListener("resize", onResize);
      update();
    }
    function stop() {
      running = false;
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onResize);
    }
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) start(); else stop();
        });
      }, { threshold: 0.02 }).observe(section);
    } else {
      start();
    }
    document.addEventListener("visibilitychange", function () {
      if (!document.hidden && running) update();
    });
    update();
  })();

  /* connect actions: copy link + print résumé */
  var copyBtn = document.getElementById("copyLinkBtn");
  if (copyBtn) copyBtn.addEventListener("click", copyPageLink);
  var printBtn = document.getElementById("printBtn");
  if (printBtn) printBtn.addEventListener("click", function () { window.print(); });


  /* ============ extraordinary layer (18 Dec 2026) ============ */
  function copyTextValue(text, doneMsg) {
    function finish(ok) { showToast(ok ? doneMsg : "Copy failed - select the text and copy it manually."); return ok; }
    function fallback() {
      var ta = document.createElement("textarea");
      ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
      document.body.appendChild(ta); ta.select();
      var ok = false; try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
      document.body.removeChild(ta); return finish(ok);
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      return navigator.clipboard.writeText(text).then(function () { return finish(true); }, function () { return fallback(); });
    }
    return fallback();
  }
  document.querySelectorAll("[data-copy-target]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var el = document.getElementById(btn.getAttribute("data-copy-target"));
      if (!el) return;
      var val = ("value" in el) ? el.value : el.textContent;
      if (!val) { showToast("Nothing to copy yet."); return; }
      copyTextValue(val, "Copied to clipboard.");
    });
  });

  /* Opening gate replaced the old boot intro; bootDismiss stays as a compatibility alias. */
  var bootDismiss = function () { if (window.__enterOpeningGate) return window.__enterOpeningGate(); };

  /* aurora layer above the particle network; pauses when hidden, fps-adaptive */
  var auroraState = { enabled: false, running: false, fps: 0 };
  (function initAurora() {
    var canvas = document.getElementById("auroraCanvas");
    if (!canvas || prefersReduced) return;
    if (760 > window.innerWidth) return;
    var coarse = window.matchMedia && window.matchMedia("(pointer: coarse)").matches;
    if (coarse) return;
    var ctx = canvas.getContext("2d");
    if (!ctx) return;
    auroraState.enabled = true;
    var stars = [];
    for (var i = 0; i < 90; i++) stars.push({ x: Math.random(), y: Math.random(), p: Math.random() * 6.28, d: Math.random() });
    var pointer = { x: 0, tx: 0 };
    var rafId = null, frames = 0, lastFps = performance.now(), started = performance.now(), lastDraw = 0;
    function resize() {
      canvas.width = Math.max(320, Math.floor(window.innerWidth / 2));
      canvas.height = Math.max(240, Math.floor(window.innerHeight / 2));
      canvas.style.width = window.innerWidth + "px";
      canvas.style.height = window.innerHeight + "px";
    }
    function draw(t) {
      var w = canvas.width, h = canvas.height;
      ctx.clearRect(0, 0, w, h);
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      var lift = Math.min(window.scrollY * 0.04, 60);
      ctx.globalCompositeOperation = "lighter";
      var blobs = [[.16, .18, "rgba(34,211,238,.20)"], [.55, .08, "rgba(163,230,53,.13)"], [.85, .28, "rgba(251,113,133,.12)"], [.38, .62, "rgba(167,139,250,.14)"], [.72, .78, "rgba(255,161,22,.10)"]];
      blobs.forEach(function (b, bi) {
        var cx = (b[0] + Math.sin(t * 0.00011 + bi * 1.7) * 0.045 + pointer.x * 0.05) * w;
        var cy = (b[1] + Math.cos(t * 0.00009 + bi) * 0.03) * h + lift * 0.2;
        var r = Math.max(w, h) * 0.42;
        var g = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
        g.addColorStop(0, b[2]); g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g; ctx.beginPath(); ctx.arc(cx, cy, r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "rgba(226,246,255,.8)";
      stars.forEach(function (s) {
        ctx.globalAlpha = 0.25 + 0.6 * Math.abs(Math.sin(t * 0.001 + s.p));
        ctx.fillRect(s.x * w, (s.y * h + lift * s.d) % h, 1.4, 1.4);
      });
      ctx.globalAlpha = 1;
    }
    function loop(t) {
      if (!auroraState.running) return;
      if (t - lastDraw < 40) { rafId = requestAnimationFrame(loop); return; }
      lastDraw = t;
      frames++;
      if (t - lastFps >= 1000) {
        auroraState.fps = frames; frames = 0; lastFps = t;
        if (t - started > 2500 && 18 > auroraState.fps) { stopAurora(); return; }
      }
      draw(t); rafId = requestAnimationFrame(loop);
    }
    function startAurora() {
      if (auroraState.running || !auroraState.enabled) return;
      auroraState.running = true; started = performance.now(); lastFps = started; frames = 0;
      rafId = requestAnimationFrame(loop);
    }
    function stopAurora() {
      auroraState.running = false;
      if (rafId) cancelAnimationFrame(rafId);
      rafId = null; canvas.style.display = "none";
    }
    window.addEventListener("resize", resize, { passive: true });
    window.addEventListener("pointermove", function (e) { pointer.tx = e.clientX / Math.max(1, window.innerWidth) - 0.5; }, { passive: true });
    document.addEventListener("visibilitychange", function () {
      if (document.hidden) { auroraState.running = false; if (rafId) cancelAnimationFrame(rafId); rafId = null; }
      else startAurora();
    });
    resize(); startAurora();
  })();

  /* sticky chapter side-nav (desktop) with scroll progress + active section */
  (function initChapterNav() {
    var navEl = document.getElementById("chapterNav");
    if (!navEl) return;
    var links = Array.prototype.slice.call(navEl.querySelectorAll("[data-chapter]"));
    var fill = document.getElementById("chapterFill");
    function setActive(id) {
      links.forEach(function (a) {
        var on = a.getAttribute("data-chapter") === id;
        a.classList.toggle("is-active", on);
        if (on) a.setAttribute("aria-current", "true"); else a.removeAttribute("aria-current");
      });
    }
    links.forEach(function (a) {
      a.addEventListener("click", function (e) { e.preventDefault(); paletteJump("#" + a.getAttribute("data-chapter")); });
    });
    var sections = links.map(function (a) { return document.getElementById(a.getAttribute("data-chapter")); }).filter(function (s) { return !!s; });
    var hasIO = "IntersectionObserver" in window;
    if (hasIO) {
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (en) { if (en.isIntersecting) setActive(en.target.id); });
      }, { rootMargin: "-42% 0px -52% 0px", threshold: 0 });
      sections.forEach(function (s) { io.observe(s); });
    }
    var ticking = false;
    var cachedMax = 0;
    function measureChapter() { cachedMax = Math.max(0, document.documentElement.scrollHeight - window.innerHeight); }
    function onScroll() {
      if (ticking) return; ticking = true;
      requestAnimationFrame(function () {
        ticking = false;
        var max = cachedMax;
        var pct = max > 0 ? Math.min(100, Math.max(0, (window.scrollY / max) * 100)) : 0;
        if (fill) fill.style.height = pct + "%";
        if (!hasIO) {
          var current = sections[0] || null;
          sections.forEach(function (s) { if (s.getBoundingClientRect().top < window.innerHeight * 0.45) current = s; });
          if (current) setActive(current.id);
        }
      });
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    measureChapter();
    window.addEventListener("resize", function () { measureChapter(); onScroll(); }, { passive: true });
    window.addEventListener("load", function () { measureChapter(); onScroll(); });
    onScroll();
  })();

  /* interactive portfolio terminal */
  var dsaSortedDates = Object.keys(DSA_BY_DATE).sort();
  var dsaTotalCommits = 0;
  dsaSortedDates.forEach(function (d) { dsaTotalCommits += DSA_BY_DATE[d] || 0; });
  function terminalOutput(raw) {
    var original = String(raw || "").trim();
    var lower = original.toLowerCase();
    var parts = lower.split(/\s+/).filter(function (x) { return !!x; });
    var cmd = parts[0] || "";
    if (cmd === "clear") return null;
    if (cmd === "echo") return original.slice(4).trim();
    if (cmd === "help") return [
      "Available commands:",
      "  help       show this list",
      "  projects   featured repos",
      "  skills     stack + proof",
      "  streak     LeetCode + DSA numbers (stats as of " + STATS.asOf + ")",
      "  tiny       Tiny Computer in Java",
      "  studyloop  StudyLoop SM-2 planner",
      "  labs       jump to the live labs",
      "  socials    GitHub / LeetCode / Codeforces / LinkedIn",
      "  contact    same links, contact-style",
      "  about      whoami",
      "  echo ...  print text",
      "  date       current date and time",
      "  clear      wipe this pane"
    ].join("\n");
    if (cmd === "projects") return [
      "Featured repos:",
      "  tiny-computer-java  assembler + CPU + --debug debugger (" + STATS.tinyChecks + " checks)",
      "  studyloop           SM-2 spaced-repetition planner (" + STATS.studyloopTests + " tests)",
      "  DSA                 daily LeetCode in Java, one commit per question (" + STATS.solved + " solved)",
      "  playnest            YouTube-style video platform with Yatharth Kashyap — feed, Shorts, queue, channels (static demo, backend later)",
      "More work:",
      "  dev-toolkit         " + STATS.devTools + " small developer utilities, stdlib only",
      "  DSV-PROJECT         coursework lab: 11 data-science experiments",
      "  Student-Performance-Predictor  ML pass/fail model (synthetic dataset)"
    ].join("\n");
    if (cmd === "skills") return "Confident: Java 17/21 · arrays/strings, hashing, two pointers, stacks/queues, linked lists, trees/heaps, binary search · assemblers and CPUs\nPython 3.10+ · stdlib CLI tools · Pandas / NumPy / scikit-learn\nGit and GitHub · GitHub Pages · CI · HTML / CSS / JS\nStill learning: graphs · dynamic programming\nProof: " + STATS.solved + " LeetCode solved · Tiny Computer " + STATS.tinyChecks + " checks · StudyLoop " + STATS.studyloopTests + " tests (stats as of " + STATS.asOf + ")";
    if (cmd === "streak" || cmd === "stats") return STATS.solved + " LeetCode solved (" + STATS.easy + " Easy / " + STATS.medium + " Medium / " + STATS.hard + " Hard)\n" + STATS.dsaCommits + " DSA commits · " + STATS.activeDays + " active days (" + (dsaSortedDates[0] || "-") + " to " + (dsaSortedDates[dsaSortedDates.length - 1] || "-") + ")\nLatest solve: 1796 Second Largest Digit in a String (2 Jan 2027)\nStats as of " + STATS.asOf + " · DSA-repo solves: one problem = one commit in the DSA repo; Daily Challenge: leetcode-daily-challenge.";
    if (cmd === "tiny") return "Tiny Computer in Java - assembler + CPU + --debug debugger\n" + STATS.tinyChecks + " checks passing · CI green on Java 17 and 21\nTry it in the Tiny Computer playground.";
    if (cmd === "studyloop") return "StudyLoop - SM-2 spaced-repetition planner (Python)\n" + STATS.studyloopTests + " tests passing · CI on Python 3.10-3.13\nTry the live SM-2 demo in Labs.";
    if (cmd === "socials" || cmd === "contact" || cmd === "links") return "GitHub     https://github.com/the-sparsh-shukla\nLeetCode   https://leetcode.com/u/sparsh-shukla\nCodeforces https://codeforces.com/profile/sparshshukla\nLinkedIn   https://www.linkedin.com/in/sparsh-shukla\nEmail      sparsh.shukla@zohomail.in\nRésumé       assets/Sparsh-Shukla-Resume.pdf";
    if (cmd === "about" || cmd === "whoami") return "Sparsh Shukla - B.Tech CSE (2nd year), Institute of Engineering & Technology.\nCode. Learn. Build.";
    if (cmd === "labs") return "Opening Labs - SM-2 demo plus JSON / UUID / Base64 tools...";
    if (cmd === "date") return new Date().toString();
    if (cmd === "open") {
      var map = { home: "#top", stats: "#stats", terminal: "#terminal", about: "#about", journey: "#roadmap", roadmap: "#roadmap", projects: "#projects", playground: "#playground", labs: "#labs", skills: "#skills", connect: "#connect" };
      var dest = map[parts[1] || ""];
      return dest ? ("Opening " + parts[1] + "...") : "Usage: open stats terminal about journey projects playground labs skills connect]";
    }
    return 'command not found: ' + cmd + '\nType "help" for commands.';
  }
  var termIo = document.getElementById("termIo");
  var termForm = document.getElementById("termForm");
  var termInput = document.getElementById("termInput");
  var termHistory = [], termHistoryIndex = -1;
  function printTerm(text, cls) {
    if (!termIo) return;
    var p = document.createElement("p");
    p.className = "term-line" + (cls ? " " + cls : "");
    p.textContent = text;
    termIo.appendChild(p);
    while (termIo.children.length > 140) termIo.removeChild(termIo.firstChild);
    termIo.scrollTop = termIo.scrollHeight;
  }
  function runTerminalCommand(raw) {
    var trimmed = String(raw || "").trim();
    if (!trimmed) return "";
    printTerm("$ " + trimmed, "term-echo");
    var out = terminalOutput(trimmed);
    if (out === null) {
      if (termIo) termIo.innerHTML = "";
      printTerm("Pane cleared. Type \"help\" to begin.", "term-dim");
      return "";
    }
    printTerm(out);
    var cmd = trimmed.toLowerCase().split(/\s+/)[0];
    if (cmd === "labs") setTimeout(function () { paletteJump("#labs"); }, 300);
    if (cmd === "open") {
      var map2 = { home: "#top", stats: "#stats", terminal: "#terminal", about: "#about", journey: "#roadmap", roadmap: "#roadmap", projects: "#projects", playground: "#playground", labs: "#labs", skills: "#skills", connect: "#connect" };
      var target = trimmed.toLowerCase().split(/\s+/)[1];
      if (map2[target]) setTimeout(function () { paletteJump(map2[target]); }, 300);
    }
    return out;
  }
  if (termIo && termForm && termInput) {
    printTerm("SparshOS 2.0 - portfolio shell. Type \"help\" and press Enter.", "term-dim");
    printTerm("Try: projects · streak · tiny · studyloop · socials", "term-dim");
    termForm.addEventListener("submit", function (e) {
      e.preventDefault();
      var val = termInput.value;
      if (val.trim() && termHistory[termHistory.length - 1] !== val.trim()) termHistory.push(val.trim());
      termHistoryIndex = termHistory.length;
      runTerminalCommand(val);
      termInput.value = "";
      termInput.focus();
    });
    termInput.addEventListener("keydown", function (e) {
      if (e.key === "ArrowUp") {
        e.preventDefault();
        if (termHistory.length && termHistoryIndex > 0) { termHistoryIndex--; termInput.value = termHistory[termHistoryIndex]; }
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        if (termHistoryIndex < termHistory.length - 1) { termHistoryIndex++; termInput.value = termHistory[termHistoryIndex]; }
        else { termHistoryIndex = termHistory.length; termInput.value = ""; }
      }
    });
    document.querySelectorAll("[data-term-cmd]").forEach(function (btn) {
      btn.addEventListener("click", function () {
        var c = btn.getAttribute("data-term-cmd");
        runTerminalCommand(c);
        termInput.focus();
      });
    });
    var shell = document.querySelector(".term-shell");
    if (shell) shell.addEventListener("click", function (e) {
      if (!e.target.closest || !e.target.closest("button")) termInput.focus();
    });
  }

  /* StudyLoop SM-2 demo */
  var sm2Queue = [];
  function sm2Next(state, grade) {
    var ease = state && state.ease ? state.ease : 2.5;
    var reps = state && state.reps ? state.reps : 0;
    var interval = state && state.interval ? state.interval : 0;
    if (grade === "again") return { reps: 0, ease: Math.max(1.3, ease), interval: 0, repeat: "10 min" };
    var nextInterval;
    if (reps === 0) nextInterval = 1;
    else if (reps === 1) nextInterval = 6;
    else nextInterval = Math.max(1, Math.round(interval * ease));
    var nextEase = ease;
    if (grade === "easy") nextEase = Math.min(2.8, Math.round((ease + 0.15) * 100) / 100);
    return { reps: reps + 1, ease: nextEase, interval: nextInterval, repeat: nextInterval === 1 ? "1 day" : nextInterval + " days" };
  }
  (function initSm2() {
    var termInput2 = document.getElementById("sm2Term");
    var addBtn = document.getElementById("sm2Add");
    var curEl = document.getElementById("sm2Current");
    var metaEl = document.getElementById("sm2Meta");
    var resEl = document.getElementById("sm2Result");
    var queueEl = document.getElementById("sm2Queue");
    var gradeBtns = Array.prototype.slice.call(document.querySelectorAll(".sm2-grade"));
    if (!termInput2 || !addBtn || !curEl) return;
    function render(resultText) {
      var cur = sm2Queue[0] || null;
      curEl.textContent = cur ? cur.term : "No term yet";
      if (metaEl) metaEl.textContent = cur ? ("repetitions " + cur.reps + " · ease " + Number(cur.ease).toFixed(2) + " · interval " + cur.interval + (cur.interval === 1 ? " day" : " days")) : "Add a term to start reviewing.";
      if (queueEl) queueEl.textContent = sm2Queue.length ? ("Queue: " + sm2Queue.map(function (q) { return q.term; }).join(" → ")) : "Queue: -";
      if (resEl && resultText) resEl.textContent = resultText;
      gradeBtns.forEach(function (b) { b.disabled = !cur; });
    }
    function addTerm() {
      var t = termInput2.value.trim();
      if (!t) { showToast("Type a term first."); termInput2.focus(); return; }
      sm2Queue.push({ term: t, reps: 0, ease: 2.5, interval: 0 });
      termInput2.value = "";
      render("Added \"" + t + "\". Grade it below - watch reps, interval and ease update.");
      termInput2.focus();
    }
    addBtn.addEventListener("click", addTerm);
    termInput2.addEventListener("keydown", function (e) { if (e.key === "Enter") { e.preventDefault(); addTerm(); } });
    gradeBtns.forEach(function (b) {
      b.addEventListener("click", function () {
        var cur = sm2Queue[0];
        if (!cur) return;
        var grade = b.getAttribute("data-grade");
        var nx = sm2Next(cur, grade);
        cur.reps = nx.reps; cur.ease = nx.ease; cur.interval = nx.interval;
        var label = grade === "again" ? "Again" : (grade === "easy" ? "Easy" : "Good");
        var msg = label + " - next review in " + nx.repeat + " · repetition " + nx.reps + " · ease " + Number(nx.ease).toFixed(2);
        sm2Queue.push(sm2Queue.shift());
        render(msg);
      });
    });
    render();
  })();

  /* dev-toolkit tools, client-side */
  function formatJSONText(text) { return JSON.stringify(JSON.parse(String(text)), null, 2); }
  function minifyJSONText(text) { return JSON.stringify(JSON.parse(String(text))); }
  function uuidv4() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    var bytes = new Uint8Array(16);
    if (window.crypto && window.crypto.getRandomValues) window.crypto.getRandomValues(bytes);
    else for (var i = 0; i < 16; i++) bytes[i] = Math.floor(Math.random() * 256);
    bytes[6] = (bytes[6] & 15) | 64; bytes[8] = (bytes[8] & 63) | 128;
    var hex = [];
    for (var j = 0; j < 16; j++) hex.push(("0" + bytes[j].toString(16)).slice(-2));
    return hex.slice(0, 4).join("") + "-" + hex.slice(4, 6).join("") + "-" + hex.slice(6, 8).join("") + "-" + hex.slice(8, 10).join("") + "-" + hex.slice(10, 16).join("");
  }
  function encodeB64(text) {
    var bin = "";
    if (window.TextEncoder) {
      var bytes = new TextEncoder().encode(String(text));
      for (var i = 0; i < bytes.length; i++) bin += String.fromCharCode(bytes[i]);
    } else bin = unescape(encodeURIComponent(String(text)));
    return btoa(bin);
  }
  function decodeB64(text) {
    var bin = atob(String(text).trim());
    if (window.TextDecoder) {
      var bytes = new Uint8Array(bin.length);
      for (var i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      return new TextDecoder().decode(bytes);
    }
    return decodeURIComponent(escape(bin));
  }
  (function initTools() {
    var jsonIn = document.getElementById("jsonInput");
    var jsonOut = document.getElementById("jsonOutput");
    var jsonStatus = document.getElementById("jsonStatus");
    function runJson(minify) {
      if (!jsonIn || !jsonOut) return;
      try {
        jsonOut.value = minify ? minifyJSONText(jsonIn.value) : formatJSONText(jsonIn.value);
        if (jsonStatus) jsonStatus.textContent = minify ? "Valid JSON - minified." : "Valid JSON - formatted.";
      } catch (err) {
        jsonOut.value = "";
        if (jsonStatus) jsonStatus.textContent = "Invalid JSON: " + err.message;
      }
    }
    var jf = document.getElementById("jsonFormat");
    var jm = document.getElementById("jsonMinify");
    if (jf) jf.addEventListener("click", function () { runJson(false); });
    if (jm) jm.addEventListener("click", function () { runJson(true); });
    if (jsonIn && jsonOut && jsonIn.value.trim()) runJson(false);
    var uuidBtn = document.getElementById("uuidGen");
    var uuidOut = document.getElementById("uuidOut");
    var uuidStatus = document.getElementById("uuidStatus");
    if (uuidBtn && uuidOut) uuidBtn.addEventListener("click", function () {
      uuidOut.value = uuidv4();
      if (uuidStatus) uuidStatus.textContent = "Fresh UUID v4 generated locally.";
    });
    var b64In = document.getElementById("b64Input");
    var b64Out = document.getElementById("b64Output");
    var b64Status = document.getElementById("b64Status");
    var encBtn = document.getElementById("b64EncodeBtn");
    var decBtn = document.getElementById("b64DecodeBtn");
    if (encBtn && b64In && b64Out) encBtn.addEventListener("click", function () {
      try { b64Out.value = encodeB64(b64In.value); if (b64Status) b64Status.textContent = "Encoded to Base64 (UTF-8 safe)."; }
      catch (err) { b64Out.value = ""; if (b64Status) b64Status.textContent = "Encode failed: " + err.message; }
    });
    if (decBtn && b64In && b64Out) decBtn.addEventListener("click", function () {
      try { b64Out.value = decodeB64(b64In.value); if (b64Status) b64Status.textContent = "Decoded from Base64 (UTF-8 safe)."; }
      catch (err) { b64Out.value = ""; if (b64Status) b64Status.textContent = "Decode failed - is that valid Base64?"; }
    });
  })();

  /* contribution-to-music player: DSA heatmap as a melody, Play-click only */
  var musicState = { playing: false, timers: [], nodes: [], ctx: null, lastDate: null };
  function musicFreqForCount(n) {
    var degree = n < 2 ? 0 : (n < 3 ? 2 : (n < 5 ? 4 : (n < 7 ? 5 : (n < 11 ? 7 : 9))));
    var steps = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21];
    return 196 * Math.pow(2, steps[degree] / 12);
  }
  function musicHighlight(date) {
    var grid = document.getElementById("heatmapGrid");
    if (!grid) return null;
    var prev = grid.querySelector(".hm-cell.is-playing");
    if (prev) prev.classList.remove("is-playing");
    if (!date) return null;
    var cell = grid.querySelector('[data-date="' + date + '"]');
    if (cell) cell.classList.add("is-playing");
    return cell;
  }
  function setMusicStatus(t) { var el = document.getElementById("musicStatus"); if (el) el.textContent = t; }
  function setMusicButtons() {
    var p = document.getElementById("musicPlayBtn");
    var s = document.getElementById("musicStopBtn");
    if (p) p.disabled = musicState.playing;
    if (s) s.disabled = !musicState.playing;
  }
  function stopStreakMusic(completed) {
    musicState.timers.forEach(function (t) { clearTimeout(t); });
    musicState.timers = [];
    musicState.nodes.forEach(function (o) { try { o.stop(); } catch (e) {} try { o.disconnect(); } catch (e) {} });
    musicState.nodes = [];
    musicHighlight(null);
    var was = musicState.playing;
    musicState.playing = false;
    setMusicButtons();
    if (was || completed) setMusicStatus(completed ? ("Finished - " + dsaSortedDates.length + " active days played.") : "Stopped.");
  }
  function playStreakMusic() {
    if (musicState.playing) return;
    var dates = dsaSortedDates.slice();
    if (!dates.length) { setMusicStatus("No commit days to play yet."); return; }
    var soundOk = true;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) soundOk = false;
      else {
        if (!musicState.ctx) musicState.ctx = new AC();
        if (musicState.ctx.state === "suspended") musicState.ctx.resume();
      }
    } catch (e) { soundOk = false; }
    musicState.playing = true;
    setMusicButtons();
    setMusicStatus(soundOk ? ("Playing " + dates.length + " active days...") : "Sound unavailable in this browser - playing highlights only.");
    var muteEl = document.getElementById("musicMute");
    dates.forEach(function (date, i) {
      var timer = setTimeout(function () {
        musicHighlight(date);
        musicState.lastDate = date;
        if (soundOk && musicState.ctx && !(muteEl && muteEl.checked)) {
          try {
            var osc = musicState.ctx.createOscillator();
            var gain = musicState.ctx.createGain();
            var now = musicState.ctx.currentTime;
            osc.type = "sine";
            osc.frequency.value = musicFreqForCount(DSA_BY_DATE[date] || 0);
            gain.gain.setValueAtTime(0.0001, now);
            gain.gain.exponentialRampToValueAtTime(0.12, now + 0.02);
            gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
            osc.connect(gain); gain.connect(musicState.ctx.destination);
            osc.start(now); osc.stop(now + 0.18);
            musicState.nodes.push(osc);
          } catch (e) {}
        }
      }, i * 150);
      musicState.timers.push(timer);
    });
    musicState.timers.push(setTimeout(function () { stopStreakMusic(true); }, dates.length * 150 + 250));
  }
  (function initMusicButtons() {
    var playBtn = document.getElementById("musicPlayBtn");
    var stopBtn = document.getElementById("musicStopBtn");
    if (playBtn) playBtn.addEventListener("click", playStreakMusic);
    if (stopBtn) stopBtn.addEventListener("click", function () { stopStreakMusic(false); });
    setMusicButtons();
  })();

  /* spotlight hover on cards (fine pointers only; extends the project-card glow) */
  if (finePointer && !prefersReduced) {
    document.addEventListener("pointermove", function (e) {
      var card = e.target && e.target.closest ? e.target.closest(".stat-card,.skill-panel,.leetcode-panel,.connect-card,.lab-panel,.term-shell") : null;
      if (!card) return;
      var r = card.getBoundingClientRect();
      card.style.setProperty("--mx", (((e.clientX - r.left) / Math.max(1, r.width)) * 100) + "%");
      card.style.setProperty("--my", (((e.clientY - r.top) / Math.max(1, r.height)) * 100) + "%");
    }, { passive: true });
  }

  /* futuristic HUD: rAF-throttled pointer spotlight for cards/panels (fine pointers, motion allowed) */
  if (finePointer && !prefersReduced) {
    var hudTicking = false, hudEvent = null;
    document.addEventListener("pointermove", function (e) {
      hudEvent = e;
      if (hudTicking) return;
      hudTicking = true;
      requestAnimationFrame(function () {
        hudTicking = false;
        var ev = hudEvent; hudEvent = null;
        if (!ev || !ev.target || !ev.target.closest) return;
        var el = ev.target.closest(".project-card,.stat-card,.skill-panel,.leetcode-panel,.heatmap-panel,.connect-card,.lab-card,.roadmap-card,.tc-panel,.modal-panel,.palette-panel");
        if (!el) return;
        var r = el.getBoundingClientRect();
        el.style.setProperty("--mx", (((ev.clientX - r.left) / Math.max(1, r.width)) * 100) + "%");
        el.style.setProperty("--my", (((ev.clientY - r.top) / Math.max(1, r.height)) * 100) + "%");
      });
    }, { passive: true });
  }
  window.__futuristic = { version: "hud-2026-12-21", stats: STATS, themes: ["deep-space", "glass-hud"] };

  window.__extraordinary = {
    version: "extraordinary-1",
    bootDismiss: function () { return bootDismiss(); },
    auroraState: auroraState,
    terminalOutput: terminalOutput,
    runTerminalCommand: runTerminalCommand,
    sm2Next: sm2Next,
    getSm2Queue: function () { return sm2Queue.map(function (q) { return { term: q.term, reps: q.reps, ease: q.ease, interval: q.interval }; }); },
    tools: { formatJSON: formatJSONText, minifyJSON: minifyJSONText, uuid: uuidv4, encodeBase64: encodeB64, decodeBase64: decodeB64 },
    playStreakMusic: playStreakMusic,
    stopStreakMusic: stopStreakMusic,
    musicState: musicState
  };

  /* portal zoom: portrait / Journey entry zooms through a glowing portal into My Journey.
     Plain clicks only; modified/middle clicks keep native new-tab behaviour.
     Reduced motion never reaches here (listener returns, native anchor jumps).
     Esc cancels before arrival; cleanup always runs, so it can never trap. */
  (function initPortalZoom() {
    var overlay = document.getElementById("portalOverlay");
    var target = document.getElementById("roadmap");
    var heading = document.getElementById("roadmapHeading");
    if (!overlay || !target) return;
    var running = false;
    var timers = [];
    function later(fn, ms) { timers.push(window.setTimeout(fn, ms)); }
    function cleanup() {
      timers.forEach(function (id) { window.clearTimeout(id); });
      timers = [];
      overlay.classList.remove("is-active");
      document.body.classList.remove("portal-zooming", "portal-arrived");
      overlay.hidden = true;
      running = false;
    }
    function arrive() {
      var root = document.documentElement;
      var prev = root.style.scrollBehavior;
      root.style.scrollBehavior = "auto";
      var top = target.getBoundingClientRect().top + (window.pageYOffset || 0);
      window.scrollTo(0, top);
      root.style.scrollBehavior = prev;
      if (window.history && window.history.pushState) {
        try { window.history.pushState(null, "", "#roadmap"); } catch (e) {}
      }
      document.body.classList.add("portal-arrived");
      if (heading && heading.focus) {
        try { heading.focus({ preventScroll: true }); } catch (e) { heading.focus(); }
      }
    }
    function runPortal(originEl) {
      if (running) return false;
      if (prefersReduced) { arrive(); return true; }
      var x = window.innerWidth / 2, y = window.innerHeight / 2;
      if (originEl && originEl.getBoundingClientRect) {
        var r = originEl.getBoundingClientRect();
        x = r.left + r.width / 2; y = r.top + r.height / 2;
      }
      overlay.style.setProperty("--portal-x", x + "px");
      overlay.style.setProperty("--portal-y", y + "px");
      overlay.hidden = false;
      overlay.classList.remove("is-active");
      void overlay.offsetWidth; /* restart CSS animations cleanly */
      running = true;
      document.body.classList.add("portal-zooming");
      overlay.classList.add("is-active");
      later(arrive, 420);   /* jump under the flash */
      later(cleanup, 950); /* settle back clean */
      later(cleanup, 2000); /* safety net */
      return true;
    }
    window.__portalZoom = { run: runPortal, cleanup: cleanup, isRunning: function () { return running; } };
    document.addEventListener("click", function (e) {
      var a = e.target && e.target.closest ? e.target.closest('a[href="#roadmap"]') : null;
      if (!a) return;
      if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
      if (prefersReduced || running) { if (running) e.preventDefault(); return; }
      e.preventDefault();
      runPortal(a);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && running) cleanup();
    });
  })();

  /* test/debug hooks (harmless, used by the build verification) */
  window.__portfolioData = { dsaByDate: DSA_BY_DATE, projectDetails: PROJECT_DETAILS, paletteItems: PALETTE_ITEMS, stats: STATS };

})();
