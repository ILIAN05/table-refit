import { useState } from "react";
import * as Tabs from "@radix-ui/react-tabs";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { Link } from "@tanstack/react-router";
import {
  WORKFLOW_STEPS,
  PREVIEW_DISHES,
  type OrderQuantities,
  type PreviewDish,
} from "../home-data";
import { WorkflowVisual } from "./WorkflowVisual";

export function WorkflowDarkSection({
  demo,
  onViewOrder,
}: {
  demo: boolean;
  onViewOrder: (items: OrderQuantities) => void;
}) {
  const [current, setCurrent] = useState("01");
  const [selected, setSelected] = useState<PreviewDish>(PREVIEW_DISHES[0]!);
  return (
    <section id="hoe-het-werkt" className="home-story">
      <div className="home-story-head">
        <div>
          <p className="home-kicker">02 / Hoe het werkt</p>
          <h2>Van scan tot service.</h2>
        </div>
        {demo && (
          <Link to="/demo">
            Open volledige demo <ArrowUpRight size={16} aria-hidden />
          </Link>
        )}
      </div>
      <Tabs.Root value={current} onValueChange={setCurrent}>
        <Tabs.List loop className="home-steps" aria-label="Vijf stappen van tafel tot bediening">
          {WORKFLOW_STEPS.map((step) => (
            <Tabs.Trigger
              key={step.index}
              value={step.index}
              aria-label={step.index + " " + step.shortLabel}
            >
              <span>{step.index}</span> <b>{step.shortLabel}</b>
            </Tabs.Trigger>
          ))}
        </Tabs.List>
        {WORKFLOW_STEPS.map((step, i) => {
          const next = WORKFLOW_STEPS[i + 1];
          return (
            <Tabs.Content key={step.index} value={step.index} className="home-scene">
              <div className="home-caption">
                <p className="home-kicker">{step.actor}</p>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
                <small>
                  <Check size={16} aria-hidden />
                  {step.detail}
                </small>
                <div className="home-actions">
                  {next && (
                    <button className="home-btn-light" onClick={() => setCurrent(next.index)}>
                      {next.shortLabel} <ArrowRight size={16} aria-hidden />
                    </button>
                  )}
                  <a
                    className={next ? "home-story-link" : "home-btn-light"}
                    href="#simulatie"
                    onClick={() => {
                      if (i >= 2) onViewOrder({ [selected.id]: 1 });
                    }}
                  >
                    Probeer het zelf <ArrowUpRight size={15} aria-hidden />
                  </a>
                </div>
              </div>
              <WorkflowVisual
                step={step.index}
                dish={selected}
                onSelect={(dish) => {
                  setSelected(dish);
                  setCurrent("03");
                }}
                onViewOrder={onViewOrder}
                advance={() => next && setCurrent(next.index)}
              />
            </Tabs.Content>
          );
        })}
      </Tabs.Root>
    </section>
  );
}
