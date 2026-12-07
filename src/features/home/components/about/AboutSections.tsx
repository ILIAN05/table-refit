import { MISSION, NAME_PARTS, PROBLEMS, TEAM, VALUES, VISION } from "../../content/about";
import { Section, SectionHead } from "../ui/primitives";

/** The four founders as initial tiles; the brand red marks the first. */
export function TeamGrid() {
  return (
    <ul aria-label="Het team" className="grid h-full grid-cols-2 gap-3 sm:gap-4">
      {TEAM.map((m, i) => (
        <li
          key={m.name}
          className={
            i === 0
              ? "flex min-h-[180px] flex-col justify-between rounded-[20px] bg-brand p-5 text-brand-foreground sm:min-h-[240px] sm:p-7"
              : "flex min-h-[180px] flex-col justify-between rounded-[20px] bg-site-surface p-5 sm:min-h-[240px] sm:p-7"
          }
        >
          <span
            aria-hidden
            className="font-display text-[44px] font-medium leading-none tracking-[-0.03em] sm:text-[64px]"
          >
            {m.initials}
          </span>
          <span>
            <span className="block text-lg font-semibold leading-tight tracking-[-0.01em]">
              {m.name}
            </span>
            <span
              className={
                i === 0
                  ? "mt-1 block text-[15px] text-white/80"
                  : "mt-1 block text-[15px] text-site-muted"
              }
            >
              {m.role}
            </span>
          </span>
        </li>
      ))}
    </ul>
  );
}

export function NameSection() {
  return (
    <Section id="naam" tone="surface" labelledBy="name-title">
      <SectionHead id="name-title" title="Onze naam, missie en visie" />
      <div className="grid grid-cols-1 gap-10 md:grid-cols-2 md:gap-6">
        {NAME_PARTS.map((p) => (
          <div key={p.word}>
            <p className="t-display leading-[0.9] text-[clamp(64px,7vw+16px,128px)]">
              {p.word === "ReFit" ? (
                <>
                  <span className="text-brand">Re</span>Fit
                </>
              ) : (
                p.word
              )}
            </p>
            <p className="t-lead measure mt-5 text-site-muted">
              <span className="font-semibold text-foreground">“{p.word}”</span> {p.text}
            </p>
          </div>
        ))}
      </div>
      <dl className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-2 md:gap-6 lg:mt-20">
        {[
          ["Missie", MISSION],
          ["Visie", VISION],
        ].map(([term, text]) => (
          <div key={term} className="border-t-2 border-foreground pt-5">
            <dt className="t-h3">{term}</dt>
            <dd className="measure mt-3 text-lg leading-relaxed">{text}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

export function ValuesSection() {
  return (
    <Section id="waarden" labelledBy="values-title">
      <SectionHead
        id="values-title"
        title="Vijf waarden waar we op letten"
        intro="Ze bepalen wat we bouwen en wat we bewust laten liggen."
      />
      <ol className="grid grid-cols-1 gap-x-6 sm:grid-cols-2 lg:grid-cols-5">
        {VALUES.map((v, i) => (
          <li key={v.title} className="border-t border-site-line pb-8 pt-5">
            <span className="t-label tabular-nums text-brand-strong">
              {String(i + 1).padStart(2, "0")}
            </span>
            <h3 className="t-h3 mt-3">{v.title}</h3>
            <p className="mt-2 text-base text-site-muted">{v.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

export function ProblemSection() {
  return (
    <Section id="probleem" tone="surface" labelledBy="problem-title">
      <SectionHead
        id="problem-title"
        title="Het probleem dat we oplossen"
        intro="Kleine horecazaken verliezen tijdens drukke momenten veel tijd aan het opnemen van standaardbestellingen."
      />
      <div className="grid grid-cols-1 gap-x-6 gap-y-10 md:grid-cols-2">
        {PROBLEMS.map((p) => (
          <div key={p.title} className="border-t border-site-line pt-6">
            {p.figure && <p className="t-h2 mb-3 tabular-nums text-brand-strong">{p.figure}</p>}
            <h3 className="t-h3">{p.title}</h3>
            <p className="measure mt-2 text-base text-site-muted">{p.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}

/** The giving pledge as a type moment. The charity is named here once the team has chosen it. */
export function GivingSection() {
  return (
    <Section id="goed-doel" tone="dark" labelledBy="giving-title">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-end lg:gap-6">
        <p
          aria-hidden
          className="t-display leading-[0.85] text-brand lg:col-span-6 text-[clamp(120px,16vw+20px,260px)]"
        >
          30%
        </p>
        <div className="lg:col-span-6">
          <h2 id="giving-title" className="t-h2 max-w-[18ch]">
            30% van onze winst gaat naar een goed doel
          </h2>
          <p className="t-lead measure mt-5 text-white/75">
            Ondernemen gaat voor ons niet alleen over een slimme oplossing voor de horeca, maar ook
            over iets teruggeven. We maken het bedrag en de schenking na afloop transparant bekend.
          </p>
        </div>
      </div>
    </Section>
  );
}
