import { Tree, TreeItem } from "pannacotta";
import { Folder, Page } from "../icons";

export default function TreeExample() {
  return (
    <Tree
      data-inspect="Tree"
      aria-label="Manuals"
      defaultExpanded={["brakes"]}
      defaultSelected="disc"
    >
      <TreeItem data-inspect="TreeItem" value="brakes" label="Brakes" icon={<Folder />} count={2}>
        <TreeItem data-inspect="TreeItem/disc" value="disc" label="Disc" icon={<Page />} />
        <TreeItem data-inspect="TreeItem/rim" value="rim" label="Rim" icon={<Page />} />
      </TreeItem>
      <TreeItem data-inspect="TreeItem/gears" value="gears" label="Gears" icon={<Folder />}>
        <TreeItem data-inspect="TreeItem/hub" value="hub" label="Hub" icon={<Page />} />
      </TreeItem>
    </Tree>
  );
}
