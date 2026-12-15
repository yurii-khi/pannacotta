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
import type { HTMLAttributes, ReactElement, ReactNode, Ref } from "react";

export type FloatingPlacement =
  "top" | "top-start" | "top-end" | "bottom" | "bottom-start" | "bottom-end" | "left" | "right";

export type TriggerProps = HTMLAttributes<HTMLElement> & { ref?: Ref<HTMLElement> | undefined };

export type Trigger = ReactElement<TriggerProps>;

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
    onOpenChange,
    placement,
    whileElementsMounted: autoUpdate,
    middleware: [offset(gap), flip({ padding: 8 }), shift({ padding: 8 })],
  });
  const dark = open && floating.elements.domReference?.closest(".dark") != null;
  const { setReference, setFloating } = floating.refs;
  return { ...floating, setReference, setFloating, dark, nodeId };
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
