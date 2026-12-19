/* AQILLA AR HAMMAR — FOLIO_2026 interactive layer */
(function () {
  "use strict";
  var prefersReduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var finePointer = window.matchMedia("(pointer: fine)").matches;

  /* ---------- Preloader boot sequence ---------- */
  var preloader = document.getElementById("preloader");
  var preCount = document.getElementById("preCount");
  var preBarFill = document.getElementById("preBarFill");
  var preBoot = document.getElementById("preBoot");
  var bootLines = ["INITIALIZING INTERFACE…", "LOADING PROFILE DATA…", "CALIBRATING GRID…", "SYSTEM READY."];
  document.body.classList.add("locked");

  function finishBoot() {
    preloader.classList.add("done");
    document.body.classList.remove("locked");
    document.body.classList.add("loaded");
    setTimeout(function () { preloader.remove(); }, 800);
  }

  if (prefersReduced) {
    preCount.textContent = "100";
    preBarFill.style.width = "100%";
    finishBoot();
  } else {
    var progress = 0;
    var bootTimer = setInterval(function () {
      progress += Math.floor(Math.random() * 9) + 4;
      if (progress >= 100) {
        progress = 100;
        clearInterval(bootTimer);
        preBoot.textContent = bootLines[3];
        setTimeout(finishBoot, 260);
      } else {
        preBoot.textContent = bootLines[Math.min(2, Math.floor(progress / 34))];
      }
      preCount.textContent = String(progress).padStart(3, "0");
      preBarFill.style.width = progress + "%";
    }, 70);
  }

  /* ---------- Live clock (WIB / Asia-Jakarta) ---------- */
  var clockEls = document.querySelectorAll("[data-clock]");
  var clockFmt = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Asia/Jakarta", hour: "2-digit", minute: "2-digit", second: "2-digit", hour12: false
  });
  function tickClock() {
    var t = clockFmt.format(new Date());
    clockEls.forEach(function (el) { el.textContent = t; });
  }
  tickClock();
  setInterval(tickClock, 1000);

  /* ---------- Scroll progress ---------- */
  var progressBar = document.getElementById("scrollProgress");
  function onScrollProgress() {
    var max = document.documentElement.scrollHeight - window.innerHeight;
    var pct = max > 0 ? (window.scrollY / max) * 100 : 0;
    progressBar.style.width = pct + "%";
  }
  window.addEventListener("scroll", onScrollProgress, { passive: true });
  onScrollProgress();

  /* ---------- Custom cursor with coordinates ---------- */
  var cursor = document.getElementById("cursor");
  var cursorLabel = document.getElementById("cursorLabel");
  if (finePointer && cursor) {
    var mx = -100, my = -100, cx = -100, cy = -100;
    document.addEventListener("mousemove", function (e) {
      mx = e.clientX; my = e.clientY;
    }, { passive: true });
    document.querySelectorAll("a, button").forEach(function (el) {
      el.addEventListener("mouseenter", function () { cursor.classList.add("is-active"); });
      el.addEventListener("mouseleave", function () { cursor.classList.remove("is-active"); });
    });
    (function cursorLoop() {
      cx += (mx - cx) * 0.22;
      cy += (my - cy) * 0.22;
      cursor.style.transform = "translate(" + cx + "px," + cy + "px)";
      var px = String(Math.round((cx / window.innerWidth) * 9999)).padStart(4, "0");
      var py = String(Math.round((cy / window.innerHeight) * 9999)).padStart(4, "0");
      cursorLabel.textContent = px + " / " + py;
      requestAnimationFrame(cursorLoop);
    })();
  }

  /* ---------- Hero canvas: node network + mouse gravity ---------- */
  var canvas = document.getElementById("heroCanvas");
  if (canvas && !prefersReduced) {
    var ctx = canvas.getContext("2d");
    var W, H, nodes = [], mouse = { x: -9999, y: -9999 };
    var DPR = Math.min(window.devicePixelRatio || 1, 2);

    function resizeCanvas() {
      var rect = canvas.parentElement.getBoundingClientRect();
      W = rect.width; H = rect.height;
      canvas.width = W * DPR; canvas.height = H * DPR;
      ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
      var count = Math.min(90, Math.floor((W * H) / 22000));
      nodes = [];
      for (var i = 0; i < count; i++) {
        nodes.push({
          x: Math.random() * W, y: Math.random() * H,
          vx: (Math.random() - 0.5) * 0.35, vy: (Math.random() - 0.5) * 0.35,
          r: Math.random() * 1.4 + 0.6
        });
      }
    }
    resizeCanvas();
    window.addEventListener("resize", resizeCanvas);

    canvas.parentElement.addEventListener("mousemove", function (e) {
      var rect = canvas.getBoundingClientRect();
      mouse.x = e.clientX - rect.left; mouse.y = e.clientY - rect.top;
    }, { passive: true });
    canvas.parentElement.addEventListener("mouseleave", function () {
      mouse.x = -9999; mouse.y = -9999;
    });

    var heroVisible = true;
    new IntersectionObserver(function (entries) {
      heroVisible = entries[0].isIntersecting;
    }).observe(canvas);

    (function draw() {
      requestAnimationFrame(draw);
      if (!heroVisible) return;
      ctx.clearRect(0, 0, W, H);

      for (var i = 0; i < nodes.length; i++) {
        var n = nodes[i];
        var dxm = n.x - mouse.x, dym = n.y - mouse.y;
        var dm = Math.sqrt(dxm * dxm + dym * dym);
        if (dm < 160 && dm > 0.1) {
          var f = (160 - dm) / 160 * 0.6;
          n.vx += (dxm / dm) * f * 0.02;
          n.vy += (dym / dm) * f * 0.02;
        }
        n.vx *= 0.985; n.vy *= 0.985;
        if (Math.abs(n.vx) < 0.08) n.vx += (Math.random() - 0.5) * 0.02;
        if (Math.abs(n.vy) < 0.08) n.vy += (Math.random() - 0.5) * 0.02;
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > W) n.vx *= -1;
        if (n.y < 0 || n.y > H) n.vy *= -1;
        n.x = Math.max(0, Math.min(W, n.x));
        n.y = Math.max(0, Math.min(H, n.y));
      }

      for (var a = 0; a < nodes.length; a++) {
        for (var b = a + 1; b < nodes.length; b++) {
          var p = nodes[a], q = nodes[b];
          var dx = p.x - q.x, dy = p.y - q.y;
          var dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 130) {
            ctx.strokeStyle = "rgba(236,233,224," + ((1 - dist / 130) * 0.16) + ")";
            ctx.lineWidth = 1;
            ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(q.x, q.y); ctx.stroke();
          }
        }
        var dm2 = Math.sqrt((p.x - mouse.x) * (p.x - mouse.x) + (p.y - mouse.y) * (p.y - mouse.y));
        if (dm2 < 190) {
          ctx.strokeStyle = "rgba(255,77,0," + ((1 - dm2 / 190) * 0.5) + ")";
          ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(mouse.x, mouse.y); ctx.stroke();
        }
        ctx.fillStyle = "rgba(236,233,224,0.7)";
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2); ctx.fill();
      }
    })();
  }

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  if ("IntersectionObserver" in window && !prefersReduced) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("in");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: "0px 0px -6% 0px" });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("in"); });
  }

  /* ---------- Experience accordion ---------- */
  document.querySelectorAll(".exp-item").forEach(function (item) {
    var head = item.querySelector(".exp-head");
    var body = item.querySelector(".exp-body");
    var toggle = item.querySelector(".exp-toggle");
    /* wrap body content so max-height animates to scrollHeight */
    var inner = document.createElement("div");
    inner.className = "exp-body-inner";
    while (body.firstChild) inner.appendChild(body.firstChild);
    body.appendChild(inner);

    function setOpen(open) {
      item.classList.toggle("open", open);
      head.setAttribute("aria-expanded", String(open));
      toggle.textContent = open ? "−" : "+";
      body.style.maxHeight = open ? inner.scrollHeight + "px" : "0px";
    }
    if (head.getAttribute("aria-expanded") === "true") {
      requestAnimationFrame(function () { setOpen(true); });
    }
    head.addEventListener("click", function () {
      setOpen(!item.classList.contains("open"));
    });
    window.addEventListener("resize", function () {
      if (item.classList.contains("open")) body.style.maxHeight = inner.scrollHeight + "px";
    });
  });

  /* ---------- Terminal commands ---------- */
  var termBody = document.getElementById("terminalBody");
  var termOutputs = {
    whoami: "aqilla_ar_hammar — Full-Stack Developer\nbase: Aceh, Indonesia (5.5483°N, 95.3238°E)\nstatus: Founder @ BYTAP · Full-Stack Web Developer @ Collmerce",
    skills: "key:    Full-Stack Development, Software Architecture, API Design,\n        Real-Time DB Management, Desktop Engineering, B2B Sales\ntech:   Next.js & React, Python, Firebase, Supabase & SQL,\n        CMS & SaaS Management, Troubleshooting & Bug Fixing\nlang:   English (Intermediate) · Bahasa Indonesia (Fluent)",
    contact: "email:    destruction527@gmail.com\nphone:    +62 895-0961-7818\nlinkedin: linkedin.com/in/aqilla-ar-hammar-139692412\nlocation: Aceh, Indonesia"
  };
  var termCmdLabels = { whoami: "./whoami", skills: "./skills --list", contact: "./contact --open" };
  document.querySelectorAll("[data-cmd]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      if (!termBody) return;
      document.querySelectorAll("[data-cmd]").forEach(function (b) { b.classList.remove("active"); });
      btn.classList.add("active");
      var cmd = btn.getAttribute("data-cmd");
      var echo = document.createElement("p");
      echo.innerHTML = '<span class="term-prompt">visitor@folio:~$</span> ' + termCmdLabels[cmd];
      var out = document.createElement("p");
      out.className = "term-out";
      out.textContent = termOutputs[cmd];
      termBody.appendChild(echo);
      termBody.appendChild(out);
      termBody.scrollTop = termBody.scrollHeight;
    });
  });

  /* ---------- Stat counters ---------- */
  var counters = document.querySelectorAll("[data-count]");
  if ("IntersectionObserver" in window && counters.length) {
    var cio = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        cio.unobserve(entry.target);
        var target = parseInt(entry.target.getAttribute("data-count"), 10);
        if (prefersReduced) { entry.target.textContent = String(target).padStart(2, "0"); return; }
        var start = null;
        function step(ts) {
          if (!start) start = ts;
          var p = Math.min((ts - start) / 1100, 1);
          var eased = 1 - Math.pow(1 - p, 3);
          entry.target.textContent = String(Math.round(target * eased)).padStart(2, "0");
          if (p < 1) requestAnimationFrame(step);
        }
        requestAnimationFrame(step);
      });
    }, { threshold: 0.5 });
    counters.forEach(function (el) { cio.observe(el); });
  }

  /* ---------- BYTAP QR-style token generator ---------- */
  var qrCanvas = document.getElementById("qrCanvas");
  var tokenLabel = document.getElementById("tokenLabel");
  var regenBtn = document.getElementById("regenToken");
  if (qrCanvas) {
    var qctx = qrCanvas.getContext("2d");
    var MODULES = 25;
    function drawToken() {
      var size = qrCanvas.width;
      var cell = size / MODULES;
      qctx.fillStyle = "#ece9e0";
      qctx.fillRect(0, 0, size, size);
      qctx.fillStyle = "#0a0a0b";
      var seedVal = "";
      for (var y = 0; y < MODULES; y++) {
        for (var x = 0; x < MODULES; x++) {
          var inFinder = (x < 7 && y < 7) || (x >= MODULES - 7 && y < 7) || (x < 7 && y >= MODULES - 7);
          if (inFinder) continue;
          if (Math.random() < 0.42) qctx.fillRect(x * cell, y * cell, cell, cell);
        }
      }
      /* finder squares */
      [[0, 0], [MODULES - 7, 0], [0, MODULES - 7]].forEach(function (pos) {
        var fx = pos[0] * cell, fy = pos[1] * cell;
        qctx.fillStyle = "#0a0a0b"; qctx.fillRect(fx, fy, cell * 7, cell * 7);
        qctx.fillStyle = "#ece9e0"; qctx.fillRect(fx + cell, fy + cell, cell * 5, cell * 5);
        qctx.fillStyle = "#0a0a0b"; qctx.fillRect(fx + cell * 2, fy + cell * 2, cell * 3, cell * 3);
      });
      /* center accent block */
      qctx.fillStyle = "#ff4d00";
      var c = (MODULES / 2 - 1.5) * cell;
      qctx.fillRect(c, c, cell * 3, cell * 3);
      qctx.fillStyle = "#0a0a0b";
      qctx.font = "bold " + (cell * 1.4) + "px monospace";
      qctx.textAlign = "center"; qctx.textBaseline = "middle";
      qctx.fillText("B", size / 2, size / 2 + 1);

      var hex = function () { return Math.floor(Math.random() * 65535).toString(16).toUpperCase().padStart(4, "0"); };
      if (tokenLabel) tokenLabel.textContent = "TOKEN: 0x" + hex() + "-" + hex().slice(0, 4);
    }
    drawToken();
    if (regenBtn) regenBtn.addEventListener("click", drawToken);
  }

  /* ---------- BYTAP 3D tilt ---------- */
  var tiltCard = document.getElementById("bytapCard");
  var tiltInner = document.getElementById("bytapTilt");
  if (tiltCard && tiltInner && finePointer && !prefersReduced) {
    tiltCard.addEventListener("mousemove", function (e) {
      var rect = tiltCard.getBoundingClientRect();
      var rx = ((e.clientY - rect.top) / rect.height - 0.5) * -5;
      var ry = ((e.clientX - rect.left) / rect.width - 0.5) * 5;
      tiltInner.style.transform = "rotateX(" + rx + "deg) rotateY(" + ry + "deg)";
    });
    tiltCard.addEventListener("mouseleave", function () {
      tiltInner.style.transform = "rotateX(0deg) rotateY(0deg)";
    });
  }

  /* ---------- Magnetic buttons ---------- */
  if (finePointer && !prefersReduced) {
    document.querySelectorAll(".magnetic").forEach(function (el) {
      el.addEventListener("mousemove", function (e) {
        var r = el.getBoundingClientRect();
        var x = e.clientX - r.left - r.width / 2;
        var y = e.clientY - r.top - r.height / 2;
        el.style.transform = "translate(" + x * 0.22 + "px," + y * 0.28 + "px)";
      });
      el.addEventListener("mouseleave", function () { el.style.transform = ""; });
    });
  }
})();
