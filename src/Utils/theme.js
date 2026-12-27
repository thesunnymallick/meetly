const KEY = "meet-now";

export const getSavedTheme = () => {
  try {
    return localStorage.getItem(KEY) === "dark-theme"
      ? "dark-theme"
      : "light-theme";
  } catch {
    return "light-theme";
  }
};

export const applyTheme = (theme) => {
  document.body.className = theme;
  try {
    localStorage.setItem(KEY, theme);
  } catch {
    // Storage can be blocked; the theme still applies for this visit.
  }
};
