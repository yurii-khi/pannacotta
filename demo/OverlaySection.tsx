import { Button, Checkbox, IconButton, Popover, Tooltip } from "../src";
import { Section } from "./Section";

function Plus() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function ChevronDown() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function CheckboxSection() {
  return (
    <Section title="Checkbox">
      <div className="flex flex-wrap gap-x-6 gap-y-2">
        <Checkbox>Unchecked</Checkbox>
        <Checkbox defaultChecked>Checked</Checkbox>
        <Checkbox indeterminate>Indeterminate</Checkbox>
        <Checkbox disabled>Disabled</Checkbox>
      </div>
    </Section>
  );
}

export function OverlaySection() {
  return (
    <Section title="Tooltip and popover">
      <div className="flex flex-wrap items-center gap-2">
        <Tooltip content="Add a row">
          <IconButton label="Add" variant="secondary" icon={<Plus />} />
        </Tooltip>
        <Tooltip content="Saves your draft" placement="bottom">
          <Button>Save</Button>
        </Tooltip>
        <Popover
          label="Filters"
          trigger={
            <Tooltip content="Filter the list">
              <Button iconEnd={<ChevronDown />}>Filter</Button>
            </Tooltip>
          }
        >
          <div className="space-y-3">
            <p className="text-pc-label text-pc-fg-muted uppercase">Show</p>
            <div className="flex flex-col gap-2">
              <Checkbox defaultChecked>Only mine</Checkbox>
              <Checkbox>Archived</Checkbox>
            </div>
            <div className="flex items-center justify-between gap-4">
              <Tooltip content="Clears every filter">
                <Button size="sm" variant="ghost">
                  Reset
                </Button>
              </Tooltip>
              <Button size="sm" variant="primary">
                Apply
              </Button>
            </div>
          </div>
        </Popover>
      </div>
    </Section>
  );
}
