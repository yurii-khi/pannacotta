let modals: HTMLElement[] = [];
const listeners = new Set<() => void>();

function publish(next: HTMLElement[]) {
  modals = next;
  listeners.forEach((listener) => listener());
}

export function enterModal(modal: HTMLElement) {
  publish([...modals, modal]);
}

export function leaveModal(modal: HTMLElement) {
  publish(modals.filter((other) => other !== modal));
}

export function followModals(follow: (modals: HTMLElement[]) => void) {
  const listener = () => follow(modals);
  listener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
