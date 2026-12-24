import { TabLink, TabNav } from "pannacotta";

export default function TabNavExample() {
  return (
    <TabNav data-inspect="TabNav" aria-label="Customer">
      <TabLink data-inspect="TabLink" href="#TabLink" selected>
        Bikes
      </TabLink>
      <TabLink href="#TabNav">Invoices</TabLink>
    </TabNav>
  );
}
