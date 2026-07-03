/*
  script.js - the behaviour for the portfolio site.

  What this file does:
    - switches between light and dark mode (and remembers the choice)
    - opens and closes the menu on phones
    - fades sections in as you scroll
    - puts the current year in the footer
    - draws a small animated cat in the browser tab

  The file is loaded at the end of the page, so the HTML is ready by the time it runs.
*/

"use strict";

// Tell the CSS that JavaScript is on. The fade-in only hides things when JS can show them again.
document.documentElement.classList.add("js");


// Sets the theme and makes the light/dark button work.
// It uses a saved choice first, and if there is none it follows the system setting.
function initTheme() {
  var root = document.documentElement;
  var saved = null;
  try { saved = localStorage.getItem("theme"); } catch (e) {} // some browsers block storage

  var prefersDark = window.matchMedia &&
                    window.matchMedia("(prefers-color-scheme: dark)").matches;
  root.setAttribute("data-theme", saved || (prefersDark ? "dark" : "light"));

  var button = document.getElementById("theme");
  if (!button) return;

  // keeps the button's pressed state correct for screen readers
  function updateButton() {
    var isDark = root.getAttribute("data-theme") === "dark";
    button.setAttribute("aria-pressed", isDark ? "true" : "false");
  }

  updateButton();
  button.addEventListener("click", function () {
    var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try { localStorage.setItem("theme", next); } catch (e) {}
    updateButton();
  });
}


// Opens and closes the menu on small screens, and closes it again after a link is clicked.
function initMobileMenu() {
  var burger = document.getElementById("burger");
  var nav = document.getElementById("nav");
  if (!burger || !nav) return;

  burger.addEventListener("click", function () {
    var isOpen = nav.classList.toggle("open");
    burger.setAttribute("aria-expanded", isOpen ? "true" : "false");
  });

  nav.querySelectorAll("a").forEach(function (link) {
    link.addEventListener("click", function () {
      nav.classList.remove("open");
      burger.setAttribute("aria-expanded", "false");
    });
  });
}


// Fades in anything with the class "reveal" as it scrolls into view.
// If the visitor wants less motion, or the browser is old, everything just shows at once.
function initScrollReveal() {
  var items = document.querySelectorAll(".reveal");
  var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  if (reduceMotion || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("in"); });
    return;
  }

  // IntersectionObserver tells us when an element comes on screen
  var observer = new IntersectionObserver(function (entries) {
    entries.forEach(function (entry) {
      if (entry.isIntersecting) {
        entry.target.classList.add("in");
        observer.unobserve(entry.target); // only animate each one once
      }
    });
  }, { threshold: 0.12 });

  items.forEach(function (el) { observer.observe(el); });
}


// Puts this year in the footer, so it never needs updating by hand.
function initFooterYear() {
  var el = document.getElementById("yr");
  if (el) el.textContent = new Date().getFullYear();
}


// Draws a little cat on a hidden canvas and uses it as the tab icon.
// It redraws a few times a second, so the cat bobs up and down and blinks.
// The colour comes from the theme, so it matches light and dark mode.
function initAnimatedFavicon() {
  var link = document.getElementById("favicon");
  if (!link) { // make the icon link if it is missing
    link = document.createElement("link");
    link.rel = "icon";
    document.head.appendChild(link);
  }

  var SIZE = 64;
  var canvas = document.createElement("canvas");
  canvas.width = SIZE;
  canvas.height = SIZE;
  var ctx = canvas.getContext("2d");

  // reads a colour from the CSS theme (with a backup value)
  function themeColor(name, fallback) {
    var value = getComputedStyle(document.documentElement)
                  .getPropertyValue(name).trim();
    return value || fallback;
  }

  var frame = 0;

  // draws one picture of the cat and sets it as the tab icon
  function render() {
    frame += 1;
    var fur = themeColor("--accent", "#EE5B39");
    var dark = themeColor("--text", "#2B1A20");

    ctx.clearRect(0, 0, SIZE, SIZE);

    var cx = SIZE / 2;
    var bob = Math.sin(frame / 12) * 2;   // moves up and down a little
    var cy = SIZE / 2 + 4 + bob;
    var r = 18;

    // ears
    ctx.fillStyle = fur;
    [-1, 1].forEach(function (side) {
      ctx.beginPath();
      ctx.moveTo(cx + side * 10, cy - r + 2);
      ctx.lineTo(cx + side * 20, cy - r - 14);
      ctx.lineTo(cx + side * 2,  cy - r + 6);
      ctx.closePath();
      ctx.fill();
    });

    // head
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fur;
    ctx.fill();

    // eyes (closed for a few frames to make it blink)
    var blinking = (frame % 70) < 6;
    ctx.fillStyle = dark;
    if (blinking) {
      ctx.fillRect(cx - 9, cy - 3, 6, 2);
      ctx.fillRect(cx + 3, cy - 3, 6, 2);
    } else {
      ctx.beginPath(); ctx.arc(cx - 6, cy - 2, 2.6, 0, Math.PI * 2); ctx.fill();
      ctx.beginPath(); ctx.arc(cx + 6, cy - 2, 2.6, 0, Math.PI * 2); ctx.fill();
    }

    // nose
    ctx.beginPath();
    ctx.moveTo(cx - 2, cy + 5);
    ctx.lineTo(cx + 2, cy + 5);
    ctx.lineTo(cx, cy + 8);
    ctx.closePath();
    ctx.fill();

    // whiskers
    ctx.strokeStyle = dark;
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(cx - 6, cy + 6);  ctx.lineTo(cx - 17, cy + 4);
    ctx.moveTo(cx - 6, cy + 8);  ctx.lineTo(cx - 17, cy + 10);
    ctx.moveTo(cx + 6, cy + 6);  ctx.lineTo(cx + 17, cy + 4);
    ctx.moveTo(cx + 6, cy + 8);  ctx.lineTo(cx + 17, cy + 10);
    ctx.stroke();

    link.href = canvas.toDataURL("image/png"); // set the tab icon to this picture
  }

  render();
  setInterval(render, 90); // redraw about 11 times a second
}


// start everything
initTheme();
initFooterYear();
initMobileMenu();
initScrollReveal();
initAnimatedFavicon();
