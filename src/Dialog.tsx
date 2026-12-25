import { useMergeRefs } from "@floating-ui/react";
import { useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts.js";
import { cx } from "./cx.js";
import { canBeTabStop, canFocus, tabStops } from "./focus.js";
import { joinIds, PortalRoot } from "./floating.js";
import { IconButton } from "./IconButton.js";
import { closeModal, closeQuietly, isQuiet, leaveModal, openModal } from "./modals.js";
import { useScroller } from "./scroller.js";
import { Close } from "./tone.js";

type Heading =
  | { title: ReactNode; "aria-label"?: undefined; "aria-labelledby"?: undefined }
  | { title?: undefined; "aria-label": string; "aria-labelledby"?: undefined }
  | { title?: undefined; "aria-label"?: undefined; "aria-labelledby": string };

type ModalProps = Omit<
  ComponentPropsWithRef<"dialog">,
  "open" | "title" | "children" | "aria-label" | "aria-labelledby"
> &
  Heading & {
    open: boolean;
    onOpenChange: (open: boolean) => void;
    closeLabel?: string | undefined;
    footer?: ReactNode;
    children?: ReactNode;
  };

export type DialogProps = ModalProps & { description?: ReactNode };

export type DrawerProps = ModalProps & {
  closeLabel: string;
  side?: "start" | "end" | undefined;
  children: ReactNode;
};

const field = 'input:not([type="hidden"]), select, textarea';

function focusFirst(body: HTMLElement, first: HTMLElement | undefined) {
  if (!first) return;
  const { top, height } = first.getBoundingClientRect();
  if (top + height / 2 <= body.getBoundingClientRect().bottom) first.focus();
}

function Modal({
  fieldFirst = false,
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  footer,
  children,
  className,
  ref,
  onBeforeToggle,
  onClose,
  ...props
}: DialogProps & { fieldFirst?: boolean }) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const dialogRef = useMergeRefs([ref, setDialog]);
  const closeButton = useRef<HTMLButtonElement>(null);
  const { scroller, tabIndex } = useScroller();
  const hasFooter = hasContent(footer);
  const id = useId();
  const titleId = hasContent(title) ? `${id}-title` : undefined;
  const descriptionId = hasContent(description) ? `${id}-description` : undefined;

  useLayoutEffect(() => {
    if (!dialog) return;
    if (!open) {
      closeModal(dialog);
      if (dialog.open) dialog.close();
      return;
    }
    openModal(dialog, () => {
      const body = scroller.current;
      const stops = body ? tabStops(body) : [];
      return () => {
        const start = document.activeElement as HTMLElement;
        if (!body?.contains(start)) return;
        const first = stops.find(canFocus);
        const isPane = !start.hasAttribute("tabindex") && first && start.contains(first);
        if (start === body || isPane || (canBeTabStop(start) && !stops.includes(start)))
          focusFirst(body, first);
        if (fieldFirst && document.activeElement === closeButton.current)
          focusFirst(
            body,
            stops.find((stop) => stop.matches(field) && canFocus(stop)),
          );
      };
    });
    return () => leaveModal(dialog);
  }, [open, dialog, scroller, fieldFirst]);

  useLayoutEffect(() => () => void (dialog && closeQuietly(dialog)), [dialog]);

  return (
    <dialog
      closedby="any"
      {...props}
      ref={dialogRef}
      aria-labelledby={props["aria-labelledby"] ?? titleId}
      aria-describedby={joinIds(descriptionId, props["aria-describedby"])}
      onBeforeToggle={(event) => {
        if (isQuiet(event.target as Element)) return;
        onBeforeToggle?.(event);
        if (event.target === event.currentTarget && event.newState === "closed")
          closeModal(event.currentTarget);
      }}
      onClose={(event) => {
        if (event.target !== event.currentTarget || isQuiet(event.currentTarget)) return;
        if (event.currentTarget.open) return;
        onClose?.(event);
        closeModal(event.currentTarget);
        if (open) onOpenChange(false);
      }}
      className={cx(
        "bg-pc-surface text-pc-fg shadow-pc-pane backdrop:bg-pc-scrim forced-colors:border",
        className,
      )}
    >
      <PortalRoot value={dialog}>
        <div
          ref={scroller}
          tabIndex={tabIndex}
          className={cx(
            "grid min-h-0 flex-1 content-start gap-3 overflow-auto p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pc-primary",
            hasFooter ? "rounded-t-[inherit]" : "rounded-[inherit]",
          )}
        >
          {(titleId || closeLabel) && (
            <div className="flex items-start gap-3">
              {titleId && (
                <h2 id={titleId} className="min-w-0 flex-1 text-pc-title">
                  {title}
                </h2>
              )}
              {closeLabel && (
                <IconButton
                  ref={closeButton}
                  label={closeLabel}
                  icon={<Close />}
                  size="sm"
                  className="ms-auto -me-1"
                  onClick={() => dialog?.close()}
                />
              )}
            </div>
          )}
          {descriptionId && (
            <div id={descriptionId} className="text-pc-fg-muted">
              {description}
            </div>
          )}
          {children}
        </div>
        {hasFooter && (
          <div className="flex shrink-0 flex-wrap justify-end gap-2 p-4 pt-3">{footer}</div>
        )}
      </PortalRoot>
    </dialog>
  );
}

export function Dialog({ className, ...props }: DialogProps) {
  return <Modal fieldFirst {...props} className={cx("pc-dialog", className)} />;
}

export function Drawer({ side = "start", className, ...props }: DrawerProps) {
  return (
    <Modal
      {...props}
      className={cx("pc-drawer", side === "start" ? "pc-drawer-start" : "pc-drawer-end", className)}
    />
  );
}
