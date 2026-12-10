import { useEffect, useRef, useState } from "react";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";
import { useRegisterCardVisibility } from "../CardStackContext";
import { focusStackCard, useCardRise, useScrollStep } from "../useCardRise";
import { TriangleOne, TriangleTwo, TriangleThree } from "../TriangleSVG";

// Card 04 shares the exact same .stack-card/.stack-card__bg/.stack-card__inner
// shell as cards 01–03 (see StackSection and useCardRise) — a plain
// absolute layer inside the one shared sticky .cards-stage, staggered
// into place by useCardRise's --rise transform, with the same --peek-idx
// (3) top offset that leaves 01–03's own top strips showing through
// underneath it. A separate, standalone sticky pin for just this card
// cannot keep those strips visible: position:sticky only ever stays
// "stuck" while its OWN containing block still has scroll room left, so
// once .cards-stage-wrap's room for 01–03 is used up, their sticky box is
// permanently released — a later, separate sticky region further down
// the page cannot bring them back. Staying inside this one shared stage
// is what keeps all four bands physically on screen together the whole
// time.
//
// Once risen (index(4) <= step, i.e. scrollY has passed roughly
// ENTRANCE_STEPS * 100vh — see cardStepFromScroll/riseFor), this card
// stays the front layer for a further PIN_STEPS * 100svh of scroll-
// through (.cards-stage-wrap's own height is ENTRANCE_STEPS*100svh +
// PIN_STEPS*100svh — see globals.css), during which its OWN progress
// (0→1 across that range, read straight off window.scrollY — never a
// separate element's rect) drives which of the 3 sub-cards is current.
const ENTRANCE_STEPS = 4;
const PIN_STEPS = 4.2; // 420svh

// Content swaps in discrete steps, not a continuous scroll-scrubbed
// reveal: p<0.20 shows step 0 (Observe), 0.20–0.37 step 1 (Translate),
// 0.37–0.54 step 2 (Compose), and the last 46% (0.54–1.00) holds step 2
// complete before the stage releases — long enough that all three cards
// are clearly visible together before the footer takes over.
const STEP_BOUNDARIES = [0.2, 0.37, 0.54];

// Each card's own line-drawing window, as a [start, end) slice of the
// exact same pin progress p that STEP_BOUNDARIES itself already uses —
// reusing those same boundaries as every window's end, so a triangle
// finishes drawing at the exact instant its card stops being .is-on.
// Card 0 starts a little after p=0 (0.03), not at 0, so there is a brief
// settle beat right as the pin engages before its lines begin.
const DRAW_WINDOWS = [
  [0.03, STEP_BOUNDARIES[0]],
  [STEP_BOUNDARIES[0], STEP_BOUNDARIES[1]],
  [STEP_BOUNDARIES[1], STEP_BOUNDARIES[2]],
];

function clamp01(v) {
  return Math.min(Math.max(v, 0), 1);
}

function stepFromProgress(p) {
  if (p < STEP_BOUNDARIES[0]) return 0;
  if (p < STEP_BOUNDARIES[1]) return 1;
  return 2;
}

// One array entry per Figma line — matches its own rendered wrap at
// this box's own width exactly, instead of leaving the browser to
// auto-wrap it wherever this box's width happens to break it.
const INTRO_COPY = {
  en: [
    "At ASYNC, we believe every sound holds its own possibilities. Through observation, reinterpretation,",
    "and composition, we transform the rhythms of nature into new sensory experiences. Beyond simply",
    "listening, we invite everyone to discover and create their own unique soundscapes.",
  ],
  kr: [
    "ASYNC는 모든 소리가 저마다의 가능성을 지니고 있다고 믿습니다. 관찰과 재해석, 조합의 과정을 통해 자연의 리듬을 새로운",
    "감각적 경험으로 확장합니다. 단순히 듣는 것을 넘어, 누구나 자신만의 소리 풍경을 발견하고 만들어갈 수 있는 경험을 제안합니다.",
  ],
};

const CARD_COPY = [
  {
    label: "Observe",
    // Figma 2442:3651 — two fixed lines
    en: [
      "Transforming the characteristics of",
      "natural sounds into a visual language.",
    ],
    kr: "자연의 소리가 지닌 특성을 시각적 언어로 재해석합니다.",
    posClassName: "values-card-1",
  },
  {
    label: "Translate",
    en: ["Simplifying complex forms into distinctive", "curves and structures."],
    kr: "복잡한 형상을 고유한 곡선과 구조로 단순화합니다.",
    posClassName: "values-card-2 band__el--r",
  },
  {
    label: "Compose",
    en: [
      "Combining individual sounds into a soundscape",
      "that is entirely your own.",
    ],
    kr: "개별의 소리를 모아 자신만의 소리 풍경으로 완성합니다.",
    posClassName: "values-card-3 band__el--r",
  },
];

export function OurValues() {
  const cardRef = useRef(null);
  const markVisible = useRegisterCardVisibility();
  // See StackSection: only the truly front-most card (highest currently-
  // visible index) gets the backdrop-filter, not every card whose peek
  // sliver happens to be on screen.
  // This card's OWN sub-card (Observe/Translate/Compose) index, 0–2 — the
  // protected step-transition state, untouched below. Named distinctly
  // from outerStep (next) so the two can never be confused.
  const [step, setStep] = useState(0);
  // Has card 04 itself risen at all yet? Independent of the sub-card
  // step above — see .band-body in globals.css, which this gates the
  // same way StackSection gates 01–03's own body content.
  const outerStep = useScrollStep();
  const risen = outerStep >= 4;
  // Scroll-step front (same as StackSection) — not IO activeIndex.
  const covered = risen && outerStep > 4;
  const isFront = risen && !covered;
  const peeking = !risen;

  // One ref per sub-card, both read and written imperatively by the
  // scroll tick below (never through React state — this runs every
  // scroll frame, too often to re-render for): stepRefs for the --draw
  // custom property the title/copy opacity read (see globals.css),
  // triangleRefs for querying each card's own .tri-path/.tri-dot
  // elements straight out of the DOM once, on mount.
  const stepRefs = useRef([null, null, null]);
  const triangleRefs = useRef([null, null, null]);
  const triangleDataRef = useRef([]);

  useCardRise(cardRef, 4, 3);

  useEffect(() => {
    const el = cardRef.current;
    if (!el) return;
    const spy = new IntersectionObserver(
      ([entry]) => markVisible(3, entry.isIntersecting),
      { threshold: 0 }
    );
    spy.observe(el);
    return () => spy.disconnect();
  }, [markVisible]);

  useEffect(() => {
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isMobile = window.matchMedia("(max-width: 900px)").matches;
    // Both the pin and the step-by-step swap are skipped outright: the
    // CSS fallback (see globals.css's reduced-motion/900px blocks) lays
    // every step out side by side, fully visible, with no scroll tracking
    // needed at all.
    if (reduceMotion || isMobile) return;

    // Measured once, on mount: each triangle's own path lengths, then
    // every path collapsed to hidden (dasharray = dashoffset = its own
    // length) and every vertex dot hidden — see .tri-path/.tri-dot in
    // globals.css for why the CSS itself never defaults to this hidden
    // state (so a skipped/failed effect still shows complete lines).
    triangleDataRef.current = triangleRefs.current.map((container) => {
      if (!container) return { paths: [], lengths: [], dots: [] };
      const paths = Array.from(
        container.querySelectorAll(".tri-path")
      );
      const dots = Array.from(
        container.querySelectorAll(".tri-dot")
      );
      const lengths = paths.map((path) => path.getTotalLength());
      paths.forEach((path, i) => {
        path.style.strokeDasharray = `${lengths[i]}`;
        path.style.strokeDashoffset = `${lengths[i]}`;
      });
      dots.forEach((dot) => {
        dot.style.opacity = "0";
      });
      return { paths, lengths, dots };
    });

    // Draws (or, scrolling up, un-draws) all three triangles from this
    // one shared p — recomputed fresh every frame, never accumulated,
    // so reversing scroll direction reverses the lines exactly as it
    // reverses everything else driven by p. Runs on every tick
    // regardless of whether the discrete step itself changed, since a
    // line's own progress moves continuously within one step's window.
    function updateTriangles(p) {
      DRAW_WINDOWS.forEach(([start, end], i) => {
        const local = clamp01((p - start) / (end - start));
        stepRefs.current[i]?.style.setProperty("--draw", `${local}`);

        const { paths, lengths, dots } = triangleDataRef.current[i] ?? {
          paths: [],
          lengths: [],
          dots: [],
        };
        const n = paths.length;
        paths.forEach((path, j) => {
          const segStart = j / n;
          const segEnd = (j + 1) / n;
          const pathProgress = clamp01((local - segStart) / (segEnd - segStart));
          path.style.strokeDashoffset = `${lengths[j] * (1 - pathProgress)}`;
        });
        // Vertex dots only ever appear once every one of this
        // triangle's own lines has finished drawing — never before.
        dots.forEach((dot) => {
          dot.style.opacity = local >= 1 ? "1" : "0";
        });
      });
    }

    let ticking = false;
    let lastStep = -1;

    // Reads only — window.scrollY, nothing else — then writes the
    // discrete step only if it actually changed, so re-entering the
    // same step while scrolling doesn't re-trigger its CSS cross-fade;
    // the continuous triangle draw below always updates regardless.
    function tick() {
      ticking = false;
      const vh = window.innerHeight;
      if (vh <= 0) return;
      const p = clamp01(
        (window.scrollY - ENTRANCE_STEPS * vh) / (PIN_STEPS * vh)
      );
      const next = stepFromProgress(p);
      if (next !== lastStep) {
        lastStep = next;
        setStep(next);
      }
      updateTriangles(p);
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

  const triangles = [TriangleOne, TriangleTwo, TriangleThree];

  return (
    <section
      ref={cardRef}
      id="values"
      className={`stack-card${risen ? " stack-card--risen" : ""}${covered ? " stack-card--covered" : ""}${peeking ? " stack-card--peeking" : ""}`}
      style={
        {
          zIndex: 4,
          "--tint": "173,255,143",
          "--rise": "85.5svh",
          // 0, not 3 — see useCardRise's effectivePeekIdx: the 18px
          // "shadow steps" offset only belongs to a card once it has
          // actually risen, never while it's merely peeking.
          "--peek-idx": 0,
        } 
      }
      role={peeking ? "button" : undefined}
      tabIndex={peeking ? 0 : undefined}
      aria-label={peeking ? "Open Our Values" : undefined}
      onClick={peeking ? () => focusStackCard(3) : undefined}
      onKeyDown={
        peeking
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                focusStackCard(3);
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
        <div className="band">
          <SectionHeading
            number="04"
            title="Our Values"
            numberClassName="sec04-num band__el--r"
            titleClassName="sec04-ttl"
          />

          <div className="band-body">
            {/* EN 2442:3654 — independent absolute (not .copy / 72px gap) */}
            <Reveal delay={0.1} y={0} className="band__el sec04-en">
              <p className="band-body-en text-[#111111]">
                {INTRO_COPY.en.map((line) => (
                  <span className="line" key={line}>
                    {line}
                  </span>
                ))}
              </p>
            </Reveal>

            {/* KR 2442:3655 */}
            <Reveal delay={0.15} y={0} className="band__el font-kr sec04-kr">
              <p className="band-body-kr text-[#111111]">
                {INTRO_COPY.kr.map((line) => (
                  <span className="line" key={line}>
                    {line}
                  </span>
                ))}
              </p>
            </Reveal>

            <div className="band__el sec04-caption">
              <p className="band-caption">Three stages of creation</p>
            </div>

            {CARD_COPY.map((copy, i) => {
              const Triangle = triangles[i];
              return (
                <div
                  key={copy.label}
                  ref={(el) => {
                    stepRefs.current[i] = el;
                  }}
                  className={`band__el step ${copy.posClassName}${step === i ? " is-on" : ""}`}
                >
                  <h3 className="band__el step__title card-heading font-medium text-[#202020]">
                    {copy.label}
                  </h3>
                  <div
                    ref={(el) => {
                      triangleRefs.current[i] = el;
                    }}
                    className="band__el step__triangle"
                  >
                    <Triangle className="fig" />
                  </div>
                  <div className="band__el step__copy">
                    <p className="band-en text-[#111111]">
                      {copy.en.map((line) => (
                        <span className="line" key={line}>
                          {line}
                        </span>
                      ))}
                    </p>
                    <p className="font-kr band-kr text-[#111111]">
                      {copy.kr}
                    </p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
