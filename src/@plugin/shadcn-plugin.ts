import plugin from "tailwindcss/plugin";

const shadcnPlugin = plugin(
  // Add css variable definitions to the base layer
  // eslint-disable-next-line func-names
  function ({ addBase }) {
    addBase({
      ":root": {
        // "--background": "147, 100%, 26%",
      },
    });
  },
  {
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
          sidebar: {
            DEFAULT: "hsl(var(--sidebar))",
            foreground: "hsl(var(--sidebar-foreground))",
            muted: {
              DEFAULT: "hsl(var(--sidebar-muted))",
              foreground: "hsl(var(--sidebar-muted-foreground))",
            },
          },
        },
        borderRadius: {
          lg: "var(--radius)",
          md: "calc(var(--radius) - 2px)",
          sm: "calc(var(--radius) - 4px)",
        },
        keyframes: {
          "accordion-down": {
            from: { height: "0" },
            to: { height: "var(--radix-accordion-content-height)" },
          },
          "accordion-up": {
            from: { height: "var(--radix-accordion-content-height)" },
            to: { height: "0" },
          },
          "ping-large": {
            "75%, 100%": {
              transform: "scale(3)",
              opacity: "0",
            },
          },
          "move-left": {
            "0%": {
              transform: "translateX(0%)",
            },
            "100%": {
              transform: "translateX(-50%)",
            },
          },
          "move-right": {
            "100%": {
              transform: "translateX(0%)",
            },
            "0%": {
              transform: "translateX(-50%)",
            },
          },
        },
        animation: {
          "accordion-down": "accordion-down 0.2s ease-out",
          "accordion-up": "accordion-up 0.2s ease-out",
          "ping-large": "ping-large 1s ease-in-out infinite",
          "move-left":"move-left 1s linear infinite",
          "move-right":"move-right 1s linear infinite",
        },
        backgroundImage: {
          "pattern-2": "url('/pattern-bg.png')",
          hero: "url('/hero.svg')",
        },
      },
    },
  }
);

export default shadcnPlugin;
