import { useEffect, useRef } from "react";
import { LOGO_ORANGE } from "./Logo";

/* Click on anything marked data-food and it answers: a burst of crumbs from the cursor,
   a little "fatafat!" and a squish on the dish itself. Pure DOM + Web Animations,
   so React never re-renders for it. */

const CRUMBS = [
  { w: 9, h: 4, r: "50%", bg: "#f7ead0" }, // rice grain
  { w: 9, h: 4, r: "50%", bg: "#f7ead0" },
  { w: 8, h: 8, r: "50%", bg: "#f2b631" }, // turmeric
  { w: 7, h: 7, r: "50%", bg: "#cd0000" }, // chilli
  { w: 12, h: 6, r: "100% 0", bg: "#3d9450" }, // mint leaf
  { logo: true },
];
const WORDS = ["fatafat!", "yum!", "garam!", "wah!"];

const LOGO_SVG = `<svg viewBox="180 190 880 880" width="18" height="18"><path fill="${LOGO_ORANGE}" d="M660 220 555 212 511 223 494 242 537 280 739 356 822 422 767 410 638 342 558 317 464 316 406 339 423 377 503 416 767 452 681 478 607 524 539 617 492 757 442 758 406 788 396 820 403 854 451 890 410 1026 419 1043 498 1038 555 1008 595 955 629 853 663 818 703 803 854 793 897 766 927 721 921 690 679 689 682 664 705 638 774 609 960 599 1000 575 1034 526 1026 503 948 425 862 390 770 278Z"/></svg>`;

const rand = (a, b) => a + Math.random() * (b - a);

export function FoodClicks() {
  const layer = useRef(null);

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
    let word = 0;

    const spawn = (x, y) => {
      const root = layer.current;
      if (!root) return;

      // a ring that opens where you clicked
      const ring = document.createElement("span");
      ring.className = "food-ring";
      ring.style.left = `${x}px`;
      ring.style.top = `${y}px`;
      root.append(ring);
      ring.animate(
        [
          { transform: "translate(-50%,-50%) scale(0.2)", opacity: 0.9 },
          { transform: "translate(-50%,-50%) scale(1)", opacity: 0 },
        ],
        { duration: 500, easing: "cubic-bezier(.2,.8,.2,1)" },
      ).onfinish = () => ring.remove();

      // the word
      const pop = document.createElement("span");
      pop.className = "food-pop";
      pop.textContent = WORDS[word++ % WORDS.length];
      pop.style.left = `${x}px`;
      pop.style.top = `${y}px`;
      root.append(pop);
      pop.animate(
        [
          { transform: "translate(-50%,-50%) scale(0.4) rotate(-8deg)", opacity: 0 },
          { transform: "translate(-50%,-160%) scale(1.1) rotate(-4deg)", opacity: 1, offset: 0.35 },
          { transform: "translate(-50%,-230%) scale(1) rotate(-4deg)", opacity: 0 },
        ],
        { duration: reduced.matches ? 600 : 900, easing: "ease-out" },
      ).onfinish = () => pop.remove();

      if (reduced.matches) return;

      // the crumbs: fly out, then fall a little, spinning
      for (let i = 0; i < 14; i++) {
        const c = CRUMBS[i % CRUMBS.length];
        const el = document.createElement("span");
        el.className = "food-crumb";
        if (c.logo) {
          el.innerHTML = LOGO_SVG;
        } else {
          Object.assign(el.style, { width: `${c.w}px`, height: `${c.h}px`, borderRadius: c.r, background: c.bg });
        }
        el.style.left = `${x}px`;
        el.style.top = `${y}px`;
        root.append(el);

        const angle = (i / 14) * Math.PI * 2 + rand(-0.3, 0.3);
        const dist = rand(45, 110);
        const dx = Math.cos(angle) * dist;
        const dy = Math.sin(angle) * dist;
        const spin = rand(-360, 360);
        el.animate(
          [
            { transform: "translate(-50%,-50%) scale(0.4) rotate(0deg)", opacity: 1 },
            { transform: `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px)) scale(1) rotate(${spin / 2}deg)`, opacity: 1, offset: 0.55 },
            { transform: `translate(calc(-50% + ${dx * 1.15}px), calc(-50% + ${dy + 40}px)) scale(0.8) rotate(${spin}deg)`, opacity: 0 },
          ],
          { duration: rand(650, 950), easing: "cubic-bezier(.15,.7,.3,1)" },
        ).onfinish = () => el.remove();
      }
    };

    const onDown = (e) => {
      const food = e.target.closest?.("[data-food]");
      if (!food || e.button > 0) return;
      spawn(e.clientX, e.clientY);
      if (!reduced.matches) {
        food.animate(
          [{ scale: "1" }, { scale: "0.95" }, { scale: "1.03" }, { scale: "1" }],
          { duration: 420, easing: "ease-out" },
        );
      }
    };

    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, []);

  return <div ref={layer} aria-hidden className="pointer-events-none fixed inset-0 z-50 overflow-hidden" />;
}
