/** @type {import('tailwindcss').Config} */
export default {
  content: ["./index.html", "./src/**/*.{ts,tsx}"],
  theme: {
    extend: {
      colors: {
        // Editorial Institutional Palette
        slatebrand: {
          DEFAULT: "#182A36",
          950: "#0D171E",
          900: "#122029",
          800: "#182A36",
          700: "#243B4A",
          600: "#355164",
        },
        ivory: {
          DEFAULT: "#F3F0E9",
          50: "#FAF9F6",
          100: "#F3F0E9",
          200: "#E8E3D8",
          300: "#D9D2C4",
        },
        sage: {
          DEFAULT: "#687A68",
          light: "#E6EAE5",
          dark: "#4B594B",
        },
        terracotta: {
          DEFAULT: "#A65E42",
          light: "#F2E6E1",
          dark: "#884A32",
        },
        gold: {
          DEFAULT: "#C5A56A",
          light: "#F5EFE2",
          dark: "#9B7E47",
        },
        charcoal: "#262B2D",

        // Remap legacy utility token names to the restrained palette so every
        // sub-component stays harmonious with zero stray neon/purple hues.
        navy: {
          950: "#101B23",
          900: "#182A36",
          850: "#1E3341",
          800: "#243B4A",
          700: "#334F61",
        },
        accent: {
          cyan: "#687A68",
          blue: "#182A36",
          sky: "#C5A56A",
          indigo: "#4B594B",
          violet: "#A65E42",
        },
      },
      fontFamily: {
        serif: ['"Playfair Display"', "Georgia", "Cambria", "serif"],
        display: ['"Playfair Display"', "Georgia", "serif"],
        ui: ['"DM Sans"', "system-ui", "sans-serif"],
        sans: ['"Source Sans 3"', "system-ui", "-apple-system", "sans-serif"],
        mono: ['"IBM Plex Mono"', "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        soft: "0 12px 32px -16px rgba(24, 42, 54, 0.16)",
        editorial: "0 2px 12px rgba(24, 42, 54, 0.06)",
      },
    },
  },
  plugins: [],
};
