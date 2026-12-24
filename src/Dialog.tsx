import { useMergeRefs } from "@floating-ui/react";
import { useId, useLayoutEffect, useState } from "react";
import type { ComponentPropsWithRef, ReactNode } from "react";
import { hasContent } from "./buttonParts";
import { cx } from "./cx";
import { firstTabStop, isSkippedByTab } from "./focus";
import { joinIds, PortalRoot } from "./floating";
import { IconButton } from "./IconButton";
import { closeModal, closeQuietly, isQuiet, leaveModal, openModal } from "./modals";
import { useScroller } from "./scroller";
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
    children: ReactNode;
  };

export type DialogProps = ModalProps & { description?: ReactNode };

export type DrawerProps = ModalProps & { closeLabel: string; side?: "start" | "end" | undefined };

function Modal({
  open,
  onOpenChange,
  title,
  description,
  closeLabel,
  children,
  className,
  ref,
  onBeforeToggle,
  onClose,
  ...props
}: ModalProps & { description?: ReactNode }) {
  const [dialog, setDialog] = useState<HTMLDialogElement | null>(null);
  const dialogRef = useMergeRefs([ref, setDialog]);
  const { scroller, tabIndex } = useScroller();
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
      const start = document.activeElement;
      if (body && (start === body || (body.contains(start) && isSkippedByTab(start))))
        firstTabStop(body)?.focus();
    });
    return () => leaveModal(dialog);
  }, [open, dialog, scroller]);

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
          className="grid min-h-0 flex-1 content-start gap-3 overflow-auto rounded-[inherit] p-4 focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-pc-primary"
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
      </PortalRoot>
    </dialog>
  );
}

export function Dialog({ className, ...props }: DialogProps) {
  return <Modal {...props} className={cx("pc-dialog", className)} />;
}

export function Drawer({ side = "start", className, ...props }: DrawerProps) {
  return (
    <Modal
      {...props}
      className={cx("pc-drawer", side === "start" ? "pc-drawer-start" : "pc-drawer-end", className)}
    />
  );
}
