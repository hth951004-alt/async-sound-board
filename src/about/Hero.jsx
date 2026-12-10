import { motion } from 'framer-motion'
import { Reveal } from './Reveal'
import { useScrollStep } from './useCardRise'

/**
 * Opening hero — Figma 2025:2957 / nodes 2289:89–91 (title + EN/KR only).
 * Peeking section bands below are StackSection cards, not this layer.
 * EN 2289:91 / KR 2289:90 — exactly 3 nowrap lines each.
 */
export function Hero() {
  const step = useScrollStep()
  const hidden = step >= 1

  return (
    <section
      id="top"
      className={`hero-layer relative flex w-full flex-col${hidden ? ' hero-layer--hidden' : ''}`}
    >
      <div className="band">
        <motion.h1
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1], delay: 0.15 }}
          className="band__el hero-title"
        >
          From Nature To Sound
        </motion.h1>

        <div className="band__el band__el--r copy hero-copy">
          <Reveal delay={0.4} className="en">
            <p className="hero-body-en">
              <span className="line">
                ASYNC is a modular sound object project inspired by Ryuichi Sakamoto.
              </span>
              <span className="line">
                Natural sounds are translated into forms, colors, and textures, allowing
              </span>
              <span className="line">
                users to combine sound chips and create their own soundscapes.
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.5} className="kr">
            <p className="font-kr hero-body-kr">
              <span className="line">
                ASYNC는 류이치 사카모토의 음악에서 영감을 받은 모듈형 사운드 오브제
              </span>
              <span className="line">
                프로젝트입니다. 자연의 소리를 형태와 색상, 질감으로 재해석한 사운드 칩을
              </span>
              <span className="line">
                조합해 자신만의 사운드 풍경을 만들 수 있습니다.
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
