import { motion } from "framer-motion";
import { Reveal } from "./Reveal";
import { useScrollStep } from "./useCardRise";

// The base layer of .cards-stage — always at rest, z-index 0 (see
// globals.css: .hero-layer). Content lives inside the top ~40% of the
// screen on purpose (the Figma measurement this came from puts the
// whole hero content block at 428/1080 = 39.7% tall); the rest of this
// box is intentionally empty — that space is where cards 01–04's own
// peeking bands already sit, painted over it by z-index, not drawn by
// Hero at all.
//
// .band (the same absolute-positioned coordinate plane every other
// section uses — see globals.css) fills the full hero-layer box, and
// every percentage below (top/left/width) is measured against that
// full box, not the 39.7% content height — that 39.7% figure is just
// descriptive of how tall the title+paragraph block happens to end up.
// The title starts at left:2.3%, the intro paragraphs at left:66.6% —
// each its own literal Figma position, not flex auto-margins.
export function Hero() {
  // Hidden outright (not just covered by z-index) once card 01 has risen
  // — the one layer that previously had no hide mechanism at all, which
  // is exactly how its own title/paragraphs could ghost through card 01.
  const step = useScrollStep();
  const hidden = step >= 1;

  return (
    <section
      id="top"
      className={`hero-layer relative flex w-full flex-col${hidden ? " hero-layer--hidden" : ""}`}
    >
      <div className="band">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="band__el hero-title font-medium leading-tight"
        >
          From Nature To Sound
        </motion.h1>

        <div className="band__el band__el--r copy hero-copy">
          <Reveal delay={0.4} className="en">
            <p className="band-body-en text-[#868686]">
              <span className="line">
                ASYNC is a modular sound object project inspired by Ryuichi Sakamoto. Natural
              </span>
              <span className="line">
                sounds are translated into forms, colors, and textures.
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.5} className="kr">
            <p className="font-kr band-body-kr text-[#868686]">
              <span className="line">
                ASYNC는 류이치 사카모토의 음악에서 영감을 받은 모듈형 사운드 오브제 프로젝트입니다.
              </span>
              <span className="line">
                자연의 소리를 형태와 색상, 질감으로 재해석합니다.
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  );
}
