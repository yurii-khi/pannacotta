function icon(path: string) {
  return function Icon() {
    return (
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d={path} />
      </svg>
    );
  };
}

export const All = icon("M5 7h14M5 12h14M5 17h14");
export const Booked = icon("M5 6h14v14H5zM5 10h14M9 4v4M15 4v4");
export const Wrench = icon("M14 7a4 4 0 0 1 5-4l-2.5 3 1.5 2 3-1a4 4 0 0 1-5 4L7 20l-3-3z");
export const Check = icon("M5 13l4 4L19 7");
export const Plus = icon("M12 5v14M5 12h14");
export const Sidebar = icon("M4 5h16v14H4zM10 5v14");
export const Folder = icon("M3 7h7l2 2h9v10H3z");
export const Page = icon("M6 3h8l4 4v14H6zM14 3v4h4");
export const Print = icon("M7 9V4h10v5M7 17H4V9h16v8h-3M7 14h10v6H7z");
