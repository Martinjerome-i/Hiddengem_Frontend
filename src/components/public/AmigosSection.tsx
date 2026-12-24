export function AmigosSection() {
  return (
    <section className="s-amigos edge-wave" data-section="amigos" id="amigos">
      <header className="s-amigos__head">
        <p className="s-amigos__k">Good Food. Great Moments.</p>
        <h2 className="s-amigos__title">
          <img
            alt="A Little Place. A Lot of Flavour."
            data-sign=""
            decoding="async"
            height={658}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/lettrages/un-poco.webp"
            width={1800}
          />
        </h2>
      </header>
      <div className="duo" data-duo="">
        <div className="duo__frame">
          <div className="duo__photo" data-duo-photo="">
            <img
              alt="Friends enjoying delicious cafe treats at Hidden Gem Cafe, Pollachi"
              decoding="async"
              height={405}
              loading="lazy"
              sizes="(max-width: 760px) 92vw, 70vw"
              src="/wp-content/themes/emg-topas/assets/img/photos/amigos-1-1280.webp"
              srcSet="/wp-content/themes/emg-topas/assets/img/photos/amigos-1-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/amigos-1-1280.webp 1280w"
              width={720}
            />
          </div>
          <div className="duo__illu" data-duo-illu="">
            <div className="duo__illu-in" data-duo-in="">
              <img
                alt=""
                decoding="async"
                height={940}
                loading="eager"
                src="/wp-content/themes/emg-topas/assets/img/illu/amigos-3.svg"
                width={1672}
              />
            </div>
          </div>
          <span aria-hidden="true" className="duo__line" data-duo-line="" />
        </div>
        <p className="duo__caption">
          <span>Crafted with passion</span>
          <span>Enjoyed at Hidden Gem</span>
        </p>
      </div>
      <div className="s-amigos__pola">
        <figure className="pola pola--a" data-parallax="-10">
          <img
            alt="Friends sharing refreshing milkshakes and savoury bites"
            decoding="async"
            height={405}
            loading="lazy"
            sizes="(max-width: 760px) 70vw, 32vw"
            src="/wp-content/themes/emg-topas/assets/img/photos/amigos-2-1280.webp"
            srcSet="/wp-content/themes/emg-topas/assets/img/photos/amigos-2-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/amigos-2-1280.webp 1280w"
            width={720}
          />
          <figcaption>Cheers!</figcaption>
        </figure>
        <div className="s-amigos__illu" data-parallax="6">
          <svg aria-hidden="true" data-draw-reveal="" viewBox="0 0 1600 742">
            <defs>
              <mask
                height="742"
                id="amigos-brush"
                maskUnits="userSpaceOnUse"
                width="1600"
                x="0"
                y="0"
              >
                <path
                  d="M -80 60 L 1680 110 L -80 230 L 1680 290 L -80 410 L 1680 470 L -80 590 L 1680 650 L -80 770 L 1680 800"
                  data-brush=""
                  fill="none"
                  stroke="#fff"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="210"
                />
              </mask>
            </defs>
            <image
              height="742"
              href="/wp-content/themes/emg-topas/assets/img/illu/amigos-2.webp"
              mask="url(#amigos-brush)"
              width="1600"
            />
          </svg>
        </div>
      </div>
      <p className="s-amigos__how">
        <span>
          <b>1</b> Choose your favourites
        </span>
        <span>
          <b>2</b> Freshly made to order
        </span>
        <span>
          <b>3</b> Share the happiness <em>(or keep it all!)</em>
        </span>
      </p>
    </section>
  );
}
