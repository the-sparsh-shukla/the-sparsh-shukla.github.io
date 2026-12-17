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
          entry.target.classList.add("is-visible");
          revealIO.unobserve(entry.target);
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
      cards.forEach(function (card) {
        var cats = (card.getAttribute("data-cat") || "").split(/\s+/);
        var show = f === "all" || cats.indexOf(f) !== -1;
        card.classList.toggle("is-hidden", !show);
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
    var buildings = [], stars = [], W = 0, H = 0, dpr = Math.min(window.devicePixelRatio || 1, 2);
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
        buildings.push({ x: x, w: bw, h: bh, wins: wins, cols: cols, rows: rows });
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
      // skyline silhouette, back row then front row
      buildings.forEach(function (b, idx) {
        var y = H - b.h;
        ctx.fillStyle = idx % 2 ? "#0a1322" : "#0d1830";
        ctx.fillRect(b.x, y, b.w, b.h);
        if (idx % 5 === 0) ctx.fillRect(b.x + b.w * 0.35, y - 7, 3, 7); // antenna
        b.wins.forEach(function (win) {
          var lit = prefersReduced ? true : (0.5 + 0.5 * Math.sin(t / 1600 + win.p)) > 0.18;
          if (!lit) return;
          ctx.fillStyle = win.warm ? "#ffd166" : "#7dd3fc";
          ctx.globalAlpha = 0.92;
          ctx.fillRect(b.x + 4 + win.cx * 11, y + 5 + win.ry * 13, 5, 7);
          ctx.globalAlpha = 1;
        });
      });
      // ground line
      ctx.fillStyle = "#0d1830";
      ctx.fillRect(0, H - 3, W, 3);
    }
    var rafId = null;
    function loop(t) {
      drawSkyline(t);
      if (!prefersReduced) rafId = requestAnimationFrame(loop);
    }
    buildSkyline();
    if (!prefersReduced) rafId = requestAnimationFrame(loop);
    var resizeTimer = null;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () {
        if (rafId) cancelAnimationFrame(rafId);
        buildSkyline();
        if (!prefersReduced) rafId = requestAnimationFrame(loop);
      }, 180);
    });
  }
})();
