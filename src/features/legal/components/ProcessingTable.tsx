import { PROCESSING_ROWS } from "../privacy-data";

export function ProcessingTable() {
  return (
    <div className="mt-5 sm:mt-6">
      <div className="space-y-3 md:hidden">
        {PROCESSING_ROWS.map((row) => (
          <dl
            key={row.purpose}
            className="space-y-3 rounded-2xl border border-border bg-card p-4 sm:p-5"
          >
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Doel
              </dt>
              <dd className="mt-1 font-semibold text-foreground">{row.purpose}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Gegevens
              </dt>
              <dd className="mt-1 break-words text-sm">{row.data}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Rechtsgrond
              </dt>
              <dd className="mt-1 break-words text-sm">{row.legalBasis}</dd>
            </div>
            <div>
              <dt className="text-[11px] font-semibold uppercase tracking-[0.08em] text-muted-foreground">
                Bewaartermijn
              </dt>
              <dd className="mt-1 break-words text-sm">{row.retention}</dd>
            </div>
          </dl>
        ))}
      </div>

      <div className="hidden overflow-x-auto rounded-2xl border border-border bg-card md:block">
        <table className="w-full min-w-[620px] border-collapse text-left text-[13px] leading-relaxed">
          <thead>
            <tr className="border-b border-border bg-muted/60 text-[11px] font-semibold uppercase tracking-[0.08em] text-foreground">
              <th className="w-[22%] px-3.5 py-3">Doel</th>
              <th className="w-[30%] px-3.5 py-3">Gegevens</th>
              <th className="w-[28%] px-3.5 py-3">Rechtsgrond</th>
              <th className="w-[20%] px-3.5 py-3">Bewaartermijn</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-border align-top">
            {PROCESSING_ROWS.map((row) => (
              <tr key={row.purpose}>
                <th scope="row" className="break-words px-3.5 py-3.5 font-semibold text-foreground">
                  {row.purpose}
                </th>
                <td className="break-words px-3.5 py-3.5">{row.data}</td>
                <td className="break-words px-3.5 py-3.5">{row.legalBasis}</td>
                <td className="break-words px-3.5 py-3.5">{row.retention}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
