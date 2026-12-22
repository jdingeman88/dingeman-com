import { getHomepageContent } from "@/lib/homepage";
import styles from "./page.module.css";

export default function Home() {
  const content = getHomepageContent();
  const { story } = content;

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
          <a className={styles.ctaSecondary} href="#story">
            Read the story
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
              <p className={styles.kicker}>{content.tigervault.kicker}</p>
              <h3 className={styles.featureTitle}>{content.tigervault.title}</h3>
              <p className={styles.featureBody}>{content.tigervault.body}</p>
              <p className={styles.featureBody}>{content.tigervault.note}</p>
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
          id="story"
          className={styles.section}
          aria-labelledby="story-title"
        >
          <div className={styles.sectionInner}>
            <p className={styles.kicker}>{story.kicker}</p>
            <h2 id="story-title" className={styles.sectionTitle}>
              {story.title}
            </h2>
            <p className={styles.sectionBody}>{story.body}</p>
            <blockquote className={styles.quote}>
              <p>{story.quote}</p>
              <footer>{story.quoteBy}</footer>
            </blockquote>

            <div className={styles.storyMedia}>
              <figure className={styles.frontPage}>
                <a
                  href="https://www.detroitnews.com/story/sports/mlb/tigers/2025/03/03/fan-collects-every-topps-tigers-baseball-card-from-1952-to-2025/80240103007/"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <img src={story.frontPage.src} alt={story.frontPage.alt} />
                </a>
                <figcaption>{story.frontPage.caption}</figcaption>
              </figure>

              <div className={styles.videoBlock}>
                <video
                  className={styles.video}
                  controls
                  preload="metadata"
                  poster={story.video.poster}
                  playsInline
                >
                  <source src={story.video.src} type="video/mp4" />
                </video>
                <p className={styles.videoCaption}>
                  {story.video.title}{" "}
                  <a
                    href={story.video.href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Watch on Fox 2
                  </a>
                </p>
              </div>
            </div>

            <div className={styles.resourceGrid}>
              {story.links.map((link) => (
                <a
                  key={link.href}
                  className={styles.resource}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <span className={styles.resourceGroup}>{link.group}</span>
                  <span>
                    <span className={styles.resourceName}>{link.name}</span>
                    <span className={styles.resourceBlurb}>{link.blurb}</span>
                  </span>
                  <span className={styles.resourceArrow} aria-hidden="true">
                    →
                  </span>
                </a>
              ))}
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
