let modals: HTMLDialogElement[] = [];
const listeners = new Set<() => void>();

function publish(next: HTMLDialogElement[]) {
  modals = next;
  listeners.forEach((listener) => listener());
}

export function enterModal(modal: HTMLDialogElement) {
  publish([...modals, modal]);
}

export function leaveModal(modal: HTMLDialogElement) {
  publish(modals.filter((other) => other !== modal));
}

export function closeModal(modal: HTMLDialogElement) {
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
