import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./public-overrides.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#B21236",
};

export const metadata: Metadata = {
  metadataBase: new URL("https://gem.luvvite.shop"),
  title: "Hidden Gem Cafe — Pollachi | Artisanal Scoops & Savoury Delights",
  description:
    "Welcome to Hidden Gem Cafe, Pollachi. Artisanal scoops, Fruit Stick Ice Cream, refreshing smoothies, sandwiches, maggi and signature milkshakes.",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-video-preview": -1,
      "max-image-preview": "large",
    },
  },
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "5IH8ROe7u-vO5pLnhFhxMse32tx5-F0qIkAUap4LnGI",
  },
  openGraph: {
    locale: "en_IN",
    type: "website",
    title: "Hidden Gem Cafe — Pollachi",
    description:
      "A Little Place. A Lot of Flavour. Visit Hidden Gem Cafe in Pollachi for slow-churned scoops, Fruit Stick Ice Cream, smoothies, sandwiches and signature milkshakes.",
    url: "/",
    siteName: "Hidden Gem Cafe",
    images: [
      {
        url: "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
        secureUrl: "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
        width: 1280,
        height: 853,
        alt: "Hidden Gem Cafe",
        type: "image/webp",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Hidden Gem Cafe — Pollachi",
    description:
      "A Little Place. A Lot of Flavour. Discover your everyday cafe escape at Hidden Gem Cafe, Pollachi.",
    images: ["/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp"],
  },
  icons: {
    icon: [
      {
        url: "/wp-content/themes/emg-topas/assets/img/favicon/favicon.ico",
        sizes: "any",
      },
      {
        url: "/wp-content/themes/emg-topas/assets/img/favicon/favicon-32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        url: "/wp-content/themes/emg-topas/assets/img/favicon/favicon-192.png",
        sizes: "192x192",
        type: "image/png",
      },
    ],
    apple: [
      {
        url: "/wp-content/themes/emg-topas/assets/img/favicon/favicon-180.png",
      },
    ],
  },
};

const IMPORT_MAP = {
  imports: {
    "emg-topas/gl/stage":
      "/wp-content/themes/emg-topas/assets/js/gl/stage.js?ver=1791912773",
    three:
      "/wp-content/themes/emg-topas/assets/vendor/three/three.module.min.js?ver=0.186.1",
    "three/addons/environments/RoomEnvironment.js":
      "/wp-content/themes/emg-topas/assets/vendor/three/addons/RoomEnvironment.js?ver=0.186.1",
    "emg-topas/gl/food":
      "/wp-content/themes/emg-topas/assets/js/gl/food.js?ver=1791912773",
    "emg-topas/gl/scenes":
      "/wp-content/themes/emg-topas/assets/js/gl/scenes.js?ver=1791912773",
    "three/addons/geometries/RoundedBoxGeometry.js":
      "/wp-content/themes/emg-topas/assets/vendor/three/addons/RoundedBoxGeometry.js?ver=0.186.1",
    "three/addons/utils/BufferGeometryUtils.js":
      "/wp-content/themes/emg-topas/assets/vendor/three/addons/BufferGeometryUtils.js?ver=0.186.1",
    "emg-topas/gl/noise":
      "/wp-content/themes/emg-topas/assets/js/gl/noise.js?ver=1791912773",
    "emg-topas/gl/textures":
      "/wp-content/themes/emg-topas/assets/js/gl/textures.js?ver=1791912773",
    "emg-topas/gl/dishes":
      "/wp-content/themes/emg-topas/assets/js/gl/dishes.js?ver=1791912773",
  },
};

const SCHEMA_JSON_LD = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": ["BarOrPub", "Organization"],
      "@id": "/#organization",
      name: "Hidden Gem Cafe",
      url: "https://hiddengemcafe.com",
      openingHours: ["Mo,Tu,We,Th,Fr,Sa,Su 09:00-17:00"],
    },
    {
      "@type": "WebSite",
      "@id": "/#website",
      url: "https://hiddengemcafe.com",
      name: "Hidden Gem Cafe",
      alternateName: "Hidden Gem Cafe",
      publisher: { "@id": "/#organization" },
      inLanguage: "en-IN",
      potentialAction: {
        "@type": "SearchAction",
        target: "/?s={search_term_string}",
        "query-input": "required name=search_term_string",
      },
    },
    {
      "@type": "ImageObject",
      "@id": "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
      url: "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
      width: "1280",
      height: "853",
      inLanguage: "en-IN",
    },
    {
      "@type": "WebPage",
      "@id": "/#webpage",
      url: "/",
      name: "Hidden Gem Cafe — Pollachi | Artisanal Scoops & Savoury Delights",
      datePublished: "2026-10-08T16:48:43+00:00",
      dateModified: "2026-10-08T16:48:43+00:00",
      about: { "@id": "/#organization" },
      isPartOf: { "@id": "/#website" },
      primaryImageOfPage: {
        "@id": "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
      },
      inLanguage: "en-IN",
    },
    {
      "@type": "Person",
      "@id": "/author/admin/",
      name: "admin",
      url: "/author/admin/",
      sameAs: ["http://hiddengemcafe.com"],
      worksFor: { "@id": "/#organization" },
    },
    {
      "@type": "Article",
      headline:
        "Hidden Gem Cafe — Pollachi | Artisanal Scoops & Savoury Delights",
      datePublished: "2026-10-08T16:48:43+00:00",
      dateModified: "2026-10-08T16:48:43+00:00",
      author: { "@id": "/author/admin/" },
      publisher: { "@id": "/#organization" },
      description:
        "Welcome to Hidden Gem Cafe, Pollachi. Artisanal scoops, Fruit Stick Ice Cream, refreshing smoothies, sandwiches, maggi and signature milkshakes.",
      name: "Hidden Gem Cafe — Pollachi",
      "@id": "/#richSnippet",
      isPartOf: { "@id": "/#webpage" },
      image: {
        "@id": "/wp-content/uploads/2026/10/pinchos-poulet-3-1280.webp",
      },
      inLanguage: "en-IN",
      mainEntityOfPage: { "@id": "/#webpage" },
    },
  ],
};

export default function PublicLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <link
        as="font"
        crossOrigin="anonymous"
        href="/wp-content/themes/emg-topas/assets/fonts/archivo-var-latin.woff2"
        rel="preload"
        type="font/woff2"
      />
      <link
        as="font"
        crossOrigin="anonymous"
        href="/wp-content/themes/emg-topas/assets/fonts/SourceSans3-Regular.woff2"
        rel="preload"
        type="font/woff2"
      />
      <link
        href="/wp-content/themes/emg-topas/assets/css/main.css?ver=1791912773"
        id="emg-topas-css"
        media="all"
        rel="stylesheet"
      />
      <link
        href="/wp-content/themes/emg-topas/assets/css/ordering.css?ver=1"
        id="emg-topas-ordering-css"
        media="all"
        rel="stylesheet"
      />
      <script
        className="rank-math-schema"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(SCHEMA_JSON_LD) }}
        type="application/ld+json"
      />
      <script
        dangerouslySetInnerHTML={{ __html: JSON.stringify(IMPORT_MAP) }}
        id="wp-importmap"
        type="importmap"
      />
      <Script id="gtm-init" strategy="afterInteractive">
        {`(function(w,d,s,l,i){w[l]=w[l]||[];w[l].push({'gtm.start':new Date().getTime(),event:'gtm.js'});var f=d.getElementsByTagName(s)[0],j=d.createElement(s),dl=l!='dataLayer'?'&l='+l:'';j.async=true;j.src='https://www.googletagmanager.com/gtm.js?id='+i+dl;f.parentNode.insertBefore(j,f);})(window,document,'script','dataLayer','GTM-K839M893');`}
      </Script>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-88CX705Q4H"
        strategy="afterInteractive"
      />
      <Script id="ga4-primary" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('consent','default',{'ad_storage':'denied','ad_user_data':'denied','ad_personalization':'denied','analytics_storage':'granted','wait_for_update':500});gtag('js',new Date());gtag('config','G-88CX705Q4H');`}
      </Script>
      <Script
        src="https://www.googletagmanager.com/gtag/js?id=G-1BCXKDTKWY"
        strategy="afterInteractive"
      />
      <Script id="ga4-secondary" strategy="afterInteractive">
        {`window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','G-1BCXKDTKWY',{});`}
      </Script>
      {children}
    </>
  );
}
