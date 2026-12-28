/* Shared by index and 404: nav, back-to-top, gallery arrows. No dependencies. */
(function(){
  "use strict";
  var reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function(s){ return document.querySelector(s); }, $$ = function(s){ return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var y = $("#year"); if (y) y.textContent = new Date().getFullYear();

  /* ---------- nav: current section, mobile menu, back to top ---------- */
  var nav = $(".nav"), links = $$('.links a[href^="#"]'), targets = links.map(function(a){ return $(a.getAttribute("href")); }), toTop = $(".to-top");
  function onScroll(){
    var line = nav.offsetHeight + 24, cur = -1;
    targets.forEach(function(t, i){ if (!t) return; var r = t.getBoundingClientRect(); if (r.top <= line && r.bottom > line) cur = i; });
    if (window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4 && targets.length && targets[targets.length - 1] && !targets[targets.length - 1].nextElementSibling) cur = targets.length - 1;
    links.forEach(function(a, i){ a.classList.toggle("is-current", i === cur); });
    if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 700);
  }
  window.addEventListener("scroll", onScroll, { passive:true }); onScroll();
  var menuBtn = $(".menu-toggle");
  function setMenu(open){ nav.classList.toggle("is-open", open); menuBtn.setAttribute("aria-expanded", String(open)); menuBtn.textContent = open ? "Close" : "Menu"; }
  menuBtn.addEventListener("click", function(){ setMenu(!nav.classList.contains("is-open")); });
  links.forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") setMenu(false); });

  /* ---------- gallery arrows ---------- */
  var strip = $(".strip"), arrows = $$(".arrow");
  function upd(){ var max = strip.scrollWidth - strip.clientWidth - 2; arrows.forEach(function(b){ b.disabled = b.dataset.dir === "-1" ? strip.scrollLeft <= 2 : strip.scrollLeft >= max; }); }
  if (strip){
    arrows.forEach(function(b){ b.addEventListener("click", function(){
      var shot = strip.querySelector(".shot"), gap = parseFloat(getComputedStyle(strip).columnGap) || 0, step = shot.getBoundingClientRect().width + gap;
      strip.scrollBy({ left:Number(b.dataset.dir) * step * Math.max(1, Math.floor((strip.clientWidth + gap) / step)), behavior:reduce ? "auto" : "smooth" });
    }); });
    strip.addEventListener("scroll", upd, { passive:true }); window.addEventListener("resize", upd); upd();
  }

})();
