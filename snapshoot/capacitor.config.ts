import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.ionic.starter",
  appName: "snapshoot",
  webDir: "dist",
  server: {
    url: "http://10.0.2.2:5173",
    androidScheme: "http",
    cleartext: true,
  },
};

export default config;
