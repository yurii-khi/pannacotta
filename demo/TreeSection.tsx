import { useState } from "react";
import { Tree, TreeItem } from "../src";
import { Icon } from "./FeedbackSection";
import { Section } from "./Section";

const folder = "M3 7h7l2 2h9v10H3z";
const file = "M6 3h8l4 4v14H6zM14 3v4h4";

export function TreeSection() {
  const [selected, setSelected] = useState<string | null>("q3");

  return (
    <Section title="Tree">
      <div className="grid gap-4 sm:grid-cols-2">
        <Tree
          aria-label="Projects"
          selected={selected}
          onSelectedChange={setSelected}
          defaultExpanded={["design", "reports"]}
          className="w-64"
        >
          <TreeItem value="design" label="Design" icon={<Icon d={folder} />} count={4}>
            <TreeItem value="reports" label="Reports" icon={<Icon d={folder} />} count={2}>
              <TreeItem value="q3" label="Third quarter" icon={<Icon d={file} />} />
              <TreeItem value="q4" label="Fourth quarter" icon={<Icon d={file} />} />
            </TreeItem>
            <TreeItem value="tokens" label="Tokens" icon={<Icon d={file} />} />
            <TreeItem value="icons" label="Icons" icon={<Icon d={file} />} />
          </TreeItem>
          <TreeItem value="archive" label="Archive" icon={<Icon d={folder} />}>
            <TreeItem value="old" label="Old drafts" icon={<Icon d={file} />} />
          </TreeItem>
          <TreeItem value="notes" label="Notes" icon={<Icon d={file} />} />
        </Tree>
        <p className="text-pc-fg-muted">Selected: {selected ?? "nothing"}</p>
      </div>
    </Section>
  );
}
