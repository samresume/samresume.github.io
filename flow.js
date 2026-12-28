/* FLOW draft: opening, signal line, skills diagram. No dependencies.
   Everything here is an extra: without JavaScript the page still shows all its content. */
(function(){
  "use strict";
  var reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var $$ = function(s, r){ return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var clamp = function(v, a, b){ return v < a ? a : v > b ? b : v; };
  /* repeatable random numbers, so the signal line looks the same on every visit */
  function seeded(s){ return function(){ s = (s + 0x6D2B79F5) | 0; var t = Math.imul(s ^ (s >>> 15), 1 | s); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

  /* =================================================================
     1 · Opening: the menu takes the sky color while the opening shows,
         and the city and photo drift a little apart with the pointer.
     ================================================================= */
  (function(){
    var nav = $(".nav"), hero = $("#hero");
    function tint(){ nav.classList.toggle("on-hero", hero.getBoundingClientRect().bottom > nav.offsetHeight + 60); }
    addEventListener("scroll", tint, { passive:true }); tint();
    if (reduce) return;
    hero.addEventListener("pointermove", function(e){ if (e.pointerType === "touch") return; hero.style.setProperty("--mx", (e.clientX / innerWidth - .5).toFixed(3)); hero.style.setProperty("--my", (e.clientY / innerHeight - .5).toFixed(3)); }, { passive:true });
  })();

  /* =================================================================
     1a · The headline comes out of noise once, the way a diffusion model
          makes a picture.
     ================================================================= */
  (function(){
    if (reduce) return;
    var text = $(".hero-role"), NS = "http://www.w3.org/2000/svg", box = document.createElementNS(NS, "svg");
    if (text && scrollY < 200){
      box.setAttribute("width", 0); box.setAttribute("height", 0); box.setAttribute("aria-hidden", "true"); box.style.position = "absolute";
      box.innerHTML = '<filter id="denoise" x="-10%" y="-25%" width="120%" height="150%"><feTurbulence type="fractalNoise" baseFrequency=".85" numOctaves="2" seed="4"/><feDisplacementMap in="SourceGraphic" scale="0" xChannelSelector="R" yChannelSelector="G"/></filter>';
      document.body.appendChild(box);
      var map = $("feDisplacementMap", box), t0 = 0, D = 1700;
      text.style.filter = "url(#denoise)"; map.setAttribute("scale", 150);
      requestAnimationFrame(function step(t){
        t0 = t0 || t; var k = clamp((t - t0) / D, 0, 1);
        map.setAttribute("scale", (150 * Math.pow(1 - k, 2.4)).toFixed(1));
        if (k < 1) requestAnimationFrame(step); else { text.style.filter = ""; box.remove(); }
      });
    }
  })();

  /* the first name types itself: Sam, MohammadReza, Sam … It waits while out of view. */
  (function(){
    var el = $(".hero-title .sun-word"), names = ["Sam", "MohammadReza"], at = 0;
    if (!el || reduce) return;
    function show(t){ el.textContent = t || "\u200b"; }
    function wait(ms, next){ setTimeout(function(){ if (document.hidden || el.getBoundingClientRect().bottom < 0) wait(600, next); else next(); }, ms); }
    function erase(){ var t = names[at], n = t.length; el.classList.add("typing"); (function step(){ show(t.slice(0, --n)); if (n > 0) setTimeout(step, 45); else { at = 1 - at; setTimeout(write, 260); } })(); }
    function write(){ var t = names[at], n = 0; (function step(){ show(t.slice(0, ++n)); if (n < t.length) setTimeout(step, 85 + (n * 37) % 50); else { setTimeout(function(){ el.classList.remove("typing"); }, 900); wait(at ? 3200 : 5500, erase); } })(); }
    wait(2600, erase);
  })();

  /* =================================================================
     2 · One signal down the page. Noise fades from top to bottom; each
         paper is a spike (half height while under review), each degree a step.
     ================================================================= */
  (function(){
    var box = $(".signal"), main = $("main"), first = $("#about"), xs = [], STEP = 3, h = 0, lastKey = "";
    box.innerHTML = '<div class="ghost"><svg><path/></svg></div><div class="ink"><svg><path/></svg></div><div class="head"><i></i></div>';
    var paths = $$("path", box), ink = $(".ink", box), head = $(".head", box);
    function build(){
      var mt = main.getBoundingClientRect().top, y0 = first.getBoundingClientRect().top - mt, M = $(".title-section", first).getBoundingClientRect().left;
      h = $("#contact").getBoundingClientRect().top - mt - y0; var key = [M | 0, h | 0, y0 | 0].join(); if (key === lastKey) return; lastKey = key;
      box.style.top = y0 + "px"; box.style.height = h + "px";
      var base = Math.max(M * .42, M - 135), up = Math.min(100, M - base - 8), amp = Math.min(40, base * .75), rnd = seeded(7), a = 0;
      var spikes = $$("#publications .pub").map(function(p){ var r = p.getBoundingClientRect(); return { y:Math.round((r.top - mt - y0 + Math.min(r.height / 2, 26)) / STEP) * STEP, a:up * (p.querySelector("a") ? 1 : .5) }; });
      var ed = $("#education .grid-3"), er = ed.getBoundingClientRect(), eTop = er.top - mt - y0, eH = er.height, cards = $$(".card", ed);
      xs = []; var d = "";
      for (var y = 0, i = 0; y <= h; y += STEP, i++){
        var p = y / h, g = (rnd() + rnd() + rnd() - 1.5) / 1.5; a = a * .35 + g * .9;
        var x = a * amp * Math.pow(1 - p, 1.4) + Math.sin(y * .021) * amp * .16 * (1 - p * .5);
        for (var s = 0; s < spikes.length; s++){ var q = (y - spikes[s].y) / 5; if (q > -6 && q < 9){ var f = q < 0 ? Math.exp(-q * q) : Math.exp(-q * .9); x = x * (1 - f) + spikes[s].a * f; } }
        if (y > eTop && y < eTop + eH) x += up * .19 * (cards.length - Math.floor((y - eTop) / eH * cards.length));
        x = clamp(base + x, 3, base + up); xs.push(x); d += (i ? "L" : "M") + x.toFixed(1) + " " + y;
      }
      paths.forEach(function(q){ q.setAttribute("d", d); q.parentNode.setAttribute("width", M); q.parentNode.setAttribute("height", h); });
      move();
    }
    function move(){
      if (!h) return;
      var top = box.getBoundingClientRect().top, y = reduce ? h : clamp(innerHeight * .62 - top, 0, h), i = Math.min(xs.length - 1, Math.round(y / STEP));
      /* reach the end when the page does */
      if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4){ y = h; i = xs.length - 1; }
      ink.style.height = y + "px"; head.style.transform = "translate(" + xs[i] + "px," + y + "px)"; head.style.opacity = y > 0 ? 1 : 0;
      /* a small flying robot follows the line and leans into its turns */
      var a = xs[Math.max(0, i - 5)], b = xs[Math.min(xs.length - 1, i + 5)]; head.style.setProperty("--tilt", clamp((b - a) * .7, -16, 16).toFixed(1) + "deg");
    }
    addEventListener("scroll", move, { passive:true });
    var id; new ResizeObserver(function(){ clearTimeout(id); id = setTimeout(build, 120); }).observe(main); addEventListener("resize", build); build();
  })();

  /* =================================================================
     3 · Skills as a team of robots, one per area, each above its own list.
         Pick two and they meet: robots with shared skills stand together,
         joined by a line with one dot per shared skill; a union stands side by
         side; areas with nothing in common stay apart. On a phone they stay
         above their lists.
     ================================================================= */
  (function(){
    var box = $(".venn"), out = $(".venn-out"), items = $$(".it", box), picks = $$("[data-id]", box), on = [], mode = "and", names = {}, ids = [], shared = 0;
    picks.forEach(function(b){ names[b.dataset.id] = b.textContent; ids.push(b.dataset.id); });
    var sets = function(t){ return t.dataset.s.split(" "); }, label = function(l){ return l.map(function(k){ return names[k]; }); };
    var move = team();
    function paint(which, lit, text, meet){
      box.classList.toggle("is-picking", !!which.length);
      items.forEach(function(t){ t.classList.toggle("is-lit", lit.indexOf(t) > -1); });
      out.textContent = text; move(which, meet ? (mode === "or" ? "union" : shared ? "together" : "apart") : "");
    }
    function show(){
      box.classList.toggle("has-two", on.length > 1);
      if (!on.length) return paint([], [], "");
      var lit = items.filter(function(t){ var s = sets(t), f = function(k){ return s.indexOf(k) > -1; }; return mode === "and" ? on.every(f) : on.some(f); });
      shared = lit.length;
      paint(on, lit, on.length < 2 ? "" : label(on).join(mode === "and" ? " ∩ " : " ∪ ") + ": " + (lit.length ? mode === "and" ? lit.map(function(t){ return t.textContent; }).join(", ") : lit.length + " skills" : "no shared skills") + ".", on.length > 1);
    }
    function toggle(id){ var i = on.indexOf(id); if (i > -1) on.splice(i, 1); else on.push(id); picks[ids.indexOf(id)].setAttribute("aria-pressed", String(i < 0)); show(); }
    picks.forEach(function(b){ b.addEventListener("click", function(){ toggle(b.dataset.id); }); });
    $$("[data-mode]", box).forEach(function(b){ b.addEventListener("click", function(){ mode = b.dataset.mode; $$("[data-mode]", box).forEach(function(q){ q.setAttribute("aria-pressed", String(q === b)); }); show(); }); });
    items.forEach(function(t){
      t.addEventListener("pointerenter", function(e){ if (on.length || e.pointerType === "touch") return; var s = sets(t); paint(s, [t], ""); });
      t.addEventListener("pointerleave", function(){ if (!on.length) show(); });
    });

    function team(){
      var bots = $$(".bot", box), areas = $(".areas", box), link = $(".link", box), last = [[], ""];
      bots.forEach(function(b, i){ b.addEventListener("click", function(){ toggle(ids[i]); }); });
      function place(which, how){
        last = [which, how]; var list = bots.filter(function(b, i){ var yes = which.indexOf(ids[i]) > -1; b.classList.toggle("is-on", yes); b.style.setProperty("--x", "0px"); return yes; });
        link.className = "link"; box.classList.toggle("is-meeting", !!how); if (!how || innerWidth <= 960) return;
        var W = areas.clientWidth, w = list[0].offsetWidth, n = list.length, gap = Math.min(w * (how === "together" ? .82 : how === "union" ? 1.02 : 1.5), (W - w) / (n - 1)), x0 = (W - gap * (n - 1) - w) / 2;
        list.forEach(function(b, i){ b.style.setProperty("--x", (x0 + gap * i - b.offsetLeft).toFixed(1) + "px"); });
        if (how === "union") return;
        link.style.left = x0 + w * .34 + "px"; link.style.width = gap * (n - 1) + "px"; link.style.top = list[0].offsetTop + list[0].offsetHeight - 5 + "px";
        link.innerHTML = new Array((how === "together" ? shared : 0) + 1).join("<i></i>"); link.className = "link is-" + how;
      }
      addEventListener("resize", function(){ place(last[0], last[1]); });
      return place;
    }
    show();
  })();
})();

/* tiny background pieces, scattered only where there is no text or picture */
(function(){
  "use strict";
  var A = "#B9E6E6", B = "#85CED1", G = "#A6D9A4", H = "#7CC48A", W = "#fff";
  var L = function(d, c, w){ return '<path d="' + d + '" fill="none" stroke="' + (c || B) + '" stroke-width="' + (w || 1.6) + '" stroke-linecap="round" stroke-linejoin="round"/>'; };
  var O = function(x, y, r, c){ return '<circle cx="' + x + '" cy="' + y + '" r="' + r + '" fill="' + c + '"/>'; };
  /* each drawing is about 20 units wide, centered on 0,0 */
  var R = function(x, y, w, h, r, c){ return '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" rx="' + r + '" fill="' + c + '"/>'; };
  var big = [
    /* robot */ L("M0-7v-3") + O(0, -10.5, 1.6, B) + R(-10, -7, 20, 15, 6, A) + R(-7, -4, 14, 9, 4, "#5FA9B1") + O(-3, .4, 1.4, W) + O(3, .4, 1.4, W),
    /* chip */ L("M-4-8v-2.5M4-8v-2.5M-4 8v2.5M4 8v2.5M-8-4h-2.5M-8 4h-2.5M8-4h2.5M8 4h2.5", B, 2) + R(-8, -8, 16, 16, 3, A) + R(-4, -4, 8, 8, 1.5, W),
    /* neural network */ L("M-9-5L0-9M-9-5L0 0M-9-5L0 9M-9 5L0-9M-9 5L0 0M-9 5L0 9M0-9L9 0M0 0H9M0 9L9 0", A, 1.1) + O(-9, -5, 2.5, B) + O(-9, 5, 2.5, B) + O(0, -9, 2.5, H) + O(0, 0, 2.5, H) + O(0, 9, 2.5, H) + O(9, 0, 2.7, B),
    /* brain */ '<path d="M-1-9C-5-11-8-8-8-6-11-4-11 0-9 2-10 6-6 9-1 8z" fill="' + G + '"/><path d="M1-9C5-11 8-8 8-6 11-4 11 0 9 2 10 6 6 9 1 8z" fill="' + A + '"/>' + L("M-8-2C-6-3-4-2-4 0M-5 5C-5 3-3 3-1 4M8-2C6-3 4-2 4 0M5 5C5 3 3 3 1 4", W, 1.3),
    /* chat bubble */ '<path d="M-6-8H6C9-8 10-6 10-4V2C10 5 9 6 6 6H-1L-6 10V6C-9 6-10 5-10 2V-4C-10-6-9-8-6-8z" fill="' + G + '"/>' + O(-4.5, -1, 1.4, W) + O(0, -1, 1.4, W) + O(4.5, -1, 1.4, W),
    /* code */ L("M-5-6L-11 0-5 6M5-6L11 0 5 6", B, 2) + L("M2-8L-2 8", H, 2),
    /* signal */ L("M-10 0C-7-9-4-9 0 0S7 9 10 0", B, 1.8),
    /* attention grid */ [B, A, A, A, H, G, A, G, B].map(function(c, i){ return R(-9 + i % 3 * 6.4, -9 + Math.floor(i / 3) * 6.4, 5.2, 5.2, 1.2, c); }).join(""),
    /* bell curve */ L("M-11 7H11", A, 1.4) + L("M-10 6C-4 6-4-8 0-8S4 6 10 6", H, 1.8)
  ];
  var small = [O(0, 0, 2.2, B), O(0, 0, 2.6, G), '<circle r="3" fill="none" stroke="' + B + '" stroke-width="1.4"/>', O(0, 0, 1.6, H)];

  function scatter(sec, words, pics, seed){
    var svg = document.createElementNS("http://www.w3.org/2000/svg", "svg"), width = 0;
    svg.setAttribute("class", "bits"); svg.setAttribute("aria-hidden", "true"); sec.insertBefore(svg, sec.firstChild);
    function draw(){
      if (sec.clientWidth === width) return; width = sec.clientWidth;
      var o = sec.getBoundingClientRect(), w = width, h = sec.clientHeight, s = seed, out = "", bag = [], n = 0, k = innerWidth < 760 ? .6 : 1, cell = 124 * k, no = [];
      var rnd = function(){ s = (s * 16807) % 2147483647; return s / 2147483647; };
      var add = function(r, pad){ if (r.width) no.push([r.left - o.left - pad, r.top - o.top - pad, r.right - o.left + pad, r.bottom - o.top + pad]); };
      words.forEach(function(q){ sec.querySelectorAll(q).forEach(function(e){ var r = document.createRange(); r.selectNodeContents(e); add(r.getBoundingClientRect(), 14); }); });
      pics.forEach(function(q){ var e = sec.querySelector(q), l = 0, t = 0, p = e; if (!e) return;
        while (p && p !== sec){ l += p.offsetLeft; t += p.offsetTop; p = p.offsetParent; }  /* resting place, not where the entrance animation has it */
        no.push([l - 16, t - 16, l + e.offsetWidth + 16, t + e.offsetHeight + 16]); });
      for (var y = 0; y < h; y += cell) for (var x = 0; x < w; x += cell){
        var size = .78 + rnd() * .32, tiny = (n++ % 2) === 1, px = x + cell * (.22 + rnd() * .56), py = y + cell * (.22 + rnd() * .56), turn = rnd() * 50 - 25, t = rnd(), pick = rnd(), r = (tiny ? 4 : 11 * size) + 2;
        if (px < r || py < r || px > w - r || py > h - r - 2) continue;
        if (no.some(function(b){ return px + r > b[0] && px - r < b[2] && py + r > b[1] && py - r < b[3]; })) continue;
        if (!bag.length) bag = big.slice();
        var art = tiny ? small[Math.floor(pick * small.length)] : bag.splice(Math.floor(pick * bag.length), 1)[0];
        out += '<g transform="translate(' + px.toFixed(1) + " " + py.toFixed(1) + ") rotate(" + turn.toFixed(0) + ") scale(" + (tiny ? 1 : size * (k < 1 ? .9 : 1)).toFixed(2) + ')"><g' + (t < .45 ? ' class="tw" style="animation-delay:-' + (t * 20).toFixed(1) + 's"' : "") + ">" + art + "</g></g>";
      }
      svg.innerHTML = out;
    }
    var wait; addEventListener("resize", function(){ clearTimeout(wait); wait = setTimeout(draw, 200); });
    (document.fonts && document.fonts.ready || Promise.resolve()).then(draw);
  }
  var hero = document.getElementById("hero"), end = document.getElementById("contact");
  if (hero) scatter(hero, [".hero-role .nb", ".hero-bio", ".actions > *", ".row li"], [".city", ".hero-photo", ".hero-copy h1"], 11);
  if (end) scatter(end, [".title-section", ".prose p", ".mail", ".actions > *", ".row li"], [".together"], 29);
})();
