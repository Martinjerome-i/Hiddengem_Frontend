import { LogoMainSvg, PinchoIconSvg } from "./BrandSvgs";

export function HeroSection() {
  return (
    <section className="s-hero" data-section="hero" id="top">
      <div aria-hidden="true" className="s-hero__bg">
        <img
          alt=""
          className="s-hero__motif"
          decoding="async"
          height={1370}
          loading="eager"
          src="/wp-content/themes/emg-topas/assets/img/fonds/motif-typo-4x5-rouge.svg"
          width={1104}
        />
      </div>
      <h1 className="s-hero__title">
        <span className="sr-only">
          Hidden Gem Cafe — Artisanal Scoops &amp; Savoury Delights in Pollachi
        </span>
        <LogoMainSvg className="s-hero__logo" data-hero-logo="" />
      </h1>
      <div aria-hidden="true" className="gl-view s-hero__view" data-view="hero">
        <img
          alt=""
          className="gl-fallback"
          decoding="async"
          height={1161}
          loading="eager"
          src="/wp-content/themes/emg-topas/assets/img/illu/pinchos-2.webp"
          width={1600}
        />
      </div>
      <div className="s-hero__foot" style={{ justifyContent: "flex-end" }}>
        <div
          className="countdown countdown--hero is-live"
          data-countdown=""
          data-summary="OPEN DAILY · 11:00 AM TO 10:00 PM"
        >
          <p className="countdown__label" data-cd-label="">
            OPEN DAILY · 11:00 AM TO 10:00 PM
          </p>
          <p aria-hidden="true" className="countdown__clock">
            <span>
              <b data-cd="d">00</b>
              <i>days</i>
            </span>
            <span>
              <b data-cd="h">00</b>
              <i>hrs</i>
            </span>
            <span>
              <b data-cd="m">00</b>
              <i>min</i>
            </span>
            <span>
              <b data-cd="s">00</b>
              <i>sec</i>
            </span>
          </p>
          <p className="countdown__open">
            <span data-open-k="">Welcome!</span>
            <span data-open-text="">Open Today · Pollachi</span>
          </p>
        </div>
      </div>
      <div aria-hidden="true" className="stamp s-hero__stamp">
        <svg viewBox="0 0 200 200">
          <defs>
            <path
              d="M100,100 m-78,0 a78,78 0 1,1 156,0 a78,78 0 1,1 -156,0"
              id="stamp-circle"
            />
          </defs>
          <text>
            <textPath href="#stamp-circle">
              HIDDEN GEM CAFE · POLLACHI · EXPLORE OUR MENU · GOOD FOOD ·
            </textPath>
          </text>
        </svg>
        <PinchoIconSvg className="stamp__icon" idPrefix="stamp" />
      </div>
      <a
        aria-label="Explore Our Menu"
        className="s-hero__scroll"
        data-cursor-text="¡Vamos!"
        href="#definition"
      >
        <span>Explore Our Menu</span>
        <i aria-hidden="true" />
      </a>
    </section>
  );
}
