
window.WELLSCAPE_FIREBASE_CONFIG = {
  apiKey: "AIzaSyCsv3k7xRtH9CsutxKZqgbZoY1_e8YXyeo",
  authDomain: "wellscape-758f0.firebaseapp.com",
  projectId: "wellscape-758f0",
  storageBucket: "wellscape-758f0.firebasestorage.app",
  messagingSenderId: "474446625191",
  appId: "1:474446625191:web:4a870b21fd239119859e82"
};

window.isWellScapeFirebaseConfigured = function () {
  var cfg = window.WELLSCAPE_FIREBASE_CONFIG;
  if (!cfg || typeof cfg !== "object") return false;
  var hasApiKey = typeof cfg.apiKey === "string" && cfg.apiKey.trim() !== "" && cfg.apiKey.indexOf("YOUR_") !== 0;
  var hasProject = typeof cfg.projectId === "string" && cfg.projectId.trim() !== "" && cfg.projectId.indexOf("YOUR_") !== 0;
  return hasApiKey && hasProject;
};
