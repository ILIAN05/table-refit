import { faqsById } from "../../content/faq";
import { FaqList } from "../ui/FaqList";
import { ArrowLink, Section, SectionHead } from "../ui/primitives";

const HOME_FAQ_IDS = ["betalen", "kassa", "personeel", "app", "prijs"];

export function HomeFaq() {
  return (
    <Section id="vragen" labelledBy="faq-title">
      <SectionHead
        id="faq-title"
        title="Vragen van uitbaters"
        intro="Wat we het vaakst horen van zaakvoerders die Table ReFit voor het eerst zien."
        aside={<ArrowLink to="/veelgestelde-vragen">Alle vragen en antwoorden</ArrowLink>}
      />
      <FaqList items={faqsById(HOME_FAQ_IDS)} />
    </Section>
  );
}
