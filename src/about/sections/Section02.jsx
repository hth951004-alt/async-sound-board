import { FillImage } from "../FillImage";
import { FillVideo } from "../FillVideo";
import { StackSection } from "../StackSection";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";

// Figma 2430:3537 (Natural Rhythms) — whale left; wave + leaf top-right;
// EN/KR independent absolute boxes (KR further left than EN).
export function Section02() {
  return (
    <StackSection id="rhythms" index={1} tint="255,196,231">
      <div className="band">
        <SectionHeading
          number="02"
          title="Natural Rhythms"
          numberClassName="sec02-num band__el--r"
          titleClassName="sec02-ttl"
        />

        <div className="band-body">
          <Reveal
            onCardRise
            delay={0.05}
            y={28}
            duration={0.95}
            className="band__el sec02-whale relative overflow-hidden"
          >
            <FillVideo
              src="/images/sec02-whale.mp4"
              aria-label="바다와 고래, 눈 덮인 산"
              className="object-cover"
              cropScale={1.28}
            />
          </Reveal>

          {/* Figma crop: source wider than box; right edge flush */}
          <Reveal
            onCardRise
            delay={0.12}
            y={24}
            duration={0.9}
            className="band__el band__el--r sec02-wave relative overflow-hidden"
          >
            <FillImage
              src="/images/sec02-wave.png"
              alt="파도"
              className="object-cover"
              style={{ objectPosition: "100% 50%" }}
            />
          </Reveal>

          <Reveal
            onCardRise
            delay={0.18}
            y={26}
            duration={0.95}
            className="band__el band__el--r sec02-leaf relative overflow-hidden"
          >
            <FillImage
              src="/images/sec02-leaf.png"
              alt="연잎"
              className="object-cover"
              style={{ objectPosition: "50% 40%" }}
            />
          </Reveal>

          <Reveal onCardRise delay={0.15} y={0} className="band__el sec02-en">
            <p className="band-body-en text-[#111111]">
              Ryuichi Sakamoto&rsquo;s 2017 album <em>async</em> explores the idea
              that sounds can coexist in harmony without following conventional
              musical rules, revealing beauty in randomness and irregularity.
              Inspired by this philosophy, ASYNC was created to offer a new way of
              experiencing nature. It transforms the unique rhythms and flows of
              reeds, waves, and birdsong into independent sound modules that can be
              freely combined to create new soundscapes.
            </p>
          </Reveal>

          <Reveal onCardRise delay={0.2} y={0} className="band__el font-kr sec02-kr">
            <p className="band-body-kr text-[#111111]">
              <span className="line">
                류이치 사카모토가 2017년 발표한 앨범 《async》는 모든 소리가 반드시 정해진 음악적 규칙을 따를 필요는 없다는
              </span>
              <span className="line">
                관점을 담고 있습니다. 서로 다른 소리들이 하나의 질서로 통합되지 않아도 조화를 이룰 수 있으며, 우연성과 불규칙성
              </span>
              <span className="line">
                또한 새로운 아름다움이 될 수 있다는 것입니다. 이러한 관점에서 영감을 받은 사운드 모듈 오브제 ‘ASYNC’는 자연의
              </span>
              <span className="line">
                소리를 새로운 방식으로 경험하고자 탄생했습니다. 바람에 흔들리는 갈대, 잔잔한 파도, 숲속의 새소리처럼 자연이 지닌
              </span>
              <span className="line">
                고유한 리듬과 흐름에 주목하고, 각각의 소리를 독립적인 모듈로 재해석하여 자유롭게 조합할 수 있도록 했습니다.
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </StackSection>
  );
}
