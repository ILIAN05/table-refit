import { cn } from "@/lib/utils";
import { COMPARISON, NOT_DOING, PARTS } from "../../content/how";
import { Section, SectionHead } from "../ui/primitives";

/** The five parts of the offer, as ruled rows. */
export function PartsSection() {
  return (
    <Section id="onderdelen" tone="surface" labelledBy="parts-title">
      <SectionHead
        id="parts-title"
        title="Twee delen, één oplossing"
        intro="Een tafelhouder met een vaste QR-code per tafel en een digitaal bestelsysteem dat aansluit op de kassa van de zaak."
      />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left max-md:block md:min-w-[640px]">
          <thead className="max-md:sr-only">
            <tr className="border-b border-site-line text-site-muted">
              <th scope="col" className="t-label w-[26%] py-3 pr-6">
                Onderdeel
              </th>
              <th scope="col" className="t-label w-[40%] py-3 pr-6">
                Wat het is
              </th>
              <th scope="col" className="t-label py-3">
                Meerwaarde voor de zaak
              </th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {PARTS.map((p) => (
              <tr
                key={p.part}
                className="border-b border-site-line align-top max-md:block max-md:py-5"
              >
                <th
                  scope="row"
                  className="py-5 pr-6 text-lg font-semibold tracking-[-0.01em] max-md:block max-md:p-0"
                >
                  {p.part}
                </th>
                <td className="py-5 pr-6 text-base max-md:mt-3 max-md:block max-md:p-0">
                  <span className="t-label mb-1 block text-site-muted md:hidden">Wat het is</span>
                  {p.what}
                </td>
                <td className="py-5 text-base text-site-muted max-md:mt-3 max-md:block max-md:p-0">
                  <span className="t-label mb-1 block text-site-muted md:hidden">
                    Meerwaarde voor de zaak
                  </span>
                  {p.value}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </Section>
  );
}

/** Existing solutions each solve one part; the comparison from the concept document. */
export function ComparisonSection() {
  return (
    <Section id="verschil" labelledBy="compare-title">
      <SectionHead
        id="compare-title"
        title="Wat Table ReFit anders doet"
        intro="Bestaande oplossingen lossen telkens maar één deel op. Table ReFit combineert ze."
      />
      <div className="overflow-x-auto">
        <table className="w-full border-collapse text-left max-md:block md:min-w-[680px]">
          <thead className="max-md:sr-only">
            <tr className="border-b border-site-line text-site-muted">
              <th scope="col" className="t-label w-[26%] py-3 pl-4 pr-6">
                Oplossing
              </th>
              <th scope="col" className="t-label w-[37%] py-3 pr-6">
                Wat het oplost
              </th>
              <th scope="col" className="t-label py-3">
                Wat ontbreekt
              </th>
            </tr>
          </thead>
          <tbody className="max-md:block">
            {COMPARISON.map((row) => {
              const ours = row.solution === "Table ReFit";
              return (
                <tr
                  key={row.solution}
                  className={cn(
                    "border-b border-site-line align-top max-md:block max-md:py-5 max-md:pl-4 max-md:pr-4",
                    ours && "bg-brand-soft",
                  )}
                >
                  <th
                    scope="row"
                    className={cn(
                      "py-5 pl-4 pr-6 text-lg font-semibold tracking-[-0.01em] max-md:block max-md:p-0",
                      ours && "text-brand-strong",
                    )}
                  >
                    {row.solution}
                  </th>
                  <td className="py-5 pr-6 text-base max-md:mt-3 max-md:block max-md:p-0">
                    <span className="t-label mb-1 block text-site-muted md:hidden">
                      Wat het oplost
                    </span>
                    {row.solves}
                  </td>
                  <td className="py-5 pr-4 text-base text-site-muted max-md:mt-3 max-md:block max-md:p-0">
                    <span className="t-label mb-1 block text-site-muted md:hidden">
                      Wat ontbreekt
                    </span>
                    {row.missing}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
      <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3 md:gap-6">
        {NOT_DOING.map((n) => (
          <div key={n.title} className="border-t-2 border-foreground pt-5">
            <h3 className="text-lg font-semibold tracking-[-0.01em]">{n.title}</h3>
            <p className="mt-2 text-base text-site-muted">{n.text}</p>
          </div>
        ))}
      </div>
    </Section>
  );
}
