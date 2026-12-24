import { ArrowTopRightSvg, OvalBadgeSvg } from "./BrandSvgs";

export function Topbar() {
  return (
    <header className="topbar" data-topbar="">
      <a
        aria-label="Hidden Gem Cafe — Back to top"
        className="topbar__logo"
        data-magnetic=""
        href="#top"
      >
        <OvalBadgeSvg />
      </a>
      <a
        className="topbar__link"
        data-cursor-text="Visit"
        data-magnetic=""
        href="#acces"
      >
        <span>Hidden Gem Cafe</span>
        <ArrowTopRightSvg />
      </a>
    </header>
  );
}
