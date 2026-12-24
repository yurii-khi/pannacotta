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

export function followTopModal(follow: (modal: HTMLElement | undefined) => void) {
  const listener = () => follow(modals.at(-1));
  listener();
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}
