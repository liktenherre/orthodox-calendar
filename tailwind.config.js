const { hairlineWidth } = require("nativewind/theme");

/** @type {import('tailwindcss').Config} */
module.exports = {
  // darkMode: "class", // Removed darkMode setting
  content: ["./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive))",
          foreground: "hsl(var(--destructive-foreground))",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },

        // Calendar specific colors for Orthodox Daily App
        calendar: {
          feast: "hsl(var(--feast-day))",
          "major-feast": "hsl(var(--major-feast))",
          fast: "hsl(var(--fast-day))",
          "strict-fast": "hsl(var(--strict-fast))",
        },

        // Terracotta color (replaced byzantine-gold)
        terracotta: "hsl(var(--terracotta))",
      },

      // Gradient presets for the app - updated for new theme
      backgroundImage: {
        "primary-gradient":
          "linear-gradient(to bottom right, hsl(var(--primary)), hsl(var(--muted)))",
        "header-gradient":
          "linear-gradient(to bottom, hsl(var(--primary)), hsl(var(--background)))",
      },
    },
  },
  plugins: [require("tailwindcss-animate")],
};
