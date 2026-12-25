let modals: HTMLDialogElement[] = [];
const listeners = new Set<() => void>();
const quiet = new WeakSet<Element>();
const openers = new WeakMap<HTMLDialogElement, HTMLElement>();
type Start = () => () => void;
const starts = new WeakMap<HTMLDialogElement, Start>();

export const isQuiet = (modal: Element) => quiet.has(modal);

function publish(next: HTMLDialogElement[]) {
  modals = next;
  listeners.forEach((listener) => listener());
}

function show(modal: HTMLDialogElement) {
  if (!modal.open) {
    if (quiet.has(modal) && document.activeElement === document.body)
      openers.get(modal)?.focus({ preventScroll: true });
    openers.set(modal, document.activeElement as HTMLElement);
    const moveFocus = starts.get(modal)?.();
    modal.showModal();
    moveFocus?.();
  }
  quiet.delete(modal);
}

export function closeQuietly(modal: HTMLDialogElement) {
  if (!modal.open) return;
  quiet.add(modal);
  modal.close();
}

export function raise(raised: HTMLDialogElement[]) {
  raised.toReversed().forEach(closeQuietly);
  raised.forEach(show);
}

export function openModal(modal: HTMLDialogElement, start: Start) {
  starts.set(modal, start);
  const inside = modals.filter((other) => modal.contains(other));
  inside.toReversed().forEach(closeQuietly);
  show(modal);
  inside.forEach(show);
  publish([...modals.filter((other) => !inside.includes(other)), modal, ...inside]);
}

export function leaveModal(modal: HTMLDialogElement) {
  publish(modals.filter((other) => other !== modal));
}

export function closeModal(modal: HTMLDialogElement) {
  quiet.delete(modal);
  leaveModal(modal);
  for (const other of modals) if (modal.contains(other)) other.close();
}

export function followModals(follow: (modals: HTMLDialogElement[]) => void) {
  const listener = () => follow(modals);
  listener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
