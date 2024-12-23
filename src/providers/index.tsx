import React from "react";
import ReactQueryProvider from "./react-query-provider";
import ThemeProvider from "./theme-provider";
import ToastProvider from "./toast-provider";
import { GlobalProvider } from "./global-provider";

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
          {children}
          <ToastProvider />
        </ReactQueryProvider>
      </ThemeProvider>
    </GlobalProvider>
  );
}
