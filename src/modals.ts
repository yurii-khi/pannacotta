let modals: HTMLDialogElement[] = [];
const listeners = new Set<() => void>();
const quiet = new WeakSet<Element>();
const openers = new WeakMap<HTMLDialogElement, HTMLElement>();
const starts = new WeakMap<HTMLDialogElement, () => void>();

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
    modal.showModal();
    starts.get(modal)?.();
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

export function openModal(modal: HTMLDialogElement, moveFocus: () => void) {
  starts.set(modal, moveFocus);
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
