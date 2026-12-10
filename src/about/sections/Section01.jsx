import { FillImage } from "../FillImage";
import { FillVideo } from "../FillVideo";
import { StackSection } from "../StackSection";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";

// Figma 2430:3537 — landscape x=43.92, portrait x=1217.91, name bridge.
// EN + KR are independent absolute boxes (not a flush .copy column) so
// body overlaps landscape into the gap toward portrait.
// Media + copy reveal on card rise (same fade/rise system). Text keeps
// y={0} so sec01 layout positions stay fixed.
export function Section01() {
  return (
    <StackSection id="about" index={0} tint="157,243,255">
      <div className="band">
        <SectionHeading
          number="01"
          title="Inspired by"
          numberClassName="sec01-num"
          titleClassName="sec01-ttl band__el--r"
        />

        <div className="band-body">
          <Reveal
            onCardRise
            delay={0.05}
            y={28}
            duration={0.95}
            className="band__el sec01-bucket relative overflow-hidden"
          >
            <FillVideo
              src="/assets/sec01-rain.mp4"
              aria-label="자연의 사운드 오브제"
              className="object-cover"
              cropScale={1.28}
            />
          </Reveal>

          <Reveal
            onCardRise
            delay={0.14}
            y={32}
            duration={1}
            className="band__el band__el--r sec01-portrait relative overflow-hidden"
          >
            <FillImage
              src="/assets/image-697.webp"
              alt="Ryuichi Sakamoto"
              className="object-cover"
              priority
            />
          </Reveal>

          <Reveal onCardRise delay={0.1} y={0} className="band__el sec01-name">
            <h3 className="name-heading font-medium text-[#111111]">
              Ryuichi Sakamoto.
            </h3>
          </Reveal>

          {/* EN 2430:3546 — independent left/top/width, overlaps photos */}
          <Reveal onCardRise delay={0.15} y={0} className="band__el sec01-en">
            <p className="band-body-en text-[#111111]">
              Ryuichi Sakamoto was a Japanese composer and artist who explored
              electronic and classical music, drawing inspiration from nature and
              everyday life. Fascinated by the irregular rhythms of wind, rain, and
              waves, he moved beyond conventional musical structures. Through field
              recordings, he transformed natural sounds into new forms of musical
              expression.
            </p>
          </Reveal>

          {/* KR 2430:3547 — further right + lower than EN; fixed line breaks */}
          <Reveal onCardRise delay={0.2} y={0} className="band__el font-kr sec01-kr">
            <p className="band-body-kr text-[#111111]">
              <span className="line">
                류이치 사카모토는 전자음악과 클래식의 경계를 넘나들며, 자연과 일상의 소리에서 새로운 음악적 가능성을
              </span>
              <span className="line">
                발견한 일본의 작곡가이자 예술가입니다. 그는 바람과 비, 파도처럼 불규칙하게 흐르는 자연의 리듬에
              </span>
              <span className="line">
                주목하며, 인위적인 규칙과 평균율에서 벗어난 음악을 추구했습니다. 또한 오랫동안 필드 레코딩을 통해
              </span>
              <span className="line">
                빗소리와 숲속의 환경음 등을 수집하며, 자연의 소리를 음악적 표현으로 확장했습니다.
              </span>
            </p>
          </Reveal>
        </div>
      </div>
    </StackSection>
  );
}
