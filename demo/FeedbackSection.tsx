import { useState } from "react";
import {
  Alert,
  Button,
  EmptyState,
  IconButton,
  Popover,
  SearchField,
  toast,
  Toolbar,
  Tooltip,
} from "../src";
import type { ToastSeverity } from "../src";
import { Section } from "./Section";

export function Icon({ d }: { d: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d={d} />
    </svg>
  );
}

const samples: [ToastSeverity, string, string][] = [
  ["info", "Sync scheduled", "Runs again in five minutes."],
  ["success", "Draft saved", "All changes are stored."],
  ["warning", "Storage almost full", "Free up space to keep syncing."],
  ["danger", "Upload failed", "The file is larger than 10 MB."],
];

export function ToastSection({ onToast }: { onToast: () => void }) {
  return (
    <Section title="Toast">
      <div className="flex flex-wrap gap-2">
        {samples.map(([severity, title, description]) => (
          <Button
            key={severity}
            variant="secondary"
            onClick={() => {
              onToast();
              toast({ severity, title, description });
            }}
          >
            {severity}
          </Button>
        ))}
        <Button
          variant="secondary"
          onClick={() => {
            onToast();
            toast({
              title: "Row deleted",
              action: { label: "Undo", onClick: () => toast({ title: "Row restored" }) },
            });
          }}
        >
          With action
        </Button>
      </div>
    </Section>
  );
}

export function ToolbarSection() {
  return (
    <Section title="Toolbar">
      <Toolbar aria-label="Table" className="w-fit rounded-full bg-pc-surface p-1 shadow-pc-raised">
        <Tooltip content="Add a row">
          <IconButton label="Add" icon={<Icon d="M12 5v14M5 12h14" />} />
        </Tooltip>
        <Tooltip content="Duplicate the row">
          <IconButton label="Duplicate" icon={<Icon d="M8 8h11v11H8zM5 16V5h11" />} />
        </Tooltip>
        <IconButton
          label="Delete"
          icon={<Icon d="M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12" />}
          disabled
        />
        <Popover
          label="Sort"
          trigger={
            <Button variant="ghost" iconEnd={<Icon d="M6 9l6 6 6-6" />}>
              Sort
            </Button>
          }
        >
          <div className="flex flex-col gap-1">
            <Button size="sm" variant="ghost" className="[--pc-r:var(--radius-pc-sm)]">
              Newest first
            </Button>
            <Button size="sm" variant="ghost" className="[--pc-r:var(--radius-pc-sm)]">
              Oldest first
            </Button>
          </div>
        </Popover>
        <SearchField aria-label="Search rows" placeholder="Search" />
        <Button variant="primary">Export</Button>
      </Toolbar>
    </Section>
  );
}

export function AlertSection() {
  const [banner, setBanner] = useState(true);

  return (
    <Section title="Alert and empty state">
      <div className="grid gap-3">
        <Alert tone="danger">Enter a price above zero.</Alert>
        <Alert tone="success">Your listing is live.</Alert>
        <Alert band tone="warning" action={<Button size="sm">Review</Button>}>
          This ad is in review. Changes go live once it is approved.
        </Alert>
        {banner && (
          <Alert band dismiss={{ label: "Dismiss", onClick: () => setBanner(false) }}>
            Scheduled maintenance on Sunday from 02:00 to 04:00.
          </Alert>
        )}
        <EmptyState
          icon={<Icon d="M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5" />}
          action={
            <Button size="sm" variant="secondary">
              Clear filters
            </Button>
          }
        >
          No ads match these filters.
        </EmptyState>
      </div>
    </Section>
  );
}
