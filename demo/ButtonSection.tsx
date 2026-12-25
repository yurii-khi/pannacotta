import { Button, IconButton } from "../src";
import { GeometryProbe } from "./GeometryProbe";
import { Section } from "./Section";

function Plus() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M12 5v14M5 12h14" strokeLinecap="round" />
    </svg>
  );
}

function ArrowRight() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
      <path d="M5 12h14M13 6l6 6-6 6" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function ButtonSection() {
  return (
    <Section title="Buttons">
      <div className="space-y-4">
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="primary">Save</Button>
          <Button>Cancel</Button>
          <Button variant="ghost">More</Button>
          <Button variant="danger">Delete</Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm" iconStart={<Plus />}>
            Small
          </Button>
          <Button iconStart={<Plus />}>Medium</Button>
          <Button size="lg" iconStart={<Plus />}>
            Large
          </Button>
          <Button variant="primary" iconEnd={<ArrowRight />}>
            Continue
          </Button>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button disabled>Disabled</Button>
          <Button variant="primary" loading>
            Saving
          </Button>
          <IconButton label="Add" icon={<Plus />} />
          <IconButton label="Add" variant="secondary" icon={<Plus />} />
          <IconButton label="Next" variant="primary" size="lg" icon={<ArrowRight />} />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button href="dashboard.html" variant="primary" iconEnd={<ArrowRight />}>
            Open the dashboard
          </Button>
          <Button href="dashboard.html">Dashboard</Button>
          <Button href="dashboard.html" variant="ghost">
            Dashboard
          </Button>
        </div>
        <div className="flex flex-wrap items-start gap-4">
          <GeometryProbe
            render={(ref) => (
              <Button ref={ref} iconStart={<Plus />}>
                New
              </Button>
            )}
          />
          <GeometryProbe
            render={(ref) => (
              <Button ref={ref} iconEnd={<ArrowRight />}>
                Next
              </Button>
            )}
          />
          <GeometryProbe render={(ref) => <Button ref={ref}>Save</Button>} />
          <GeometryProbe
            render={(ref) => (
              <IconButton ref={ref} label="Add" variant="secondary" icon={<Plus />} />
            )}
          />
        </div>
      </div>
    </Section>
  );
}
