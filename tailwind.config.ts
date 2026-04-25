import type { Config } from "tailwindcss";

const config: Config = {
  content: ["./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        bg: "#FAFAF8",
        surface: "#FFFFFF",
        ink: {
          DEFAULT: "#1F1B16",
          soft: "#5B5650",
          mute: "#8A857F",
        },
        rose: {
          DEFAULT: "#F43F5E",
          soft: "#FDA4AF",
          wash: "#FFE4E6",
        },
        amber: {
          soft: "#FCD34D",
          wash: "#FEF3C7",
        },
        teal: {
          soft: "#5EEAD4",
          wash: "#CCFBF1",
        },
        violet: {
          soft: "#C4B5FD",
          wash: "#EDE9FE",
        },
        line: "#EFECE6",
      },
      fontFamily: {
        sans: ['"Plus Jakarta Sans"', "system-ui", "sans-serif"],
      },
      borderRadius: {
        card: "16px",
      },
      boxShadow: {
        card: "0 2px 12px rgba(0,0,0,0.06)",
        cardHover: "0 6px 20px rgba(0,0,0,0.08)",
      },
    },
  },
  plugins: [],
};

export default config;
