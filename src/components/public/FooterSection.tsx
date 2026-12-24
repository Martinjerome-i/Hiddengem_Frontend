import {
  ArrowTopRightSvg,
  CreditEmediasSvg,
  CreditPiqoSvg,
  OvalBadgeSvg,
} from "./BrandSvgs";

export function FooterSection() {
  return (
    <footer className="s-end edge-wave" data-section="end">
      <div
        aria-hidden="true"
        className="gl-view s-end__view"
        data-view="rain"
      />
      <a
        className="s-end__bar"
        data-cursor-text="Top"
        data-magnetic=""
        href="#top"
      >
        <span className="s-end__bar-k">
          Discover Your Little Escape at Hidden Gem Cafe, Pollachi.
        </span>
        <span className="s-end__bar-url">
          hiddengemcafe.com <ArrowTopRightSvg />
        </span>
      </a>
      <p className="s-end__trad">Your Everyday Cafe Escape in Pollachi.</p>
      <p aria-label="Hidden Gem" className="s-end__big" data-end-big="">
        <span aria-hidden="true">HIDDEN GEM</span>
      </p>
      <div className="s-end__meta">
        <OvalBadgeSvg
          aria-label="Hidden Gem Cafe — Pollachi"
          className="s-end__logo"
          role="img"
        />
        <p className="s-end__links">
          <a
            href="https://www.instagram.com/hiddengemcafe/"
            rel="noopener noreferrer"
            target="_blank"
          >
            @hiddengemcafe
          </a>
          <a href="#acces">Pollachi · Tamil Nadu</a>
          <a href="#top">Privacy Policy</a>
          <span>© 2026 Hidden Gem Cafe. All Rights Reserved.</span>
        </p>
        <div className="s-end__credits">
          <a
            className="credit"
            data-credit="piqo"
            data-cursor-text="¡Arte!"
            href="https://www.piqo.ch"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span aria-hidden="true" className="credit__toque">
              <CreditPiqoSvg idPrefix="piqo" />
            </span>
            <span className="credit__line">
              <span className="credit__fr">
                Crafted with passion for <strong>Hidden Gem Cafe</strong>
              </span>
              <span aria-hidden="true" className="credit__es">
                Handcrafted for cafe lovers, <strong>with joy</strong>
              </span>
            </span>
            <span aria-hidden="true" className="credit__ole">
              Pure Joy!
            </span>
            <span
              aria-live="polite"
              className="credit__bubble"
              data-credit-bubble=""
              role="status"
            />
          </a>
          <a
            className="credit"
            data-credit="emedias"
            data-cursor-text="¡Olé!"
            href="https://www.e-medias.ch"
            rel="noopener noreferrer"
            target="_blank"
          >
            <span aria-hidden="true" className="credit__toque">
              <CreditEmediasSvg idPrefix="emedias" />
            </span>
            <span className="credit__line">
              <span className="credit__fr">
                Web experience for <strong>Hidden Gem Cafe</strong>
              </span>
              <span aria-hidden="true" className="credit__es">
                Created with taste, <strong>always fresh</strong>
              </span>
            </span>
            <span aria-hidden="true" className="credit__ole">
              Delicious!
            </span>
            <span
              aria-live="polite"
              className="credit__bubble"
              data-credit-bubble=""
              role="status"
            />
          </a>
        </div>
        <p className="s-end__hint" data-rain-hint="">
          Psst… interact with the 3D treats!
        </p>
      </div>
    </footer>
  );
}
