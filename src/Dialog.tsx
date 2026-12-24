import { useMergeRefs } from "@floating-ui/react";
import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";
import { joinIds, PortalRoot } from "./floating";
import { IconButton } from "./IconButton";
import { closeModal, enterModal, leaveModal } from "./modals";
import { field, focusable, useScroller } from "./scroller";
import { Close } from "./tone";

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
    children: ReactNode;
  };

export type DialogProps = ModalProps & { description?: ReactNode };

export type DrawerProps = ModalProps & { closeLabel: string; side?: "start" | "end" | undefined };

function focusFirst(body: HTMLElement, selector: string) {
  const fold = body.getBoundingClientRect().bottom;
  for (const control of body.querySelectorAll<HTMLElement>(selector)) {
    if (control.getBoundingClientRect().top > fold) return;
    control.focus();
    if (document.activeElement === control) return;
  }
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
  const opener = useRef<HTMLElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const { scroller, tabIndex } = useScroller();
  const hasFooter = hasContent(footer);
  const id = useId();
  const titleId = hasContent(title) ? `${id}-title` : undefined;
  const descriptionId = hasContent(description) ? `${id}-description` : undefined;

  useLayoutEffect(() => {
    if (open && !dialog?.open) {
      opener.current = document.activeElement as HTMLElement | null;
      dialog?.showModal();
      const body = scroller.current;
      if (body && document.activeElement === body) focusFirst(body, focusable);
      if (body && fieldFirst && document.activeElement === closeButton.current)
        focusFirst(body, field);
    }
    if (!open && dialog?.open) dialog.close();
    if (!open || !dialog) return;
    enterModal(dialog);
    return () => leaveModal(dialog);
  }, [open, dialog, scroller, fieldFirst]);

  useEffect(
    () => () => {
      const removedOpen = dialog?.open && !dialog.isConnected;
      if (removedOpen && document.activeElement === document.body) opener.current?.focus();
    },
    [dialog],
  );

  return (
    <dialog
      closedby="any"
      {...props}
      ref={dialogRef}
      aria-labelledby={props["aria-labelledby"] ?? titleId}
      aria-describedby={joinIds(descriptionId, props["aria-describedby"])}
      onBeforeToggle={(event) => {
        onBeforeToggle?.(event);
        if (event.target === event.currentTarget && event.newState === "closed")
          closeModal(event.currentTarget);
      }}
      onClose={(event) => {
        if (event.target !== event.currentTarget) return;
        onClose?.(event);
        if (event.currentTarget.open) return;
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
