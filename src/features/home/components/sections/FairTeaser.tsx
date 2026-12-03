import { FAIR, isFairUpcoming } from "../../site-config";
import { KitchenTicket } from "../mockups/KitchenBoard";
import { QrTag } from "../mockups/QrTag";
import { KITCHEN_COLUMNS } from "../mockups/demo-data";
import { SiteButton } from "../ui/primitives";

const FAIR_ROWS = [
  ["Datum", FAIR.dateLabel],
  ["Uur", FAIR.timeLabel],
  ["Locatie", `${FAIR.venue}, ${FAIR.city}`],
  ["Organisator", FAIR.organiser],
] as const;

/** The fair (until it is over), on the page's one dark band. */
export function FairTeaser() {
  const upcoming = isFairUpcoming();
  const ticket = KITCHEN_COLUMNS[0]!.tickets[0]!;
  return (
    <section aria-labelledby="fair-title" className="site-section bg-site-dark text-white">
      <div className="site-wrap grid grid-cols-1 gap-12 lg:grid-cols-12 lg:gap-6">
        <div className="lg:col-span-6">
          <h2 id="fair-title" className="t-h2 max-w-[16ch]">
            {upcoming
              ? "Table ReFit live op de STEP UP Fair in Gent"
              : "Table ReFit stond op de STEP UP Fair in Gent"}
          </h2>
          <p className="t-lead measure mt-5 text-white/75">
            {upcoming
              ? "Scan zelf een QR-code aan onze stand en volg hoe je bestelling van de tafel naar het keukenscherm gaat."
              : "Bezoekers scanden er zelf een QR-code en volgden hun bestelling tot op het keukenscherm. Nu testen we in echte zaken."}
          </p>
          <dl className="mt-8 grid max-w-[520px] grid-cols-2 gap-x-6 gap-y-5 border-t border-white/12 pt-6">
            {FAIR_ROWS.map(([k, v]) => (
              <div key={k}>
                <dt className="t-label text-white/60">{k}</dt>
                <dd className="mt-1 text-base">{v}</dd>
              </div>
            ))}
          </dl>
          <SiteButton to="/step-up-fair" variant="inverse" arrow className="mt-10">
            Bekijk het beursbezoek
          </SiteButton>
        </div>
        <div
          aria-hidden
          className="flex min-h-[360px] flex-col items-center justify-center gap-6 rounded-[20px] bg-white/[0.06] p-8 sm:flex-row lg:col-span-6 lg:min-h-[460px]"
        >
          <QrTag className="w-[190px] shrink-0 rounded-[22px]" />
          <KitchenTicket ticket={ticket} className="w-full max-w-[268px]" />
        </div>
      </div>
    </section>
  );
}
