import { useState } from "react";
import { Tab, TabLink, TabList, TabNav, TabPanel, Tabs } from "../src";
import { Section } from "./Section";

const views = [
  ["overview", "Overview", "Revenue is up 12% on last month, driven by returning customers."],
  ["activity", "Activity", "Three invoices were paid today; one is overdue."],
  ["settings", "Settings", "Billing runs on the first of each month."],
  ["archive", "Archive", "Closed accounts are kept for a year."],
] as const;

const statuses = [
  ["open", "Open"],
  ["paid", "Paid"],
  ["overdue", "Overdue"],
] as const;

export function TabsSection() {
  const [status, setStatus] = useState("open");

  return (
    <Section title="Tabs">
      <Tabs defaultValue="overview">
        <TabList aria-label="Account">
          {views.map(([value, label]) => (
            <Tab key={value} value={value} disabled={value === "archive"}>
              {label}
            </Tab>
          ))}
        </TabList>
        {views.map(([value, , text]) => (
          <TabPanel key={value} value={value} className="pt-3 text-pc-fg-muted">
            {text}
          </TabPanel>
        ))}
      </Tabs>
      <TabNav aria-label="Invoice status">
        {statuses.map(([value, label]) => (
          <TabLink
            key={value}
            href={`?status=${value}`}
            selected={value === status}
            onClick={(event) => {
              event.preventDefault();
              setStatus(value);
            }}
          >
            {label}
          </TabLink>
        ))}
      </TabNav>
    </Section>
  );
}
