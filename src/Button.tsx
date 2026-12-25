import type { ComponentPropsWithRef, MouseEvent, ReactElement, ReactNode } from "react";
import { buttonBase, buttonSizes, buttonVariants, hasContent, IconSlot } from "./buttonParts.js";
import type { ButtonSize, ButtonVariant, RenderLinkTarget } from "./buttonParts.js";
import { cx } from "./cx.js";
import { Spinner } from "./Spinner.js";

type ButtonOptions = {
  children?: ReactNode;
  variant?: ButtonVariant | undefined;
  size?: ButtonSize | undefined;
  iconStart?: ReactNode;
  iconEnd?: ReactNode;
};

export type ButtonProps = Omit<ComponentPropsWithRef<"button">, "children"> &
  ButtonOptions & { loading?: boolean | undefined };

export type ButtonLinkProps = (
  | (Omit<ComponentPropsWithRef<"a">, "children" | "type"> & { href: string; render?: undefined })
  | RenderLinkTarget
) &
  ButtonOptions & { loading?: undefined };

function blockClick(event: MouseEvent) {
  event.preventDefault();
}

export const Button: ((props: ButtonLinkProps) => ReactElement) &
  ((props: ButtonProps) => ReactElement) = ({
  variant = "secondary",
  size = "md",
  iconStart,
  iconEnd,
  loading = false,
  className,
  children,
  ...props
}: (ButtonProps & { href?: undefined; render?: undefined }) | ButtonLinkProps) => {
  const withStart = hasContent(iconStart);
  const withEnd = hasContent(iconEnd);
  const spinnerOverLabel = loading && !withStart && !withEnd;
  const look = cx(buttonBase, buttonVariants[variant], buttonSizes[size], className);
  const content = (
    <>
      {withStart && <IconSlot>{loading ? <Spinner /> : iconStart}</IconSlot>}
      {hasContent(children) && (
        <span data-part="label" className="relative">
          <span className={spinnerOverLabel ? "opacity-0" : undefined}>{children}</span>
          {spinnerOverLabel && (
            <span aria-hidden="true" className="absolute inset-0 grid place-items-center">
              <Spinner />
            </span>
          )}
        </span>
      )}
      {withEnd && <IconSlot>{loading && !withStart ? <Spinner /> : iconEnd}</IconSlot>}
    </>
  );

  const off = "aria-disabled" in props && String(props["aria-disabled"]) === "true";
  if (props.render) {
    const { render, ...link } = props;
    return render({
      ...link,
      ...(off && { onClick: blockClick }),
      className: look,
      children: content,
    });
  }
  if (props.href !== undefined)
    return (
      <a
        {...props}
        {...(off && { href: undefined, role: "link", tabIndex: 0, onClick: blockClick })}
        className={look}
      >
        {content}
      </a>
    );
  const { type = "button", onClick, ...button } = props;
  return (
    <button
      {...button}
      type={type}
      aria-busy={loading || props["aria-busy"]}
      aria-disabled={loading || props["aria-disabled"]}
      onClick={loading ? blockClick : onClick}
      className={look}
    >
      {content}
    </button>
  );
};
