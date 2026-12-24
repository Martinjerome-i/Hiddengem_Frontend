import vmapData from "@/data/vmap-data.json";
import { MailIconSvg, VisitPinSvg, VisitSteamSvg } from "./BrandSvgs";

export function VisitSection() {
  return (
    <section className="s-visit edge-wave" data-section="visit" id="acces">
      <div aria-hidden="true" className="s-visit__marquee">
        <div className="s-visit__marquee-track" data-visit-marquee="">
          <span>
            Pollachi · Tamil Nadu · <em>Find Us!</em> ·{" "}
          </span>
          <span>
            Pollachi · Tamil Nadu · <em>Find Us!</em> ·{" "}
          </span>
          <span>
            Pollachi · Tamil Nadu · <em>Find Us!</em> ·{" "}
          </span>
        </div>
      </div>
      <div className="s-visit__grid">
        <div className="s-visit__col">
          <header className="s-visit__head">
            <p className="s-visit__k">Find Your Way to</p>
            <h2 className="s-visit__title" data-jelly="" data-split-chars="">
              Hidden Gem
              <br />
              Cafe
            </h2>
          </header>
          <address className="s-visit__address">
            <VisitPinSvg className="s-visit__picto" idPrefix="addr" />
            <span>Pollachi</span>
            <span>Tamil Nadu, India</span>
          </address>
          <div className="s-visit__live">
            <div
              className="countdown countdown--inline is-live"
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
          <div className="s-visit__actions">
            <a
              className="btn btn--creme"
              data-cursor-text="¡Vamos!"
              data-magnetic=""
              href="https://www.google.com/maps/search/?api=1&query=Hidden+Gem+Cafe+Pollachi+Tamil+Nadu"
              rel="noopener noreferrer"
              target="_blank"
            >
              <VisitPinSvg className="btn__icon" idPrefix="btnpin" />
              <span>Get Directions</span>
            </a>
            <a
              className="btn btn--line"
              data-cursor-text="Email"
              data-magnetic=""
              href="mailto:hello@hiddengemcafe.com"
            >
              <MailIconSvg className="btn__icon" />
              <span>hello@hiddengemcafe.com</span>
            </a>
            <a
              className="btn btn--line"
              data-cursor-text="¡Síguenos!"
              data-magnetic=""
              href="https://www.instagram.com/hiddengemcafe/"
              rel="noopener noreferrer"
              target="_blank"
            >
              <span>@hiddengemcafe</span>
            </a>
          </div>
          <ul aria-label="Cafe amenities" className="s-visit__pictos">
            <li>
              <span>Cozy Seating</span>
            </li>
            <li>
              <span>Fresh Scoops &amp; Sips</span>
            </li>
            <li>
              <span>Sweet &amp; Savoury</span>
            </li>
            <li>
              <span>Dine-in &amp; Takeaway</span>
            </li>
          </ul>
        </div>
        <div className="s-visit__mapwrap">
          <figure
            aria-label="Map of Pollachi : Hidden Gem Cafe, Pollachi, Tamil Nadu"
            className="vmap"
            data-map=""
            data-vmap=""
          >
            <div className="vmap__frame">
              <img
                alt=""
                className="vmap__sat"
                decoding="async"
                height={1120}
                loading="lazy"
                src="/wp-content/themes/emg-topas/assets/img/map/vicques-sat.webp"
                width={1600}
              />
              <span aria-hidden="true" className="vmap__tint" />
              <canvas
                aria-hidden="true"
                className="vmap__lines"
                data-vmap-canvas=""
              />
              <span
                className="vmap__bar"
                data-d="0"
                style={{ left: "48%", top: "62.86%" }}
              >
                <span aria-hidden="true" className="vmap__ripple" />
                <span
                  aria-hidden="true"
                  className="vmap__ripple vmap__ripple--2"
                />
                <span aria-hidden="true" className="vmap__pin">
                  H
                </span>
                <span className="vmap__aqui">
                  Here! <small>Hidden Gem Cafe</small>
                </span>
              </span>
              <span
                className="vmap__poi vmap__poi--eglise"
                data-d="66"
                style={{ left: "51.92%", top: "64.67%" }}
              >
                Town Centre
              </span>
              <span
                className="vmap__poi vmap__poi--salle-atrium"
                data-d="102"
                style={{ left: "42.56%", top: "67.59%" }}
              >
                Main Road
              </span>
              <span
                className="vmap__poi vmap__poi--ecole-primaire"
                data-d="147"
                style={{ left: "54.77%", top: "53.95%" }}
              >
                Green Park
              </span>
              <span
                className="vmap__poi vmap__poi--volg"
                data-d="288"
                style={{ left: "64.46%", top: "52.54%" }}
              >
                Central Market
              </span>
              <span
                className="vmap__poi vmap__poi--college"
                data-d="468"
                style={{ left: "49.09%", top: "21.08%" }}
              >
                College Road
              </span>
              <span
                className="vmap__poi vmap__poi--observatoire"
                data-d="819"
                style={{ left: "85.14%", top: "12.57%" }}
              >
                Viewpoint
              </span>
            </div>
            <figcaption className="vmap__credit">
              Plan © OpenStreetMap contributors
            </figcaption>
          </figure>
          <script
            id="vmap-data"
            type="application/json"
            dangerouslySetInnerHTML={{ __html: JSON.stringify(vmapData) }}
          />
          <figure aria-hidden="true" className="s-visit__illu">
            <svg className="visit-ring" viewBox="0 0 200 200">
              <defs>
                <path
                  d="M100,100 m-80,0 a80,80 0 1,1 160,0 a80,80 0 1,1 -160,0"
                  id="visit-ring-p"
                />
              </defs>
              <text>
                <textPath href="#visit-ring-p">
                  CRAFTED WITH PASSION · HIDDEN GEM CAFE ·
                </textPath>
              </text>
            </svg>
            <div className="visit-dish">
              <VisitSteamSvg className="visit-steam" />
              <img
                alt=""
                className="visit-dish__img"
                decoding="async"
                height={1046}
                loading="lazy"
                src="/wp-content/themes/emg-topas/assets/img/illu/cazuela.svg"
                width={1447}
              />
            </div>
          </figure>
        </div>
      </div>
    </section>
  );
}
