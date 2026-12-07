import { FAQ_GROUPS } from "../content/faq";
import { SiteLayout } from "../components/layout/SiteLayout";
import { FaqList } from "../components/ui/FaqList";
import { PageHero } from "../components/ui/PageHero";
import { ArrowLink, Section } from "../components/ui/primitives";

const groupId = (title: string) =>
  title
    .toLowerCase()
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");

export function FaqPage() {
  return (
    <SiteLayout>
      <PageHero
        title="Veelgestelde vragen over Table ReFit"
        lead="Over bestellen aan tafel, je kassa, je team en de pilot. Staat je vraag er niet bij, stel ze dan gerust."
        actions={
          <nav aria-label="Onderwerpen" className="flex flex-wrap gap-2">
            {FAQ_GROUPS.map((g) => (
              <a
                key={g.title}
                href={`#${groupId(g.title)}`}
                className="site-focus inline-flex min-h-11 items-center rounded-full bg-site-surface px-4 text-[15px] font-semibold transition-colors hover:bg-foreground hover:text-background"
              >
                {g.title}
              </a>
            ))}
          </nav>
        }
      />
      <Section tone="surface" labelledBy="faq-groups-title" className="pt-16 lg:pt-24">
        <h2 id="faq-groups-title" className="sr-only">
          Alle vragen per onderwerp
        </h2>
        <div className="space-y-16 lg:space-y-24">
          {FAQ_GROUPS.map((g) => (
            <div
              key={g.title}
              id={groupId(g.title)}
              className="grid grid-cols-1 scroll-mt-[calc(var(--nav)+24px)] gap-6 lg:grid-cols-12"
            >
              <h3 className="t-h3 lg:col-span-3">{g.title}</h3>
              <FaqList items={g.items} className="lg:col-span-9" />
            </div>
          ))}
        </div>
        <p className="mt-16 text-lg">
          <ArrowLink to="/contact">Stel je eigen vraag</ArrowLink>
        </p>
      </Section>
    </SiteLayout>
  );
}
