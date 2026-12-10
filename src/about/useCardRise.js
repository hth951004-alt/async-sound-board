import { useEffect, useState } from "react";

// All five layers (hero + cards 01–04) live absolutely inside the one
// shared sticky .cards-stage box, so "how far scrolled into the stage" is
// just the page's own scrollY — the stage is the first thing on the page,
// so its document top is always 0. No per-element position to measure.
// Card 04 (OurValues) calls this too, same as 01–03 — it stays in this
// same shared stage rather than a separate sticky region of its own, so
// 01–03's peeking top strips stay on screen underneath it (see
// .stack-card__bg's comment in globals.css).
//
// step is a single whole number, 0–4: how many cards are currently risen.
// Recomputed fresh from scrollY every frame (never accumulated, no
// Math.max, no one-shot observer), so it is exactly as correct scrolling
// up as scrolling down.
export function cardStepFromScroll(scrollY, vh) {
  if (vh <= 0) return 0;
  return Math.min(4, Math.max(0, Math.round(scrollY / vh)));
}

// A card's rise has three states, by its relation to the current step —
// never an in-between value:
//   index <= step   → 0        (already passed, or the one in front now)
//   index >  step, step === 0  → its own peeking rest offset (the only
//                                 moment all four bands are stacked at the
//                                 bottom of the first screen)
//   index >  step, step  >  0  → 110svh — fully OFF-screen, not just back
//                                 at its small peek offset. Without this,
//                                 every later card still sat partly on
//                                 screen (e.g. 58svh) once card 1 had
//                                 risen, slicing through its content —
//                                 exactly the "card won't go all the way
//                                 down" bug.
export function riseFor(index, step, restOffsetSvh) {
  if (index <= step) return 0;
  if (step === 0) return restOffsetSvh;
  return 110;
}

// The first-screen (step 0) rest layout: hero height + a shared peeking-
// band height per card, both in svh, so the four bands' headers always
// divide the remaining space evenly and the last one's bottom edge lands
// exactly on the viewport's own bottom edge — see peekRestOffsetSvh below.
// Shrinks at short viewports (the height, not the width) so all four
// bands stay fully legible instead of being squeezed below readable size.
// Must stay in sync with globals.css's own --peek-h media queries, which
// apply the same breakpoints to the in-band heading font-size clamp.
function restLayoutMetrics(vh) {
  if (vh <= 700) return { heroH: 42, peekH: 11 };
  if (vh <= 800) return { heroH: 42, peekH: 12.5 };
  return { heroH: 42, peekH: 14.5 };
}

// peekIndex is the card's 0-based band position (0 for card 01 .. 3 for
// card 04 — i.e. rise-index - 1). Composed with z-index stacking, each
// card's own visible peeking sliver before its turn ends up being exactly
// one peekH tall: card i is translated down by heroH + i*peekH, so the
// NEXT card (translated down by one more peekH, and in front by z-index)
// covers everything below its own top — leaving exactly peekH of card i's
// own top (its header) showing above that. The last card has nothing
// after it to cover its bottom, so its own sliver runs from its rest
// offset straight to the viewport's bottom edge, which is why that offset
// must equal exactly 100svh - peekH, not any other value.
export function peekRestOffsetSvh(peekIndex, vh) {
  const { heroH, peekH } = restLayoutMetrics(vh);
  return heroH + peekIndex * peekH;
}

// Independent read-only consumer of the exact same step number useCardRise
// computes internally but never exposes — never mutated, only re-read, so
// this cannot drift from or interfere with the rise mechanism itself. Used
// to decide whether a card has risen at least once (.stack-card--risen)
// and whether the Hero layer itself should hide once card 01 has risen —
// both presentation-only decisions layered on top of the untouched
// rise/pin logic above.
export function useScrollStep() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    if (reduceMotion || isMobile) return;

    let ticking = false;

    function tick() {
      ticking = false;
      setStep(cardStepFromScroll(window.scrollY, window.innerHeight));
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(tick);
    }

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", tick);
    };
  }, []);

  return step;
}

/** Scroll so card at 0-based index is the front risen band (step = index+1). */
export function focusStackCard(cardIndex) {
  const vh = window.innerHeight;
  if (vh <= 0) return;
  const targetY = (cardIndex + 1) * vh;
  const reduceMotion = window.matchMedia(
    "(prefers-reduced-motion: reduce)"
  ).matches;
  window.scrollTo({
    top: targetY,
    behavior: reduceMotion ? "auto" : "smooth",
  });
}

export function useCardRise(
  ref,
  index,
  peekIndex
) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    if (reduceMotion || isMobile) {
      el.style.setProperty("--rise", "0svh");
      el.style.setProperty("--peek-idx", "0");
      return;
    }

    let ticking = false;
    let last = null;
    let lastPeekIdx = null;

    function tick() {
      ticking = false;
      const vh = window.innerHeight;
      const step = cardStepFromScroll(window.scrollY, vh);
      const restOffsetSvh = peekRestOffsetSvh(peekIndex, vh);
      const rise = riseFor(index, step, restOffsetSvh);
      if (rise !== last) {
        last = rise;
        el.style.setProperty("--rise", `${rise}svh`);
      }
      // --peek-idx (the OLD 18px-per-card "shadow steps" offset — see
      // .stack-card__bg/__inner in globals.css) only belongs to a card
      // that has actually risen (rise === 0, fully in place): THAT is
      // the state it was designed for, stacking the thin top strips of
      // already-passed cards under the current front one. Applying it
      // while a card is still merely peeking (rise > 0, the first-screen
      // rest layout) shrinks its own visible sliver by peekIndex*18px —
      // 0px for card 01 but 54px for card 04 — which is exactly why its
      // band came out shorter than the others no matter what --peek-h
      // was set to: the bug was never the svh numbers, it was this
      // unconditional offset leaking into a state it was never meant
      // for. Zeroing it out while peeking (or fully off-screen) makes
      // every card's pre-rise sliver exactly peekH, with nothing left
      // to cancel.
      const effectivePeekIdx = rise === 0 ? peekIndex : 0;
      if (effectivePeekIdx !== lastPeekIdx) {
        lastPeekIdx = effectivePeekIdx;
        el.style.setProperty("--peek-idx", `${effectivePeekIdx}`);
      }
    }

    function onScroll() {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(tick);
    }

    tick();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", tick);
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", tick);
    };
  }, [ref, index, peekIndex]);
}
