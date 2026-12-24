import { LogoMainSvg, PinchoIconSvg } from "./BrandSvgs";

const LOADING_MESSAGES = [
  "Slow-churning artisanal ice cream…",
  "Crispy food sticks are on the grill…",
  "Crafting thick, signature milkshakes…",
  "Freshly grilling toasted sandwiches & Maggi…",
  "Blending refreshing smoothies & cold drinks…",
  "Setting the table at Hidden Gem Cafe, Pollachi…",
  "Someone just tasted the scoops. Irresistible!",
  "Cold brews & beverages chilled to perfection…",
  "A little place. A lot of flavour. Getting ready…",
  "Your table is ready. Welcome to Hidden Gem!",
];

export function IntroPreloader() {
  return (
    <div aria-hidden="true" className="intro" data-intro="">
      <div className="intro__panels">
        <span style={{ "--c": "var(--rouge)" } as React.CSSProperties} />
        <span style={{ "--c": "var(--orange-rouge)" } as React.CSSProperties} />
        <span style={{ "--c": "var(--orange)" } as React.CSSProperties} />
        <span style={{ "--c": "var(--jaune)" } as React.CSSProperties} />
        <span style={{ "--c": "var(--bleu)" } as React.CSSProperties} />
      </div>
      <div className="intro__logo">
        <LogoMainSvg className="intro__svg" />
      </div>
      <div className="intro__wait">
        <span className="intro__pincho">
          <PinchoIconSvg idPrefix="intro" />
        </span>
        <ul
          className="intro__msgs"
          style={{ "--n": 10 } as React.CSSProperties}
        >
          {LOADING_MESSAGES.map((msg, idx) => (
            <li key={idx} style={{ "--i": idx } as React.CSSProperties}>
              {msg}
            </li>
          ))}
        </ul>
        <span className="intro__bar">
          <i data-intro-bar="" />
        </span>
      </div>
      <p className="intro__done" data-intro-done="">
        Welcome to Hidden Gem Cafe!
      </p>
      <p className="intro__word">Welcome!</p>
    </div>
  );
}
