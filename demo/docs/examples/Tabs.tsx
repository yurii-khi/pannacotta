import { Tab, TabList, TabPanel, Tabs } from "pannacotta";

export function Example() {
  return (
    <Tabs defaultValue="care" className="grid gap-3">
      <TabList aria-label="Product">
        <Tab value="care">Care</Tab>
        <Tab value="size">Size</Tab>
        <Tab value="returns">Returns</Tab>
        <Tab value="reviews" disabled>
          Reviews
        </Tab>
      </TabList>
      <TabPanel value="care">Wash by hand.</TabPanel>
      <TabPanel value="size">14 cm wide.</TabPanel>
      <TabPanel value="returns">Free for 30 days.</TabPanel>
    </Tabs>
  );
}
