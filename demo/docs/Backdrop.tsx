export function Backdrop() {
  return (
    <div aria-hidden className="absolute inset-0 -z-10 overflow-hidden">
      <div className="absolute end-[8%] top-0 aspect-square h-40 max-h-full rounded-full bg-pc-warning shadow-pc-filled" />
      <div className="absolute start-[12%] bottom-0 aspect-square h-32 max-h-full rounded-full bg-pc-info shadow-pc-filled" />
    </div>
  );
}
