import type { ReactNode } from "react";
import { cn } from "@/lib/utils";
import { Section, SectionHead } from "../ui/primitives";

/** One role (guest, kitchen, floor, owner): what it gets as a ruled list beside its own screen. */
export function RoleSection({
  id,
  title,
  intro,
  items,
  visual,
  tone = "plain",
  wide = true,
}: {
  id: string;
  title: string;
  intro: string;
  items: string[];
  visual: ReactNode;
  tone?: "plain" | "surface";
  /** wide screens (kitchen, floor, dashboard) take 8 columns; a phone takes 6 */
  wide?: boolean;
}) {
  return (
    <Section id={id} tone={tone} labelledBy={`${id}-title`}>
      <SectionHead id={`${id}-title`} title={title} intro={intro} />
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-6">
        <ul
          className={cn(
            "divide-y divide-site-line self-start border-y border-site-line",
            wide ? "lg:col-span-4" : "lg:col-span-5",
          )}
        >
          {items.map((item) => (
            <li key={item} className="py-3.5 text-base leading-snug">
              {item}
            </li>
          ))}
        </ul>
        <div className={cn(wide ? "lg:col-span-8" : "lg:col-span-6 lg:col-start-7")}>{visual}</div>
      </div>
    </Section>
  );
}
