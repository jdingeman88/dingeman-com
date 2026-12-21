import { getHomepageContent } from "@/lib/homepage";
import styles from "./page.module.css";

export default function Home() {
  const content = getHomepageContent();

  return (
    <div className={styles.shell}>
      <div className={styles.atmosphere} aria-hidden="true" />

      <header className={styles.hero}>
        <p className={styles.brand}>{content.brand}</p>
        <h1 className={styles.tagline}>{content.tagline}</h1>
        <p className={styles.support}>{content.heroSupport}</p>
        <div className={styles.ctaRow}>
          <a
            className={styles.ctaPrimary}
            href={content.tigervault.href}
            rel="noopener noreferrer"
          >
            {content.tigervault.cta}
          </a>
          <a className={styles.ctaSecondary} href="#resources">
            Browse resources
          </a>
        </div>
      </header>

      <main>
        <section className={styles.section} aria-labelledby="about-title">
          <div className={styles.sectionInner}>
            <p className={styles.kicker}>About</p>
            <h2 id="about-title" className={styles.sectionTitle}>
              {content.about.title}
            </h2>
            <p className={styles.sectionBody}>{content.about.body}</p>

            <div className={styles.feature}>
              <h3 className={styles.featureTitle}>{content.tigervault.title}</h3>
              <p className={styles.featureBody}>{content.tigervault.body}</p>
              <div className={styles.ctaRow}>
                <a
                  className={styles.ctaPrimary}
                  href={content.tigervault.href}
                  rel="noopener noreferrer"
                >
                  {content.tigervault.cta}
                </a>
              </div>
            </div>
          </div>
        </section>

        <section
          id="resources"
          className={styles.section}
          aria-labelledby="resources-title"
        >
          <div className={styles.sectionInner}>
            <p className={styles.kicker}>Hobby toolkit</p>
            <h2 id="resources-title" className={styles.sectionTitle}>
              {content.resourcesTitle}
            </h2>
            <p className={styles.sectionBody}>{content.resourcesIntro}</p>

            <div className={styles.resourceGrid}>
              {content.resources.map((resource) => (
                <a
                  key={resource.href}
                  className={styles.resource}
                  href={resource.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.resourceGroup}>{resource.group}</span>
                  <span>
                    <span className={styles.resourceName}>{resource.name}</span>
                    <span className={styles.resourceBlurb}>{resource.blurb}</span>
                  </span>
                  <span className={styles.resourceArrow} aria-hidden="true">
                    →
                  </span>
                </a>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerInner}>
          <p>{content.footerNote}</p>
          <p>© {new Date().getFullYear()} John Dingeman</p>
        </div>
      </footer>
    </div>
  );
}
