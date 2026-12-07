import { Link } from "@tanstack/react-router";
import { CONTACT_EMAIL, CREDIT, MAIN_ACTION, REGION, TAGLINE } from "../../site-config";
import { SiteButton, type SitePath } from "../ui/primitives";
import { LogoMark } from "./Logo";

const COLUMNS: { title: string; links: { label: string; to: SitePath }[] }[] = [
  {
    title: "Product",
    links: [
      { label: "Hoe het werkt", to: "/hoe-het-werkt" },
      { label: "Demo aanvragen", to: "/demo-aanvragen" },
      { label: "Veelgestelde vragen", to: "/veelgestelde-vragen" },
    ],
  },
  {
    title: "Table ReFit",
    links: [
      { label: "Over ons", to: "/over-ons" },
      { label: "STEP UP Fair", to: "/step-up-fair" },
      { label: "Contact", to: "/contact" },
    ],
  },
  {
    title: "Voor personeel",
    links: [{ label: "Aanmelden", to: "/login" }],
  },
];

/** The dark closing block: the main action once more, then the directory and the legal row. */
export function SiteFooter({ showClose = true }: { showClose?: boolean }) {
  return (
    <footer className="bg-site-dark text-white">
      <div className="site-wrap">
        {showClose && (
          <div className="grid grid-cols-1 gap-8 border-b border-white/12 py-24 lg:grid-cols-12 lg:items-end lg:py-32">
            <div className="lg:col-span-8">
              <h2 className="t-h2 max-w-[16ch]">Table ReFit aan het werk in je eigen zaak</h2>
              <p className="t-lead measure mt-5 text-white/75">
                We tonen het prototype bij jou ter plaatse en kijken vooraf na of je kassasysteem
                kan aansluiten.
              </p>
            </div>
            <div className="lg:col-span-4 lg:justify-self-end">
              <SiteButton
                to={MAIN_ACTION.to}
                arrow
                className="min-h-14 w-full px-8 text-lg sm:w-auto"
              >
                {MAIN_ACTION.label}
              </SiteButton>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-12 py-16 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <Link to="/" className="site-focus inline-flex items-center gap-2.5 rounded-md">
              <LogoMark className="text-white" />
              <span className="font-display text-[21px] font-semibold tracking-[-0.03em] [font-stretch:96%]">
                Table ReFit
              </span>
            </Link>
            <p className="mt-5 max-w-[34ch] text-base text-white/70">{TAGLINE}</p>
          </div>

          <div className="grid grid-cols-2 gap-10 sm:grid-cols-4 lg:col-span-8">
            {COLUMNS.map((col) => (
              <div key={col.title}>
                <p className="t-label text-white/60">{col.title}</p>
                <ul className="mt-4 space-y-3">
                  {col.links.map((l) => (
                    <li key={l.to}>
                      <Link
                        to={l.to}
                        className="site-link text-[15px] text-white/90 hover:text-white"
                      >
                        {l.label}
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
            <div>
              <p className="t-label text-white/60">Contact</p>
              <ul className="mt-4 space-y-3 text-[15px] text-white/90">
                <li>
                  <a
                    href={`mailto:${CONTACT_EMAIL}`}
                    className="site-link break-all hover:text-white"
                  >
                    {CONTACT_EMAIL}
                  </a>
                </li>
                <li className="text-white/70">{REGION}</li>
              </ul>
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-3 border-t border-white/12 py-8 text-sm text-white/60 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {new Date().getFullYear()} Table ReFit ·{" "}
            <Link to="/privacy" className="site-link hover:text-white">
              Privacy
            </Link>
          </p>
          <p>
            Website door{" "}
            <a
              href={CREDIT.href}
              target="_blank"
              rel="noreferrer"
              className="site-link font-medium text-white/85 hover:text-white"
            >
              {CREDIT.label}
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
