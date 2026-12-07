// One graphic project per page; clicking a project opens all slides vertically in a doodle frame
const graphicProjects = [
  {
    id: "rollna",
    title: "Rollna",
    category: "Brand Identity, Packaging & Print",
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
    category: "Brand Identity & Packaging",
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
    category: "Brand Identity",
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
    id: "prof-rozeni",
    title: "Prof. Rozeni",
    category: "Social Media Design",
    cover: "images/post-prof-cover.webp",
    slides: [
      { src: "images/post-prof.webp", caption: "01 · Social Media Campaign Post" },
    ],
  },
  {
    id: "fuerte",
    title: "Fuerte",
    category: "Flyer Design",
    cover: "images/fuerte-cover.png",
    slides: [
      { src: "images/fuerte.png", caption: "01 · Promotional Flyer" },
    ],
  },
  {
    id: "cafezin",
    title: "Casa do Cafezin",
    category: "Social Media Design",
    cover: "images/casa-burger-post-cover.webp",
    slides: [
      { src: "images/casa-burger.webp", caption: "01 · Social Media Post" },
    ],
  },
];

const totalSpreads = Math.ceil(graphicProjects.length / 2);
let currentSpread = 0;
let isFlipping = false;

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
const curlPrev = document.getElementById("book-curl-prev");
const curlNext = document.getElementById("book-curl-next");
const flipFxEl = document.getElementById("ref-book-flip-fx");

// Vertical Full-Slides Doodle-Frame Lightbox DOM
const lightboxEl = document.getElementById("doodle-lightbox");
const lightboxBackdrop = document.getElementById("lightbox-backdrop");
const lightboxClose = document.getElementById("lightbox-close");
const lightboxTitle = document.getElementById("lightbox-title");
const lightboxSubtitle = document.getElementById("lightbox-subtitle");
const lightboxCount = document.getElementById("lightbox-count");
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
function renderProjectSlot(slotEl, projectIndex) {
  const proj = graphicProjects[projectIndex];
  if (!proj) {
    slotEl.innerHTML = "";
    return;
  }

  const slideLabel =
    proj.slides.length === 1 ? "1 slide" : `${proj.slides.length} slides`;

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
        aria-label="Open ${proj.title} — ${slideLabel}"
      >
        <img src="${proj.cover}" alt="${proj.title} — ${proj.category}" loading="eager">
      </button>
      <div class="book-project-card__foot">
        <span>${proj.category.split(",")[0]}</span>
        <span class="book-project-card__slides">${slideLabel}</span>
      </div>
    </div>
  `;

  const frameBtn = slotEl.querySelector(".book-project-card__frame");
  frameBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    openProjectLightbox(projectIndex);
  });
}

function renderSpread(spreadIndex) {
  const leftIdx = spreadIndex * 2;
  const rightIdx = leftIdx + 1;

  renderProjectSlot(pageLeftSlot, leftIdx);
  renderProjectSlot(pageRightSlot, rightIdx);

  const atStart = spreadIndex <= 0;
  const atEnd = spreadIndex >= totalSpreads - 1;

  pageHitPrev?.classList.toggle("is-disabled", atStart);
  pageHitNext?.classList.toggle("is-disabled", atEnd);
  curlPrev?.classList.toggle("is-hidden", atStart);
  curlNext?.classList.toggle("is-hidden", atEnd);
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
  }, 250);

  window.setTimeout(() => {
    pageLeftSlot.classList.remove("is-swapping");
    pageRightSlot.classList.remove("is-swapping");
    flipFxEl.classList.remove("is-flipping-next", "is-flipping-prev");
    isFlipping = false;
  }, 560);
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
}

function closeBookOnTable() {
  if (!bookReaderEl) return;
  closeProjectLightbox();
  document.body.classList.remove("is-book-open");
  bookReaderEl.setAttribute("aria-hidden", "true");
  deskBookBtn?.setAttribute("aria-expanded", "false");
  deskBookBtn?.focus({ preventScroll: true });
}

// =========================================================
// Full Vertical Project Slides inside Doodle Frame
// =========================================================

function openProjectLightbox(projectIndex) {
  const proj = graphicProjects[projectIndex];
  if (!proj || !lightboxEl) return;

  lightboxTitle.textContent = proj.title;
  lightboxSubtitle.textContent = proj.category;
  lightboxCount.textContent =
    proj.slides.length === 1 ? "1 slide" : `${proj.slides.length} slides`;

  lightboxSlidesEl.innerHTML = proj.slides
    .map(
      (slide) => `
      <figure class="doodle-slide-card">
        <img src="${slide.src}" alt="${proj.title} — ${slide.caption}" loading="eager">
        <figcaption>${slide.caption}</figcaption>
      </figure>
    `
    )
    .join("");

  lightboxEl.hidden = false;
  const mat = lightboxEl.querySelector(".doodle-frame-mat");
  if (mat) mat.scrollTop = 0;
  lightboxClose?.focus({ preventScroll: true });
}

function closeProjectLightbox() {
  if (!lightboxEl || lightboxEl.hidden) return;
  lightboxEl.hidden = true;
}

// Wire desk open & click-anywhere-outside close
deskBookBtn?.addEventListener("click", openBookOnTable);
footerGraphicLink?.addEventListener("click", (event) => {
  event.preventDefault();
  openBookOnTable();
});

bookScrimEl?.addEventListener("click", closeBookOnTable);

// Click directly on left/right book pages to flip backward / forward
pageHitPrev?.addEventListener("click", (event) => {
  event.stopPropagation();
  flipToSpread(currentSpread - 1);
});

pageHitNext?.addEventListener("click", (event) => {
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

// Close doodle-frame lightbox via X button or clicking anywhere outside
lightboxClose?.addEventListener("click", closeProjectLightbox);
lightboxBackdrop?.addEventListener("click", closeProjectLightbox);

document.addEventListener("keydown", (event) => {
  if (lightboxEl && !lightboxEl.hidden) {
    if (event.key === "Escape") closeProjectLightbox();
    return;
  }

  if (document.body.classList.contains("is-book-open")) {
    if (event.key === "Escape") closeBookOnTable();
    if (event.key === "ArrowLeft") flipToSpread(currentSpread - 1);
    if (event.key === "ArrowRight") flipToSpread(currentSpread + 1);
  }
});

// Initialize
renderSpread(0);

// Optional deep links (?book=1, ?project=0, or #graphic)
const params = new URLSearchParams(window.location.search);
if (params.get("book") === "1" || window.location.hash === "#graphic") {
  openBookOnTable();
}
if (params.get("project") !== null) {
  const idx = Number(params.get("project"));
  if (!Number.isNaN(idx) && idx >= 0 && idx < graphicProjects.length) {
    currentSpread = Math.floor(idx / 2);
    openBookOnTable();
    openProjectLightbox(idx);
  }
}
