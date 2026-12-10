import { FillImage } from "../FillImage";
import { useEffect, useRef } from "react";
import { StackSection } from "../StackSection";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";
import { useScrollStep } from "../useCardRise";

// Figma 2430:3537 / 2440:3603–3612 — 22px markers on image 1996
// (970, 378.13, 906×497.36). left%/top% = square CENTER on that box
// (CSS translate(-50%,-50%)). Circles = Figma rounded; rest square.
const SQUARES = [
  { shape: "square", left: 44.197, top: 32.66, size: 22, color: "#34fba1" }, // 3607
  { shape: "square", left: 46.625, top: 37.084, size: 22, color: "#7a99ff" }, // 3610
  { shape: "circle", left: 31.678, top: 43.366, size: 22, color: "#ff79c5" }, // 3609
  { shape: "square", left: 60.3, top: 43.856, size: 22, color: "#46facb" }, // 3608
  { shape: "square", left: 29.249, top: 47.789, size: 22, color: "#3bc7fa" }, // 3606
  { shape: "square", left: 34.106, top: 61.042, size: 22, color: "#ffac12" }, // 3611
  { shape: "circle", left: 69.316, top: 69.326, size: 22, color: "#36cdff" }, // 3603
  { shape: "square", left: 69.316, top: 73.75, size: 22, color: "#ecfe7f" }, // 3612
  { shape: "square", left: 38.815, top: 78.173, size: 22, color: "#7a99ff" }, // 3605
  { shape: "circle", left: 57.872, top: 86.867, size: 22, color: "#ffac12" }, // 3604
];

const MAGNET_RADIUS = 80;
const MAGNET_STRENGTH = 12;

export function Section03() {
  const recordingRef = useRef(null);
  const dotRefs = useRef([]);
  // Card 03 is the front card exactly when step === 3.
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

    if (!isActive || reduceMotion || isTouch) {
      resetDots();
      return;
    }

    let rafId = 0;
    let lastX = 0;
    let lastY = 0;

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
          {/* EN — manual breaks match about-card-03-breaks-target */}
          <Reveal onCardRise delay={0.1} y={0} className="band__el sec03-en">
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

          {/* KR — manual breaks match about-card-03-breaks-target */}
          <Reveal onCardRise delay={0.15} y={0} className="band__el font-kr sec03-kr">
            <p className="band-body-kr text-[#111111]">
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

          <div
            ref={recordingRef}
            className={`band__el band__el--r sec03-recording relative overflow-hidden${
              isActive ? " is-active" : ""
            }`}
          >
            <Reveal
              onCardRise
              delay={0.06}
              y={28}
              duration={0.95}
              className="relative h-full w-full overflow-hidden"
            >
              <FillImage
                src="/assets/image-1996.webp"
                alt="자연 속 사운드 레코딩"
                className="object-cover"
              />
            </Reveal>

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

          <Reveal
            onCardRise
            delay={0.12}
            y={26}
            duration={0.9}
            className="band__el sec03-water relative overflow-hidden"
          >
            <FillImage
              src="/assets/rectangle-326.webp"
              alt="숲의 질감"
              className="object-cover"
            />
          </Reveal>

          <Reveal onCardRise delay={0.2} y={0} className="band__el band__el--r sec03-quote">
            <p className="band-quote font-light text-[#5b5a57]">
              <span className="line">
                Embrace the pleasant moods found in nature&apos;s performance,
              </span>
              <span className="line">
                expand the sounds of everyday life into new forms of expression
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </StackSection>
  );
}
