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

if (catBtn && catBubble) {
  catBtn.addEventListener("click", () => {
    catBubble.textContent = purrMessages[purrIndex % purrMessages.length];
    purrIndex += 1;

    catBtn.classList.remove("is-purring");
    void catBtn.offsetWidth;
    catBtn.classList.add("is-purring");

    window.clearTimeout(purrTimer);
    purrTimer = window.setTimeout(() => {
      catBtn.classList.remove("is-purring");
    }, 1500);
  });
}

// 2. Phone buzzes once per visit, then pops up "let's work together?"
if (phoneLink) {
  const initialDelay = 2000 + Math.random() * 1500;
  window.setTimeout(() => {
    if (document.body.classList.contains("is-book-open")) return;

    if (!prefersReducedMotion) {
      phoneLink.classList.add("is-buzzing");
      window.setTimeout(() => {
        phoneLink.classList.remove("is-buzzing");
      }, 760);
    }

    window.setTimeout(() => {
      if (document.body.classList.contains("is-book-open")) return;
      phoneLink.classList.add("has-message");
      window.setTimeout(() => {
        phoneLink.classList.remove("has-message");
      }, 4000);
    }, prefersReducedMotion ? 0 : 420);
  }, initialDelay);
}

// 3. Subtle hand-drawn scribble boil for hovered items
const boilTurbulence = document.getElementById("scribble-turbulence");
if (boilTurbulence && !prefersReducedMotion) {
  let seed = 1;
  window.setInterval(() => {
    seed = (seed % 4) + 1;
    boilTurbulence.setAttribute("seed", String(seed));
  }, 260);
}
