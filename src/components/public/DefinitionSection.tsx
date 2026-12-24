export function DefinitionSection() {
  return (
    <section className="s-def" data-section="definition" id="definition">
      <figure className="s-def__photo s-def__photo--a" data-parallax="-12">
        <img
          alt="Delicious food stick and savoury snacks at Hidden Gem Cafe, Pollachi"
          decoding="async"
          height={901}
          loading="lazy"
          sizes="(max-width: 760px) 50vw, 26vw"
          src="/wp-content/themes/emg-topas/assets/img/photos/pincho-closeup-1080.webp"
          srcSet="/wp-content/themes/emg-topas/assets/img/photos/pincho-closeup-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pincho-closeup-1080.webp 1080w"
          width={720}
        />
      </figure>
      <figure className="s-def__photo s-def__photo--b" data-parallax="16">
        <img
          alt="Freshly toasted savoury sandwiches and food sticks on a slate platter"
          decoding="async"
          height={480}
          loading="lazy"
          sizes="(max-width: 760px) 55vw, 30vw"
          src="/wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-2-1280.webp"
          srcSet="/wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-2-720.webp 720w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-2-1280.webp 1280w, /wp-content/themes/emg-topas/assets/img/photos/pinchos-raclette-2-2048.webp 2048w"
          width={720}
        />
      </figure>
      <article className="stamp-card" data-stamp="">
        <header className="s-def__head">
          <h2 className="s-def__word">THE BROWNIE CORNER</h2>
          <p className="s-def__phon">
            <span>[BROWNIE CORNER]</span> NOUN •{" "}
            <em>LITTLE BATCHES OF HOMEMADE HAPPINESS</em>
          </p>
        </header>
        <p className="s-def__text" data-words="">
          Welcome to our little home-baking corner at Hidden Gem Cafe, where
          brownies take centre stage. From rich, chocolatey bites to delightful
          brownie creations, every treat brings a little sweetness to your day.
          Made with care and a love for baking, our brownies are perfect for
          sharing, celebrating or simply treating yourself.
        </p>
        <p className="s-def__syn">
          <strong>Synonyms : </strong>chocolate cravings, homemade goodness,
          sweet indulgence, brownie happiness.
        </p>
        <p className="s-def__sign">
          <img
            alt="A Little Place. A Lot of Flavour."
            data-sign=""
            decoding="async"
            height={815}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/lettrages/una-mas.webp"
            width={1800}
          />
        </p>
      </article>
    </section>
  );
}
