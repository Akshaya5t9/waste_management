/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        ink: "#FFFFFF",
        panel: "#F3F7F1",
        panel2: "#E8F0E3",
        panel3: "#DCEAD5",
        rule: "#D3E0CC",
        bone: "#132018",
        bone2: "#57694F",
        accent: "#1E9150",
        accentDeep: "#146B3B",
        teal: "#0E8F7C",
        tealDeep: "#0B7566",
        gold: "#A8760C",
        red: "#C1352F",
      },
      fontFamily: {
        display: ["'Space Grotesk'", "sans-serif"],
        body: ["'Inter'", "sans-serif"],
        mono: ["'JetBrains Mono'", "monospace"],
      },
    },
  },
  plugins: [],
};
