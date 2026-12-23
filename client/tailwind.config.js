export default {
  content: ["./index.html", "./src/**/*.{js,jsx}"],
  theme: {
    extend: {
      colors: {
        brand: {
          50: "#eff6ff",
          100: "#dbeafe",
          200: "#bfdbfe",
          300: "#7dd3fc",
          400: "#38bdf8",
          500: "#0ea5e9",
          600: "#2563eb",
          700: "#1d4ed8",
          800: "#1e40af",
          900: "#1e3a8a"
        },
        vi: {
          cyan: "#00b4f0",
          blue: "#2563eb",
          indigo: "#4f46e5",
          violet: "#7c3aed",
          purple: "#6d28d9",
          navy: "#070b1e",
          midnight: "#0d1433",
          surface: "#f4f7fc"
        }
      },
      boxShadow: {
        "vi-glow": "0 8px 30px -6px rgba(37, 99, 235, 0.35), 0 4px 16px -4px rgba(124, 58, 237, 0.28)"
      },
      backgroundImage: {
        "vi-gradient": "linear-gradient(135deg, #0284c7 0%, #2563eb 48%, #7c3aed 100%)",
        "vi-gradient-soft": "linear-gradient(135deg, rgba(14, 165, 233, 0.12) 0%, rgba(37, 99, 235, 0.12) 50%, rgba(124, 58, 237, 0.14) 100%)"
      }
    }
  },
  plugins: []
};
