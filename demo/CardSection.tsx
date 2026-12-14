import { Card, StatCard } from "../src";
import { Section } from "./Section";

export function CardSection() {
  return (
    <Section title="Cards">
      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard
          label="Visitors"
          value="18.4k"
          trend="+12%"
          tone="success"
          footer={
            <a href="#visitors" className="underline">
              View report
            </a>
          }
        />
        <StatCard label="Refunds" value="37" trend="+4" tone="danger" />
        <StatCard label="Uptime" value="99.9%" />
      </div>
      <div className="relative overflow-hidden rounded-pc-xl bg-pc-inset p-6">
        <div aria-hidden className="absolute inset-0">
          <div className="absolute top-4 left-10 size-20 rounded-full bg-pc-info shadow-pc-filled" />
          <div className="absolute right-12 bottom-2 size-24 rounded-full bg-pc-warning shadow-pc-filled" />
        </div>
        <div className="relative grid gap-4 sm:grid-cols-2">
          <StatCard
            glass
            label="Queue"
            value="214"
            trend="−8%"
            tone="info"
            footer={
              <a href="#queue" className="underline">
                View queue
              </a>
            }
          />
          <Card glass className="grid gap-2">
            <div className="pc-nested bg-pc-inset p-3 shadow-pc-well">
              Nested content keeps the card's curve.
            </div>
            <div className="pc-nested bg-pc-inset p-3 shadow-pc-well">
              Its radius follows the padding.
            </div>
          </Card>
        </div>
      </div>
    </Section>
  );
}
