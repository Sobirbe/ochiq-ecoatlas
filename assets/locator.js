/* Static district pages neighbour interactivity (v0.8.3;
   v0.9.0 data-open/data-tap hoisted to the district panel svg).
   Progressive enhancement: every neighbouring district in the
   enlarged locator panel is already a plain link to that district's
   static page in the same language, with a native <title> tooltip
   (name + PM2.5 / July temperature / population headlines) and an
   aria-label, so it works with no JavaScript and by keyboard
   (Tab + Enter). This script adds the profile behaviour: hover /
   focus lifts and enlarges the district, mutes the rest, enlarges
   its label and shows a headline tooltip with a visible Open link;
   on touch devices the first tap shows the tooltip and a second
   tap on the same district (or the Open link) navigates. */
(() => {
  "use strict";
  const fig = document.querySelector(".locator-v5 .loc-district");
  if (!fig) return;
  const svg = fig.querySelector("svg");
  const links = [...fig.querySelectorAll("a.loc-neighbour")];
  if (!svg || !links.length) return;
  const touchLike = () => window.matchMedia("(hover: none)").matches;
  const tip = document.createElement("div");
  tip.className = "loc-tooltip";
  tip.hidden = true;
  fig.appendChild(tip);
  let active = null, armed = null, armedAt = 0;
  const labels = [...svg.querySelectorAll("text[data-code]")];
  function showTip(a) {
    const lines = (a.dataset.tip || "").split("|").filter(Boolean);
    tip.innerHTML = "";
    const b = document.createElement("b");
    b.textContent = a.dataset.label || "";
    tip.appendChild(b);
    for (const line of lines) {
      const span = document.createElement("span");
      span.textContent = line;
      tip.appendChild(span);
    }
    const open = document.createElement("a");
    open.className = "loc-tip-open";
    open.href = a.getAttribute("href");
    open.textContent = svg.dataset.open || a.dataset.open || "Open →";
    tip.appendChild(open);
    const tapText = svg.dataset.tap || a.dataset.tap;
    if (touchLike() && tapText) {
      const small = document.createElement("small");
      small.textContent = tapText;
      tip.appendChild(small);
    }
    tip.hidden = false;
    const cx = +a.dataset.cx || 50, cy = +a.dataset.cy || 50;
    const figW = fig.clientWidth || 1, half = tip.offsetWidth / 2;
    const leftPx = Math.min(Math.max(cx / 100 * figW, half + 4),
                            Math.max(half + 4, figW - half - 4));
    tip.style.left = leftPx + "px";
    tip.style.top = cy + "%";
    tip.classList.toggle("loc-tip-below", cy < 45);
  }
  function deactivate() {
    active = null; armed = null;
    svg.classList.remove("has-hover");
    links.forEach(a => a.classList.remove("loc-active"));
    svg.querySelectorAll(".loc-hover-label").forEach(t => t.remove());
    labels.forEach(t => t.classList.remove("loc-label-hidden"));
    tip.hidden = true;
  }
  function activate(a) {
    if (active === a) { showTip(a); return; }
    deactivate();
    active = a;
    svg.classList.add("has-hover");
    a.classList.add("loc-active");
    labels.forEach(t => t.classList.toggle(
      "loc-label-hidden", t.dataset.code === a.dataset.code));
    /* Larger bold label at the district centroid (panel units). */
    const vb = svg.viewBox.baseVal;
    const x = Math.min(Math.max((+a.dataset.cx || 50) / 100 * vb.width, 90),
                       vb.width - 90);
    const y = Math.min(Math.max((+a.dataset.cy || 50) / 100 * vb.height, 26),
                       vb.height - 26);
    const text = document.createElementNS(
      "http://www.w3.org/2000/svg", "text");
    text.setAttribute("class", "loc-hover-label");
    text.setAttribute("x", x.toFixed(1));
    text.setAttribute("y", y.toFixed(1));
    text.setAttribute("style",
      `font-size:${window.innerWidth <= 640 ? 21 : 20}px`);
    text.setAttribute("text-anchor", "middle");
    text.setAttribute("dominant-baseline", "middle");
    text.textContent = a.dataset.label || "";
    svg.appendChild(text);
    showTip(a);
  }
  links.forEach(a => {
    a.addEventListener("mouseenter", () => activate(a));
    a.addEventListener("mouseleave", e => {
      if (!tip.contains(e.relatedTarget)) deactivate();
    });
    a.addEventListener("focus", () => activate(a));
    a.addEventListener("blur", deactivate);
    a.addEventListener("click", e => {
      /* Touch: first tap shows info, second tap navigates. A tap
         synthesises mouseenter first, so arming is tracked
         separately from the hover activation. */
      if (touchLike() &&
          !(armed === a && Date.now() - armedAt < 15000)) {
        e.preventDefault();
        activate(a);
        armed = a; armedAt = Date.now();
      }
    });
  });
  tip.addEventListener("mouseleave", deactivate);
  document.addEventListener("pointerdown", e => {
    if (!fig.contains(e.target)) deactivate();
  });
})();
