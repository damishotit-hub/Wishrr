export type Theme = "light" | "dark";

export const THEME_STORAGE_KEY = "wishr-theme";
export const THEME_COLORS: Record<Theme, string> = {
  light: "#faf6ee",
  dark: "#17191f",
};

export function normalizeTheme(value: string | null | undefined): Theme {
  return value === "dark" ? "dark" : "light";
}

export function nextTheme(theme: Theme): Theme {
  return theme === "dark" ? "light" : "dark";
}

export function themeToggleLabel(theme: Theme): string {
  return theme === "dark" ? "Switch to light mode" : "Switch to dark mode";
}

// Runs before paint in the document head to prevent a light-mode flash.
export const themeInitScript = `(()=>{try{const t=localStorage.getItem('${THEME_STORAGE_KEY}')==='dark'?'dark':'light';document.documentElement.classList.toggle('dark',t==='dark');document.documentElement.style.colorScheme=t;const m=document.querySelector('meta[name="theme-color"]');if(m)m.setAttribute('content',t==='dark'?'${THEME_COLORS.dark}':'${THEME_COLORS.light}');}catch{}})()`;
