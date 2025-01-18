// import { useEffect } from "react";
import Provider from "./providers";
import RouteRenderer from "@/routes/route-renderer";
// import { initializeRefreshTimer } from "./lib/http-client";

function App() {
  // useEffect(() => {
  //   initializeRefreshTimer();
  // }, []);

  return (
    <Provider>
      <RouteRenderer />
    </Provider>
  );
}

export default App;
