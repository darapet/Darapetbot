import type { CapacitorConfig } from "@capacitor/cli";

const config: CapacitorConfig = {
  appId: "name.darapet.ai",
  appName: "DARAPET AI",
  webDir: "dist",
  bundledWebRuntime: false,
  backgroundColor: "#070a16",
  android: {
    allowMixedContent: false
  }
};

export default config;