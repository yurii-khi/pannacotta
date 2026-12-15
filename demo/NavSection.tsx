import { createContext, use, useState } from "react";
import type { ComponentPropsWithRef } from "react";
import { IconRail, IconRailItem, NavItem, NavSection } from "../src";
import type { RenderLink } from "../src";
import { Icon } from "./FeedbackSection";
import { Section } from "./Section";

const home = "M4 11l8-7 8 7v9h-5v-6H9v6H4z";
const inbox = "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5";
const folder = "M3 7h7l2 2h9v10H3z";
const chart = "M5 19V10M12 19V5M19 19v-6";
const gear = "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v2M12 19v2M3 12h2M19 12h2";

const Route = createContext<[string, (to: string) => void]>(["", () => undefined]);

function RouterLink({
  to,
  children,
  onClick,
  ...props
}: ComponentPropsWithRef<"a"> & { to: string }) {
  const [path, go] = use(Route);
  return (
    <a
      {...props}
      href={to}
      aria-current={to === path ? "page" : props["aria-current"]}
      onClick={(event) => {
        onClick?.(event);
        event.preventDefault();
        go(to);
      }}
    >
      {children}
    </a>
  );
}

const to =
  (path: string): RenderLink =>
  (link) => <RouterLink to={path} {...link} />;

export function NavigationSection() {
  const route = useState("#inbox");

  return (
    <Section title="Navigation">
      <Route value={route}>
        <div className="flex items-start gap-6">
          <IconRail aria-label="Apps">
            <IconRailItem render={to("#home")} label="Home" icon={<Icon d={home} />} />
            <IconRailItem render={to("#inbox")} label="Inbox" icon={<Icon d={inbox} />} />
            <IconRailItem render={to("#reports")} label="Reports" icon={<Icon d={chart} />} />
            <IconRailItem label="Settings" icon={<Icon d={gear} />} />
          </IconRail>
          <nav aria-label="Sections" className="grid w-56 gap-4">
            <NavSection label="Mail">
              <NavItem render={to("#inbox")} icon={<Icon d={inbox} />} count={12}>
                Inbox
              </NavItem>
              <NavItem render={to("#drafts")} icon={<Icon d={folder} />} count={3}>
                Drafts
              </NavItem>
            </NavSection>
            <NavSection label="Insights">
              <NavItem render={to("#reports")} icon={<Icon d={chart} />}>
                Reports
              </NavItem>
              <NavItem icon={<Icon d={gear} />}>Settings</NavItem>
            </NavSection>
          </nav>
        </div>
      </Route>
    </Section>
  );
}
