import { Tree, TreeItem } from "pannacotta";
import { File, Folder } from "../icons";

export function Example() {
  return (
    <Tree
      aria-label="Files"
      defaultExpanded={["glazes"]}
      defaultSelected="shino"
    >
      <TreeItem
        value="glazes"
        label="Glazes"
        count={2}
        icon={<Folder />}
      >
        <TreeItem value="shino" label="Shino" icon={<File />} />
        <TreeItem
          value="tenmoku"
          label="Tenmoku"
          icon={<File />}
        />
      </TreeItem>
      <TreeItem value="orders" label="Orders" icon={<Folder />}>
        <TreeItem value="march" label="March" icon={<File />} />
      </TreeItem>
    </Tree>
  );
}
