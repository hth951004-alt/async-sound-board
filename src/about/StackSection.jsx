import { forwardRef, useEffect, useRef } from "react";
import { CardRisenProvider, useRegisterCardVisibility } from "./CardStackContext";
import { focusStackCard, useCardRise, useScrollStep } from "./useCardRise";

function setRef(ref, node) {
  if (!ref) return;
  if (typeof ref === "function") ref(node);
  else ref.current = node;
}

// A plain absolute layer inside the shared .cards-stage box (see
// globals.css) — not individually sticky. Every card shares the exact
// same screen position from the first frame, stacked purely by z-index,
// which is what lets all four peeking bands already be in place at
// scrollY=0 with no separate preview DOM: this IS the card, just
// translated down via --rise (useCardRise) until its turn comes.
export const StackSection = forwardRef(
  function StackSection({ children, tint, id, index }, forwardedRef) {
    const cardRef = useRef(null);
    const markVisible = useRegisterCardVisibility();
    const step = useScrollStep();
    // Has this card risen (fully, at least once)? Until then, its body
    // (everything but the number/title header) stays visibility:hidden —
    // see .band-body in globals.css — so the first screen's peeking bands
    // can never show a stray image or paragraph no matter how the
    // backgrounds layer, only ever the header itself.
    const risen = step >= index + 1;
    // Front glass from scroll step (not IntersectionObserver): every card
    // is inset:0 in the sticky stage, so IO always saw all four and only
    // card 04 got __bg--visible / frost. step > index+1 ⇒ a later card
    // covers this one; risen && !covered ⇒ this band is the front frost.
    const covered = risen && step > index + 1;
    const isFront = risen && !covered;
    const peeking = !risen;

    useCardRise(cardRef, index + 1, index);

    useEffect(() => {
      const el = cardRef.current;
      if (!el) return;
      const spy = new IntersectionObserver(
        ([entry]) => markVisible(index, entry.isIntersecting),
        { threshold: 0 }
      );
      spy.observe(el);
      return () => spy.disconnect();
    }, [index, markVisible]);

    function expandToFull() {
      focusStackCard(index);
    }

    return (
      <section
        ref={(node) => {
          cardRef.current = node;
          setRef(forwardedRef, node);
        }}
        id={id}
        className={`stack-card${index === 0 ? " stack-card--first" : ""}${risen ? " stack-card--risen" : ""}${covered ? " stack-card--covered" : ""}${peeking ? " stack-card--peeking" : ""}`}
        style={
          {
            zIndex: index + 1,
            "--tint": tint,
            "--rise": `${42 + index * 14.5}svh`,
            // 0, not index — matches useCardRise's own pre-rise default
            // (see its effectivePeekIdx) so there's no flash of the
            // wrong, shrunk-sliver value before that effect's first
            // tick corrects it on mount.
            "--peek-idx": 0,
          } 
        }
        role={peeking ? "button" : undefined}
        tabIndex={peeking ? 0 : undefined}
        aria-label={peeking ? `Open section ${index + 1}` : undefined}
        onClick={peeking ? expandToFull : undefined}
        onKeyDown={
          peeking
            ? (e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  expandToFull();
                }
              }
            : undefined
        }
      >
        <div
          className={`stack-card__bg${isFront ? " stack-card__bg--visible" : ""}`}
          aria-hidden="true"
        />
        <div className="stack-card__inner">
          <CardRisenProvider risen={risen}>{children}</CardRisenProvider>
        </div>
      </section>
    );
  }
);
