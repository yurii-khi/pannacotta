function icon(d: string) {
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
        <path d={d} />
      </svg>
    );
  };
}

export const ArrowRight = icon("M5 12h14M13 6l6 6-6 6");
export const Chart = icon("M5 19V10M12 19V5M19 19v-6");
export const Copy = icon("M8 8h11v11H8zM5 16V5h11");
export const File = icon("M6 3h8l4 4v14H6zM14 3v4h4");
export const Folder = icon("M3 7h7l2 2h9v10H3z");
export const Home = icon("M4 11l8-7 8 7v9h-5v-6H9v6H4z");
export const Inbox = icon("M4 13l3-8h10l3 8v6H4zM4 13h5l1 2h4l1-2h5");
export const Moon = icon("M20 14.5A8.5 8.5 0 0 1 9.5 4 8.5 8.5 0 1 0 20 14.5z");
export const Plus = icon("M12 5v14M5 12h14");
export const Sun = icon(
  "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6L7 7M17 17l1.4 1.4M5.6 18.4L7 17M17 7l1.4-1.4",
);
export const Trash = icon("M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12");
