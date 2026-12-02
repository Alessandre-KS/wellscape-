# WellScape — Interactive Wellness & Virtual Garden

WellScape is a zero-build, responsive wellness web platform combining a 1-minute 4-pillar habits check with an evolving 5-stage virtual garden, interactive micro-activities, and dual Local/Global leaderboards.

## Live Links

* **Visitor Web App:** [https://wellscape-758f0.web.app/](https://wellscape-758f0.web.app/)
* **Event Booth Display (Kiosk & QR):** [https://wellscape-758f0.web.app/booth](https://wellscape-758f0.web.app/booth)
* **Mirror URL:** [https://wellscape-758f0.firebaseapp.com/](https://wellscape-758f0.firebaseapp.com/)
* **GitHub Repository:** [https://github.com/Alessandre-KS/wellscape-](https://github.com/Alessandre-KS/wellscape-)
* **Firebase Console:** [WellScape Project Overview](https://console.firebase.google.com/project/wellscape-758f0/overview)

## Quick Start

1. **Run Locally:** Double-click [`index.html`](index.html) to open directly in any modern browser, or serve the folder with any static server (e.g., `npx serve .` or VS Code Live Server).
2. **Verify Core Logic:** Run `node check.js` ([`check.js`](check.js)) to execute the built-in assertions for quiz scoring, plant stage thresholds, nickname sanitization, Booth URL derivation, and leaderboard sorting.

## Using Booth Display (`/booth`)

WellScape separates the public visitor app from the event booth kiosk screen:

* **Visitor App ([`index.html`](index.html) / [wellscape-758f0.web.app](https://wellscape-758f0.web.app/)):** Share this link (or QR code) with visitors so they only see the quiz, virtual garden, micro-activities, and leaderboards.
* **Booth Display ([`booth.html`](booth.html) / [wellscape-758f0.web.app/booth](https://wellscape-758f0.web.app/booth)):** Open on your showcase laptop/monitor to display the scannable visitor QR code, live real-time Top-10 Global Leaderboard, **New Visitor Reset**, and **Try It Here (New Visitor)** walk-in button.

## Connecting Firebase Global Leaderboard & Hosting

WellScape is pre-wired in [`js/firebase-config.js`](js/firebase-config.js) and [`firebase.json`](firebase.json), and falls back gracefully to Demo/Offline Mode if Wi-Fi drops.

To redeploy updates to Firebase Hosting:

```powershell
npx -y firebase-tools@latest deploy --only hosting --project wellscape-758f0
```

Recommended Firestore rules for the `leaderboard` collection in the [Firebase Console](https://console.firebase.google.com/project/wellscape-758f0/firestore/rules):

```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /leaderboard/{entryId} {
      allow read: if true;
      allow create: if request.resource.data.keys().hasOnly([
                      'nickname', 'points', 'stage', 'stageName', 'createdAt'
                    ])
                    && request.resource.data.nickname is string
                    && request.resource.data.nickname.size() >= 2
                    && request.resource.data.nickname.size() <= 16
                    && request.resource.data.points is number
                    && request.resource.data.points >= 0
                    && request.resource.data.points <= 1000
                    && request.resource.data.stage is int
                    && request.resource.data.stage >= 1
                    && request.resource.data.stage <= 5
                    && request.resource.data.stageName is string
                    && request.resource.data.createdAt is number;
      allow update, delete: if false;
    }
  }
}
```
