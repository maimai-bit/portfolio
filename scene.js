const catBtn = document.getElementById("item-cat");
const catBubble = document.getElementById("cat-purr-bubble");
const phoneLink = document.getElementById("item-phone");

const prefersReducedMotion = window.matchMedia(
  "(prefers-reduced-motion: reduce)"
).matches;

// 1. Sleeping cat Easter egg: purrs & wiggles when petted/clicked
const purrMessages = ["purr~", "zzz... ♡", "mrrp!", "*snuggles*", "don't wake me~"];
let purrIndex = 0;
let purrTimer = null;

if (catBtn) {
  catBtn.addEventListener("click", () => {
    catBtn.classList.remove("is-purring");
    void catBtn.offsetWidth;
    catBtn.classList.add("is-purring");

    window.clearTimeout(purrTimer);
    purrTimer = window.setTimeout(() => {
      catBtn.classList.remove("is-purring");
    }, 1500);
  });
}

// 2. Phone buzzes & pops up "let's work together?" shortly after home load or return to tab
if (phoneLink) {
  let buzzDelayTimer = null;
  let buzzStopTimer = null;
  let msgShowTimer = null;
  let msgHideTimer = null;

  function clearPhoneTimers() {
    window.clearTimeout(buzzDelayTimer);
    window.clearTimeout(buzzStopTimer);
    window.clearTimeout(msgShowTimer);
    window.clearTimeout(msgHideTimer);
  }

  function schedulePhoneBuzz(delayMs) {
    clearPhoneTimers();
    phoneLink.classList.remove("is-buzzing", "has-message");

    if (
      document.visibilityState === "hidden" ||
      document.body.classList.contains("is-book-open") ||
      document.body.classList.contains("is-contact-open") ||
      document.body.classList.contains("is-laptop-open")
    ) {
      return;
    }

    buzzDelayTimer = window.setTimeout(() => {
      if (
        document.visibilityState === "hidden" ||
        document.body.classList.contains("is-book-open") ||
        document.body.classList.contains("is-contact-open") ||
        document.body.classList.contains("is-laptop-open")
      ) {
        return;
      }

      if (!prefersReducedMotion) {
        phoneLink.classList.add("is-buzzing");
        buzzStopTimer = window.setTimeout(() => {
          phoneLink.classList.remove("is-buzzing");
        }, 760);
      }

      msgShowTimer = window.setTimeout(() => {
        if (
          document.visibilityState === "hidden" ||
          document.body.classList.contains("is-book-open") ||
          document.body.classList.contains("is-contact-open") ||
          document.body.classList.contains("is-laptop-open")
        ) {
          return;
        }
        phoneLink.classList.add("has-message");
        msgHideTimer = window.setTimeout(() => {
          phoneLink.classList.remove("has-message");
        }, 4200);
      }, prefersReducedMotion ? 0 : 420);
    }, delayMs);
  }

  // Trigger on every page load
  if (document.visibilityState !== "hidden") {
    schedulePhoneBuzz(1200);
  }

  // Trigger again whenever returning to this tab from another browser tab
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      schedulePhoneBuzz(700);
    } else {
      clearPhoneTimers();
      phoneLink.classList.remove("is-buzzing", "has-message");
    }
  });

  // Trigger again when returning via browser Back/Forward cache (bfcache)
  window.addEventListener("pageshow", (event) => {
    if (event.persisted) {
      schedulePhoneBuzz(700);
    }
  });

  // =========================================================
  // 2b. Top-Down Flip Phone Contact View (same switch logic as notebook)
  // =========================================================
  const contactReaderEl = document.getElementById("contact-reader");
  const contactScrimEl = document.getElementById("contact-reader-scrim");
  const contactPhoneWrapper = document.getElementById("contact-phone-wrapper");
  const contactPhoneCanvas = document.getElementById("contact-phone-canvas");
  const footerContactLink = document.getElementById("footer-contact-link");
  const contactEmailBtn = document.getElementById("contact-email-link");
  const contactKeyCopy = document.getElementById("contact-key-copy");
  const contactKeyLinkedin = document.getElementById("contact-key-linkedin");
  const contactLinkedinLink = document.getElementById("contact-linkedin-link");
  const contactPromptEl = document.getElementById("contact-screen-prompt");

  const EMAIL_ADDRESS = "maisdesigning@gmail.com";
  let copyResetTimer = null;

  function updateContactPhoneScale() {
    if (!contactPhoneWrapper || !contactPhoneCanvas) return;
    const w = contactPhoneWrapper.clientWidth;
    const h = contactPhoneWrapper.clientHeight;
    if (w <= 0 || h <= 0) return;
    const scale = Math.min(w / 300, h / 560);
    contactPhoneCanvas.style.setProperty("--phone-scale", String(scale));
    contactPhoneCanvas.style.left = `${(w - 300 * scale) / 2}px`;
    contactPhoneCanvas.style.top = `${(h - 560 * scale) / 2}px`;
  }

  if (contactPhoneWrapper) {
    const contactRo = new ResizeObserver(updateContactPhoneScale);
    contactRo.observe(contactPhoneWrapper);
    window.addEventListener("resize", updateContactPhoneScale);
  }

  function openContactOnTable() {
    if (!contactReaderEl) return;
    clearPhoneTimers();
    phoneLink.classList.remove("is-buzzing", "has-message");
    document.body.classList.add("is-contact-open");
    contactReaderEl.setAttribute("aria-hidden", "false");
    requestAnimationFrame(updateContactPhoneScale);
    window.setTimeout(updateContactPhoneScale, 250);
  }

  function closeContactOnTable() {
    if (!contactReaderEl || !document.body.classList.contains("is-contact-open")) return;
    document.body.classList.remove("is-contact-open");
    contactReaderEl.setAttribute("aria-hidden", "true");
    phoneLink.focus({ preventScroll: true });
  }

  async function copyEmailAddress() {
    let copied = false;
    try {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        await navigator.clipboard.writeText(EMAIL_ADDRESS);
        copied = true;
      }
    } catch (_) {
      copied = false;
    }

    if (!copied) {
      const ta = document.createElement("textarea");
      ta.value = EMAIL_ADDRESS;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      try {
        document.execCommand("copy");
        copied = true;
      } catch (_) {}
      document.body.removeChild(ta);
    }

    if (contactPromptEl) contactPromptEl.innerHTML = "email<br>copied! ✓";

    window.clearTimeout(copyResetTimer);
    copyResetTimer = window.setTimeout(() => {
      if (contactPromptEl) contactPromptEl.innerHTML = "click to copy<br>my email";
    }, 2400);
  }

  phoneLink.addEventListener("click", (event) => {
    event.preventDefault();
    openContactOnTable();
  });

  footerContactLink?.addEventListener("click", (event) => {
    event.preventDefault();
    openContactOnTable();
  });

  contactScrimEl?.addEventListener("click", closeContactOnTable);

  contactEmailBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    copyEmailAddress();
  });

  contactKeyCopy?.addEventListener("click", (event) => {
    event.stopPropagation();
    copyEmailAddress();
  });

  contactKeyLinkedin?.addEventListener("click", (event) => {
    event.stopPropagation();
    contactLinkedinLink?.click();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("is-contact-open")) {
      closeContactOnTable();
    }
  });

  // Optional deep link (?contact=1 or #contact)
  const contactParams = new URLSearchParams(window.location.search);
  if (contactParams.get("contact") === "1" || window.location.hash === "#contact") {
    openContactOnTable();
  }

  // =========================================================
  // 2c. Zoom-In Laptop View with Two Bouncy Folders (Emails & Web Pages)
  // =========================================================
  const laptopBtn = document.getElementById("item-laptop");
  const laptopScrim = document.getElementById("laptop-zoom-scrim");
  const laptopFoldersEl = document.getElementById("laptop-screen-folders");
  const laptopWebEl = document.getElementById("laptop-screen-web");
  const laptopWebGridEl = document.getElementById("laptop-web-grid");
  const laptopWebBackBtn = document.getElementById("laptop-web-back");
  const footerWebLink = document.getElementById("footer-web-link");
  const folderEmailsBtn = document.getElementById("folder-emails");
  const folderWebBtn = document.getElementById("folder-web");

  const selectedEmailSlides = [
    { src: "images/omamori-email.png", alt: "Omamori — Email Design" },
  ];

  const selectedWebProjects = [
    {
      title: "Conçu pour se démarquer",
      thumb: "web/thumbs/concu.jpg",
      full: "web/full/concu.jpg",
      live: "https://francouebourdin.com/Concu-pour-se-demarquer",
      alt: "Conçu pour se démarquer — character stylization course web page",
    },
    {
      title: "Gavin Manners",
      thumb: "web/thumbs/gavinmanners.jpg",
      full: "web/full/gavinmanners.jpg",
      live: "https://www.gavinmannerscourses.com/course",
      alt: "Gavin Manners — course waiting list web page",
    },
    {
      title: "Wings & Wonder",
      thumb: "web/thumbs/wingswonder.jpg",
      full: "web/full/wingswonder.jpg",
      live: "https://amie-howard.mykajabi.com/wings-and-wonder",
      alt: "Wings & Wonder — bird drawing course web page",
    },
    {
      title: "Milica Mastelica",
      thumb: "web/thumbs/milica.jpg",
      full: "web/full/milica.jpg",
      live: "https://milicamastelica.com/backgroundpainting",
      alt: "Milica Mastelica — Background painting for animation web page",
    },
    {
      title: "Dutch A1 Course / Taalweg",
      thumb: "web/thumbs/taalweg.jpg",
      full: "web/full/taalweg.jpg",
      live: "https://www.taalwegcursussen.com/course-a1",
      alt: "Taalweg — Dutch A1 course web page",
    },
  ];

  const selectedEmailProjects = [
    {
      title: "Gavin Manners 1",
      thumb: "web/thumbs/gavin-email-1.jpg",
      full: "web/full/gavin-email-1.jpg",
      alt: "Gavin Manners — FAQ email design",
    },
    {
      title: "Gavin Manners 2",
      thumb: "web/thumbs/gavin-email-2.jpg",
      full: "web/full/gavin-email-2.jpg",
      alt: "Gavin Manners — email design",
    },
    {
      title: "Tpiola",
      thumb: "web/thumbs/tpiola-email.jpg",
      full: "web/full/tpiola-email.jpg",
      alt: "Tpiola — community email design",
    },
  ];

  let currentGalleryList = selectedWebProjects;
  let currentGalleryLabel = "Web page design";
  let lastGalleryFolderBtn = folderWebBtn;

  function renderLaptopGallery(list, label) {
    if (!laptopWebGridEl) return;
    currentGalleryList = list;
    currentGalleryLabel = label;
    laptopWebGridEl.innerHTML = list
      .map(
        (proj, index) => `
          <button
            type="button"
            class="laptop-web-card"
            role="listitem"
            data-web-index="${index}"
            aria-label="Open full view of ${proj.title}"
            title="${proj.title}"
          >
            <span class="laptop-web-frame">
              <img src="${proj.thumb}" alt="${proj.alt}" loading="lazy">
            </span>
            <span class="laptop-web-card__title">${proj.title}</span>
          </button>
        `
      )
      .join("");
  }

  if (laptopWebGridEl) {
    renderLaptopGallery(selectedWebProjects, "Web page design");

    laptopWebGridEl.addEventListener("click", (event) => {
      const frameBtn = event.target.closest(".laptop-web-card");
      if (!frameBtn) return;
      event.stopPropagation();
      const proj = currentGalleryList[Number(frameBtn.dataset.webIndex)];
      if (!proj) return;
      window.openPortfolioOverlay?.(`${proj.title} — ${currentGalleryLabel}`, [
        { src: proj.full, alt: proj.alt },
      ], proj.live);
    });
  }

  function openLaptopWebView() {
    if (!laptopBtn) return;
    laptopBtn.classList.add("is-web-view");
    laptopFoldersEl?.setAttribute("aria-hidden", "true");
    laptopWebEl?.setAttribute("aria-hidden", "false");
  }

  function closeLaptopWebView() {
    if (!laptopBtn) return;
    laptopBtn.classList.remove("is-web-view");
    laptopWebEl?.setAttribute("aria-hidden", "true");
    if (document.body.classList.contains("is-laptop-open")) {
      laptopFoldersEl?.setAttribute("aria-hidden", "false");
    }
  }

  let laptopJustOpened = false;

  function openLaptopOnTable() {
    if (!laptopBtn) return;
    laptopJustOpened = true;
    window.setTimeout(() => {
      laptopJustOpened = false;
    }, 0);
    clearPhoneTimers();
    phoneLink.classList.remove("is-buzzing", "has-message");
    closeLaptopWebView();
    document.body.classList.add("is-laptop-open");
    laptopBtn.setAttribute("aria-expanded", "true");
    laptopFoldersEl?.setAttribute("aria-hidden", "false");
  }

  function closeLaptopOnTable() {
    if (!laptopBtn || !document.body.classList.contains("is-laptop-open")) return;
    closeLaptopWebView();
    document.body.classList.remove("is-laptop-open");
    laptopBtn.setAttribute("aria-expanded", "false");
    laptopFoldersEl?.setAttribute("aria-hidden", "true");
    laptopBtn.focus({ preventScroll: true });
  }

  laptopBtn?.addEventListener("click", (event) => {
    if (document.body.classList.contains("is-laptop-open")) return;
    event.preventDefault();
    openLaptopOnTable();
  });

  laptopBtn?.addEventListener("keydown", (event) => {
    if (document.body.classList.contains("is-laptop-open")) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openLaptopOnTable();
    }
  });

  footerWebLink?.addEventListener("click", (event) => {
    event.preventDefault();
    openLaptopOnTable();
  });

  laptopScrim?.addEventListener("click", closeLaptopOnTable);

  // Clicking anywhere outside the laptop (and outside the full-view overlay) zooms back out
  document.addEventListener("click", (event) => {
    if (!document.body.classList.contains("is-laptop-open")) return;
    if (laptopJustOpened) return;
    if (event.target.closest("#item-laptop, #doodle-lightbox")) return;
    closeLaptopOnTable();
  });

  folderEmailsBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    lastGalleryFolderBtn = folderEmailsBtn;
    renderLaptopGallery(selectedEmailProjects, "Email design");
    openLaptopWebView();
  });

  folderWebBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    lastGalleryFolderBtn = folderWebBtn;
    renderLaptopGallery(selectedWebProjects, "Web page design");
    openLaptopWebView();
  });

  laptopWebBackBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    closeLaptopWebView();
    lastGalleryFolderBtn?.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const lightbox = document.getElementById("doodle-lightbox");
    if (lightbox && !lightbox.hidden) return;
    if (document.body.classList.contains("is-laptop-open")) {
      if (laptopBtn?.classList.contains("is-web-view")) {
        closeLaptopWebView();
        lastGalleryFolderBtn?.focus({ preventScroll: true });
      } else {
        closeLaptopOnTable();
      }
    }
  });

  if (contactParams.get("web") === "1" || window.location.hash === "#web") {
    openLaptopOnTable();
  }
}

// 2d. Photo Booth Strip -> camera zooms into the strip, then "About me" text appears
(() => {
  const stripBtn = document.getElementById("item-photobooth");
  const deskStage = document.getElementById("desk-stage");
  const aboutReader = document.getElementById("about-reader");
  const aboutInner = document.getElementById("about-reader-inner");
  const aboutStrip = document.getElementById("about-reader-strip");
  const footerAboutLink = document.getElementById("footer-about-link");
  if (!stripBtn || !deskStage || !aboutReader || !aboutStrip) return;

  const ZOOM_MS = prefersReducedMotion ? 0 : 840;
  const FADE_MS = prefersReducedMotion ? 0 : 320;
  let state = "closed"; // closed | opening | open | closing
  let timer = null;

  function zoomStageOntoStrip() {
    // Measure without any current transform on the stage
    deskStage.style.transition = "none";
    deskStage.style.transform = "none";
    deskStage.style.transformOrigin = "0 0";
    const stageRect = deskStage.getBoundingClientRect();
    const from = stripBtn.getBoundingClientRect();
    aboutReader.scrollTop = 0;
    const to = aboutStrip.getBoundingClientRect();
    void deskStage.offsetWidth;
    deskStage.style.transition = "";

    const scale = to.height / from.height;
    const fromCx = from.left + from.width / 2 - stageRect.left;
    const fromCy = from.top + from.height / 2 - stageRect.top;
    const tx = to.left + to.width / 2 - stageRect.left - fromCx * scale;
    const ty = to.top + to.height / 2 - stageRect.top - fromCy * scale;
    deskStage.style.transform = `translate(${tx}px, ${ty}px) scale(${scale})`;
  }

  function openAbout(event) {
    event?.preventDefault();
    if (state !== "closed") return;
    if (document.body.classList.contains("is-laptop-open")) return;
    state = "opening";
    window.clearTimeout(timer);
    phoneLink?.classList.remove("is-buzzing", "has-message");

    document.body.classList.add("is-about-zooming");
    stripBtn.setAttribute("aria-expanded", "true");
    zoomStageOntoStrip();

    timer = window.setTimeout(() => {
      document.body.classList.add("is-about-open");
      aboutReader.setAttribute("aria-hidden", "false");
      aboutReader.focus({ preventScroll: true });
      state = "open";
    }, ZOOM_MS);
  }

  function closeAbout() {
    if (state !== "open") return;
    state = "closing";
    window.clearTimeout(timer);
    document.body.classList.remove("is-about-open");
    aboutReader.setAttribute("aria-hidden", "true");

    timer = window.setTimeout(() => {
      deskStage.style.transform = "";
      timer = window.setTimeout(() => {
        document.body.classList.remove("is-about-zooming");
        deskStage.style.transformOrigin = "";
        stripBtn.setAttribute("aria-expanded", "false");
        stripBtn.focus({ preventScroll: true });
        state = "closed";
      }, ZOOM_MS);
    }, FADE_MS);
  }

  stripBtn.addEventListener("click", openAbout);
  footerAboutLink?.addEventListener("click", openAbout);

  // Click anywhere outside the text (the dotted paper or the big strip) to zoom back out
  aboutReader.addEventListener("click", (event) => {
    if (event.target.closest(".about-reader__text")) return;
    closeAbout();
  });

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state === "open") closeAbout();
  });

  if (window.location.hash === "#about") {
    window.setTimeout(openAbout, 300);
  }
})();

// 3. Subtle hand-drawn scribble boil for hovered items
const boilTurbulence = document.getElementById("scribble-turbulence");
if (boilTurbulence && !prefersReducedMotion) {
  let seed = 1;
  window.setInterval(() => {
    seed = (seed % 4) + 1;
    boilTurbulence.setAttribute("seed", String(seed));
  }, 260);
}
