import { PROCESSING_ROWS } from "../privacy-data";

export function ProcessingTable() {
  return (
    <div className="mt-6">
      <div className="space-y-3 md:hidden">
        {PROCESSING_ROWS.map((row) => (
          <dl key={row.purpose} className="space-y-2.5 rounded-2xl border border-border bg-card p-5">
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Doel
              </dt>
              <dd className="mt-1 font-semibold text-foreground">{row.purpose}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Gegevens
              </dt>
              <dd className="mt-1 text-sm">{row.data}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Rechtsgrond
              </dt>
              <dd className="mt-1 text-sm">{row.legalBasis}</dd>
            </div>
            <div>
              <dt className="text-xs font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Bewaartermijn
              </dt>
              <dd className="mt-1 text-sm">{row.retention}</dd>
            </div>
          </dl>
        ))}
      </div>

      <div className="hidden overflow-hidden rounded-2xl border border-border bg-card md:block">
        <table className="w-full border-collapse text-left text-sm">
          <thead>
            <tr className="border-b border-border bg-muted/60 text-xs font-semibold uppercase tracking-[0.08em] text-foreground">
              <th className="px-4 py-3.5">Doel</th>
              <th className="px-4 py-3.5">Gegevens</th>
              <th className="px-4 py-3.5">Rechtsgrond</th>
              <th className="px-4 py-3.5">Bewaartermijn</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border align-top">
            {PROCESSING_ROWS.map((row) => (
              <tr key={row.purpose}>
                <th scope="row" className="px-4 py-4 font-semibold text-foreground">
                  {row.purpose}
                </th>
                <td className="px-4 py-4">{row.data}</td>
                <td className="px-4 py-4">{row.legalBasis}</td>
                <td className="px-4 py-4">{row.retention}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
