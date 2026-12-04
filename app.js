"use strict";

const panels = [
  { id: "run", label: "Run + Swim", field: "run", scale: 50, scaleUnit: "km",
    stats: [{ label: "Run", field: "run", unit: "km" }, { label: "Swim", field: "swim", unit: "km" }] },
  { id: "listen", label: "Listen", field: "songs", scale: 400, scaleUnit: "songs",
    stats: [{ label: "Listen", field: "songs", unit: "songs" }] },
  { id: "read", label: "Read", field: "pages", scale: 400, scaleUnit: "pages",
    stats: [{ label: "Read", field: "books", unit: "books" }] },
  { id: "watch", label: "Watch", field: "minutes", scale: 90, scaleUnit: "min",
    stats: [{ label: "Watch", field: "films", unit: "films" }] },
  { id: "life", label: "Life", stats: [] }
];

const mobile = matchMedia("(max-width: 899px)");
const wide = matchMedia("(min-width: 1376px)");
const number = new Intl.NumberFormat("en-US");
const signedNumber = new Intl.NumberFormat("en-US", { signDisplay: "exceptZero" });
const signedPercent = new Intl.NumberFormat("en-US", {
  style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero"
});

const intro = document.querySelector("#intro");
const start = document.querySelector("#start");
const dashboard = document.querySelector("#dashboard");
const overview = document.querySelector("#overview");
const heading = document.querySelector("#overview-heading");
const nav = document.querySelector("#carousel-nav");
const monthRows = document.querySelector("#month-rows");
const rail = document.querySelector("#month-rail");
const desktopMonth = document.querySelector("#desktop-month");
const unpin = document.querySelector("#unpin");
const detail = document.querySelector("#month-detail");
const monthScroll = document.querySelector("#month-scroll");
const monthStack = document.querySelector("#month-stack");

const totals = Object.fromEntries(
  Object.keys(review.previous).map((field) => [
    field, review.months.reduce((sum, month) => sum + month[field], 0)
  ])
);
const events = review.months.map((_, month) =>
  review.events.filter((event) => event.month === month).sort((a, b) => a.day - b.day)
);

function plotValue(month, panel) {
  return panel.id === "run" ? month.run + month.swim : month[panel.field];
}

const plottedPanels = panels.filter((panel) => panel.field);
const peaks = Object.fromEntries(plottedPanels.map((panel) => [
  panel.id, Math.max(...review.months.map((month) => plotValue(month, panel)))
]));
const maximumWidth = 0.88;

function el(tag, className = "", copy = "") {
  const node = document.createElement(tag);
  node.className = className;
  node.textContent = copy;
  return node;
}

function proportion(value, max) {
  return max > 0 ? value / max : 0;
}

function percentStyle(node, property, value) {
  node.style.setProperty(property, `${value * 100}%`);
}

function renderMetric(stat) {
  const value = totals[stat.field];
  const previous = review.previous[stat.field];
  const delta = value - previous;
  const statBlock = el("div", `metric-${stat.field}`);
  const numbers = el("div", "metric-value");
  const total = el("span", "metric-total", `${number.format(value)} ${stat.unit}`);
  const difference = el("span", "metric-delta");
  const absolute = el("span", "delta-amount", `${signedNumber.format(delta)} ${stat.unit}`);
  const direction = delta > 0 ? "▲" : delta < 0 ? "▼" : "•";
  const relative = el("span", "", `${direction} ${previous ? signedPercent.format(delta / previous) : "—"}`);
  difference.title = `Variación frente a ${review.year - 1}`;
  difference.append(absolute, relative);
  numbers.append(total, difference);
  statBlock.append(el("h2", "", stat.label), numbers);
  return statBlock;
}

function renderMarker(event, monthIndex) {
  const dayCount = new Date(review.year, monthIndex + 1, 0).getDate();
  const marker = el("div", "marker");
  percentStyle(marker, "--day", (event.day - 0.5) / dayCount);
  if (event.photo) marker.classList.add("marker-with-photo");
  if (event.type === "milestone") marker.classList.add("milestone");
  if (event.side === "left") marker.classList.add("marker-left");
  if (event.duration) {
    marker.style.setProperty("--duration", `max(10px, ${event.duration / dayCount} * var(--row-size))`);
  }

  const symbol = event.photo
    ? el("span", `marker-photo photo-${event.photo}`)
    : el("span", "marker-dot");
  marker.append(symbol, el("span", "marker-label", event.timeline ?? event.label));
  return marker;
}

function renderPlot(panel) {
  const plot = el("div", `plot-panel ${panel.id}`);
  plot.setAttribute("aria-label", panel.label);
  for (const [index, month] of review.months.entries()) {
    const row = el("div", "plot-row");
    if (panel.field) {
      const value = plotValue(month, panel);
      const bar = el("div", "plot-bar");
      bar.setAttribute("aria-hidden", "true");
      percentStyle(bar, "--width", proportion(value, peaks[panel.id]) * maximumWidth);
      if (panel.id === "run" && month.swim) {
        const swim = el("span", "swim-segment");
        percentStyle(swim, "--swim-share", proportion(month.swim, value));
        bar.append(swim);
      }
      row.append(bar);
    }
    for (const event of events[index]) {
      if (event.panel === panel.id) row.append(renderMarker(event, index));
    }
    plot.append(row);
  }
  return plot;
}

function renderSummary(panel) {
  const summary = el("section", `summary-panel ${panel.id}`);
  summary.setAttribute("aria-label", `Resumen de ${panel.label}`);
  const legend = el("div", "scale");
  if (panel.scale) {
    const line = el("span", "scale-line");
    percentStyle(line, "--width", proportion(panel.scale, peaks[panel.id]) * maximumWidth);
    legend.append(line, el("span", "", `${panel.scale} ${panel.scaleUnit}`));
  }
  const paragraphs = el("div", "summary-text");
  for (const paragraph of review.summaries[panel.id]) paragraphs.append(el("p", "", paragraph));
  summary.append(legend, paragraphs);
  return summary;
}

function renderMonthMetric(panel, month, index) {
  const row = el("div", `month-metric ${panel.id}`);
  const meter = el("dt", "month-meter");
  const panelTotal = plotValue(month, panel);
  const peak = peaks[panel.id];
  const fills = panel.id === "run"
    ? [[month.run, ""], [month.swim, "month-meter-swim"]]
    : [[panelTotal, ""]];
  meter.setAttribute("role", "meter");
  meter.setAttribute("aria-label", `${panel.label}, respecto al máximo mensual`);
  meter.setAttribute("aria-valuemin", "0");
  meter.setAttribute("aria-valuemax", String(peak));
  meter.setAttribute("aria-valuenow", String(panelTotal));
  meter.setAttribute("aria-valuetext", `${Math.round(proportion(panelTotal, peak) * 100)} %`);
  for (const [value, className] of fills) {
    const fill = el("span", className);
    percentStyle(fill, "--share", proportion(value, peak));
    meter.append(fill);
  }
  const caption = [
    month.swim ? `${number.format(month.run)} + ${number.format(month.swim)} km` : `${number.format(month.run)} km`,
    `${number.format(month.songs)} songs`,
    `${number.format(month.books)} ${month.books === 1 ? "book" : "books"}`,
    `${number.format(month.films)} ${month.films === 1 ? "film" : "films"}`
  ][index];
  row.append(meter, el("dd", "", caption));
  return row;
}

function renderMonth(monthIndex, inStack = false) {
  const month = review.months[monthIndex];
  const card = el("article", "month-card");
  card.style.setProperty("--stack-order", monthIndex + 1);
  const monthTitle = `${month.name} ${review.year}`;
  card.setAttribute("aria-label", monthTitle);

  const cover = el("header", "month-cover");
  const image = el("img", "month-cover-image");
  image.src = `assets/month-${String(monthIndex + 1).padStart(2, "0")}.webp`;
  image.alt = "";
  image.decoding = "async";
  if (inStack) image.loading = "lazy";
  cover.append(image, el(inStack ? "h3" : "h2", "month-cover-title", monthTitle));

  const body = el("div", "month-body");
  const facts = el("div", "month-facts");
  const metrics = el("dl", "month-metrics");
  metrics.replaceChildren(...plottedPanels.map((panel, index) => renderMonthMetric(panel, month, index)));
  facts.append(metrics);

  if (events[monthIndex].length) {
    const highlights = el("ul", "month-highlights");
    highlights.setAttribute("aria-label", "Hitos del mes");
    for (const event of events[monthIndex]) highlights.append(el("li", "", event.label));
    facts.append(highlights);
  }

  const notes = el("div", "month-notes");
  notes.replaceChildren(...month.notes.map((note) => el("p", "", note)));
  body.append(facts, notes);
  card.append(cover, body);
  return card;
}

document.querySelector("#intro-year").textContent = `${review.year} /`;
document.querySelector("#intro-name").textContent = review.name;
document.querySelector("#overview-title").textContent = `${review.year} / ${review.name}`;

const tabs = [];
const panelViews = [];
const metricStrip = document.querySelector("#metric-strip");
const plotStrip = document.querySelector("#plot-strip");
const summaryStrip = document.querySelector("#summary-strip");

for (const [index, panel] of panels.entries()) {
  const tab = el("button", `carousel-tab ${panel.id}`);
  tab.type = "button";
  tab.title = panel.label;
  tab.setAttribute("aria-label", panel.label);
  tab.addEventListener("click", () => selectPanel(index));
  nav.append(tab);
  tabs.push(tab);

  const metrics = el("div", "metric-panel");
  metrics.replaceChildren(...panel.stats.map(renderMetric));
  const plot = renderPlot(panel);
  const summary = renderSummary(panel);
  metricStrip.append(metrics);
  plotStrip.append(plot);
  summaryStrip.append(summary);
  panelViews.push([metrics, plot, summary]);
}

let panelIndex = 0;
let visitedDashboard = false;
let drag = null;
let introStartY = null;
let blockClickUntil = 0;
let hoverMonth = null;
let pinnedMonth = null;
let shownMonth = null;
let leaveTimeout = 0;
let monthTrigger = null;

const rows = review.months.map((month, index) => {
  const button = el("button", "month-row");
  button.type = "button";
  button.setAttribute("aria-label", `Ver ${month.name} ${review.year}`);
  const label = el("span", "month-abbr", month.name.slice(0, 3).toUpperCase());
  label.setAttribute("aria-hidden", "true");
  button.append(label);
  button.addEventListener("pointerenter", (event) => {
    if (!mobile.matches && event.pointerType !== "touch") previewMonth(index);
  });
  button.addEventListener("focus", () => {
    if (!mobile.matches && button.matches(":focus-visible")) previewMonth(index);
  });
  button.addEventListener("click", () => {
    if (performance.now() < blockClickUntil) return;
    if (mobile.matches) {
      openMonth(index, button);
    } else {
      pinnedMonth = pinnedMonth === index ? null : index;
      previewMonth(index);
    }
  });
  monthRows.append(button);
  return button;
});

function selectPanel(index) {
  panelIndex = Math.max(0, Math.min(panels.length - 1, index));
  overview.style.setProperty("--panel-shift", `${-panelIndex * 100}%`);
  for (const [position, tab] of tabs.entries()) {
    const active = position === panelIndex;
    tab.setAttribute("aria-pressed", String(active));
    for (const view of panelViews[position]) {
      if (mobile.matches && !active) view.setAttribute("aria-hidden", "true");
      else view.removeAttribute("aria-hidden");
    }
  }
}

function showIntro({ focus = false } = {}) {
  dashboard.inert = true;
  intro.hidden = false;
  window.scrollTo(0, 0);
  if (focus) start.focus({ preventScroll: true });
}

function enterDashboard() {
  visitedDashboard = true;
  intro.hidden = true;
  dashboard.inert = false;
  window.scrollTo(0, 0);
  tabs[panelIndex].focus({ preventScroll: true });
}

start.addEventListener("click", enterDashboard);
document.querySelector("#intro-shortcut").addEventListener("click", () => showIntro({ focus: true }));
intro.addEventListener("wheel", (event) => {
  if (event.deltaY > 0) enterDashboard();
}, { passive: true });
intro.addEventListener("pointerdown", (event) => {
  if (event.isPrimary) introStartY = event.clientY;
});
intro.addEventListener("pointerup", (event) => {
  if (introStartY !== null && introStartY - event.clientY > 32) enterDashboard();
  introStartY = null;
});
intro.addEventListener("pointercancel", () => { introStartY = null; });

overview.addEventListener("pointerdown", (event) => {
  if (!mobile.matches || !event.isPrimary || event.button !== 0 || event.target.closest(".carousel-nav")) return;
  drag = {
    pointer: event.pointerId, x: event.clientX, y: event.clientY,
    fromHeading: heading.contains(event.target), axis: null
  };
});

overview.addEventListener("pointermove", (event) => {
  if (!drag || drag.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  if (!drag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
    drag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (drag.axis === "x" || drag.fromHeading) overview.setPointerCapture(event.pointerId);
  }
  if (drag.axis !== "x") return;
  const atEdge = (panelIndex === 0 && dx > 0) || (panelIndex === panels.length - 1 && dx < 0);
  overview.classList.add("is-dragging");
  overview.style.setProperty("--drag", `${atEdge ? dx * 0.22 : dx}px`);
});

function finishDrag(event, cancelled = false) {
  if (!drag || drag.pointer !== event.pointerId) return;
  const dx = event.clientX - drag.x;
  const dy = event.clientY - drag.y;
  const { axis, fromHeading } = drag;
  drag = null;
  overview.classList.remove("is-dragging");
  overview.style.setProperty("--drag", "0px");
  if (cancelled) return;
  if (axis === "x") {
    blockClickUntil = performance.now() + 250;
    const threshold = Math.min(64, innerWidth * .16);
    if (Math.abs(dx) >= threshold) selectPanel(panelIndex + (dx < 0 ? 1 : -1));
  } else if (axis === "y" && fromHeading && Math.abs(dy) >= 32) {
    blockClickUntil = performance.now() + 250;
    showIntro();
  }
}

overview.addEventListener("pointerup", finishDrag);
overview.addEventListener("pointercancel", (event) => finishDrag(event, true));
overview.addEventListener("lostpointercapture", (event) => finishDrag(event, true));
overview.addEventListener("keydown", (event) => {
  if (!mobile.matches || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  selectPanel(panelIndex + (event.key === "ArrowRight" ? 1 : -1));
  if (nav.contains(event.target)) tabs[panelIndex].focus({ preventScroll: true });
});

function updateDesktopMonth() {
  const index = hoverMonth ?? pinnedMonth ?? 0;
  if (shownMonth !== index) {
    desktopMonth.replaceChildren(renderMonth(index));
    shownMonth = index;
  }
  rail.classList.toggle("is-visible", !mobile.matches && (wide.matches || hoverMonth !== null || pinnedMonth !== null));
  unpin.hidden = pinnedMonth === null;
  for (const [position, row] of rows.entries()) {
    if (mobile.matches) {
      row.removeAttribute("aria-pressed");
      row.setAttribute("aria-haspopup", "dialog");
    } else {
      row.removeAttribute("aria-haspopup");
      row.setAttribute("aria-pressed", String(position === pinnedMonth));
    }
  }
}

function previewMonth(index) {
  clearTimeout(leaveTimeout);
  hoverMonth = index;
  updateDesktopMonth();
}

function clearPreview() {
  clearTimeout(leaveTimeout);
  leaveTimeout = setTimeout(() => {
    hoverMonth = null;
    updateDesktopMonth();
  }, 160);
}

monthRows.addEventListener("pointerleave", clearPreview);
monthRows.addEventListener("focusout", (event) => {
  if (!monthRows.contains(event.relatedTarget) && !rail.contains(event.relatedTarget)) clearPreview();
});
rail.addEventListener("pointerenter", () => clearTimeout(leaveTimeout));
rail.addEventListener("pointerleave", clearPreview);
unpin.addEventListener("click", () => {
  const button = rows[pinnedMonth];
  pinnedMonth = null;
  hoverMonth = null;
  updateDesktopMonth();
  button?.focus({ preventScroll: true });
});

function openMonth(index, button) {
  monthTrigger = button;
  if (!monthStack.children.length) {
    monthStack.replaceChildren(...review.months.map((_, monthIndex) => renderMonth(monthIndex, true)));
  }
  detail.showModal();
  const offset = [...monthStack.children].slice(0, index).reduce((sum, card) => sum + card.offsetHeight, 0);
  monthScroll.scrollTo({ top: offset, behavior: "instant" });
  document.querySelector("#return-to-overview").focus({ preventScroll: true });
}

document.querySelector("#return-to-overview").addEventListener("click", () => detail.close());
detail.addEventListener("close", () => {
  monthTrigger?.focus({ preventScroll: true });
  monthTrigger = null;
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || detail.open) return;
  if (mobile.matches && intro.hidden) showIntro({ focus: true });
  if (!mobile.matches && (pinnedMonth !== null || hoverMonth !== null)) {
    pinnedMonth = null;
    hoverMonth = null;
    updateDesktopMonth();
  }
});

function updateLayout() {
  selectPanel(panelIndex);
  updateDesktopMonth();
  if (mobile.matches) {
    if (!visitedDashboard) showIntro();
  } else {
    intro.hidden = true;
    dashboard.inert = false;
    if (detail.open) detail.close();
  }
}

mobile.addEventListener("change", updateLayout);
wide.addEventListener("change", updateDesktopMonth);
updateLayout();
