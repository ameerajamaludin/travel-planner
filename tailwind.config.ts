import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/pages/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/features/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        primary: "#7357D9",
        lilac: "#E6DFFF",
        ink: "#29243D",
        surface: "#FFFFFF",
        canvas: "#FFF9F0",
        "winter-sky": "#C5E7FF",
        peach: "#FFC6B5",
        matcha: "#CDE8AD",
        lemon: "#FFEB99",
        strawberry: "#FFCFE0",
        danger: "#E11D48",
        "danger-strong": "#BE123C",
        "dubu-beige": "#E5C6A3",
        frosted: "#F5F1FF",
      },
      fontFamily: {
        heading: ["var(--font-outfit)", "system-ui", "sans-serif"],
        body: ["var(--font-plus-jakarta)", "var(--font-noto-sans-kr)", "system-ui", "sans-serif"],
        decorative: ["var(--font-caveat)", "cursive"],
      },
      minHeight: {
        touch: "44px",
      },
      minWidth: {
        touch: "44px",
      },
    },
  },
  plugins: [],
};
export default config;
