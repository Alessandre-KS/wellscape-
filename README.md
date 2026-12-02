# WellScape — Interactive Wellness & Virtual Garden

WellScape is a zero-build, responsive wellness web platform combining a 1-minute 4-pillar habits check with an evolving 5-stage virtual garden, interactive micro-activities, and dual Local/Global leaderboards.

## Quick Start

1. **Run Locally:** Double-click `index.html` to open directly in any modern browser, or serve the folder with any static server (e.g., `npx serve .` or VS Code Live Server).
2. **Verify Core Logic:** Run `node check.js` to execute the built-in assertions for quiz scoring, plant stage thresholds, nickname sanitization, and leaderboard sorting.

## Connecting Firebase Global Leaderboard (Optional)

WellScape works out of the box using a built-in Demo/Offline Global Leaderboard fallback. To enable live cloud syncing across phones and the booth laptop:

1. Create a project in the [Firebase Console](https://console.firebase.google.com/) and enable **Cloud Firestore**.
2. Register a Web App and copy your `firebaseConfig` object into [`js/firebase-config.js`](js/firebase-config.js).
3. Set simple public leaderboard rules in Firestore (adjust as needed for production):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /leaderboard/{entryId} {
      allow read: if true;
      allow create: if request.resource.data.nickname is string
                    && request.resource.data.nickname.size() >= 2
                    && request.resource.data.nickname.size() <= 16
                    && request.resource.data.points is number
                    && request.resource.data.points >= 0
                    && request.resource.data.points <= 1000;
    }
  }
}
```

## Using Booth / Kiosk Mode

1. Click **Booth Mode** in the top navigation bar on your showcase laptop.
2. Paste your live hosted URL (e.g., Vercel, Netlify, or GitHub Pages) into **Shareable Booth URL** and click **Update QR** so visitors can scan it with their phones.
3. Walk-in visitors without phones can click **Try It Here (New Visitor)** to reset session state and jump straight into the 1-minute wellness check without clearing the Local Booth Leaderboard.
