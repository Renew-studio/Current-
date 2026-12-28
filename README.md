# Current

## Install on your phone
1. Put the files of current-web.zip on a web host with an https address.
2. Open that address in Chrome on your Android phone.
3. Tap "Install app" on the menu (or Chrome menu > Add to Home screen).

## Play Store build (computer with Node.js and Android Studio)
1. `npm install`
2. `npx cap add android`
3. In android/app/src/main/AndroidManifest.xml add `<uses-permission android:name="android.permission.VIBRATE"/>`
4. `npm run android`
5. Set the launcher icon from store/icon-512.png, then Build > Generate Signed App Bundle. Keep the key file safe.

Before the first upload: change appId in capacitor.config.json if you want another (it cannot change later), and add your email to store/privacy-policy.html.

## Files
- www/index.html, style.css, game.js: the game
- www/manifest.webmanifest, sw.js: install and offline support
- store/: icon, feature graphic, screenshots, privacy policy

Ads: add an AdMob plugin and define window.showRewardedAd(done) and window.showInterstitial().
