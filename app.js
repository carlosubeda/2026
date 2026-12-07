"use strict";

const panels = [
  { id: "run", label: "runSwim", field: "run", scale: 50, scaleUnit: "km",
    partialMonth: review.partialRunningMonth, coverage: "runningCoverage",
    stats: [{ label: "run", field: "run", unit: "km", samePeriod: true }, { label: "swim", field: "swim", unit: "km" }] },
  { id: "listen", label: "listen", field: "scrobbles", scale: 400, scaleUnit: "scrobbles",
    partialMonth: review.partialListeningMonth, coverage: "listeningCoverage",
    stats: [{ label: "listen", field: "scrobbles", unit: "scrobbles", samePeriod: true }] },
  { id: "read", label: "read", field: "pages", scale: 400, scaleUnit: "pages",
    partialMonth: review.partialReadingMonth, coverage: "readingCoverage",
    stats: [{ label: "read", field: "books", unit: "books", samePeriod: true }] },
  { id: "watch", label: "watch", field: "minutes", scale: 90, scaleUnit: "min",
    partialMonth: review.partialWatchMonth, coverage: "watchCoverage",
    stats: [{ label: "watch", field: "productions", unit: "productions", samePeriod: true }] },
  { id: "life", label: "life", stats: [] }
];

const mobile = matchMedia("(max-width: 56.249rem)");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
let copy, number, signedNumber, signedPercent, monthName, monthAbbreviation;

function quantity(value, unit, formatter = number) {
  const [singular, plural] = copy.units[unit];
  return `${formatter.format(value)} ${Math.abs(value) === 1 ? singular : plural}`;
}

function eventText(label) {
  return copy.eventLabels[label] ?? label;
}

const intro = document.querySelector("#intro");
const introTitle = document.querySelector("#intro-title");
const introName = document.querySelector("#intro-name");
const start = document.querySelector("#start");
const overview = document.querySelector("#overview");
const activityPanels = document.querySelector("#activity-panels");
const panelScroller = document.querySelector("#panel-scroller");
const snapPoints = document.querySelector("#panel-snap-points");
const monthRows = document.querySelector("#month-rows");
const rail = document.querySelector("#month-rail");
const desktopMonth = document.querySelector("#desktop-month");
const unpin = document.querySelector("#unpin");
const detail = document.querySelector("#month-detail");
const monthViewport = document.querySelector("#month-viewport");
const monthScroll = document.querySelector("#month-scroll");
const monthStack = document.querySelector("#month-stack");
const monthPull = document.querySelector("#month-pull");
const monthPullShape = document.querySelector("#month-pull-shape");
const previousMonthButton = document.querySelector("#previous-month");
const nextMonthButton = document.querySelector("#next-month");
const monthAnnouncement = document.querySelector("#current-month");

const totals = Object.fromEntries(
  Object.keys(review.previous).map((field) => [
    field, review.months.reduce((sum, month) => sum + (month[field] ?? 0), 0)
  ])
);
const lifeEvents = review.lifeEvents.map(({ start, end = start, ...event }) => ({
  ...event, panel: "life", start: new Date(start), end: new Date(end)
}));
const events = review.months.map((_, month) => {
  const firstDate = new Date(Date.UTC(review.year, month, 1));
  const lastDate = new Date(Date.UTC(review.year, month + 1, 0));
  const segments = lifeEvents.filter(({ start, end }) => start <= lastDate && end >= firstDate).map((event) => {
    const continuesFromPrevious = event.start < firstDate;
    const continuesIntoNext = event.end > lastDate;
    const day = continuesFromPrevious ? 1 : event.start.getUTCDate();
    const lastDay = continuesIntoNext ? lastDate.getUTCDate() : event.end.getUTCDate();
    return {
      ...event, day, plotDay: (day + lastDay) / 2,
      duration: lastDay - day + 1,
      continuesFromPrevious, continuesIntoNext,
      timeline: continuesFromPrevious ? "" : event.timeline
    };
  });
  const highlights = review.events.filter(event => event.month === month && !event.monthOnly);
  // Render later events last so overlapping photos follow the timeline order.
  return [...highlights, ...segments].sort((a, b) => a.day - b.day);
});

function plotValue(month, panel) {
  return panel.id === "run" ? month.run + month.swim : month[panel.field];
}

const plottedPanels = panels.filter((panel) => panel.field);
const peaks = Object.fromEntries(plottedPanels.map((panel) => [
  panel.id, Math.max(...review.months.map((month) => plotValue(month, panel) ?? 0))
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
  const total = el("span", "metric-total", quantity(value, stat.unit));
  const difference = el("span", "metric-delta");
  const absolute = el("span", "", quantity(delta, stat.unit, signedNumber));
  const direction = delta > 0 ? "▲" : delta < 0 ? "▼" : "•";
  const relative = el("span", "", `${direction} ${previous ? signedPercent.format(delta / previous) : "—"}`);
  const comparison = stat.samePeriod ? copy.samePeriodVariation : copy.variation;
  difference.title = comparison(review.year - 1);
  difference.append(absolute, relative);
  numbers.append(total, difference);
  statBlock.append(el("h2", "", copy[stat.label]), numbers);
  return statBlock;
}

function renderMarker(event, monthIndex) {
  const dayCount = new Date(review.year, monthIndex + 1, 0).getDate();
  const marker = el("div", "marker");
  const plotDay = event.plotDay ?? event.day;
  marker.style.setProperty("--day", String((plotDay - 0.5) / dayCount));
  const hasPhoto = Boolean(event.artwork);
  if (hasPhoto) marker.classList.add("marker-with-photo");
  if (event.type === "milestone") marker.classList.add("milestone");
  if (event.side === "left") marker.classList.add("marker-left");
  if (event.type === "place") {
    marker.classList.add("travel-marker");
    marker.classList.toggle("continues-from-previous", event.continuesFromPrevious);
    marker.classList.toggle("continues-into-next", event.continuesIntoNext);
    marker.style.setProperty("--duration", `calc(${event.duration / dayCount} * var(--month-height))`);
  }

  const symbol = el("span", hasPhoto ? "marker-photo" : "marker-dot");
  if (event.artwork) {
    symbol.style.setProperty("background-image", `url("assets/${event.panel}-${event.artwork}.webp")`);
  }
  if (event.crop) {
    symbol.style.setProperty("--photo-size", event.crop.size);
    symbol.style.setProperty("--photo-position", event.crop.position);
  }
  marker.append(symbol);
  const label = event.timeline ?? event.label;
  if (label) {
    const text = eventText(label);
    const caption = el("span", "marker-label", text);
    caption.classList.toggle("marker-label-multiline", text.includes("/"));
    if (event.preserveCase) caption.classList.add("preserve-case");
    marker.append(caption);
  }
  return marker;
}

function renderPlot(panel) {
  const plot = el("div", `plot-panel ${panel.id}`);
  plot.setAttribute("role", "group");
  plot.setAttribute("aria-label", copy[panel.label]);
  for (const [index, month] of review.months.entries()) {
    const row = el("div", "plot-row");
    if (panel.id === "read" && index > panel.partialMonth) {
      row.append(el("small", "plot-partial", copy.noReadingData));
    } else if (panel.field) {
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
      if (index === panel.partialMonth) {
        row.append(el("small", "plot-partial", copy.partialMonth));
      }
    }
    for (const event of events[index]) {
      if (event.panel === panel.id) row.append(renderMarker(event, index));
    }
    plot.append(row);
  }
  return plot;
}

function renderSummary(panel) {
  if (!panel.field) return el("div", `summary-panel ${panel.id}`);
  const summary = el("section", `summary-panel ${panel.id}`);
  summary.setAttribute("aria-label", copy.summary(copy[panel.label]));
  const legend = el("div", "scale");
  if (panel.scale) {
    const line = el("span", "scale-line");
    percentStyle(line, "--width", proportion(panel.scale, peaks[panel.id]) * maximumWidth);
    legend.append(line, el("span", "", quantity(panel.scale, panel.scaleUnit)));
  }
  const paragraphs = el("div", "summary-text");
  if (panel.id === "read") {
    const pageDelta = totals.pages - review.previous.pages;
    paragraphs.append(el("p", "reading-page-total", copy.readingPageTotal(
      quantity(totals.pages, "pages"), signedNumber.format(pageDelta),
      signedPercent.format(pageDelta / review.previous.pages)
    )));
  }
  for (const paragraph of (copy.summaries ?? review.summaries)[panel.id]) {
    paragraphs.append(el("p", "", paragraph));
  }
  summary.append(legend, paragraphs);
  if (panel.coverage) summary.append(el("small", "summary-coverage", copy[panel.coverage]));
  return summary;
}

function monthMetricValue(panel, month) {
  return panel.id === "watch" ? month.productions : plotValue(month, panel);
}

const monthMetricValues = Object.fromEntries(plottedPanels.map(panel => [
  panel.id, review.months.map(month => monthMetricValue(panel, month)).filter(Number.isFinite)
]));

function monthQuintile(value, values) {
  const below = values.filter(other => other < value).length;
  const tied = values.filter(other => other === value).length;
  // Use the midpoint of each tie so equal totals share a band.
  return Math.min(5, 1 + Math.floor((below + tied / 2) * 5 / values.length));
}

function renderMonthMetric(panel, month) {
  const row = el("div", `month-metric ${panel.id}`);
  const term = el("dt");
  if (panel.id === "read" && month.pages === null) {
    term.setAttribute("aria-hidden", "true");
    row.append(term, el("dd", "", copy.noReadingData));
    return row;
  }
  const { field, unit } = panel.stats[0];
  const total = monthMetricValue(panel, month);
  const quintile = monthQuintile(total, monthMetricValues[panel.id]);
  const measure = quantity(panel.id === "run" ? Math.round(total) : total, panel.id === "read" ? "pages" : unit);
  const meter = el("span", "month-percentile");
  meter.setAttribute("role", "meter");
  meter.setAttribute("aria-label", copy.meter(copy[panel.label], review.year));
  meter.setAttribute("aria-valuemin", "1");
  meter.setAttribute("aria-valuemax", "5");
  meter.setAttribute("aria-valuenow", String(quintile));
  meter.title = copy.meterValue(measure, quintile);
  meter.setAttribute("aria-valuetext", meter.title);
  percentStyle(meter, "--percentile-position", (quintile - 1) / 4);
  meter.append(el("span"), el("span"), el("span"));
  term.append(meter);

  const swim = panel.id === "run" ? month.swim : 0;
  const value = panel.id === "run" ? Math.round(month.run) : month[field];
  const caption = swim
    ? `${number.format(value)} + ${quantity(Math.round(swim), unit)}`
    : quantity(value, unit);
  row.append(term, el("dd", "", caption));
  return row;
}

function renderMonth(monthIndex, inViewer = false) {
  const month = review.months[monthIndex];
  const card = el("article", "month-card");
  const monthTitle = copy.monthTitle(monthName(monthIndex), review.year);
  card.setAttribute("aria-label", monthTitle);

  const cover = el("header", "month-cover");
  const image = el("img", "month-cover-image");
  image.src = `assets/month-${String(monthIndex + 1).padStart(2, "0")}.webp`;
  image.alt = "";
  image.decoding = "async";
  cover.append(image, el(inViewer ? "h3" : "h2", "month-cover-title", monthTitle));

  const body = el("div", "month-body");
  const facts = el("div", "month-facts");
  const metrics = el("dl", "month-metrics");
  metrics.replaceChildren(...plottedPanels.map((panel) => renderMonthMetric(panel, month)));
  facts.append(metrics);

  const monthHighlights = events[monthIndex];
  if (monthHighlights.length) {
    const highlights = el("ul", "month-highlights");
    highlights.setAttribute("aria-label", copy.highlights);
    for (const event of monthHighlights) {
      highlights.append(el("li", event.preserveCase ? "preserve-case" : "", eventText(event.label)));
    }
    facts.append(highlights);
  }

  const notes = el("div", "month-notes");
  notes.replaceChildren(...(copy.notes?.[monthIndex] ?? month.notes).map((note) => el("p", "", note)));
  body.append(facts, notes);
  card.append(cover, body);
  return card;
}

document.querySelector("#intro-year").textContent = `${review.year} /`;
introName.textContent = review.name;
const titleButton = document.querySelector("#overview-title-button");
titleButton.textContent = `${review.year} / ${review.name}`;

const titleMotion = matchMedia("(prefers-reduced-motion: no-preference) and (forced-colors: none)");
let titleAnimation;

function animateTitle() {
  if (!titleMotion.matches) return;
  titleAnimation?.cancel();
  titleAnimation = titleButton.animate(
    { backgroundPosition: ["100% 50%", "0% 50%"] },
    { duration: 900, easing: "ease-in-out" }
  );
}

titleButton.addEventListener("pointerenter", (event) => {
  if (event.pointerType !== "touch") animateTitle();
});
titleButton.addEventListener("click", animateTitle);

const menuButtons = [];
const panelViews = [];
const navigationPanels = [{ id: "intro", label: "intro" }, ...panels];
const menu = document.querySelector("#review-menu");
const menuButton = document.querySelector("#review-menu-button");
const menuPanels = document.querySelector("#menu-panels");
const metricStrip = document.querySelector("#metric-strip");
const plotStrip = document.querySelector("#plot-strip");
const summaryStrip = document.querySelector("#summary-strip");
overview.style.setProperty("--panel-count", panels.length);

const panelIcons = {
  intro: "M3.5 10.8 12 4l8.5 6.8M5.5 10v9h13v-9M10 19v-5h4v5",
  run: "M3 9l4.3 2 3.2-3.3q1-1 2 .1l4.4 5.1 3.3 1q1.8.6 1.8 2.3v2.3H3ZM3 16h19M11.5 9.4l-1.4 1.4m3.3.8-1.4 1.4",
  listen: "M4 13v-1a8 8 0 0 1 16 0v1M4 13h2.5a1 1 0 0 1 1 1v3a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1zm16 0h-2.5a1 1 0 0 0-1 1v3a1 1 0 0 0 1 1H19a1 1 0 0 0 1-1z",
  read: "M12 6.5C9.8 5 7 4.9 3.5 5.7v12.2c3.5-.8 6.3-.6 8.5.9 2.2-1.5 5-1.7 8.5-.9V5.7c-3.5-.8-6.3-.7-8.5.8Zm0 0v12.3",
  watch: "M4 11h16v8H4zM4 11 3 7l15.8-3.4 1 4.1ZM7 6.2l2 3.7M12.1 5.1l2 3.7M17.2 4l1.9 3.7",
  life: "M19 10.2c0 4.2-7 9.5-7 9.5s-7-5.3-7-9.5a7 7 0 1 1 14 0ZM12 12.4a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4Z"
};

function panelIcon(id) {
  const namespace = "http://www.w3.org/2000/svg";
  const icon = document.createElementNS(namespace, "svg");
  const path = document.createElementNS(namespace, "path");
  icon.setAttribute("viewBox", "0 0 24 24");
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("focusable", "false");
  icon.setAttribute("fill", "none");
  icon.setAttribute("stroke", "currentColor");
  icon.setAttribute("stroke-width", "1.65");
  icon.setAttribute("stroke-linecap", "round");
  icon.setAttribute("stroke-linejoin", "round");
  path.setAttribute("d", panelIcons[id]);
  icon.append(path);
  return icon;
}

for (const [index, panel] of navigationPanels.entries()) {
  const button = el("button", "menu-panel");
  button.type = "button";
  button.append(panelIcon(panel.id), el("span"));
  button.addEventListener("click", (event) => {
    menu.open = false;
    const moveFocus = event.detail === 0;
    if (!moveFocus) menuButton.focus({ preventScroll: true });
    navigateToPanel(index, moveFocus);
  });
  menuPanels.append(button);
  menuButtons.push(button);
}

snapPoints.replaceChildren(...panels.map(() => el("div")));

function renderPanelViews() {
  panelViews.length = 0;
  for (const panel of panels) {
    const metrics = el("div", "metric-panel");
    metrics.setAttribute("role", "group");
    metrics.setAttribute("aria-label", copy[panel.label]);
    metrics.tabIndex = -1;
    metrics.replaceChildren(...panel.stats.map(renderMetric));
    const plot = renderPlot(panel);
    plot.tabIndex = -1;
    panelViews.push([metrics, plot, renderSummary(panel)]);
  }
  for (const [column, strip] of [metricStrip, plotStrip, summaryStrip].entries()) {
    strip.replaceChildren(...panelViews.map(view => view[column]));
  }
}

let panelIndex = 0;
let panelWidth = 0;
let introWidth = 0;
let mouseDrag = null;
let touchPress = null;
let blockClickUntil = 0;
let previewedMonth = null;
let pinnedMonth = null;
let shownMonth = null;
let monthOrigin = null;
let visibleMonth = 0;
let monthSwipe = null;
let monthSwipeAnimation = null;
let monthTransition = null;

const rows = review.months.map((_, index) => {
  const button = el("button", "month-row");
  button.type = "button";
  const label = el("span", "month-abbr");
  label.setAttribute("aria-hidden", "true");
  button.append(label);
  button.addEventListener("pointerenter", (event) => {
    if (event.pointerType !== "touch") previewMonth(index);
  });
  button.addEventListener("pointerleave", (event) => {
    if (event.pointerType !== "touch") clearPreview();
  });
  button.addEventListener("focus", () => {
    if (button.matches(":focus-visible")) previewMonth(index);
  });
  button.addEventListener("click", () => {
    if (performance.now() < blockClickUntil) return;
    if (mobile.matches) {
      openMonth(index, button);
    } else {
      pinnedMonth = pinnedMonth === index ? null : index;
      updateMonthState();
    }
  });
  monthRows.append(button);
  return button;
});

function updatePanelControls(index) {
  panelIndex = index;
  const showIntro = mobile.matches && index === 0;
  overview.classList.toggle("is-intro", showIntro);
  intro.inert = !showIntro;
  activityPanels.inert = showIntro;
  if (showIntro) {
    menu.open = false;
    window.scrollTo(0, 0);
  }

  for (const [position, button] of menuButtons.entries()) {
    if (mobile.matches && position === index) button.setAttribute("aria-current", "true");
    else button.removeAttribute("aria-current");
  }
  for (const [position, views] of panelViews.entries()) {
    const active = position + 1 === index;
    for (const view of views) {
      if (mobile.matches && !active) view.setAttribute("aria-hidden", "true");
      else view.removeAttribute("aria-hidden");
    }
  }
}

function synchronizePanels() {
  if (!mobile.matches || !panelWidth) return;
  const left = Math.max(0, panelScroller.scrollLeft);
  // The intro moves with the scroll track. The activity strips share progress after it.
  const progress = Math.max(0, Math.min(panels.length - 1, (left - introWidth) / panelWidth));
  overview.style.setProperty("--activity-offset", `${Math.max(0, introWidth - left)}px`);
  overview.style.setProperty("--panel-shift", `${-progress * 100}%`);
  intro.classList.toggle("is-visible", left < introWidth - .5);
  const index = left < introWidth / 2 ? 0 : Math.round(progress) + 1;
  if (index !== panelIndex) updatePanelControls(index);
}

function panelOffset(index) {
  const target = Math.max(0, Math.min(panels.length, index));
  return target === 0 ? 0 : introWidth + (target - 1) * panelWidth;
}

function selectPanel(index, behavior = reducedMotion.matches ? "instant" : "smooth") {
  if (!mobile.matches) return;
  if (index <= 0) window.scrollTo(0, 0);
  panelScroller.scrollTo({ left: panelOffset(index), behavior });
  if (behavior === "instant") synchronizePanels();
}

function navigateToPanel(index, moveFocus) {
  if (!moveFocus) {
    selectPanel(index);
    return;
  }
  selectPanel(index, "instant");
  if (index === 0) {
    introTitle.focus();
    return;
  }
  const [metrics, plot] = panelViews[index - 1];
  (panels[index - 1].stats.length ? metrics : plot).focus();
}

function measurePanelWidth() {
  if (!mobile.matches) return;
  const width = metricStrip.getBoundingClientRect().width;
  const openingWidth = panelScroller.getBoundingClientRect().width;
  if (!width || (width === panelWidth && openingWidth === introWidth)) return;
  panelWidth = width;
  introWidth = openingWidth;
  selectPanel(panelIndex, "instant");
}

function advanceFromIntro(event) {
  if (performance.now() < blockClickUntil) return;
  navigateToPanel(1, event.detail === 0);
}

start.addEventListener("click", advanceFromIntro);
introName.addEventListener("click", advanceFromIntro);

function finishMouseDrag(event) {
  if (!mouseDrag || (event && event.pointerId !== mouseDrag.id)) return;
  const ended = mouseDrag;
  mouseDrag = null;
  panelScroller.classList.remove("is-mouse-down", "is-mouse-dragging");

  if (ended.axis === "x") {
    blockClickUntil = performance.now() + 250;
    const dx = event ? event.clientX - ended.x : 0;
    const threshold = Math.min(64, panelWidth * .18);
    const step = Math.abs(dx) >= threshold ? -Math.sign(dx) : 0;
    selectPanel(ended.panel + step);
  }
}

panelScroller.addEventListener("pointerdown", (event) => {
  if (!mobile.matches || event.pointerType !== "mouse" || !event.isPrimary || event.button !== 0) return;
  finishMouseDrag(null);
  mouseDrag = {
    id: event.pointerId, x: event.clientX, y: event.clientY,
    captureTarget: event.target,
    scrollLeft: panelScroller.scrollLeft, panel: panelIndex, axis: null
  };
  panelScroller.classList.add("is-mouse-down");
  event.target.setPointerCapture(event.pointerId);
});

panelScroller.addEventListener("pointermove", (event) => {
  if (!mouseDrag || event.pointerId !== mouseDrag.id) return;
  const dx = event.clientX - mouseDrag.x;
  const dy = event.clientY - mouseDrag.y;
  if (!mouseDrag.axis && Math.max(Math.abs(dx), Math.abs(dy)) > 8) {
    mouseDrag.axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
    if (mouseDrag.axis === "x") {
      mouseDrag.captureTarget = panelScroller;
      panelScroller.setPointerCapture(event.pointerId);
      panelScroller.classList.add("is-mouse-dragging");
    }
  }
  if (mouseDrag.axis === "x") {
    const before = panelOffset(mouseDrag.panel - 1);
    const after = panelOffset(mouseDrag.panel + 1);
    panelScroller.scrollLeft = Math.max(before, Math.min(after, mouseDrag.scrollLeft - dx));
  }
});

window.addEventListener("pointerup", finishMouseDrag);
window.addEventListener("pointercancel", (event) => {
  if (event.pointerId === mouseDrag?.id) finishMouseDrag(null);
  if (monthSwipe?.input === "pointer" && event.pointerId === monthSwipe.id) cancelMonthSwipe();
});
panelScroller.addEventListener("lostpointercapture", (event) => {
  if (event.target === mouseDrag?.captureTarget && event.pointerId === mouseDrag.id) {
    finishMouseDrag(null);
  }
});

function clearTouchPreview() {
  if (!touchPress?.previewingMonth) return;
  touchPress.previewingMonth = false;
  clearPreview();
}

function resetTouchPress() {
  clearTouchPreview();
  touchPress = null;
}

// The browser handles horizontal scrolling. These listeners only track month presses.
overview.addEventListener("touchstart", (event) => {
  if (!mobile.matches) return;
  resetTouchPress();
  if (event.touches.length !== 1) return;
  const touch = event.touches[0];
  const index = rows.indexOf(event.target.closest(".month-row"));
  touchPress = {
    id: touch.identifier, x: touch.clientX, y: touch.clientY,
    previewingMonth: index !== -1
  };
  if (touchPress.previewingMonth) previewMonth(index);
}, { passive: true });

overview.addEventListener("touchmove", (event) => {
  if (!touchPress) return;
  const touch = event.touches[0];
  if (event.touches.length !== 1 || touch.identifier !== touchPress.id) {
    resetTouchPress();
  } else if (Math.max(Math.abs(touch.clientX - touchPress.x), Math.abs(touch.clientY - touchPress.y)) > 8) {
    clearTouchPreview();
  }
}, { passive: true });

window.addEventListener("touchend", (event) => {
  if (!touchPress) return;
  const touch = Array.from(event.changedTouches).find(({ identifier }) => identifier === touchPress.id);
  if (!touch) return;
  const ended = touchPress;
  resetTouchPress();

  const dx = Math.abs(touch.clientX - ended.x);
  const dy = Math.abs(touch.clientY - ended.y);
  if (dx > 8 && dx > dy) {
    blockClickUntil = performance.now() + 250;
  }
});
window.addEventListener("touchcancel", () => {
  resetTouchPress();
  if (monthSwipe?.input === "touch") cancelMonthSwipe();
});
window.addEventListener("blur", () => {
  finishMouseDrag(null);
  resetTouchPress();
  cancelMonthSwipe();
});

panelScroller.addEventListener("scroll", () => {
  clearTouchPreview();
  synchronizePanels();
}, { passive: true });
new ResizeObserver(measurePanelWidth).observe(panelScroller);

overview.addEventListener("keydown", (event) => {
  if (!mobile.matches || menu.contains(event.target) || !["ArrowLeft", "ArrowRight"].includes(event.key)) return;
  event.preventDefault();
  const next = panelIndex + (event.key === "ArrowRight" ? 1 : -1);
  if (next >= 0 && next <= panels.length) navigateToPanel(next, true);
});

function updateMonthState() {
  const index = pinnedMonth ?? previewedMonth;
  const showViewer = !mobile.matches && index !== null;
  if (showViewer && shownMonth !== index) {
    desktopMonth.replaceChildren(renderMonth(index));
    shownMonth = index;
  }
  rail.classList.toggle("is-visible", showViewer);
  unpin.hidden = pinnedMonth === null;
  for (const [position, row] of rows.entries()) {
    const previewed = position === previewedMonth;
    const pinned = !mobile.matches && position === pinnedMonth;
    row.classList.toggle("is-previewed", previewed);
    for (const [, plot] of panelViews) {
      plot.children[position].classList.toggle("is-previewed", previewed);
      plot.children[position].classList.toggle("is-pinned", pinned);
    }

    if (mobile.matches) {
      row.removeAttribute("aria-pressed");
      row.setAttribute("aria-haspopup", "dialog");
    } else {
      row.removeAttribute("aria-haspopup");
      row.setAttribute("aria-pressed", String(pinned));
    }
  }
}

function previewMonth(index) {
  if (index !== null && mobile.matches && (detail.open || performance.now() < blockClickUntil)) return;
  previewedMonth = index;
  updateMonthState();
}

function clearPreview() {
  previewMonth(null);
}

monthRows.addEventListener("focusout", (event) => {
  if (!monthRows.contains(event.relatedTarget)) clearPreview();
});
unpin.addEventListener("click", () => {
  const button = rows[pinnedMonth];
  pinnedMonth = null;
  button?.focus({ preventScroll: true });
  clearPreview();
});

function canChangeMonth(step) {
  const next = visibleMonth + step;
  return next >= 0 && next < review.months.length;
}

function showMobileMonth(index) {
  visibleMonth = index;
  const card = renderMonth(index, true);
  monthStack.replaceChildren(card);
  monthScroll.scrollTo({ top: 0, behavior: "instant" });
  previousMonthButton.disabled = !canChangeMonth(-1);
  nextMonthButton.disabled = !canChangeMonth(1);
  monthAnnouncement.textContent = copy.monthTitle(monthName(index), review.year);
}

function resetMonthPull() {
  monthTransition?.cancel();
  monthTransition = null;
  monthViewport.classList.remove("is-changing-month");
  monthStack.style.removeProperty("--month-pull-offset");
  monthPull.hidden = true;
}

function animateMonthPull(from, to, duration, finish) {
  const animation = monthStack.animate(
    { transform: [`translateY(${from}px)`, `translateY(${to}px)`] },
    { duration, easing: "cubic-bezier(.22, .72, .24, 1)", fill: "both" }
  );
  monthTransition = animation;
  animation.onfinish = () => {
    if (monthTransition !== animation) return;
    animation.cancel();
    monthTransition = null;
    finish();
  };
}

function settleMonthPull(step) {
  if (!detail.open || monthTransition || monthSwipeAnimation) return;
  const offset = parseFloat(monthStack.style.getPropertyValue("--month-pull-offset")) || 0;
  if (step === 0) {
    if (reducedMotion.matches || offset === 0) resetMonthPull();
    else animateMonthPull(offset, 0, 170, resetMonthPull);
    return;
  }

  const next = visibleMonth + step;
  const focusWasOnNavigation = [previousMonthButton, nextMonthButton].includes(document.activeElement);
  const showNext = () => {
    showMobileMonth(next);
    if (focusWasOnNavigation) monthScroll.focus({ preventScroll: true });
  };
  if (reducedMotion.matches) {
    resetMonthPull();
    showNext();
    return;
  }

  monthViewport.classList.add("is-changing-month");
  const height = monthScroll.clientHeight;
  animateMonthPull(offset, -step * height, 145, () => {
    monthPull.hidden = true;
    monthStack.style.removeProperty("--month-pull-offset");
    showNext();
    animateMonthPull(step * height, 0, 290, resetMonthPull);
  });
}

function atMonthEdge(step) {
  if (step < 0) return monthScroll.scrollTop <= 2;
  return monthScroll.scrollHeight - monthScroll.clientHeight - monthScroll.scrollTop <= 2;
}

function requestMonthChange(step) {
  if (!monthSwipe && canChangeMonth(step)) settleMonthPull(step);
}

previousMonthButton.addEventListener("click", () => requestMonthChange(-1));
nextMonthButton.addEventListener("click", () => requestMonthChange(1));
detail.addEventListener("keydown", (event) => {
  const step = { ArrowLeft: -1, ArrowRight: 1, PageUp: -1, PageDown: 1 }[event.key];
  if (!step || (event.key.startsWith("Page") && !atMonthEdge(step))) return;
  if (!canChangeMonth(step)) return;
  event.preventDefault();
  requestMonthChange(step);
});

function openMonth(index, button) {
  monthOrigin = { button, panel: panelIndex, restoreFocus: true };
  monthSwipe = null;
  resetMonthSwipeMotion();
  resetMonthPull();
  resetTouchPress();
  clearPreview();
  selectPanel(monthOrigin.panel, "instant");
  detail.showModal();
  showMobileMonth(index);
  document.querySelector("#return-to-overview").focus({ preventScroll: true });
}

function dismissMonth(restoreFocus) {
  if (monthOrigin) monthOrigin.restoreFocus = restoreFocus;
  if (!restoreFocus) blockClickUntil = performance.now() + 250;
  clearPreview();
  detail.close();
}

function resetMonthSwipeMotion() {
  monthSwipeAnimation?.cancel();
  monthSwipeAnimation = null;
  detail.style.removeProperty("--month-swipe-offset");
}

function settleMonthSwipe(dismiss) {
  if (!detail.open) return;
  const offset = detail.style.getPropertyValue("--month-swipe-offset") || "0px";
  if (reducedMotion.matches || (!dismiss && offset === "0px")) {
    if (dismiss) dismissMonth(false);
    else resetMonthSwipeMotion();
    return;
  }

  const destination = dismiss ? "100%" : "0px";
  const animation = detail.animate(
    { transform: [`translateX(${offset})`, `translateX(${destination})`] },
    { duration: dismiss ? 220 : 180, easing: "cubic-bezier(.22, .72, .24, 1)", fill: "forwards" }
  );
  monthSwipeAnimation = animation;
  animation.onfinish = () => {
    if (monthSwipeAnimation !== animation) return;
    if (dismiss) dismissMonth(false);
    else resetMonthSwipeMotion();
  };
}

function cancelMonthSwipe() {
  const swipe = monthSwipe;
  monthSwipe = null;
  if (swipe?.mode === "month") settleMonthPull(0);
  if (swipe?.mode === "back") settleMonthSwipe(false);
}

function startMonthSwipe(point, input, id, target) {
  const onCard = monthScroll.contains(target);
  // Capture the edges before the browser starts a native scroll on a long card.
  monthSwipe = {
    input, id, x: point.clientX, y: point.clientY,
    atStart: onCard && atMonthEdge(-1), atEnd: onCard && atMonthEdge(1),
    mode: null
  };
}

function updateMonthPull(swipe, dy) {
  const resistance = swipe.step < 0 ? 1.5 : 1;
  const distance = Math.max(0, -swipe.step * dy) / resistance;
  const progress = Math.min(1, distance / swipe.threshold);
  const space = Math.min(distance, swipe.threshold * 1.15) * .51;
  monthStack.style.setProperty("--month-pull-offset", `${-swipe.step * space}px`);
  monthPull.style.setProperty("--month-pull-space", `${space}px`);
  monthPull.style.setProperty("--month-pull-progress", String(progress));
  monthPullShape.setAttribute("d", `M5 17 L21 ${17 + swipe.step * 9 * progress} L37 17`);
  swipe.ready = progress === 1;
  if (swipe.ready && !swipe.ticked) {
    swipe.ticked = true;
    navigator.vibrate?.(12);
  }
}

function trackMonthSwipe(point) {
  const swipe = monthSwipe;
  const dx = point.clientX - swipe.x;
  const dy = point.clientY - swipe.y;
  if (!swipe.mode) {
    if (Math.abs(dy) >= 5 && Math.abs(dy) > Math.abs(dx)) {
      const step = dy < 0 ? 1 : -1;
      if (!(step > 0 ? swipe.atEnd : swipe.atStart) || !canChangeMonth(step)) {
        monthSwipe = null;
        return false;
      }
      swipe.mode = "month";
      swipe.step = step;
      swipe.threshold = Math.max(120, Math.min(165, monthScroll.clientHeight * .24));
      monthPull.dataset.direction = step > 0 ? "next" : "previous";
      monthPull.hidden = false;
    } else if (dx >= 12 && dx >= Math.abs(dy) * 1.25) {
      swipe.mode = "back";
    } else {
      if (dx <= -12) monthSwipe = null;
      return false;
    }
  }
  if (swipe.mode === "month") {
    updateMonthPull(swipe, dy);
  } else {
    const offset = Math.max(0, Math.min(detail.clientWidth, dx));
    detail.style.setProperty("--month-swipe-offset", `${offset}px`);
  }
  return true;
}

function finishMonthSwipe(point) {
  const swipe = monthSwipe;
  monthSwipe = null;
  if (swipe.mode === "month") {
    settleMonthPull(swipe.ready ? swipe.step : 0);
    return;
  }
  if (swipe.mode === "back") {
    const dx = point.clientX - swipe.x;
    const dy = Math.abs(point.clientY - swipe.y);
    const threshold = Math.max(52, Math.min(76, detail.clientWidth * .16));
    settleMonthSwipe(dx >= threshold && dx >= dy * 1.35);
  }
}

detail.addEventListener("touchstart", (event) => {
  if (!mobile.matches || !detail.open || monthSwipeAnimation || monthTransition) return;
  if (event.touches.length !== 1) {
    cancelMonthSwipe();
    return;
  }
  if (event.target.closest("button")) return;
  const touch = event.touches[0];
  startMonthSwipe(touch, "touch", touch.identifier, event.target);
}, { passive: true });

detail.addEventListener("touchmove", (event) => {
  if (monthSwipe?.input !== "touch") return;
  if (event.touches.length !== 1 || !event.cancelable) {
    cancelMonthSwipe();
    return;
  }
  const touch = event.touches[0];
  if (touch.identifier !== monthSwipe.id) return;
  if (trackMonthSwipe(touch)) event.preventDefault();
}, { passive: false });

window.addEventListener("touchend", (event) => {
  if (monthSwipe?.input !== "touch") return;
  const touch = Array.from(event.changedTouches).find(({ identifier }) => identifier === monthSwipe.id);
  if (touch) finishMonthSwipe(touch);
});

detail.addEventListener("pointerdown", (event) => {
  if (!mobile.matches || !detail.open || monthSwipeAnimation || monthTransition || event.pointerType === "touch" ||
      !event.isPrimary || event.button !== 0 || event.target.closest("button")) return;
  startMonthSwipe(event, "pointer", event.pointerId, event.target);
});
window.addEventListener("pointermove", (event) => {
  if (monthSwipe?.input !== "pointer" || event.pointerId !== monthSwipe.id) return;
  if (window.getSelection()?.isCollapsed === false) cancelMonthSwipe();
  else if (trackMonthSwipe(event)) event.preventDefault();
});
detail.addEventListener("dragstart", (event) => {
  if (monthSwipe?.input === "pointer") event.preventDefault();
});
window.addEventListener("pointerup", (event) => {
  if (monthSwipe?.input !== "pointer" || event.pointerId !== monthSwipe.id) return;
  if (window.getSelection()?.isCollapsed === false) cancelMonthSwipe();
  else finishMonthSwipe(event);
});

document.querySelector("#return-to-overview").addEventListener("click", (event) => {
  dismissMonth(event.detail === 0);
});
detail.addEventListener("close", () => {
  if (detail.open) return;
  monthSwipe = null;
  resetMonthSwipeMotion();
  resetMonthPull();
  if (!monthOrigin) return;
  const origin = monthOrigin;
  monthOrigin = null;
  if (mobile.matches) selectPanel(origin.panel, "instant");
  if (origin.restoreFocus) origin.button.focus({ preventScroll: true });
  else origin.button.blur();
  clearPreview();
});
document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape" || detail.open) return;
  if (menu.open) {
    const restoreFocus = menu.contains(document.activeElement);
    menu.open = false;
    if (restoreFocus) menuButton.focus({ preventScroll: true });
    return;
  }
  if (!mobile.matches && pinnedMonth === null && previewedMonth !== null) {
    clearPreview();
  }
});
document.addEventListener("pointerdown", (event) => {
  if (menu.open && !menu.contains(event.target)) menu.open = false;
});

function updateLayout() {
  finishMouseDrag(null);
  resetTouchPress();
  updatePanelControls(panelIndex);
  updateMonthState();
  if (mobile.matches) {
    panelWidth = 0;
    measurePanelWidth();
  } else {
    intro.classList.remove("is-visible");
    if (detail.open) detail.close();
  }
}

mobile.addEventListener("change", updateLayout);

const languageOptions = document.querySelectorAll("[data-language-option]");
const themeOptions = document.querySelectorAll("[data-theme-option]");
const localizedText = document.querySelectorAll("[data-text]");
const localizedLabels = document.querySelectorAll("[data-label]");
const themeColor = document.querySelector('meta[name="theme-color"]');

function applyLanguage() {
  copy = translations[root.lang];
  const locale = root.lang === "es" ? "es-ES" : "en-US";
  number = new Intl.NumberFormat(locale, { useGrouping: "always", maximumFractionDigits: 1 });
  signedNumber = new Intl.NumberFormat(locale, {
    signDisplay: "exceptZero", useGrouping: "always", maximumFractionDigits: 1
  });
  signedPercent = new Intl.NumberFormat(locale, {
    style: "percent", maximumFractionDigits: 1, signDisplay: "exceptZero"
  });
  const formatMonth = new Intl.DateTimeFormat(locale, { month: "long", timeZone: "UTC" });
  monthName = index => formatMonth.format(Date.UTC(review.year, index, 1));
  monthAbbreviation = index => monthName(index).slice(0, 3).toLocaleUpperCase(locale);

  for (const element of localizedText) element.textContent = copy[element.dataset.text];
  for (const element of localizedLabels) element.setAttribute("aria-label", copy[element.dataset.label]);
  menuButton.title = copy.menu;
  introName.title = copy.firstPanel;
  for (const button of themeOptions) button.title = copy[button.dataset.label];
  document.title = `${titleButton.textContent} — ${copy.dashboard}`;
  document.querySelector('meta[name="description"]').content = copy.description;
  for (const [index, panel] of navigationPanels.entries()) {
    menuButtons[index].lastElementChild.textContent = copy[panel.label];
  }
  for (const [index, row] of rows.entries()) {
    row.setAttribute("aria-label", copy.viewMonth(monthName(index), review.year));
    row.firstElementChild.textContent = monthAbbreviation(index);
  }
  for (const button of languageOptions) {
    button.setAttribute("aria-pressed", String(button.dataset.languageOption === root.lang));
  }

  renderPanelViews();
  if (detail.open) {
    monthSwipe = null;
    resetMonthPull();
    showMobileMonth(visibleMonth);
  }
  shownMonth = null;
  updateLayout();
}

function applyTheme() {
  syncTheme();
  themeColor.content = getComputedStyle(root).getPropertyValue("--canvas").trim();
  for (const button of themeOptions) {
    button.setAttribute("aria-pressed", String(button.dataset.themeOption === themePreference));
  }
}

for (const button of languageOptions) {
  button.addEventListener("click", () => {
    if (root.lang === button.dataset.languageOption) return;
    root.lang = button.dataset.languageOption;
    savePreference("language", root.lang);
    applyLanguage();
  });
}
for (const button of themeOptions) {
  button.addEventListener("click", () => {
    themePreference = button.dataset.themeOption;
    savePreference("theme", themePreference);
    applyTheme();
  });
}
systemColorScheme.addEventListener("change", () => {
  if (themePreference === "system") applyTheme();
});
applyLanguage();
applyTheme();
