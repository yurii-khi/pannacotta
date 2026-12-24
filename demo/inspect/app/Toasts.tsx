import { ToastProvider } from "pannacotta";

export function Toasts() {
  return (
    <div
      data-inspect="ToastProvider"
      className="pointer-events-none sticky bottom-(--sheet,0px) z-30 h-0 transform-gpu"
    >
      <ToastProvider label="Workshop messages" severityLabels={{ success: "Done" }} />
    </div>
  );
}
