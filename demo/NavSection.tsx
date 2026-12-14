import { IconRail, IconRailItem, NavItem, NavSection } from "../src";
import { Icon } from "./FeedbackSection";
import { Section } from "./Section";

const home = "M4 11l8-7 8 7v9h-5v-6H9v6H4z";
const inbox = "M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5";
const folder = "M3 7h7l2 2h9v10H3z";
const chart = "M5 19V10M12 19V5M19 19v-6";
const gear = "M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM12 3v2M12 19v2M3 12h2M19 12h2";

export function NavigationSection() {
  return (
    <Section title="Navigation">
      <div className="flex items-start gap-6">
        <IconRail aria-label="Apps">
          <IconRailItem href="#home" label="Home" icon={<Icon d={home} />} selected />
          <IconRailItem href="#inbox" label="Inbox" icon={<Icon d={inbox} />} />
          <IconRailItem href="#reports" label="Reports" icon={<Icon d={chart} />} />
          <IconRailItem label="Settings" icon={<Icon d={gear} />} />
        </IconRail>
        <nav aria-label="Sections" className="grid w-56 gap-4">
          <NavSection label="Mail">
            <NavItem href="#inbox" icon={<Icon d={inbox} />} count={12} selected>
              Inbox
            </NavItem>
            <NavItem href="#drafts" icon={<Icon d={folder} />} count={3}>
              Drafts
            </NavItem>
          </NavSection>
          <NavSection label="Insights">
            <NavItem href="#reports" icon={<Icon d={chart} />}>
              Reports
            </NavItem>
            <NavItem icon={<Icon d={gear} />}>Settings</NavItem>
          </NavSection>
        </nav>
      </div>
    </Section>
  );
}
