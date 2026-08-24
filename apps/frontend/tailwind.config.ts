import type { Config } from "tailwindcss";

/**
 * Design tokens transcribed from docs/design.md. Brand + accent colors are fixed
 * hexes (identical across themes); surface/text semantics use CSS variables that
 * flip in `.dark` (see app/globals.css). Averia Serif Libre = display/headings,
 * Inter = all UI — never swap the roles.
 */
const config: Config = {
  darkMode: "class",
  content: ["./app/**/*.{ts,tsx}", "./components/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        primary: { DEFAULT: "#1e00ff", active: "#078bff" },
        secondary: "#001896",
        ink: {
          DEFAULT: "#000000",
          secondary: "#31302e",
          muted: "#615d59",
          faint: "#a39e98",
        },
        canvas: { DEFAULT: "#ffffff", soft: "#f6f5f4" },
        hairline: "#e6e6e6",
        "surface-dark": "#191817",
        link: "#0075de",
        accent: {
          DEFAULT: "var(--accent)", // shadcn semantic (hover/selected fills); design.md scale below preserved
          sky: "#62aef0",
          purple: "#d6b6f6",
          pink: "#ff0098",
          orange: "#ff5100",
          teal: "#a100ff", // resolves to violet — name preserved per design.md
          green: "#84ff00",
          brown: "#ffe100", // resolves to yellow — name preserved per design.md
        },
        // Theme-flipping semantics (values from CSS variables)
        background: "var(--background)",
        foreground: "var(--foreground)",
        card: "var(--card)",
        border: "var(--border)",
        muted: "var(--muted)",
        // shadcn/ui semantic tokens (ADMIN surfaces only) — values flip in
        // app/globals.css :root/.dark. Existing accent/secondary above are
        // design.md brand tokens and stay untouched.
        popover: "var(--popover)",
        "popover-foreground": "var(--popover-foreground)",
        "primary-foreground": "var(--primary-foreground)",
        "secondary-foreground": "var(--secondary-foreground)",
        "muted-foreground": "var(--muted-foreground)",
        "accent-foreground": "var(--accent-foreground)",
        destructive: "var(--destructive)",
        "destructive-foreground": "var(--destructive-foreground)",
        input: "var(--input)",
        ring: "var(--ring)",
      },
      fontFamily: {
        display: ["var(--font-averia)", "Georgia", "serif"],
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
      },
      fontSize: {
        "display-1": ["64px", { lineHeight: "1.0", letterSpacing: "-2.125px", fontWeight: "700" }],
        "display-2": ["54px", { lineHeight: "1.04", letterSpacing: "-1.875px", fontWeight: "700" }],
        "heading-1": ["40px", { lineHeight: "1.1", letterSpacing: "-1px", fontWeight: "700" }],
        "heading-2": ["26px", { lineHeight: "1.23", letterSpacing: "-0.625px", fontWeight: "700" }],
        "heading-3": ["22px", { lineHeight: "1.27", letterSpacing: "-0.25px", fontWeight: "700" }],
        title: ["20px", { lineHeight: "1.4", letterSpacing: "-0.125px", fontWeight: "600" }],
        "body-md": ["16px", { lineHeight: "1.5" }],
        "body-sm": ["15px", { lineHeight: "1.33" }],
        button: ["16px", { lineHeight: "1.5", fontWeight: "500" }],
        caption: ["14px", { lineHeight: "1.43" }],
        eyebrow: ["12px", { lineHeight: "1.33", letterSpacing: "0.125px", fontWeight: "600" }],
      },
      spacing: {
        xxs: "4px",
        xs: "8px",
        sm: "12px",
        md: "16px",
        lg: "24px",
        xl: "28px",
        xxl: "32px",
      },
      borderRadius: {
        xs: "4px",
        sm: "5px",
        md: "8px",
        lg: "12px",
        xl: "16px",
        full: "9999px",
      },
      maxWidth: {
        container: "1440px",
        content: "1200px",
      },
      boxShadow: {
        lift: "0px 8px 12px rgba(0,0,0,0.1)",
      },
    },
  },
  plugins: [],
};

export default config;
