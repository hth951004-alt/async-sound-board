import { Reveal } from "./Reveal";

// Each section's number/title sit at their own literal Figma left/right +
// top (see globals.css's sec0N-num/sec0N-ttl) instead of a shared flex
// box — numberClassName/titleClassName carry that position, band__el
// supplies position:absolute, band-heading the shared 6.98vw font size.
// band__head wraps the pair as display:contents by default, so while a
// card is risen (active) the number/title keep resolving their own
// position:absolute left/right/top exactly as if this wrapper weren't
// there. Only while the card is still peeking (pre-rise) does CSS turn
// it into a real flex box the height of one peeking band, vertically
// centering both children regardless of which section's own top% they
// carry — see .band__head in globals.css.
export function SectionHeading({
  number,
  title,
  numberClassName,
  titleClassName,
}) {
  return (
    <div className="band__head">
      <Reveal
        delay={0}
        className={`band__el band-heading font-light text-[#111111] ${numberClassName}`}
      >
        {number}
      </Reveal>
      <Reveal
        delay={0.1}
        className={`band__el band-heading font-light text-[#111111] ${titleClassName}`}
      >
        {title}
      </Reveal>
    </div>
  );
}
