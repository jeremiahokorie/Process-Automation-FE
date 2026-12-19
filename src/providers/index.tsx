import React from "react";
import ReactQueryProvider from "./react-query-provider";
import ThemeProvider from "./theme-provider";
import ToastProvider from "./toast-provider";
import { GlobalProvider } from "./global-provider";
import BrandingEffects from "@/components/branding-effects";

export default function Provider({ children }: { children: React.ReactNode }) {
  return (
    <GlobalProvider>
      <ThemeProvider
      // defaultTheme="light"
      // attribute="class"
      // enableSystem
      // disableTransitionOnChange
      >
        <ReactQueryProvider>
          <BrandingEffects />
          {children}
          <ToastProvider />
        </ReactQueryProvider>
      </ThemeProvider>
    </GlobalProvider>
  );
}
