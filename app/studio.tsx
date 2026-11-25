import { copy, type Language } from "./content";
import { Header, ScrollReveals, Wordmark } from "./interactive";
import { ContactSection, ProcessSection } from "./sections";
import { ShowreelButton } from "./showreel";
import { HeroJourney } from "./hero-journey";

export function Studio({ language }: { language: Language }) {
  const text = copy[language];

  return (
    <div id="top">
      <a className="skip-link" href="#main">{text.nav.skip}</a>
      <Header language={language} text={text.nav} />
      <main id="main">
        <ScrollReveals />
        <HeroJourney language={language}>
          <div className="hero-inner">
            <p className="eyebrow hero-eyebrow">{text.hero.label}</p>
            <h1 id="hero-title">{text.hero.headline.map((line) => <span key={line}>{line}</span>)}</h1>
            <p className="hero-summary">{text.hero.summary}</p>
            <div className="hero-actions">
              <a className="button button-primary" href="#contact">{text.nav.contact}</a>
              <ShowreelButton language={language} />
            </div>
          </div>
        </HeroJourney>

        <ProcessSection text={text.process} />
        <ContactSection text={text.contact} />
      </main>

      <footer className="site-footer">
        <div className="container">
          <div className="footer-main">
            <div><Wordmark label={text.nav.home} /><p>{text.footer.description}</p></div>
            <div className="footer-links"><a href="#services">{text.nav.services}</a><a href="#process">{text.nav.process}</a><a href="#contact">{text.contact.label}</a></div>
          </div>
          <div className="footer-end"><span>© {new Date().getUTCFullYear()} {text.footer.rights}</span><a href="#top">{text.footer.top}</a></div>
        </div>
        <div className="footer-giant" aria-hidden="true" dir="ltr">KERN</div>
      </footer>
    </div>
  );
}
