(function () {
  "use strict";
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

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
    { cmd: "make test", out: "All 33 checks passed." },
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
  var sections = ["about", "projects", "skills", "stats", "connect"]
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
    var buildings = [], stars = [], meteors = [], skyParallax = { x: 0, target: 0 }, meteorNext = 0, W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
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
      // stars
      stars.forEach(function (s) {
        var a = prefersReduced ? 0.7 : 0.35 + 0.35 * (0.5 + 0.5 * Math.sin(t / 900 + s.p));
        ctx.globalAlpha = a;
        ctx.fillStyle = "#bcd7ff";
        ctx.beginPath(); ctx.arc(s.x, s.y, s.r, 0, Math.PI * 2); ctx.fill();
      });
      ctx.globalAlpha = 1;
      // moon
      ctx.fillStyle = "#e8f2ff";
      ctx.beginPath(); ctx.arc(W * 0.86, H * 0.22, 11, 0, Math.PI * 2); ctx.fill();
      ctx.fillStyle = "#060a13";
      ctx.beginPath(); ctx.arc(W * 0.86 + 7, H * 0.22 - 3, 9, 0, Math.PI * 2); ctx.fill();
      // shooting stars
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
      // skyline silhouette, back row then front row (mouse parallax by depth)
      buildings.forEach(function (b, idx) {
        var y = H - b.h;
        var bx = b.x + skyParallax.x * (b.depth || 0.7) * 10;
        ctx.fillStyle = idx % 2 ? "#0a1322" : "#0d1830";
        ctx.fillRect(bx, y, b.w, b.h);
        if (idx % 5 === 0) ctx.fillRect(bx + b.w * 0.35, y - 7, 3, 7); // antenna
        b.wins.forEach(function (win) {
          var lit = prefersReduced ? true : (0.5 + 0.5 * Math.sin(t / 1600 + win.p)) > 0.18;
          if (!lit) return;
          ctx.fillStyle = win.warm ? "#ffd166" : "#7dd3fc";
          ctx.globalAlpha = 0.92;
          ctx.fillRect(bx + 4 + win.cx * 11, y + 5 + win.ry * 13, 5, 7);
          ctx.globalAlpha = 1;
        });
      });
      // ground line
      ctx.fillStyle = "#0d1830";
      ctx.fillRect(0, H - 3, W, 3);
    }
    var rafId = null, skyRunning = false, skyVisible = true;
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
  function updateScrollChrome() {
    var doc = document.documentElement;
    var max = doc.scrollHeight - doc.clientHeight;
    if (progressEl) progressEl.style.width = (max > 0 ? (doc.scrollTop / max) * 100 : 0) + "%";
    if (headerEl) headerEl.classList.toggle("is-scrolled", doc.scrollTop > 10);
    scrollTicking = false;
  }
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
    el.addEventListener("pointermove", function (e) {
      var r = el.getBoundingClientRect();
      if (!r.width || !r.height) return;
      var px = (e.clientX - r.left) / r.width;
      var py = (e.clientY - r.top) / r.height;
      var rx = (0.5 - py) * 7 * item.power;
      var ry = (px - 0.5) * 9 * item.power;
      el.style.setProperty("--mx", (px * 100).toFixed(1) + "%");
      el.style.setProperty("--my", (py * 100).toFixed(1) + "%");
      el.style.transform = "perspective(900px) rotateX(" + rx.toFixed(2) + "deg) rotateY(" + ry.toFixed(2) + "deg) translateY(-3px)";
      el.classList.add("is-tilting");
    });
    el.addEventListener("pointerleave", function () {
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
      netCanvas.width = NW; netCanvas.height = NH;
      var count = isSmallScreen ? 26 : (NW < 900 ? 42 : 58);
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
      if (ts - netLast > 33) { drawNetwork(); netLast = ts; }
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

  /* cursor glow that trails the pointer + skyline parallax (fine pointers only) */
  if (finePointer && !prefersReduced && !isSmallScreen) {
    var glowEl = document.getElementById("cursorGlow");
    var mouseX = window.innerWidth / 2, mouseY = window.innerHeight / 3;
    var glowX = mouseX, glowY = mouseY;
    window.addEventListener("pointermove", function (e) {
      mouseX = e.clientX; mouseY = e.clientY;
      netMouse.x = e.clientX; netMouse.y = e.clientY;
      document.body.classList.add("has-cursor-glow");
      if (typeof skyParallax !== "undefined" && skyParallax) {
        skyParallax.target = (e.clientX / Math.max(window.innerWidth, 1) - 0.5) * 2;
      }
    }, { passive: true });
    (function glowLoop() {
      glowX += (mouseX - glowX) * 0.12;
      glowY += (mouseY - glowY) * 0.12;
      if (glowEl) glowEl.style.transform = "translate(" + glowX.toFixed(1) + "px," + glowY.toFixed(1) + "px)";
      requestAnimationFrame(glowLoop);
    })();
  }

})();
