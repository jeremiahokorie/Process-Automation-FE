/**
 * 1 secs = 1000 * 1
 * 5 secs = 1000 * 5
 * 1 minutes = 1000 * 60 * 1
 * 5 minutes = 1000 * 60 * 5
 */
const config = {
  baseUrl: import.meta.env.VITE_SHW_BASE_URL,
  wayBillPrintBaseUrl: import.meta.env.VITE_SHW_BASE_URL_2,
  googleApiKey: import.meta.env.VITE_SHW_GOOGLE_API_KEY,
  httpTimeout: 1000 * 60 * 2,
  idleTimeout: 1000 * 60 * 10,
  promptBeforeIdleTimeOut: 1000 * 60 * 1,
  origin:
    "Tower, 4th/5th Floor, Fortune, 27/29 Adeyemo Alakija St, Victoria Island, Lagos 106104, Lagos",
  destination: "14 Theo Okunisi street, Ketu",
};

export default config;
