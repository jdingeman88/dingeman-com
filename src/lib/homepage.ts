import homepage from "../../content/homepage.json";

export type HomepageLink = {
  name: string;
  blurb: string;
  href: string;
  group: string;
};

export type HomepageContent = {
  brand: string;
  tagline: string;
  heroSupport: string;
  about: { title: string; body: string };
  story: {
    kicker: string;
    title: string;
    body: string;
    quote: string;
    quoteBy: string;
    frontPage: { src: string; alt: string; caption: string };
    video: { src: string; poster: string; title: string; href: string };
    links: HomepageLink[];
  };
  tigervault: {
    kicker: string;
    title: string;
    body: string;
    note: string;
    href: string;
    cta: string;
  };
  resourcesTitle: string;
  resourcesIntro: string;
  resources: HomepageLink[];
  footerNote: string;
};

export function getHomepageContent(): HomepageContent {
  return homepage as HomepageContent;
}
