import homepage from "../../content/homepage.json";

export type HomepageResource = {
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
  tigervault: {
    title: string;
    body: string;
    href: string;
    cta: string;
  };
  resourcesTitle: string;
  resourcesIntro: string;
  resources: HomepageResource[];
  footerNote: string;
};

export function getHomepageContent(): HomepageContent {
  return homepage as HomepageContent;
}
