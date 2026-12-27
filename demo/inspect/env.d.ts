/// <reference types="vite/client" />

declare module "virtual:component-props" {
  const props: Record<string, import("../componentProps").ComponentProps>;
  export default props;
}
