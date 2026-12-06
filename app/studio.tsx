import { copy, type Language } from "./content";
import { site } from "./site-content";
import { Header, Mark, ScrollReveals } from "./interactive";
import { PointerFX, ScrollFX } from "./fx";
import { Contact, Faq, Footer, Hero, Numbers, Process, Services, Stack, Work } from "./sections";

export function Studio({ language }: { language: Language }) {
  const text = copy[language];
  return <div id="top">
    <div className="intro" aria-hidden="true">
      <div className="intro-mark"><Mark /><span dir="ltr">KERN<small>STUDIO</small></span></div>
    </div>
    <ScrollFX />
    <PointerFX />
    <a className="skip-link" href="#main">{text.nav.skip}</a>
    <Header language={language} text={text.nav} site={site[language].nav} />
    <main id="main">
      <ScrollReveals />
      <Hero language={language} />
      <Stack language={language} />
      <Services language={language} />
      <Work language={language} />
      <Numbers language={language} />
      <Process language={language} />
      <Faq language={language} />
      <Contact language={language} />
    </main>
    <Footer language={language} />
  </div>;
}
