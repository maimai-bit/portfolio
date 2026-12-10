// Hash router: every open section/project gets its own URL.
//   #graphic                 graphic book
//   #graphic/<project>       graphic project slides
//   #web                     laptop (folders)
//   #web/pages[/<project>]   web page gallery / project
//   #web/emails[/<project>]  email gallery / project
//   #about, #contact
// Hash URLs work on static hosts (GitHub Pages) without server rewrites,
// and browser Back/Forward walks through the sections.
(() => {
  const sections = new Map();
  let started = false;

  function segments() {
    return decodeURIComponent(window.location.hash.replace(/^#\/?/, ""))
      .split("/")
      .filter(Boolean);
  }

  function urlFor(path) {
    return path ? `${window.location.pathname}#${path}` : window.location.pathname;
  }

  function apply(initial = false) {
    const segs = segments();
    const active = segs[0] || "";
    // Close inactive sections first, then open the active one
    sections.forEach((handler, name) => {
      if (name !== active) handler(null, initial);
    });
    sections.get(active)?.(segs.slice(1), initial);
  }

  const Router = {
    register(name, handler) {
      sections.set(name, handler);
    },
    // Navigate (adds a history entry) and update the UI
    go(path) {
      if (segments().join("/") === path) return;
      history.pushState(null, "", urlFor(path));
      apply();
    },
    // Rewrite the URL without a history entry or UI update
    replace(path) {
      history.replaceState(null, "", urlFor(path));
    },
    // Go one level up, e.g. #graphic/rollna -> #graphic
    up() {
      const segs = segments();
      segs.pop();
      Router.go(segs.join("/"));
    },
    segments,
    start() {
      if (started) return;
      started = true;
      apply(true);
    },
  };

  window.addEventListener("popstate", () => apply());

  // Click-out: while a section is open, a click on anything that isn't a control
  // (link, button, page flip, phone key, project overlay) returns to the desk.
  const KEEP_OPEN = [
    "a[href]",
    "button",
    "input, textarea, select, label",
    // the laptop body and disabled book pages count as "outside"
    '[role="button"]:not(#item-laptop):not(.is-disabled)',
    ".contact-softkey-hit",
    "#doodle-lightbox", // the overlay closes itself (one level up)
  ].join(",");

  let routeAtPress = "";
  // Capture phase runs before any handler can navigate, so clicks that *open*
  // a section aren't mistaken for click-outs
  document.addEventListener("click", () => { routeAtPress = segments().join("/"); }, true);
  document.addEventListener("click", (event) => {
    const route = segments().join("/");
    if (!route || route !== routeAtPress) return;
    if (event.target.closest?.(KEEP_OPEN)) return;
    if (String(window.getSelection?.() || "").trim()) return; // user is selecting text
    Router.go("");
  });
  // Scripts are deferred, so all sections are registered by DOMContentLoaded
  document.addEventListener("DOMContentLoaded", () => Router.start());

  window.PortfolioRouter = Router;
})();
