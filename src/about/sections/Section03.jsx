import { FillImage } from "../FillImage";
import { useEffect, useRef } from "react";
import { StackSection } from "../StackSection";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";
import { Parallax } from "../Parallax";
import { useScrollStep } from "../useCardRise";

// Each item's own literal left%/top% on the recording image's own box,
// distributed around the headphones rather than clustered near the mic
// — a mix of squares (border-radius 0) and circles (50%), sized
// individually (16–22px) instead of one uniform 22px square. 1–2, 3–4
// and 7–8 are deliberately close enough to overlap at their corners —
// not spaced further apart. Ordered as given (not nearest-first) — the
// --i stagger below still reads fine as a loose radiating burst since
// every square now shares one single center start point instead of a
// mic-side anchor.
const SQUARES = [
  { shape: "square", left: 43.2, top: 31.2, size: 20, color: "#3BC9B8" },
  { shape: "square", left: 45.6, top: 35.1, size: 18, color: "#3B82F6" },
  { shape: "circle", left: 30.9, top: 42.7, size: 16, color: "#F472B6" },
  { shape: "square", left: 28.4, top: 47.4, size: 20, color: "#2563EB" },
  { shape: "square", left: 60.6, top: 43.1, size: 22, color: "#86D94A" },
  { shape: "square", left: 33.4, top: 61.2, size: 22, color: "#F59E0B" },
  { shape: "circle", left: 70.1, top: 69.2, size: 16, color: "#38BDF8" },
  { shape: "square", left: 70.0, top: 72.9, size: 22, color: "#FACC15" },
  { shape: "square", left: 38.3, top: 79.0, size: 22, color: "#2563EB" },
  { shape: "circle", left: 58.1, top: 88.1, size: 18, color: "#F97316" },
];

const MAGNET_RADIUS = 80;
const MAGNET_STRENGTH = 12;

export function Section03() {
  const recordingRef = useRef(null);
  const dotRefs = useRef([]);
  // Card 03 is the front card exactly when step === 3: riseFor makes
  // every card with index <= step sit at rise:0 (fully in place, not
  // translated) for good, so 01/02/03 are all simultaneously "in
  // place" once step reaches 3 — card 03 is the one actually on top
  // only because nothing with a higher z-index (04, which needs
  // step === 4) has risen yet. This is why useActiveCardIndex() (an
  // IntersectionObserver over each card's OUTER section box, which
  // never moves — only its __inner/__bg descendants translate) could
  // never work here: that outer box is geometrically the full
  // .cards-stage viewport for every card, always, for the whole
  // 820svh scroll-through, so every card reads as "visible"
  // simultaneously and the squares' .is-active never toggled off —
  // exactly why they never appeared. step itself already encodes the
  // real front card with no observer needed.
  const step = useScrollStep();
  const isActive = step === 3;

  useEffect(() => {
    const container = recordingRef.current;
    if (!container) return;

    function resetDots() {
      dotRefs.current.forEach((dot) => {
        dot?.style.setProperty("--px", "0px");
        dot?.style.setProperty("--py", "0px");
      });
    }

    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    const isTouch = window.matchMedia(
      "(hover: none), (pointer: coarse)"
    ).matches;

    // Not the front card, or no fine pointer / motion is off: no
    // listener at all (not even attached) — the scatter still shows
    // via the plain CSS burst above, just with no magnetic nudge.
    if (!isActive || reduceMotion || isTouch) {
      resetDots();
      return;
    }

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

    // One requestAnimationFrame tick per batch of mousemove events,
    // not one computation per event — and only ever reads/writes
    // transform via a CSS custom property, never left/top.
    function apply() {
      rafId = 0;
      const rect = container.getBoundingClientRect();
      const mx = lastX - rect.left;
      const my = lastY - rect.top;
      dotRefs.current.forEach((dot) => {
        if (!dot) return;
        const cx = dot.offsetLeft + dot.offsetWidth / 2;
        const cy = dot.offsetTop + dot.offsetHeight / 2;
        const dx = cx - mx;
        const dy = cy - my;
        const d = Math.hypot(dx, dy);
        if (d < MAGNET_RADIUS && d > 0.01) {
          const push = (1 - d / MAGNET_RADIUS) * MAGNET_STRENGTH;
          dot.style.setProperty("--px", `${(dx / d) * push}px`);
          dot.style.setProperty("--py", `${(dy / d) * push}px`);
        } else {
          dot.style.setProperty("--px", "0px");
          dot.style.setProperty("--py", "0px");
        }
      });
    }

    function onMove(e) {
      lastX = e.clientX;
      lastY = e.clientY;
      if (!rafId) rafId = requestAnimationFrame(apply);
    }

    container.addEventListener("mousemove", onMove);
    container.addEventListener("mouseleave", resetDots);
    return () => {
      container.removeEventListener("mousemove", onMove);
      container.removeEventListener("mouseleave", resetDots);
      if (rafId) cancelAnimationFrame(rafId);
      resetDots();
    };
  }, [isActive]);

  return (
    <StackSection id="soundscape" index={2} tint="255,201,139">
      <div className="band">
        <SectionHeading
          number="03"
          title="Soundscape"
          numberClassName="sec03-num"
          titleClassName="sec03-ttl band__el--r"
        />

        <div className="band-body">
          <div className="band__el copy sec03-copy">
            <Reveal className="en">
              <p className="band-body-en text-[#111111]">
                <span className="line">
                  We explore the sounds and movements of nature, observing the forms and
                </span>
                <span className="line">
                  textures of waves, leaves, stones, and reeds. By simplifying their shapes into
                </span>
                <span className="line">
                  distinctive curves, structures, and patterns, we create a visual language for
                </span>
                <span className="line">
                  each sound. Together, they form a new soundscape.
                </span>
              </p>
            </Reveal>

            <Reveal delay={0.05} className="kr">
              <p className="font-kr band-body-kr text-[#111111]">
                <span className="line">
                  우리는 자연에서 발견되는 소리와 움직임에 주목합니다. 파도, 나뭇잎, 돌, 갈대와 같은 자연물의
                </span>
                <span className="line">
                  고유한 형태와 질감을 관찰하고, 복잡한 형상을 단순화하여 특징적인 곡선과 구조, 반복적인
                </span>
                <span className="line">
                  패턴을 추출합니다. 이를 바탕으로 각각의 소리를 상징하는 시각적 언어를 구축합니다.
                </span>
                <span className="line">
                  서로 다른 자연의 소리는 하나로 어우러져 새로운 소리 풍경을 만들어냅니다.
                </span>
              </p>
            </Reveal>
          </div>

          <div
            ref={recordingRef}
            className={`band__el band__el--r sec03-recording relative overflow-hidden${
              isActive ? " is-active" : ""
            }`}
          >
            <Parallax range={36} className="relative h-full w-full overflow-hidden">
              <FillImage
                src="/assets/image-1996.webp"
                alt="자연 속 사운드 레코딩"
                className="object-cover"
              />
            </Parallax>

            <div className="sec03-squares" aria-hidden="true">
              {SQUARES.map((sq, i) => (
                <div
                  key={i}
                  className="sec03-square"
                  style={
                    {
                      "--fx": `${sq.left}%`,
                      "--fy": `${sq.top}%`,
                      "--i": i,
                      width: `${sq.size}px`,
                      height: `${sq.size}px`,
                    } 
                  }
                >
                  <div
                    ref={(el) => {
                      dotRefs.current[i] = el;
                    }}
                    className="sec03-square__dot"
                    style={
                      {
                        "--sq-color": sq.color,
                        "--sq-radius": sq.shape === "circle" ? "50%" : "0",
                      } 
                    }
                  />
                </div>
              ))}
            </div>
          </div>

          <div className="band__el sec03-water relative overflow-hidden">
            <Parallax range={24} className="relative h-full w-full overflow-hidden">
              <FillImage
                src="/assets/rectangle-326.webp"
                alt="숲의 질감"
                className="object-cover"
              />
            </Parallax>
          </div>

          <Reveal delay={0.15} className="band__el band__el--r sec03-quote">
            <p className="band-quote leading-snug font-light text-[#5b5a57]">
              Embrace the pleasant moods found in nature&apos;s performance,
              <br />
              expand the sounds of everyday life into new forms of expression
            </p>
          </Reveal>
        </div>
      </div>
    </StackSection>
  );
}
