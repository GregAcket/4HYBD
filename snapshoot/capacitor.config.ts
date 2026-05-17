import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "io.ionic.starter",
  appName: "snapshoot",
  webDir: "dist",
  server: {
    androidScheme: "http",
    cleartext: true,
    // Emulator live-reload — décommenter url si commenté se lance sur téléphone
    // url: "http://10.0.2.2:5173",
  },
};

export default config;
