export function setValue(field: HTMLInputElement, value: string) {
  // React tracks the value through the element's own setter; the prototype's lets onChange see the change.
  Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, "value")?.set?.call(field, value);
  field.dispatchEvent(new Event("input", { bubbles: true }));
}
