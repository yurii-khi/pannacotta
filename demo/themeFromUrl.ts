export function themeFromUrl() {
  const params = new URLSearchParams(location.search);
  const theme = params.get("theme");
  const dark = params.has("dark");
  const root = document.documentElement;
  if (theme) root.dataset.pcTheme = theme;
  root.classList.toggle("dark", dark);
  root.classList.toggle("bg-pc-canvas", dark || theme !== null);
  if (dark) return "dark";
  return theme ? "light" : undefined;
}
