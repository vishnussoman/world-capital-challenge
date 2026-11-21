# Atlas Quest: World Capitals

An interactive world geography quiz and map explorer built with React, TypeScript, Vite, D3 Geo projections, and a Capacitor + Google AdMob monetization layer ready for Google Play Store publishing.

---

## Local Development

```bash
npm install
npm run dev
```

- **Production Web Build:** `npm run build`
- **Type Check:** `npm run lint`

---

## Google AdMob & Play Store Setup Guide

The app currently runs in **Test Mode** using Google's official Test Ad Unit IDs. No AdMob account is required to develop or preview the app.

When you are ready to monetize and publish on the Google Play Store, follow the steps below.

---

### Step 1: Create Your Google AdMob Account

1. Go to [https://admob.google.com](https://admob.google.com) and sign in with your Google account.
2. Select your country, time zone, and billing currency, then accept the AdMob terms.
3. Complete your payment/publisher profile (required before live ads serve consistently).

---

### Step 2: Register Your App in AdMob

1. In the AdMob sidebar, click **Apps → Add app**.
2. Choose **Android** as the platform.
3. For *"Is the app listed on a supported app store?"*, select **No** (you can link it to Google Play right after publishing).
4. Enter the app name: **Atlas Quest: World Capitals**.
5. Click **Add App**.
6. Copy and save your **AdMob App ID** — it looks like:
   ```text
   ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY
   ```
   *(Notice the `~` tilde separator — this is your **App ID**, used in `AndroidManifest.xml`.)*

---

### Step 3: Create the 3 Ad Units

Inside your newly created app in AdMob, go to **Ad units → Add ad unit** and create each of the following:

| Format | Suggested Name | Where It Appears in the App |
| :--- | :--- | :--- |
| **Banner** | `Home_Stats_Adaptive_Banner` | Anchored cleanly above the bottom nav bar on **Home** and **Records & Trophies** (never shown during active timed quizzes). |
| **Interstitial** | `Post_Match_Interstitial` | Triggered on **Play Again** / **Main Menu** after every 2 completed 10-round matches. |
| **Rewarded** | `Free_Hint_Rewarded` | Opt-in **Free Hint** button during quizzes (pauses timer and unlocks a hint with 0 point penalty). |

Copy each **Ad Unit ID** — they look like:
```text
ca-app-pub-XXXXXXXXXXXXXXXX/ZZZZZZZZZZ
```
*(Notice the `/` slash separator — these are **Ad Unit IDs**, used in `.env`.)*

---

### Step 4: Configure Environment Variables (`.env`)

Create a `.env` file in the project root (based on `.env.example`):

```env
# Keep "true" during development/testing to avoid invalid traffic bans.
# Switch to "false" ONLY for signed Play Store release builds.
VITE_ADMOB_TESTING_MODE="false"

# Number of completed 10-round matches between post-game Interstitial ads
VITE_ADMOB_INTERSTITIAL_INTERVAL="2"

# Production Android AdMob Ad Unit IDs
VITE_ADMOB_BANNER_ID_ANDROID="ca-app-pub-XXXXXXXXXXXXXXXX/BANNER_ID"
VITE_ADMOB_INTERSTITIAL_ID_ANDROID="ca-app-pub-XXXXXXXXXXXXXXXX/INTERSTITIAL_ID"
VITE_ADMOB_REWARDED_ID_ANDROID="ca-app-pub-XXXXXXXXXXXXXXXX/REWARDED_ID"
```

> **Safety Default:** If `VITE_ADMOB_TESTING_MODE` is not set to `"false"`, or if any Ad Unit ID is left blank, the app automatically falls back to Google's official Test Ad Unit IDs.

---

### Step 5: Package for Android with Capacitor

1. Build the production web bundle:
   ```bash
   npm run build
   ```
2. Install Capacitor CLI and Android platform (one-time setup):
   ```bash
   npm install @capacitor/cli @capacitor/android
   npx cap add android
   ```
3. Sync web assets and AdMob plugins into the Android project:
   ```bash
   npx cap sync android
   ```
4. Open `android/app/src/main/AndroidManifest.xml` and add your **AdMob App ID** inside `<application>` and the `AD_ID` permission inside `<manifest>`:

   ```xml
   <!-- Inside <manifest> -->
   <uses-permission android:name="com.google.android.gms.permission.AD_ID" />

   <!-- Inside <application> -->
   <meta-data
       android:name="com.google.android.gms.ads.APPLICATION_ID"
       android:value="ca-app-pub-XXXXXXXXXXXXXXXX~YYYYYYYYYY" />
   ```

5. Open the Android project in Android Studio to test on a device and generate your signed `.aab` bundle:
   ```bash
   npx cap open android
   ```
   In Android Studio: **Build → Generate Signed App Bundle / APK → Android App Bundle (`.aab`)**.

---

### Step 6: Google Play Console & AdMob Compliance Checklist

Before submitting your `.aab` to Google Play:

- [ ] **Never click live ads on your own test devices** (always keep `VITE_ADMOB_TESTING_MODE="true"` until release).
- [ ] **App Content → Ads:** Declare **"Yes, my app contains ads"** in Google Play Console.
- [ ] **App Content → Data Safety:** Disclose that the app uses Advertising ID / AdMob SDK for advertising.
- [ ] **Privacy Policy:** Add a publicly accessible Privacy Policy URL in Play Console.
- [ ] **EU/UK GDPR Consent (UMP):** Configure a GDPR consent message in AdMob (**Privacy & messaging**); the app's `adManager` already calls `requestConsentInfo()` and `showConsentForm()` automatically at startup.
- [ ] **Families Policy (Under-13 Audience):** If targeting children under 13, enable child-directed treatment (`tagForChildDirectedTreatment: true`) in `src/utils/adManager.ts`.
- [ ] **`app-ads.txt`:** Host your AdMob `app-ads.txt` file at the root of your developer website domain once published.
- [ ] **Link App in AdMob:** After your app goes live on Google Play, link the Play Store listing in AdMob to maximize ad fill rates.

---

## Values Needed Once Your AdMob Account Is Ready

Once you complete Steps 1–3, these are the 4 values to plug in (or share to configure):

1. **Android Package ID** (currently `com.atlasquest.worldcapitals` in `capacitor.config.ts`)
2. **AdMob App ID** (`ca-app-pub-XXXX~YYYY`)
3. **Banner Ad Unit ID** (`ca-app-pub-XXXX/ZZZZ`)
4. **Interstitial Ad Unit ID** (`ca-app-pub-XXXX/ZZZZ`)
5. **Rewarded Ad Unit ID** (`ca-app-pub-XXXX/ZZZZ`)
