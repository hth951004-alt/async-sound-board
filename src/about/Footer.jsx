import { Reveal } from "./Reveal";

// 71.9svh tall (.band--footer — see globals.css), its own coordinate
// plane: every left/top below is a literal Figma percentage measured
// against that 71.9svh height, same absolute-positioning system every
// other section uses.
export function Footer() {
  return (
    <footer
      id="contact"
      className="snap-footer relative z-50 mx-auto w-full max-w-[1600px] bg-[#fafafa]"
    >
      <div className="band band--footer text-sm text-[#111111]">
        <Reveal className="band__el footer-brand">
          <p className="font-medium">Sound Object Project</p>
          <p>MODULAR SOUND SYSTEM</p>
        </Reveal>

        <Reveal delay={0.1} className="band__el footer-contact-title">
          <p className="font-medium">Based in Seoul, KR</p>
        </Reveal>

        <Reveal delay={0.12} className="band__el footer-contact-links">
          {/* Four plain, continuous lines — no gap between the Email pair
              and the Insta pair (see .footer-contact-links in globals.css,
              which gives every line here the same line-height and nothing
              else). */}
          <span>Email</span>
          <a href="mailto:hello@async.studio">hello@async.studio</a>
          <span>Insta</span>
          <a href="https://instagram.com/async.sound" target="_blank" rel="noopener noreferrer">
            @async.sound
          </a>
        </Reveal>

        <Reveal delay={0.2} className="band__el band__el--r footer-p1">
          <p className="footer-body">
            <span className="line">
              ASYNC is a modular sound object project that explores the relationship between
            </span>
            <span className="line">
              nature, sound, and interaction. Natural sounds are translated into forms, colors,
            </span>
            <span className="line">
              and textures, allowing each sound chip to carry its own rhythm and character.
            </span>
          </p>
        </Reveal>

        <Reveal delay={0.25} className="band__el band__el--r footer-p2">
          <p className="footer-body">
            <span className="line">
              Through selecting and combining different sounds, ASYNC creates
            </span>
            <span className="line">
              new soundscapes and expands the way sound can be experienced.
            </span>
          </p>
        </Reveal>

        <span className="band__el band__el--r footer-sq-blue" style={{ background: "#3da3f6" }} aria-hidden="true" />
        <span
          className="band__el band__el--r footer-sq-pink rounded-full"
          style={{ background: "#ed3d86" }}
          aria-hidden="true"
        />

        {/* One flex row, not two independently left/right-positioned
            headings — "Get in Touch" sizes to its own natural content
            width (never wraps, never gets clipped by a box narrower
            than its own rendered text at a wide viewport) and "©26"
            is genuinely right-anchored, growing left into free space
            instead of overflowing a fixed-width box positioned from
            the left. See .footer-bottom in globals.css. */}
        <div className="band__el footer-bottom">
          <Reveal delay={0.1}>
            <h2 className="giant-heading font-light text-[#111111]">Get in Touch</h2>
          </Reveal>

          <Reveal delay={0.15}>
            <h2 className="giant-heading font-light text-[#111111]">©26</h2>
          </Reveal>
        </div>

        <svg
          className="band__el footer-tri-yellow"
          viewBox="0 0 22 18"
          aria-hidden="true"
        >
          <polygon points="11,18 0,0 22,0" fill="#f3d13a" />
        </svg>
        <span className="band__el band__el--r footer-sq-green" aria-hidden="true" />
      </div>
    </footer>
  );
}
