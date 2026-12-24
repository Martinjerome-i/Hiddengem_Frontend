const BUILD_STEPS = [
  {
    num: "01",
    name: "Fresh Ingredients",
    desc: "Crisp, quality ingredients picked every day.",
  },
  {
    num: "02",
    name: "Savoury Delights",
    desc: "Crunchy food sticks & toasted sandwiches.",
  },
  {
    num: "03",
    name: "Artisanal Scoops",
    desc: "Slow-churned Italian scoops with pure flavour.",
  },
  {
    num: "04",
    name: "Signature Milkshakes",
    desc: "Blended thick, smooth, and topped with delight.",
  },
  {
    num: "05",
    name: "Pure Happiness!",
    desc: "Served fresh. Made with love. Enjoy!",
  },
];

export function BuildSection() {
  return (
    <section className="s-build edge-wave" data-section="build" id="pincho">
      <div className="s-build__pin" data-build-pin="">
        <div
          aria-hidden="true"
          className="gl-view s-build__view"
          data-view="build"
        >
          <img
            alt=""
            className="gl-fallback"
            decoding="async"
            height={1187}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/illu/pinchos-1.webp"
            width={1600}
          />
        </div>
        <div className="s-build__intro">
          <p className="s-build__kicker">
            Fruit Stick Ice Cream · Savoury Bites
          </p>
          <h2 className="s-build__title" data-split-chars="">
            Made to make
            <br />
            you smile.
          </h2>
        </div>
        <ol className="s-build__steps">
          {BUILD_STEPS.map((step, idx) => (
            <li key={step.num} className="s-build__step" data-step={idx}>
              <span className="s-build__num">{step.num}</span>
              <span className="s-build__name">{step.name}</span>
              <span className="s-build__desc">{step.desc}</span>
            </li>
          ))}
        </ol>
        <div className="s-build__result" data-build-result="">
          <img
            alt="Fruit Stick Ice Cream"
            decoding="async"
            height={97}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/titres/le-suisse.svg"
            width={363}
          />
          <p>
            Freshly prepared on skewers and plates.
            <br />
            Perfect for quick bites and sharing.
          </p>
        </div>
        <div className="s-build__twist" data-build-twist="">
          <p className="s-build__twist-k">Crafted Fresh to Order</p>
          <img
            alt="Fruit Stick Ice Cream"
            decoding="async"
            height={104}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/titres/la-suissesse.svg"
            width={432}
          />
          <p>
            Paired with cool drinks,
            <br />
            served with warm smiles.
          </p>
        </div>
        <div aria-hidden="true" className="s-build__progress">
          <span data-build-bar="" />
        </div>
      </div>
    </section>
  );
}
