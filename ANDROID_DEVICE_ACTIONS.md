# Android app-launch actions

The browser preview cannot launch installed Android apps. These actions run only in the native Capacitor Android app.

## Supported commands in this first pass

- "Open WhatsApp"
- "Open Phone" / "Open Dialer"
- "Open Settings"
- "Open Calendar" / "Open Google Calendar"

The command parser is deliberately allowlisted. The AI model cannot supply an arbitrary package name or URL. Phone opens the dialer only; it does not place a call or send a message.

## Add the Android platform

From the repository root:

```powershell
npm.cmd install
npx.cmd cap add android
```

If the `android` folder already exists locally, skip `cap add android`.

## Add Android package visibility declarations

Open `android/app/src/main/AndroidManifest.xml`. Add this `<queries>` block directly inside the outer `<manifest>` element, before the `<application>` element:

```xml
<queries>
    <package android:name="com.whatsapp" />
    <package android:name="com.android.settings" />
    <package android:name="com.google.android.calendar" />
    <package android:name="com.android.calendar" />
    <intent>
        <action android:name="android.intent.action.VIEW" />
        <data android:scheme="tel" />
    </intent>
</queries>
```

These entries declare only the specific apps and dialer URI that DARAPET checks. Do not add the broad `QUERY_ALL_PACKAGES` permission.

## Sync and open Android Studio

```powershell
npx.cmd cap sync android
npx.cmd cap open android
```

Build and run the app from Android Studio on a connected Android phone or emulator. Test each command from inside the installed DARAPET AI app.

## Important limitations

- WhatsApp must already be installed.
- Settings and Calendar package names can vary by Android manufacturer; this first version checks the listed common package IDs.
- Browser/GitHub Pages preview cannot launch phone apps.
- The first version only opens apps. It does not read private app data, send messages, place calls, or change device settings.
