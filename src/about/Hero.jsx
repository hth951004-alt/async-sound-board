import { motion } from 'framer-motion'
import { Reveal } from './Reveal'
import { useScrollStep } from './useCardRise'

/**
 * Opening hero — Figma 2025:2957 / nodes 2289:89–91 (title + EN/KR only).
 * Peeking section bands below are StackSection cards, not this layer.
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
              ASYNC is a modular sound object project inspired by Ryuichi Sakamoto.
              Natural sounds are translated into forms, colors, and textures, allowing
              users to combine sound chips and create their own soundscapes.
            </p>
          </Reveal>

          <Reveal delay={0.5} className="kr">
            <p className="font-kr hero-body-kr">
              ASYNC는 류이치 사카모토의 음악에서 영감을 받은 모듈형 사운드 오브제
              프로젝트입니다. 자연의 소리를 형태와 색상, 질감으로 재해석한 사운드 칩을
              조합해 자신만의 사운드 풍경을 만들 수 있습니다.
            </p>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
