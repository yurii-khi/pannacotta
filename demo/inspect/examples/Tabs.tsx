import { Tab, TabList, TabPanel, Tabs } from "pannacotta";

export default function TabsExample() {
  return (
    <Tabs data-inspect="Tabs" defaultValue="work" className="grid gap-3">
      <TabList data-inspect="TabList" aria-label="Repair">
        <Tab data-inspect="Tab/work" value="work">
          Work
        </Tab>
        <Tab data-inspect="Tab/parts" value="parts">
          Parts
        </Tab>
      </TabList>
      <TabPanel data-inspect="TabPanel/work" value="work">
        Brake bleed, front and rear.
      </TabPanel>
      <TabPanel data-inspect="TabPanel/parts" value="parts">
        Mineral oil, two olives.
      </TabPanel>
    </Tabs>
  );
}
