import {
  FloatingNode,
  FloatingPortal,
  safePolygon,
  useDismiss,
  useFocus,
  useHover,
  useInteractions,
  useMergeRefs,
} from "@floating-ui/react";
import type { OpenChangeReason } from "@floating-ui/react";
import { cloneElement, useId, useRef, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "./cx.js";
import { joinIds, useFloatingPanel, withFloatingTree } from "./floating.js";
import type { FloatingPlacement, Trigger, TriggerProps } from "./floating.js";

export type TooltipProps = Omit<TriggerProps, "content" | "children"> & {
  content: ReactNode;
  children: Trigger;
  placement?: FloatingPlacement | undefined;
  delay?: number | undefined;
  describes?: boolean | undefined;
  panelClassName?: string | undefined;
};

const pointerReasons: (OpenChangeReason | undefined)[] = ["hover", "safe-polygon"];

function TooltipPanel({
  content,
  children,
  placement = "top",
  delay = 400,
  describes = true,
  panelClassName,
  ref,
  ...props
}: TooltipProps) {
  const [open, setOpen] = useState(false);
  const openedByFocus = useRef(false);
  const id = useId();
  const { setReference, setFloating, floatingStyles, context, surroundings, nodeId, portalRoot } =
    useFloatingPanel(
      open,
      (next, _event, reason) => {
        if (next && reason === "focus") openedByFocus.current = true;
        if (!next && openedByFocus.current && pointerReasons.includes(reason)) return;
        if (!next) openedByFocus.current = false;
        setOpen(next);
      },
      placement,
      6,
    );
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useHover(context, { delay: { open: delay, close: 0 }, handleClose: safePolygon() }),
    useFocus(context),
    useDismiss(context),
    { reference: props },
  ]);
  const triggerRef = useMergeRefs([setReference, children.props.ref, ref]);

  return (
    <FloatingNode id={nodeId}>
      {cloneElement(children, {
        ...getReferenceProps(children.props),
        ref: triggerRef,
        "aria-describedby": joinIds(
          children.props["aria-describedby"],
          props["aria-describedby"],
          open && describes ? id : undefined,
        ),
      })}
      {open && (
        <FloatingPortal root={portalRoot}>
          <div
            {...getFloatingProps()}
            ref={setFloating}
            dir={surroundings?.dir}
            id={id}
            role="tooltip"
            data-pc-theme={surroundings?.name}
            style={floatingStyles}
            className={cx(
              "z-50 pc-tooltip pc-glass text-pc-fg",
              surroundings?.mode,
              panelClassName,
            )}
          >
            {content}
          </div>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

export const Tooltip = withFloatingTree(TooltipPanel);
