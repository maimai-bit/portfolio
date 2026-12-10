// One graphic project per page; clicking a project opens all slides vertically in a doodle frame
const graphicProjects = [
  {
    id: "rollna",
    title: "Rollna",
    category: "branding & graphics",
    kind: "passion project",
    cover: "images/rollna-01.webp",
    slides: [
      { src: "images/rollna-01.webp", caption: "01 · Storefront & Brand Identity" },
      { src: "images/rollna-03.webp", caption: "02 · Logo, Palette & Typography" },
      { src: "images/rollna-04.webp", caption: "03 · Packaging & Print Details" },
    ],
  },
  {
    id: "pace",
    title: "Pace+",
    category: "branding & product",
    kind: "design challenge",
    cover: "images/pace-06.webp",
    slides: [
      { src: "images/pace-06.webp", caption: "01 · Packaging Hero" },
      { src: "images/pace-02.webp", caption: "02 · Skincare Bottle & Box" },
      { src: "images/pace-03.webp", caption: "03 · Product Lineup" },
      { src: "images/pace-04.webp", caption: "04 · Visual System" },
      { src: "images/pace-05.webp", caption: "05 · Packaging Close-Up" },
    ],
  },
  {
    id: "glora",
    title: "Glora",
    category: "branding",
    kind: "school final project",
    cover: "images/glora-01.webp",
    slides: [
      { src: "images/glora-01.webp", caption: "01 · Brand Identity Cover" },
      { src: "images/glora-03.webp", caption: "02 · Logo & Typography" },
      { src: "images/glora-04.webp", caption: "03 · Brand Applications" },
      { src: "images/glora-05.webp", caption: "04 · Collateral System" },
      { src: "images/glora-06.webp", caption: "05 · Visual Identity" },
    ],
  },
  {
    id: "fuerte",
    title: "Fuerte",
    category: "flyer",
    kind: "commissioned project",
    cover: "images/fuerte-cover.png",
    slides: [
      { src: "images/fuerte.png", caption: "01 · Promotional Flyer" },
    ],
  },
];

// Always include the closing "the end" spread (even with an even number of projects)
const totalSpreads = Math.floor(graphicProjects.length / 2) + 1;
let currentSpread = 0;
let isFlipping = false;
let peekHintDelayTimer = null;
let peekHintStopTimer = null;

// Desk & Book Reader DOM
const deskBookBtn = document.getElementById("item-book");
const footerGraphicLink = document.getElementById("footer-graphic-link");
const bookReaderEl = document.getElementById("book-reader");
const bookScrimEl = document.getElementById("book-reader-scrim");
const refBookWrapper = document.getElementById("ref-book-wrapper");
const refBookCanvas = document.getElementById("ref-book-canvas");
const pageLeftSlot = document.getElementById("page-left-slot");
const pageRightSlot = document.getElementById("page-right-slot");
const pageHitPrev = document.getElementById("book-page-hit-prev");
const pageHitNext = document.getElementById("book-page-hit-next");
const flipFxEl = document.getElementById("ref-book-flip-fx");
const bookArrowPrev = document.getElementById("book-arrow-prev");
const bookArrowNext = document.getElementById("book-arrow-next");

// Vertical Full-Slides Overlay DOM
const lightboxEl = document.getElementById("doodle-lightbox");
const lightboxBackdrop = document.getElementById("lightbox-backdrop");
const lightboxScroll = document.getElementById("lightbox-scroll");
const lightboxSlidesEl = document.getElementById("lightbox-slides");

const bookReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

function padPage(num) {
  return String(num).padStart(2, "0");
}

// Keep the 800x540 top-down book canvas perfectly scaled inside its responsive wrapper
function updateBookScale() {
  if (!refBookWrapper || !refBookCanvas) return;
  const w = refBookWrapper.clientWidth;
  const h = refBookWrapper.clientHeight;
  if (w <= 0 || h <= 0) return;
  const scale = Math.min(w / 800, h / 540);
  refBookCanvas.style.setProperty("--book-scale", String(scale));
  refBookCanvas.style.left = `${(w - 800 * scale) / 2}px`;
  refBookCanvas.style.top = `${(h - 540 * scale) / 2}px`;
}

if (refBookWrapper) {
  const ro = new ResizeObserver(updateBookScale);
  ro.observe(refBookWrapper);
  window.addEventListener("resize", updateBookScale);
}

// Render 1 project onto a single angled page slot
function renderProjectSlot(slotEl, projectIndex, side) {
  const proj = graphicProjects[projectIndex];
  if (!proj) {
    if (side === "right") {
      slotEl.innerHTML = `
        <div class="book-end-page" aria-label="End of graphic design portfolio">
          <span class="book-end-page__star" aria-hidden="true">✦</span>
          <p class="book-end-page__title">the end</p>
          <svg class="book-end-page__squiggle" viewBox="0 0 80 12" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <path d="M 4 7 C 14 2, 22 10, 32 6 C 42 2, 50 10, 60 6 C 67 3, 72 8, 76 5" stroke="#141414" stroke-width="1.8" stroke-linecap="round" />
          </svg>
        </div>
      `;
    } else {
      slotEl.innerHTML = "";
    }
    return;
  }

  slotEl.innerHTML = `
    <div class="book-project-card">
      <div class="book-project-card__head">
        <h3 class="book-project-card__title">${proj.title}</h3>
        <span class="book-project-card__num">${padPage(projectIndex + 1)}</span>
      </div>
      <button
        type="button"
        class="book-project-card__frame"
        data-project-index="${projectIndex}"
        aria-label="Open ${proj.title}"
      >
        <img src="${proj.cover}" alt="${proj.title} — ${proj.category}" loading="eager">
      </button>
      <div class="book-project-card__foot">
        <span>${proj.category}</span>
        <span>${proj.kind}</span>
      </div>
    </div>
  `;

  const frameBtn = slotEl.querySelector(".book-project-card__frame");
  frameBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    window.PortfolioRouter.go(`graphic/${proj.id}`);
  });
}

function renderSpread(spreadIndex) {
  const leftIdx = spreadIndex * 2;
  const rightIdx = leftIdx + 1;

  renderProjectSlot(pageLeftSlot, leftIdx, "left");
  renderProjectSlot(pageRightSlot, rightIdx, "right");

  const atStart = spreadIndex <= 0;
  const atEnd = spreadIndex >= totalSpreads - 1;

  pageHitPrev?.classList.toggle("is-disabled", atStart);
  pageHitNext?.classList.toggle("is-disabled", atEnd);
  bookArrowPrev?.classList.toggle("is-disabled", atStart);
  bookArrowNext?.classList.toggle("is-disabled", atEnd);

  if (refBookCanvas) {
    const pos = atStart ? "start" : atEnd ? "end" : "mid";
    refBookCanvas.dataset.spreadPos = pos;
  }
}

function clearPeekHint() {
  window.clearTimeout(peekHintDelayTimer);
  window.clearTimeout(peekHintStopTimer);
  pageHitNext?.classList.remove("is-peeking");
}

function schedulePeekHint() {
  clearPeekHint();
  if (bookReducedMotion || currentSpread >= totalSpreads - 1) return;

  peekHintDelayTimer = window.setTimeout(() => {
    if (
      !document.body.classList.contains("is-book-open") ||
      isFlipping ||
      currentSpread >= totalSpreads - 1 ||
      (lightboxEl && !lightboxEl.hidden)
    ) {
      return;
    }

    pageHitNext?.classList.remove("is-peeking");
    void pageHitNext?.offsetWidth;
    pageHitNext?.classList.add("is-peeking");

    peekHintStopTimer = window.setTimeout(() => {
      pageHitNext?.classList.remove("is-peeking");
    }, 2250);
  }, 1100);
}

function flipToSpread(targetSpread) {
  if (
    isFlipping ||
    targetSpread < 0 ||
    targetSpread >= totalSpreads ||
    targetSpread === currentSpread
  ) {
    return;
  }

  clearPeekHint();

  if (bookReducedMotion) {
    currentSpread = targetSpread;
    renderSpread(currentSpread);
    return;
  }

  const direction = targetSpread > currentSpread ? "next" : "prev";
  isFlipping = true;

  pageLeftSlot.classList.add("is-swapping");
  pageRightSlot.classList.add("is-swapping");

  flipFxEl.classList.remove("is-flipping-next", "is-flipping-prev");
  void flipFxEl.offsetWidth;
  flipFxEl.classList.add(direction === "next" ? "is-flipping-next" : "is-flipping-prev");

  window.setTimeout(() => {
    currentSpread = targetSpread;
    renderSpread(currentSpread);
  }, 390);

  window.setTimeout(() => {
    pageLeftSlot.classList.remove("is-swapping");
    pageRightSlot.classList.remove("is-swapping");
    flipFxEl.classList.remove("is-flipping-next", "is-flipping-prev");
    isFlipping = false;
  }, 860);
}

// =========================================================
// Zoom In / Out on the Desk Table
// =========================================================

function openBookOnTable() {
  if (!bookReaderEl) return;
  document.body.classList.add("is-book-open");
  bookReaderEl.setAttribute("aria-hidden", "false");
  deskBookBtn?.setAttribute("aria-expanded", "true");

  renderSpread(currentSpread);
  requestAnimationFrame(updateBookScale);
  window.setTimeout(updateBookScale, 250);
  schedulePeekHint();
}

function closeBookOnTable() {
  if (!bookReaderEl || !document.body.classList.contains("is-book-open")) return;
  clearPeekHint();
  closeProjectLightbox();
  document.body.classList.remove("is-book-open");
  bookReaderEl.setAttribute("aria-hidden", "true");
  deskBookBtn?.setAttribute("aria-expanded", "false");
  deskBookBtn?.focus({ preventScroll: true });

  // Reset to the cover/first spread once the book has finished closing
  currentSpread = 0;
  window.setTimeout(() => {
    if (!document.body.classList.contains("is-book-open")) {
      isFlipping = false;
      currentSpread = 0;
      renderSpread(0);
    }
  }, 900);
}

// =========================================================
// Full Vertical Project Slides inside Doodle Frame
// =========================================================

let lightboxKey = null;

// `key` identifies what is shown so re-applying the same route doesn't re-render
function openSlidesOverlay(ariaLabel, slides, liveUrl, key = ariaLabel) {
  if (!lightboxEl || !lightboxSlidesEl || !slides?.length) return;
  if (!lightboxEl.hidden && lightboxKey === key) return;
  lightboxKey = key;
  clearPeekHint();

  lightboxEl.setAttribute("aria-label", ariaLabel);
  lightboxSlidesEl.innerHTML = slides
    .map(
      (slide) =>
        `<img class="doodle-slide-img" src="${slide.src}" alt="${slide.alt || ariaLabel}" loading="eager">`
    )
    .join("");

  const liveEl = document.getElementById("lightbox-live");
  if (liveEl) {
    liveEl.hidden = !liveUrl;
    if (liveUrl) liveEl.href = liveUrl;
  }
  lightboxEl.classList.toggle("has-live", Boolean(liveUrl));

  lightboxEl.hidden = false;
  if (lightboxScroll) lightboxScroll.scrollTop = 0;
  lightboxEl.focus({ preventScroll: true });
}

function openProjectLightbox(projectIndex) {
  const proj = graphicProjects[projectIndex];
  if (!proj) return;
  openSlidesOverlay(
    `${proj.title} slides`,
    proj.slides.map((slide) => ({
      src: slide.src,
      alt: `${proj.title} — ${slide.caption}`,
    })),
    undefined,
    `graphic/${proj.id}`
  );
}

window.openPortfolioOverlay = openSlidesOverlay;

function closeProjectLightbox() {
  if (!lightboxEl || lightboxEl.hidden) return;
  lightboxEl.hidden = true;
  lightboxKey = null;
}

window.closePortfolioOverlay = closeProjectLightbox;

// Closing the overlay goes one level up: #graphic/rollna -> #graphic, #web/pages/x -> #web/pages
function leaveProjectLightbox() {
  if (!lightboxEl || lightboxEl.hidden) return;
  if (window.PortfolioRouter.segments().length > 1) window.PortfolioRouter.up();
  else closeProjectLightbox();
}

// Wire desk open & click-anywhere-outside close
deskBookBtn?.addEventListener("click", () => window.PortfolioRouter.go("graphic"));
footerGraphicLink?.addEventListener("click", (event) => {
  event.preventDefault();
  window.PortfolioRouter.go("graphic");
});

bookScrimEl?.addEventListener("click", () => window.PortfolioRouter.go(""));

// Click directly on left/right book pages to flip backward / forward
pageHitPrev?.addEventListener("click", (event) => {
  // A disabled page (no more spreads that way) counts as a click-out
  if (pageHitPrev.classList.contains("is-disabled")) return;
  event.stopPropagation();
  flipToSpread(currentSpread - 1);
});

pageHitNext?.addEventListener("click", (event) => {
  // A disabled page (no more spreads that way) counts as a click-out
  if (pageHitNext.classList.contains("is-disabled")) return;
  event.stopPropagation();
  flipToSpread(currentSpread + 1);
});

bookArrowPrev?.addEventListener("click", (event) => {
  event.stopPropagation();
  flipToSpread(currentSpread - 1);
});

bookArrowNext?.addEventListener("click", (event) => {
  event.stopPropagation();
  flipToSpread(currentSpread + 1);
});

pageHitPrev?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    flipToSpread(currentSpread - 1);
  }
});

pageHitNext?.addEventListener("keydown", (event) => {
  if (event.key === "Enter" || event.key === " ") {
    event.preventDefault();
    flipToSpread(currentSpread + 1);
  }
});

// Close overlay by clicking anywhere outside or pressing Escape
lightboxBackdrop?.addEventListener("click", leaveProjectLightbox);
document.getElementById("lightbox-back")?.addEventListener("click", leaveProjectLightbox);

document.addEventListener("keydown", (event) => {
  if (lightboxEl && !lightboxEl.hidden) {
    if (event.key === "Escape") leaveProjectLightbox();
    return;
  }

  if (document.body.classList.contains("is-book-open")) {
    if (event.key === "Escape") window.PortfolioRouter.go("");
    if (event.key === "ArrowLeft") flipToSpread(currentSpread - 1);
    if (event.key === "ArrowRight") flipToSpread(currentSpread + 1);
  }
});

// Initialize
renderSpread(0);

// Routes: #graphic and #graphic/<project id>
window.PortfolioRouter.register("graphic", (segs) => {
  if (!segs) {
    closeBookOnTable();
    return;
  }

  const slug = segs[0];
  const idx = slug ? graphicProjects.findIndex((p) => p.id === slug) : -1;
  if (slug && idx < 0) window.PortfolioRouter.replace("graphic");

  if (idx >= 0 && !document.body.classList.contains("is-book-open")) {
    currentSpread = Math.floor(idx / 2);
  }
  if (!document.body.classList.contains("is-book-open")) openBookOnTable();

  if (idx >= 0) {
    if (Math.floor(idx / 2) !== currentSpread && !isFlipping) {
      currentSpread = Math.floor(idx / 2);
      renderSpread(currentSpread);
    }
    openProjectLightbox(idx);
  } else {
    closeProjectLightbox();
    schedulePeekHint();
  }
});

// Legacy deep links (?book=1, ?project=0)
const params = new URLSearchParams(window.location.search);
if (params.get("project") !== null) {
  const proj = graphicProjects[Number(params.get("project"))];
  window.PortfolioRouter.replace(proj ? `graphic/${proj.id}` : "graphic");
} else if (params.get("book") === "1") {
  window.PortfolioRouter.replace("graphic");
}
