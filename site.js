/* Shared behaviour for every page: footer year, recognition tabs, mobile menu, gallery arrows,
   current-section highlight in the nav, and the back-to-top square. */
var y = document.getElementById("year"); if (y) y.textContent = new Date().getFullYear();
var td = document.getElementById("today"); if (td) td.textContent = new Date().toLocaleDateString("en-US", { weekday:"long", year:"numeric", month:"long", day:"numeric" });

document.querySelectorAll(".tabs .chip").forEach(function(b){
  b.addEventListener("click", function(){
    document.querySelectorAll(".tabs .chip").forEach(function(x){ x.classList.remove("is-active"); x.setAttribute("aria-selected","false"); });
    document.querySelectorAll(".panel").forEach(function(x){ x.classList.remove("is-active"); });
    b.classList.add("is-active"); b.setAttribute("aria-selected","true");
    document.querySelector('.panel[data-p="'+b.dataset.t+'"]').classList.add("is-active");
  });
});

/* Nav: box the link whose section is under the nav bar. */
var links = Array.prototype.slice.call(document.querySelectorAll('.nav a.chip[href^="#"]'));
var targets = links.map(function(a){ return document.querySelector(a.getAttribute("href")); });
var toTop = document.querySelector(".to-top");
function onScroll(){
  var line = (document.querySelector(".nav") || {offsetHeight:0}).offsetHeight + 8;
  var current = -1;
  targets.forEach(function(t, i){ if (!t) return; var r = t.getBoundingClientRect(); if (r.top <= line && r.bottom > line) current = i; });
  links.forEach(function(a, i){ a.classList.toggle("is-current", i === current); });
  if (toTop) toTop.classList.toggle("is-visible", window.scrollY > 600);
}
window.addEventListener("scroll", onScroll, { passive: true });
onScroll();

/* Mobile menu: one button opens the link panel; a link or Escape closes it. */
var nav = document.querySelector(".nav");
var menuBtn = document.querySelector(".menu-toggle");
function setMenu(open){
  if (!nav || !menuBtn) return;
  nav.classList.toggle("is-open", open);
  menuBtn.setAttribute("aria-expanded", open ? "true" : "false");
  menuBtn.textContent = open ? "Close" : "Menu";
}
if (menuBtn){
  menuBtn.addEventListener("click", function(){ setMenu(!nav.classList.contains("is-open")); });
  document.querySelectorAll("#primary-nav a").forEach(function(a){ a.addEventListener("click", function(){ setMenu(false); }); });
  document.addEventListener("keydown", function(e){ if (e.key === "Escape") setMenu(false); });
}

/* Gallery arrows: step by whole photos; disable an arrow at either end. */
var strip = document.querySelector(".strip");
var arrows = document.querySelectorAll(".arrow");
function updateArrows(){
  if (!strip) return;
  var max = strip.scrollWidth - strip.clientWidth - 2;
  arrows.forEach(function(b){
    b.disabled = b.dataset.dir === "-1" ? strip.scrollLeft <= 2 : strip.scrollLeft >= max;
  });
}
if (strip){
  arrows.forEach(function(b){
    b.addEventListener("click", function(){
      var shot = strip.querySelector(".shot");
      var step = shot ? shot.getBoundingClientRect().width + parseFloat(getComputedStyle(strip).columnGap || 0) : strip.clientWidth;
      var count = Math.max(1, Math.floor(strip.clientWidth / step));
      strip.scrollBy({ left: Number(b.dataset.dir) * step * count, behavior: "smooth" });
    });
  });
  strip.addEventListener("scroll", updateArrows, { passive: true });
  window.addEventListener("resize", updateArrows);
  updateArrows();
}
