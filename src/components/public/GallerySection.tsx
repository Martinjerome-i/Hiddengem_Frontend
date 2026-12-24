const GALLERY_CARDS = [
  {
    num: "01",
    low: false,
    img: "/wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2048.webp 2048w",
    alt: "Fruit Stick Ice Cream - Artisanal scoops and savory skewers",
    titleImg: "/wp-content/themes/emg-topas/assets/img/titres/le-chalutier.webp",
    titleAlt: "Fruit Stick Ice Cream",
    titleW: 1200,
    titleH: 278,
  },
  {
    num: "02",
    low: true,
    img: "/wp-content/themes/emg-topas/assets/img/photos/cazuela-chorizo-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/cazuela-chorizo-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-chorizo-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-chorizo-2048.webp 2048w",
    alt: "Delicious savoury hot treats and freshly prepared snacks",
  },
  {
    num: "03",
    low: false,
    img: "/wp-content/themes/emg-topas/assets/img/photos/cazuela-crevettes-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/cazuela-crevettes-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-crevettes-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-crevettes-2048.webp 2048w",
    alt: "Smoothies & Cold Drinks - Refreshing beverages and fruit coolers",
    titleImg: "/wp-content/themes/emg-topas/assets/img/titres/la-chalutiere.webp",
    titleAlt: "Smoothies & Cold Drinks",
    titleW: 1200,
    titleH: 294,
  },
  {
    num: "04",
    low: true,
    img: "/wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-2-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-2-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-2-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-2-2048.webp 2048w",
    alt: "Savoury bites and freshly seasoned snacks",
  },
  {
    num: "05",
    low: false,
    img: "/wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-1-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-1-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-1-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-1-2048.webp 2048w",
    alt: "Sandwiches & Maggi - Warm grilled sandwiches and comfort bowls",
    titleImg: "/wp-content/themes/emg-topas/assets/img/titres/le-suisse.webp",
    titleAlt: "Sandwiches & Maggi",
    titleW: 1200,
    titleH: 320,
  },
  {
    num: "06",
    low: true,
    img: "/wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-crevettes-2-2048.webp 2048w",
    alt: "Fruit Stick Ice Cream - Artisanal scoops and savory skewers",
  },
  {
    num: "07",
    low: false,
    img: "/wp-content/themes/emg-topas/assets/img/photos/cazuela-thon-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/cazuela-thon-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-thon-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/cazuela-thon-2048.webp 2048w",
    alt: "Signature Milkshakes - Thick, creamy milkshakes topped with delights",
    titleImg: "/wp-content/themes/emg-topas/assets/img/titres/la-pecheuse.webp",
    titleAlt: "Signature Milkshakes",
    titleW: 1200,
    titleH: 314,
  },
  {
    num: "08",
    low: true,
    img: "/wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-3-1280.webp",
    srcSet:
      "/wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-3-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-3-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-poulet-3-2048.webp 2048w",
    alt: "Assorted snacks and cafe treats ready to enjoy",
  },
];

export function GallerySection() {
  return (
    <section className="s-gallery" data-section="gallery" id="photos">
      <div className="s-gallery__pin" data-gallery-pin="">
        <p aria-hidden="true" className="s-gallery__giant" data-gallery-giant="">
          <span>A Taste</span> of Flavour
        </p>
        <header className="s-gallery__head">
          <p className="s-gallery__kicker">
            Delicious treats at Hidden Gem Cafe
          </p>
          <h2 className="s-gallery__title" data-split-chars="">
            A Taste of
            <br />
            Hidden Gem.
          </h2>
        </header>
        <div className="s-gallery__track" data-gallery-track="">
          {GALLERY_CARDS.map((card) => (
            <figure
              key={card.num}
              className={card.low ? "card card--low" : "card"}
              data-card=""
            >
              <div className="card__media">
                <img
                  alt={card.alt}
                  data-card-img=""
                  decoding="async"
                  height={480}
                  loading="lazy"
                  sizes="(max-width: 760px) 70vw, 30vw"
                  src={card.img}
                  srcSet={card.srcSet}
                  width={720}
                />
              </div>
              {card.titleImg ? (
                <figcaption className="card__title">
                  <img
                    alt={card.titleAlt || ""}
                    decoding="async"
                    height={card.titleH}
                    loading="lazy"
                    src={card.titleImg}
                    width={card.titleW}
                  />
                </figcaption>
              ) : null}
              <span aria-hidden="true" className="card__num">
                {card.num}
              </span>
            </figure>
          ))}
          <div className="card card--end">
            <p>Explore Our Menu</p>
            <span>Delicious treats await you in Pollachi.</span>
          </div>
        </div>
      </div>
    </section>
  );
}
