import Image from "next/image";
import { copy, email, portfolio, type Language, type ProjectId } from "./content";
import { ContactActions, Header, Motion, Wordmark } from "./interactive";

function ProjectArtwork({ id }: { id: ProjectId }) {
  if (id === "rhythm") {
    return <div className="project-art rhythm-art" aria-hidden="true" dir="ltr">
      <div className="rhythm-orbit" />
      <div className="rhythm-phone">
        <div className="phone-camera" />
        <span className="rhythm-brand">rhythm<span>to.</span></span>
        <strong>A little more<br />rhythm.</strong>
        <div className="rhythm-week">{["M", "T", "W", "T", "F", "S", "S"].map((day, i) => <span key={i}>{day}</span>)}</div>
        <div className="rhythm-task"><i />Morning pages</div>
        <div className="rhythm-task"><i />Make something meaningful</div>
        <div className="rhythm-task"><i />Take the long way home</div>
      </div>
    </div>;
  }

  if (id === "nili") {
    return <div className="project-art nili-art" aria-hidden="true" dir="ltr">
      <div className="nili-window">
        <div className="nili-window-bar"><i /><i /><i /><span>nili / studio</span></div>
        <div className="nili-window-main">
          <div className="nili-sidebar"><b>nili.</b><span>Components</span><strong>Button</strong><span>Text input</span><span>Checkbox</span></div>
          <div className="nili-demo">
            <small>COMPONENT PREVIEW</small><strong>Button</strong>
            <div className="nili-colors"><i /><i /><i /><i /></div>
            <div className="nili-variants"><span>Continue</span><span>Cancel</span></div>
          </div>
        </div>
      </div>
    </div>;
  }

  return <div className="project-art alidade-art" aria-hidden="true" dir="ltr">
    <Image src="/media/alidade-terrain.webp" alt="" fill sizes="(max-width: 700px) 100vw, 60vw" />
    <div className="map-grid" />
    <div className="map-center"><span /><span /></div>
    <div className="map-label"><i /> TERRAIN STUDY</div>
    <div className="map-scale">1 : 25 000</div>
  </div>;
}

export function Studio({ language }: { language: Language }) {
  const text = copy[language];

  return (
    <div id="top">
      <a className="skip-link" href="#main">{text.nav.skip}</a>
      <Header language={language} text={text.nav} />
      <main id="main">
        <Motion labels={text.hero}>
          <div className="hero-visual" aria-hidden="true">
            <div className="hero-drift">
              <Image src="/media/kern-hero.webp" alt="" fill preload sizes="(max-width: 680px) 100vw, 78vw" className="hero-image" />
            </div>
          </div>
          <div className="hero-grid" aria-hidden="true" />
          <div className="hero-glow" aria-hidden="true" />
          <div className="container hero-inner">
            <p className="eyebrow hero-eyebrow">{text.hero.label}</p>
            <h1 id="hero-title">{text.hero.headline.map((line) => <span key={line}>{line}</span>)}</h1>
            <p className="hero-summary">{text.hero.summary}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">{text.nav.contact}</a>
              <a className="button button-outline" href="#work">{text.hero.work}</a>
            </div>
          </div>
        </Motion>

        <section className="section services" id="services" aria-labelledby="services-title">
          <div className="container">
            <div className="section-heading" data-reveal="">
              <div><p className="eyebrow">{text.services.label}</p><h2 id="services-title">{text.services.title}</h2></div>
              <p>{text.services.summary}</p>
            </div>
            <div className="service-grid">
              {text.services.items.map((service) => <article className="service-card" key={service.id} data-reveal="">
                <div className={`service-symbol symbol-${service.id}`} aria-hidden="true"><i /><i /><i /></div>
                <h3>{service.title}</h3>
                <p>{service.body}</p>
                <ul>{service.list.map((item) => <li key={item}>{item}</li>)}</ul>
              </article>)}
            </div>
          </div>
        </section>

        <section className="section work" id="work" aria-labelledby="work-title">
          <div className="container">
            <div className="section-heading" data-reveal="">
              <div><p className="eyebrow">{text.work.label}</p><h2 id="work-title">{text.work.title}</h2></div>
              <p>{text.work.summary}</p>
            </div>
            <div className="work-grid">
              {text.work.items.map((project, i) => <article className={`project project-${project.id}`} key={project.id} data-reveal="">
                <div className="project-visual">
                  <ProjectArtwork id={project.id} />
                  <span className="visual-caption">{text.work.illustrations[i]}</span>
                </div>
                <div className="project-info">
                  <p className="project-category">{project.category}</p>
                  <h3 dir="ltr" lang="en">{project.name}</h3>
                  <p>{project.body}</p>
                  <a className="text-link" href={project.url}>{project.action}</a>
                </div>
              </article>)}
            </div>
            <div className="portfolio-link" data-reveal=""><a className="button button-outline" href={portfolio}>{text.work.portfolio}</a></div>
          </div>
        </section>

        <section className="section process" id="process" aria-labelledby="process-title">
          <div className="container process-grid">
            <div className="process-intro" data-reveal="">
              <p className="eyebrow">{text.process.label}</p>
              <h2 id="process-title">{text.process.title}</h2>
              <p>{text.process.summary}</p>
            </div>
            <div className="process-steps" data-reveal="">
              {text.process.steps.map((step, index) => <details name="process" key={step.title} open={index === 0}>
                <summary><span>{step.title}</span><i aria-hidden="true" /></summary>
                <p>{step.body}</p>
              </details>)}
            </div>
          </div>
        </section>

        <section className="contact" id="contact" aria-labelledby="contact-title">
          <div className="container">
            <div className="contact-panel">
              <div className="contact-decoration" aria-hidden="true" />
              <div data-reveal="">
                <p className="eyebrow">{text.contact.label}</p>
                <h2 id="contact-title">{text.contact.title}</h2>
                <p className="contact-summary">{text.contact.summary}</p>
                <ContactActions text={text.contact} />
                <a className="contact-email" href={`mailto:${email}`} dir="ltr">{email}</a>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div><Wordmark label={text.nav.home} /><p>{text.footer.description}</p></div>
            <div className="footer-links"><a href="#services">{text.nav.services}</a><a href="#work">{text.nav.work}</a><a href="#process">{text.nav.process}</a><a href="#contact">{text.contact.label}</a></div>
          </div>
          <div className="footer-end"><span>© {new Date().getUTCFullYear()} {text.footer.rights}</span><a href="#top">{text.footer.top}</a></div>
        </div>
      </footer>
    </div>
  );
}
