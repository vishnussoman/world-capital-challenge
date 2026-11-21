/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 *
 * Capacitor Configuration for Google Play Store (.aab) packaging.
 * Run `npm run build` followed by `npx cap sync android` to bundle
 * this web app with native Google AdMob support.
 */

const config = {
  appId: 'com.worldcapitalchallenge.app',
  appName: 'World Capital Challenge',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  },
  android: {
    backgroundColor: '#020617',
    allowMixedContent: false
  }
};

export default config;
