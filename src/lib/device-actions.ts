import { Capacitor } from "@capacitor/core";
import { AppLauncher } from "@capacitor/app-launcher";

type AppTarget = {
  label: string;
  candidates: string[];
};

const APP_TARGETS: Record<string, AppTarget> = {
  whatsapp: { label: "WhatsApp", candidates: ["com.whatsapp"] },
  phone: { label: "Phone", candidates: ["tel:"] },
  dialer: { label: "Phone", candidates: ["tel:"] },
  settings: { label: "Android Settings", candidates: ["com.android.settings"] },
  "android settings": { label: "Android Settings", candidates: ["com.android.settings"] },
  calendar: {
    label: "Calendar",
    candidates: ["com.google.android.calendar", "com.android.calendar"]
  },
  "google calendar": {
    label: "Google Calendar",
    candidates: ["com.google.android.calendar", "com.android.calendar"]
  }
};

export type DeviceActionResult =
  | { handled: false }
  | { handled: true; message: string };

function getRequestedApp(message: string): AppTarget | null {
  const match = message.trim().match(
    /^(?:(?:can|could|would)\\s+you\\s+)?(?:please\\s+)?(?:open|launch|start|go\\s+to)\\s+(?:the\\s+)?(whatsapp|phone|dialer|settings|android\\s+settings|calendar|google\\s+calendar)(?:\\s+app)?(?:\\s+for\\s+me)?[.!? ]*$/i
  );
  if (!match) return null;
  return APP_TARGETS[match[1].toLowerCase()] ?? null;
}

/**
 * Only explicit, allowlisted open-app commands are handled here.
 * The model cannot provide arbitrary package names or URLs.
 */
export async function handleDeviceAction(message: string): Promise<DeviceActionResult> {
  const target = getRequestedApp(message);
  if (!target) return { handled: false };

  if (!Capacitor.isNativePlatform()) {
    return {
      handled: true,
      message: `Opening ${target.label} requires the installed Android version of DARAPET AI. This browser preview cannot launch phone apps yet.`
    };
  }

  for (const candidate of target.candidates) {
    try {
      const available = await AppLauncher.canOpenUrl({ url: candidate });
      if (!available.value) continue;

      const result = await AppLauncher.openUrl({ url: candidate });
      if (result.completed) {
        return { handled: true, message: `Opening ${target.label} now.` };
      }
    } catch {
      // Try the next known candidate. No arbitrary URL is ever accepted.
    }
  }

  return {
    handled: true,
    message: `I couldn't find a supported ${target.label} app on this device.`
  };
}
