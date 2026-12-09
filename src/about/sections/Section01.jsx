import { FillImage } from "../FillImage";
import { StackSection } from "../StackSection";
import { SectionHeading } from "../SectionHeading";
import { Reveal } from "../Reveal";
import { Parallax } from "../Parallax";

// Portrait runs left:64.1% top:20.8% width:33.4% height:79.2% — all the
// way to the section's own bottom edge, the longest element in the
// section (see globals.css's .sec01-portrait). Name/body sit to its
// left, but both numerically cross the portrait's own 64.1% left edge
// at their right edge (71.1%/67.2%) — the deliberate overlap the spec
// calls for; z-index (2 on the text, 1 on the portrait, both in
// globals.css) keeps the text on top of the image, not the other way
// round.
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

        {/* Everything but the header — hidden outright (see .band-body in
            globals.css) until this card has actually risen, so the first
            screen's peeking band can only ever show "01 / Inspired by",
            never this photo or paragraph underneath it. */}
        <div className="band-body">
          <Parallax range={28} className="band__el sec01-bucket relative overflow-hidden">
            <FillImage
              src="/assets/image-1980.webp"
              alt="자연의 사운드 오브제"
              className="object-cover"
            />
          </Parallax>

          <Parallax range={40} className="band__el band__el--r sec01-portrait relative overflow-hidden">
            <FillImage
              src="/assets/image-697.webp"
              alt="Ryuichi Sakamoto"
              className="object-cover"
              priority
            />
          </Parallax>

          <Reveal delay={0.1} className="band__el sec01-name">
            <h3 className="name-heading font-medium text-[#111111]">
              Ryuichi Sakamoto.
            </h3>
          </Reveal>

          {/* EN and KR are two INDEPENDENT blocks here, not one shared
              .copy column — Figma starts them at two different left
              edges and top offsets (KR sits further right AND lower
              than EN), not stacked flush under each other. */}
          <Reveal delay={0.15} className="band__el sec01-en">
            <p className="band-body-en text-[#111111]">
              <span className="line">
                Ryuichi Sakamoto was a Japanese composer and artist who explored electronic and classical
              </span>
              <span className="line">
                music, drawing inspiration from nature and everyday life. Fascinated by the irregular rhythms
              </span>
              <span className="line">
                of wind, rain, and waves, he moved beyond conventional musical structures. Through field
              </span>
              <span className="line">
                recordings, he transformed natural sounds into new forms of musical expression.
              </span>
            </p>
          </Reveal>

          <Reveal delay={0.2} className="band__el font-kr sec01-kr">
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
