import { HoursPictoSvg, HoursSignSvg } from "./BrandSvgs";

export function HoursSection() {
  return (
    <section className="s-hours edge-wave" data-section="hours" id="horaires">
      <div aria-hidden="true" className="s-hours__disc" />
      <div
        aria-hidden="true"
        className="gl-view s-hours__view"
        data-view="drinks"
      >
        <div className="gl-fallback s-hours__hands">
          <img
            alt=""
            decoding="async"
            height={1159}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/mains/biere-creme.svg"
            width={398}
          />
          <img
            alt=""
            decoding="async"
            height={1100}
            loading="lazy"
            src="/wp-content/themes/emg-topas/assets/img/mains/vin-creme.svg"
            width={563}
          />
        </div>
      </div>
      <header className="s-hours__head">
        <HoursPictoSvg className="s-hours__picto" />
        <p className="s-hours__k">Fresh bites &amp; cool sips</p>
        <h2 className="s-hours__title" data-split-chars="">
          Opening Hours
        </h2>
      </header>
      <dl className="hours">
        <div className="hours__row" data-days="1,2,3,4,5" data-hours-row="">
          <dt className="hours__days">MON – FRI</dt>
          <dd className="hours__time">
            11:00 AM <span className="sr-only">to</span>
            <span aria-hidden="true"> → </span>10:00 PM
          </dd>
          <span className="hours__today">Today!</span>
        </div>
        <div className="hours__row" data-days="6,7" data-hours-row="">
          <dt className="hours__days">SAT &amp; SUN</dt>
          <dd className="hours__time">
            11:00 AM <span className="sr-only">to</span>
            <span aria-hidden="true"> → </span>10:30 PM
          </dd>
          <span className="hours__today">Today!</span>
        </div>
      </dl>
      <p className="s-hours__sign">
        <span className="sr-only">Taste the happiness</span>
        <HoursSignSvg data-sign="" />
      </p>
    </section>
  );
}
