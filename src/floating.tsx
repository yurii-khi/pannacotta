import {
  autoUpdate,
  flip,
  FloatingTree,
  offset,
  shift,
  useFloating,
  useFloatingNodeId,
  useFloatingParentNodeId,
} from "@floating-ui/react";
import type { OpenChangeReason } from "@floating-ui/react";
import { createContext, useContext } from "react";
import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";

export const PortalRoot = createContext<HTMLElement | null | undefined>(undefined);

export type FloatingPlacement =
  "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";

export type TriggerProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> | undefined };

export type Trigger = ReactElement<TriggerProps>;

function surroundingsOf(reference: Element, host: Element) {
  const nearer = (selector: string) => {
    const match = reference.closest(selector);
    return match === host.closest(selector) ? null : match;
  };
  const mode = nearer(".dark, .pc-light");
  const style = getComputedStyle(reference);
  const scheme = style.getPropertyValue("--pc-scheme").trim();
  const isDark = scheme ? scheme === "dark" : mode?.matches(".dark");
  return {
    mode: mode ? (isDark ? "dark" : "pc-light") : undefined,
    name: nearer("[data-pc-theme]")?.getAttribute("data-pc-theme") ?? undefined,
    dir: style.direction,
  };
}

export function useFloatingPanel(
  open: boolean,
  onOpenChange: (open: boolean, event?: Event, reason?: OpenChangeReason) => void,
  placement: FloatingPlacement,
  gap: number,
) {
  const nodeId = useFloatingNodeId();
  const floating = useFloating({
    nodeId,
    open,
    onOpenChange: (next, event, reason) => {
      if (reason === "escape-key") event?.preventDefault();
      onOpenChange(next, event, reason);
    },
    placement,
    strategy: "fixed",
    whileElementsMounted: autoUpdate,
    middleware: [offset(gap), flip({ padding: 8 }), shift({ padding: 8 })],
  });
  const reference = floating.elements.domReference;
  const portalRoot = useContext(PortalRoot);
  const surroundings =
    open && reference ? surroundingsOf(reference, portalRoot ?? document.body) : undefined;
  const { setReference, setFloating } = floating.refs;
  return { ...floating, setReference, setFloating, surroundings, nodeId, portalRoot };
}

export function joinIds(...ids: (string | undefined)[]) {
  return ids.filter(Boolean).join(" ") || undefined;
}

export function withFloatingTree<P extends object>(Panel: (props: P) => ReactNode) {
  return function InFloatingTree(props: P) {
    return useFloatingParentNodeId() == null ? (
      <FloatingTree>
        <Panel {...props} />
      </FloatingTree>
    ) : (
      <Panel {...props} />
    );
  };
}
