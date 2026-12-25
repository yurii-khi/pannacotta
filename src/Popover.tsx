import {
  FloatingFocusManager,
  FloatingNode,
  FloatingPortal,
  useClick,
  useDismiss,
  useInteractions,
  useMergeRefs,
  useRole,
} from "@floating-ui/react";
import { cloneElement, useState } from "react";
import type { ReactNode } from "react";
import { cx } from "./cx.js";
import { joinIds, useFloatingPanel, withFloatingTree } from "./floating.js";
import type { FloatingPlacement, Trigger, TriggerProps } from "./floating.js";

type Name =
  | { label: string; "aria-labelledby"?: undefined }
  | { label?: undefined; "aria-labelledby": string };

export type PopoverProps = Omit<TriggerProps, "children" | "aria-labelledby"> &
  Name & {
    trigger: Trigger;
    children: ReactNode;
    open?: boolean | undefined;
    defaultOpen?: boolean | undefined;
    onOpenChange?: ((open: boolean) => void) | undefined;
    placement?: FloatingPlacement | undefined;
    panelClassName?: string | undefined;
  };

function PopoverPanel({
  label,
  "aria-labelledby": labelledBy,
  trigger,
  children,
  open: controlledOpen,
  defaultOpen = false,
  onOpenChange,
  placement = "bottom-start",
  panelClassName,
  ref,
  ...props
}: PopoverProps) {
  const [uncontrolledOpen, setUncontrolledOpen] = useState(defaultOpen);
  const open = controlledOpen ?? uncontrolledOpen;
  const setOpen = (next: boolean) => {
    if (controlledOpen === undefined) setUncontrolledOpen(next);
    onOpenChange?.(next);
  };
  const { setReference, setFloating, floatingStyles, context, surroundings, nodeId, portalRoot } =
    useFloatingPanel(open, setOpen, placement, 8);
  const { getReferenceProps, getFloatingProps } = useInteractions([
    useClick(context),
    useDismiss(context),
    useRole(context, { role: "dialog" }),
    { reference: props },
  ]);
  const triggerRef = useMergeRefs([setReference, trigger.props.ref, ref]);

  return (
    <FloatingNode id={nodeId}>
      {cloneElement(trigger, {
        ...getReferenceProps(trigger.props),
        ref: triggerRef,
        "aria-describedby": joinIds(trigger.props["aria-describedby"], props["aria-describedby"]),
      })}
      {open && (
        <FloatingPortal root={portalRoot}>
          <FloatingFocusManager context={context} modal={false}>
            <div
              {...getFloatingProps()}
              ref={setFloating}
              data-pc-theme={surroundings?.name}
              dir={surroundings?.dir}
              aria-label={label}
              aria-labelledby={labelledBy}
              style={floatingStyles}
              className={cx(
                "z-50 pc-popover pc-glass text-pc-fg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-pc-primary",
                surroundings?.mode,
                panelClassName,
              )}
            >
              {children}
            </div>
          </FloatingFocusManager>
        </FloatingPortal>
      )}
    </FloatingNode>
  );
}

export const Popover = withFloatingTree(PopoverPanel);
