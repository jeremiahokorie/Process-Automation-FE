import type { Config } from "tailwindcss";
// import tailwindDebugScreen from "tailwindcss-debug-screens";
import tailwindForm from "@tailwindcss/forms";
import tailwindAspectRatio from "@tailwindcss/aspect-ratio";
import tailwindContainerQueries from "@tailwindcss/container-queries";
import tailwindScrollbar from "tailwind-scrollbar";
import tailwindAnimate from "tailwindcss-animate";
import shadcnPlugin from "./shadcn-plugin";
import shwPlugin from "./shw-plugin";
// import rizzuiPlugin from "./rizzui-plugin";

/**
 * https://github.com/tailwindlabs/headlessui/tree/main/packages/%40headlessui-tailwindcss
 * https://github.com/tailwindlabs/tailwindcss-container-queries
 */

const shwPreset = {
  content: [],
  plugins: [
    shadcnPlugin,
    shwPlugin,
    // rizzuiPlugin,
    // tailwindDebugScreen,
    tailwindForm,
    tailwindAspectRatio,
    tailwindContainerQueries,
    tailwindAnimate,
    tailwindScrollbar({ nocompatible: true }),
    // tailwindcssHeadless({ prefix: "ui" }),
  ],
} satisfies Config;

export default shwPreset;
