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
    window.PortfolioRouter.go("contact");
  });

  footerContactLink?.addEventListener("click", (event) => {
    event.preventDefault();
    window.PortfolioRouter.go("contact");
  });

  contactScrimEl?.addEventListener("click", () => window.PortfolioRouter.go(""));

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
      window.PortfolioRouter.go("");
    }
  });

  // Route: #contact (legacy ?contact=1)
  window.PortfolioRouter.register("contact", (segs) => {
    if (segs) {
      if (!document.body.classList.contains("is-contact-open")) openContactOnTable();
    } else {
      closeContactOnTable();
    }
  });

  const contactParams = new URLSearchParams(window.location.search);
  if (contactParams.get("contact") === "1") window.PortfolioRouter.replace("contact");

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
      slug: "concu",
      thumb: "web/thumbs/concu.jpg",
      full: "web/full/concu.jpg",
      live: "https://francouebourdin.com/Concu-pour-se-demarquer",
      alt: "Conçu pour se démarquer — character stylization course web page",
    },
    {
      title: "Gavin Manners",
      slug: "gavin-manners",
      thumb: "web/thumbs/gavinmanners.jpg",
      full: "web/full/gavinmanners.jpg",
      live: "https://www.gavinmannerscourses.com/course",
      alt: "Gavin Manners — course waiting list web page",
    },
    {
      title: "Wings & Wonder",
      slug: "wings-and-wonder",
      thumb: "web/thumbs/wingswonder.jpg",
      full: "web/full/wingswonder.jpg",
      live: "https://amie-howard.mykajabi.com/wings-and-wonder",
      alt: "Wings & Wonder — bird drawing course web page",
    },
    {
      title: "Milica Mastelica",
      slug: "milica-mastelica",
      thumb: "web/thumbs/milica.jpg",
      full: "web/full/milica.jpg",
      live: "https://milicamastelica.com/backgroundpainting",
      alt: "Milica Mastelica — Background painting for animation web page",
    },
    {
      title: "Dutch A1 Course / Taalweg",
      slug: "taalweg",
      thumb: "web/thumbs/taalweg.jpg",
      full: "web/full/taalweg.jpg",
      live: "https://www.taalwegcursussen.com/course-a1",
      alt: "Taalweg — Dutch A1 course web page",
    },
  ];

  const selectedEmailProjects = [
    {
      title: "Gavin Manners 1",
      slug: "gavin-manners-1",
      thumb: "web/thumbs/gavin-email-1.jpg",
      full: "web/full/gavin-email-1.jpg",
      alt: "Gavin Manners — FAQ email design",
    },
    {
      title: "Gavin Manners 2",
      slug: "gavin-manners-2",
      thumb: "web/thumbs/gavin-email-2.jpg",
      full: "web/full/gavin-email-2.jpg",
      alt: "Gavin Manners — email design",
    },
    {
      title: "Tpiola",
      slug: "tpiola",
      thumb: "web/thumbs/tpiola-email.jpg",
      full: "web/full/tpiola-email.jpg",
      alt: "Tpiola — community email design",
    },
  ];

  const laptopGalleries = {
    pages: { list: selectedWebProjects, label: "Web page design", folderBtn: folderWebBtn },
    emails: { list: selectedEmailProjects, label: "Email design", folderBtn: folderEmailsBtn },
  };
  let currentGalleryKey = "pages";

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
      window.PortfolioRouter.go(`web/${currentGalleryKey}/${proj.slug}`);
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

  // Sharp zoom: the zoom-in animates with a CSS transform, but a scaled-up element is
  // drawn from a small bitmap on mobile browsers (blurry). Once the animation ends, swap
  // the transform for the real size: the stage is laid out at the zoomed width in the
  // exact same spot, so everything is rendered natively sharp. Undone before zooming out.
  const zoomStage = document.getElementById("desk-stage");
  const LAPTOP_ZOOM_MS = prefersReducedMotion ? 0 : 900;
  let laptopSettleTimer = null;

  function settleLaptopZoom() {
    if (!zoomStage || !document.body.classList.contains("is-laptop-open")) return;
    document.body.classList.add("is-laptop-settled");
    const rect = zoomStage.getBoundingClientRect();
    const zoom = rect.width / zoomStage.offsetWidth;
    Object.assign(zoomStage.style, {
      position: "fixed",
      left: `${rect.left}px`,
      top: `${rect.top}px`,
      width: `${rect.width}px`,
      maxHeight: "none",
      margin: "0",
      transform: "none",
      transition: "none",
    });
    zoomStage.style.setProperty("--laptop-zoom", String(zoom));
  }

  function unsettleLaptopZoom() {
    if (!zoomStage || !document.body.classList.contains("is-laptop-settled")) return;
    // Back to the transformed state (identical on screen), so the zoom-out can animate
    ["position", "left", "top", "width", "max-height", "margin", "transform", "--laptop-zoom"].forEach(
      (prop) => zoomStage.style.removeProperty(prop)
    );
    void zoomStage.offsetWidth;
    zoomStage.style.removeProperty("transition");
    document.body.classList.remove("is-laptop-settled");
  }

  window.addEventListener("resize", () => {
    if (!document.body.classList.contains("is-laptop-settled")) return;
    unsettleLaptopZoom();
    settleLaptopZoom();
  });

  function openLaptopOnTable() {
    if (!laptopBtn) return;
    window.clearTimeout(laptopSettleTimer);
    laptopSettleTimer = window.setTimeout(settleLaptopZoom, LAPTOP_ZOOM_MS);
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
    window.clearTimeout(laptopSettleTimer);
    unsettleLaptopZoom();
    document.body.classList.remove("is-laptop-open");
    laptopBtn.setAttribute("aria-expanded", "false");
    laptopFoldersEl?.setAttribute("aria-hidden", "true");
    laptopBtn.focus({ preventScroll: true });
  }

  laptopBtn?.addEventListener("click", (event) => {
    if (document.body.classList.contains("is-laptop-open")) return;
    event.preventDefault();
    window.PortfolioRouter.go("web");
  });

  laptopBtn?.addEventListener("keydown", (event) => {
    if (document.body.classList.contains("is-laptop-open")) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      window.PortfolioRouter.go("web");
    }
  });

  footerWebLink?.addEventListener("click", (event) => {
    event.preventDefault();
    window.PortfolioRouter.go("web");
  });

  laptopScrim?.addEventListener("click", () => window.PortfolioRouter.go(""));

  folderEmailsBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    window.PortfolioRouter.go("web/emails");
  });

  folderWebBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    window.PortfolioRouter.go("web/pages");
  });

  laptopWebBackBtn?.addEventListener("click", (event) => {
    event.stopPropagation();
    window.PortfolioRouter.go("web");
    lastGalleryFolderBtn?.focus({ preventScroll: true });
  });

  document.addEventListener("keydown", (event) => {
    if (event.key !== "Escape") return;
    const lightbox = document.getElementById("doodle-lightbox");
    if (lightbox && !lightbox.hidden) return;
    if (document.body.classList.contains("is-laptop-open")) {
      if (laptopBtn?.classList.contains("is-web-view")) {
        window.PortfolioRouter.go("web");
        lastGalleryFolderBtn?.focus({ preventScroll: true });
      } else {
        window.PortfolioRouter.go("");
      }
    }
  });

  // Routes: #web, #web/pages[/<slug>], #web/emails[/<slug>] (legacy ?web=1)
  window.PortfolioRouter.register("web", (segs) => {
    if (!segs) {
      window.closePortfolioOverlay?.();
      closeLaptopOnTable();
      return;
    }

    if (!document.body.classList.contains("is-laptop-open")) openLaptopOnTable();

    const gallery = laptopGalleries[segs[0]];
    if (!gallery) {
      if (segs.length) window.PortfolioRouter.replace("web");
      window.closePortfolioOverlay?.();
      closeLaptopWebView();
      return;
    }

    if (currentGalleryKey !== segs[0] || !laptopBtn?.classList.contains("is-web-view")) {
      currentGalleryKey = segs[0];
      lastGalleryFolderBtn = gallery.folderBtn;
      renderLaptopGallery(gallery.list, gallery.label);
      openLaptopWebView();
    }

    const proj = segs[1] ? gallery.list.find((p) => p.slug === segs[1]) : null;
    if (segs[1] && !proj) window.PortfolioRouter.replace(`web/${segs[0]}`);

    if (proj) {
      window.openPortfolioOverlay?.(
        `${proj.title} — ${gallery.label}`,
        [{ src: proj.full, alt: proj.alt }],
        proj.live,
        `web/${segs[0]}/${proj.slug}`
      );
    } else {
      window.closePortfolioOverlay?.();
    }
  });

  if (contactParams.get("web") === "1") window.PortfolioRouter.replace("web");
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

  // A copy of the strip inside the about page, so on mobile it scrolls with the text
  // (the zoomed desk strip itself is fixed behind the overlay)
  const stripSvg = stripBtn.querySelector("svg");
  if (stripSvg) aboutStrip.appendChild(stripSvg.cloneNode(true));

  const ZOOM_MS = prefersReducedMotion ? 0 : 840;
  const FADE_MS = prefersReducedMotion ? 0 : 320;
  let state = "closed"; // closed | opening | open | closing
  let wanted = "closed"; // target state from the URL; applied once an animation finishes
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
      if (wanted === "closed") closeAbout();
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
        if (wanted === "open") openAbout();
      }, ZOOM_MS);
    }, FADE_MS);
  }

  function goAbout(event) {
    event.preventDefault();
    window.PortfolioRouter.go("about");
  }

  stripBtn.addEventListener("click", goAbout);
  footerAboutLink?.addEventListener("click", goAbout);

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && state === "open") window.PortfolioRouter.go("");
  });

  // Route: #about
  window.PortfolioRouter.register("about", (segs, initial) => {
    wanted = segs ? "open" : "closed";
    if (wanted === "open") {
      // Give the desk a moment to lay out before measuring the zoom on first load
      window.setTimeout(() => wanted === "open" && openAbout(), initial ? 300 : 0);
    } else {
      closeAbout();
    }
  });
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
