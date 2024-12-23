import plugin from "tailwindcss/plugin";
// import colors from "tailwindcss/colors"

const shwPlugin = plugin(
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
          success: {
            DEFAULT: "hsl(var(--success))",
            foreground: "hsl(var(--success-foreground))",
          },
          sidebar: {
            DEFAULT: "hsl(var(--sidebar))",
            foreground: "hsl(var(--sidebar-foreground))",
          },
          flame: {
            DEFAULT: "hsl(var(--flame))",
            foreground: "hsl(var(--flame-foreground))",
          },
          deepblue: {
            DEFAULT: "hsl(var(--deepblue))",
            foreground: "hsl(var(--deepblue-foreground))",
          },
          warning: {
            DEFAULT: "hsl(var(--warning))",
            foreground: "hsl(var(--warning-foreground))",
          },
          caution: {
            DEFAULT: "hsl(var(--caution))",
            foreground: "hsl(var(--caution-foreground))",
          },
          danger: {
            DEFAULT: "hsl(var(--danger))",
            foreground: "hsl(var(--danger-foreground))",
          },
        },
        borderRadius: {},
        boxShadow: {
          "custom-inset": "0px -3px 6px 0px #0000001F inset",
        },
        fontFamily: {
          jarkartaBold: ["jarkarta-bold", "cursive"],
          jarkartaMedium: ["jarkarta-medium", "cursive"],
          jarkartaRegular: ["jarkarta-regular", "cursive"],
          jarkartaLight: ["jarkarta-light", "cursive"],
        },
      },
    },
  }
);

export default shwPlugin;
