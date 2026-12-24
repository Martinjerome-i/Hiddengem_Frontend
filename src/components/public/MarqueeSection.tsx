import {
  MarqueeDrinksSvg,
  MarqueeSandwichSvg,
  MarqueeShakeSvg,
  PinchoIconSvg,
} from "./BrandSvgs";

function MarqueeGroupA({
  idPrefix,
  ariaHidden,
}: {
  idPrefix: string;
  ariaHidden?: boolean;
}) {
  return (
    <div aria-hidden={ariaHidden} className="marquee__group">
      <span className="marquee__word">Fruit Stick Ice Cream</span>
      <PinchoIconSvg className="marquee__icon" idPrefix={idPrefix} />
      <span className="marquee__word">Smoothies &amp; Cold Drinks</span>
      <MarqueeDrinksSvg className="marquee__icon" idPrefix={idPrefix} />
      <span className="marquee__word">Sandwiches &amp; Maggi</span>
      <MarqueeSandwichSvg className="marquee__icon" idPrefix={idPrefix} />
      <span className="marquee__word marquee__word--alt">
        Signature Milkshakes
      </span>
      <MarqueeShakeSvg className="marquee__icon" idPrefix={idPrefix} />
    </div>
  );
}

function MarqueeGroupB() {
  return (
    <div className="marquee__group">
      <span className="marquee__word">A Little Place</span>
      <span className="marquee__star">✱</span>
      <span className="marquee__word">A Lot of Flavour</span>
      <span className="marquee__star">✱</span>
      <span className="marquee__word">Your Everyday Cafe Escape</span>
      <span className="marquee__star">✱</span>
    </div>
  );
}

export function MarqueeSection() {
  return (
    <section
      aria-label="Fruit Stick Ice Cream, Smoothies & Cold Drinks, Sandwiches & Maggi, Signature Milkshakes"
      className="s-marquee"
    >
      <div className="marquee marquee--a" data-marquee="1">
        <div className="marquee__track">
          <MarqueeGroupA idPrefix="mq1" />
          <MarqueeGroupA ariaHidden idPrefix="mq2" />
        </div>
      </div>
      <div aria-hidden="true" className="marquee marquee--b" data-marquee="-1">
        <div className="marquee__track">
          <MarqueeGroupB />
          <MarqueeGroupB />
        </div>
      </div>
    </section>
  );
}
