"use strict";

const assert = require("assert");
const app = require("./js/app.js");

// 1. Quiz scoring checks
const optimalResult = app.evaluateQuiz({
  sleep: 0,
  hydration: 0,
  movement: 0,
  stress: 0
});
assert.strictEqual(optimalResult.score, 100, "All optimal answers should score 100");
assert.strictEqual(optimalResult.pillarScores.length, 4, "Should evaluate all 4 pillars");
assert.ok(optimalResult.tips.length >= 2, "Should return at least 2 tips");

const lowResult = app.evaluateQuiz({
  sleep: 3,
  hydration: 3,
  movement: 3,
  stress: 3
});
assert.strictEqual(lowResult.score, 20, "All lowest answers should score 20");
assert.strictEqual(lowResult.tips.length, 3, "Should prioritize top 3 tips");

// 2. Plant stage boundary checks (multi-day progression)
const boundaries = [
  [0, 1, "Dormant Seed", 0],
  [19, 1, "Dormant Seed", 95],
  [20, 2, "Green Sprout", 0],
  [119, 2, "Green Sprout", 99],
  [120, 3, "Thriving Sapling", 0],
  [249, 3, "Thriving Sapling", 99],
  [250, 4, "Flowering Bud", 0],
  [399, 4, "Flowering Bud", 99],
  [400, 5, "Radiant Tree", 100],
  [520, 5, "Radiant Tree", 100]
];

for (const [pts, expectedStage, expectedName, expectedPct] of boundaries) {
  const stage = app.getPlantStage(pts);
  assert.strictEqual(stage.stage, expectedStage, `Points ${pts} should be stage ${expectedStage}`);
  assert.strictEqual(stage.name, expectedName, `Points ${pts} should be ${expectedName}`);
  assert.strictEqual(stage.progressPercent, expectedPct, `Points ${pts} progress should be ${expectedPct}%`);
}

// 3. Nickname sanitization checks
assert.strictEqual(app.sanitizeNickname("  ").valid, false, "Whitespace-only nickname should fail");
assert.strictEqual(app.sanitizeNickname("A").valid, false, "1-char nickname should fail");
const cleanOk = app.sanitizeNickname("  Zen   Cat\x07 ");
assert.strictEqual(cleanOk.valid, true, "Valid nickname should pass");
assert.strictEqual(cleanOk.value, "Zen Cat", "Should normalize spaces and strip control chars");
const clipped = app.sanitizeNickname("VeryLongNicknameExceedingSixteenChars");
assert.strictEqual(clipped.valid, true);
assert.strictEqual(clipped.value.length, 16, "Should cap nickname at 16 characters");

// 4. Leaderboard sorting checks
const sorted = app.sortLeaderboard(
  [
    { nickname: "B", points: 40, createdAt: 200 },
    { nickname: "A", points: 80, createdAt: 300 },
    { nickname: "C", points: 80, createdAt: 100 }
  ],
  2
);
assert.strictEqual(sorted.length, 2, "Should respect limit");
assert.strictEqual(sorted[0].nickname, "C", "Higher points and earlier timestamp wins tie");
assert.strictEqual(sorted[1].nickname, "A");

console.log("All WellScape unit checks passed!");

// 5. Booth-to-Visitor URL derivation checks
assert.strictEqual(
  app.deriveVisitorUrl("https://wellscape-758f0.web.app/booth"),
  "https://wellscape-758f0.web.app/",
  "Should strip /booth to visitor root"
);
assert.strictEqual(
  app.deriveVisitorUrl("https://wellscape-758f0.web.app/booth/"),
  "https://wellscape-758f0.web.app/",
  "Should strip /booth/ to visitor root"
);
assert.strictEqual(
  app.deriveVisitorUrl("https://wellscape-758f0.web.app/booth.html?test=1"),
  "https://wellscape-758f0.web.app/",
  "Should strip /booth.html and query string to visitor root"
);
assert.strictEqual(
  app.deriveVisitorUrl("https://alessandre-ks.github.io/wellscape-/booth"),
  "https://alessandre-ks.github.io/wellscape-/",
  "Should preserve subpath when stripping /booth"
);
assert.strictEqual(
  app.deriveVisitorUrl("file:///w:/ITELEC%20PROJECT/booth.html"),
  "file:///w:/ITELEC%20PROJECT/",
  "Should handle file:// booth.html cleanly"
);

console.log("All Booth URL checks passed!");

// 6. Upsert & anti-spam button state checks
const upserted = app.upsertLeaderboardEntry(
  [
    { id: "v_1", nickname: "ZenCat", points: 40, createdAt: 100 },
    { id: "v_2", nickname: "Sage", points: 60, createdAt: 200 }
  ],
  { id: "v_1", nickname: "ZenCat", points: 90, createdAt: 100 },
  10
);
assert.strictEqual(upserted.length, 2, "Upsert should replace existing id instead of duplicating");
assert.strictEqual(upserted[0].id, "v_1", "Updated higher score should re-sort to #1");
assert.strictEqual(upserted[0].points, 90);

const s0 = app.getSubmitButtonState({ points: 0, lastSubmittedPoints: null, lastSubmittedNickname: "" }, "ZenCat");
assert.deepStrictEqual(s0, { disabled: true, label: "Earn Points First" });

const s1 = app.getSubmitButtonState({ points: 20, lastSubmittedPoints: null, lastSubmittedNickname: "" }, "ZenCat");
assert.deepStrictEqual(s1, { disabled: false, label: "Post Score" });

const s2 = app.getSubmitButtonState({ points: 20, lastSubmittedPoints: 20, lastSubmittedNickname: "ZenCat" }, "ZenCat");
assert.deepStrictEqual(s2, { disabled: true, label: "Score Posted \u2713" });

const s3a = app.getSubmitButtonState({ points: 35, lastSubmittedPoints: 20, lastSubmittedNickname: "ZenCat" }, "ZenCat");
assert.deepStrictEqual(s3a, { disabled: false, label: "Update Score" });

const s3b = app.getSubmitButtonState({ points: 20, lastSubmittedPoints: 20, lastSubmittedNickname: "ZenCat" }, "ZenFox");
assert.deepStrictEqual(s3b, { disabled: false, label: "Update Score" });

console.log("All anti-spam upsert checks passed!");

// 7. Daily micro-activity reset checks
const dateKey = app.getLocalDateKey(new Date(2026, 11, 2, 19, 0, 0));
assert.strictEqual(dateKey, "2026-12-02", "Should format YYYY-MM-DD in local time");

const activeDaySession = {
  visitorId: "v_test_1",
  activityDate: "2026-12-02",
  points: 145,
  sunPoints: 30,
  waterPoints: 80,
  vitalityPoints: 35,
  breathingSessionsToday: 2,
  hydrationGlasses: 8,
  completedStretches: ["neck", "shoulder", "wrist"]
};

const sameDay = app.applyDailyReset(activeDaySession, "2026-12-02");
assert.strictEqual(sameDay.didReset, false, "Same day should not reset daily counters");
assert.strictEqual(sameDay.session.breathingSessionsToday, 2);
assert.strictEqual(sameDay.session.hydrationGlasses, 8);
assert.strictEqual(sameDay.session.completedStretches.length, 3);

const nextDay = app.applyDailyReset(activeDaySession, "2026-12-03");
assert.strictEqual(nextDay.didReset, true, "New calendar day should reset daily counters");
assert.strictEqual(nextDay.session.activityDate, "2026-12-03");
assert.strictEqual(nextDay.session.breathingSessionsToday, 0);
assert.strictEqual(nextDay.session.hydrationGlasses, 0);
assert.deepStrictEqual(nextDay.session.completedStretches, []);
assert.strictEqual(nextDay.session.points, 145, "Cumulative points must be preserved");
assert.strictEqual(nextDay.session.sunPoints, 30, "Cumulative sunPoints must be preserved");
assert.strictEqual(nextDay.session.waterPoints, 80, "Cumulative waterPoints must be preserved");
assert.strictEqual(nextDay.session.vitalityPoints, 35, "Cumulative vitalityPoints must be preserved");
assert.strictEqual(nextDay.session.visitorId, "v_test_1", "visitorId must be preserved");

const legacySession = {
  visitorId: "v_legacy",
  points: 50,
  hydrationGlasses: 3,
  completedStretches: ["neck"]
};
const legacyRes = app.applyDailyReset(legacySession, "2026-12-02");
assert.strictEqual(legacyRes.didReset, false, "Legacy session without activityDate should stamp today without wiping");
assert.strictEqual(legacyRes.session.activityDate, "2026-12-02");
assert.strictEqual(legacyRes.session.hydrationGlasses, 3);

console.log("All daily reset checks passed!");

// 8. Global leaderboard hard cap checks
assert.strictEqual(app.MAX_GLOBAL_ENTRIES, 200, "Hard cap should be 200 entries");
assert.strictEqual(app.canAcceptNewGlobalEntry(0, false, 200), true);
assert.strictEqual(app.canAcceptNewGlobalEntry(199, false, 200), true);
assert.strictEqual(app.canAcceptNewGlobalEntry(200, false, 200), false, "Should reject new entry when count is at 200");
assert.strictEqual(app.canAcceptNewGlobalEntry(200, true, 200), true, "Existing entry should still be allowed to update at 200");

console.log("All leaderboard cap checks passed!");

// 9. Nickname moderation (English + Filipino NSFW/troll + bypass + false-positive checks)
const allowedNames = [
  "Charles Rodelas",
  "Airon Rodelas",
  "Cassandra",
  "ZenCat",
  "Pepe",
  "Mark_1999",
  "Bob",
  "Titus"
];
for (const okName of allowedNames) {
  assert.strictEqual(app.isCleanNickname(okName), true, `Normal name "${okName}" should be allowed`);
  assert.strictEqual(app.sanitizeNickname(okName).valid, true, `sanitizeNickname should allow "${okName}"`);
}

const blockedNames = [
  "S3xMaster",
  "f u c k",
  "G4go",
  "T1t3",
  "K4nt0t",
  "Big Dick",
  "p0rn",
  "Player 69",
  "putangina",
  "fuuuuck",
  "boooob"
];
for (const badName of blockedNames) {
  assert.strictEqual(app.isCleanNickname(badName), false, `Inappropriate name "${badName}" should be blocked`);
  assert.strictEqual(app.sanitizeNickname(badName).valid, false, `sanitizeNickname should reject "${badName}"`);
}

assert.strictEqual(app.sanitizeNickname("<script>").valid, false, "HTML/script tags should be rejected");
assert.strictEqual(app.sanitizeNickname("🔥🚀").valid, false, "Emoji-only/disallowed chars should be rejected");

console.log("All nickname moderation checks passed!");

// 10. Cloud resume merge checks
const restored = app.applyCloudRestore(
  { visitorId: "v_old", points: 10, seedPlanted: false, lastView: "home" },
  { nickname: "ZenCat", points: 125, createdAt: 1700000000000 },
  "v_cloud_99"
);
assert.strictEqual(restored.visitorId, "v_cloud_99");
assert.strictEqual(restored.points, 125, "Should restore higher cloud points");
assert.strictEqual(restored.seedPlanted, true);
assert.strictEqual(restored.quizCompleted, true);
assert.strictEqual(restored.lastSubmittedNickname, "ZenCat");
assert.strictEqual(restored.lastSubmittedPoints, 125);
assert.strictEqual(restored.submittedCreatedAt, 1700000000000);
assert.strictEqual(restored.lastView, "garden");

const higherLocal = app.applyCloudRestore(
  { visitorId: "v_cloud_99", points: 160, seedPlanted: true, lastView: "home" },
  { nickname: "ZenCat", points: 125, createdAt: 1700000000000 },
  "v_cloud_99"
);
assert.strictEqual(higherLocal.points, 160, "Should never lower higher local points");

console.log("All cloud resume checks passed!");

// 11. Offline-to-online auto-sync checks
assert.strictEqual(
  app.shouldAutoSync({ points: 30, lastSubmittedNickname: "", lastSubmittedPoints: null, pendingCloudSync: false }),
  false,
  "Should NOT auto-sync when user has not entered a nickname"
);
assert.strictEqual(
  app.shouldAutoSync({ points: 40, lastSubmittedNickname: "ZenCat", lastSubmittedPoints: 40, pendingCloudSync: false }),
  false,
  "Should NOT auto-sync when already up to date"
);
assert.strictEqual(
  app.shouldAutoSync({ points: 55, lastSubmittedNickname: "ZenCat", lastSubmittedPoints: 40, pendingCloudSync: false }),
  true,
  "Should auto-sync when offline points exceed lastSubmittedPoints"
);
assert.strictEqual(
  app.shouldAutoSync({ points: 30, lastSubmittedNickname: "ZenCat", lastSubmittedPoints: null, pendingCloudSync: true }),
  true,
  "Should auto-sync when offline submission is queued"
);

const syncBtnState = app.getSubmitButtonState(
  { points: 30, lastSubmittedPoints: null, lastSubmittedNickname: "ZenCat", pendingCloudSync: true },
  "ZenCat"
);
assert.deepStrictEqual(syncBtnState, { disabled: false, label: "Sync Score" });

console.log("All offline auto-sync checks passed!");

// 12. Move My Plant QR transfer token & merge checks
const sampleMoveSession = {
  points: 135,
  sunPoints: 30,
  waterPoints: 80,
  vitalityPoints: 25,
  seedPlanted: true,
  quizCompleted: true,
  activityDate: "2026-12-04",
  breathingSessionsToday: 2,
  hydrationGlasses: 8,
  completedStretches: ["neck", "shoulder", "wrist"]
};
const encodedToken = app.encodeTransferToken(sampleMoveSession);
const decodedToken = app.decodeTransferToken(encodedToken);
assert.ok(decodedToken, "Valid transfer token should decode");
assert.strictEqual(decodedToken.points, 135);
assert.strictEqual(decodedToken.sunPoints, 30);
assert.strictEqual(decodedToken.waterPoints, 80);
assert.strictEqual(decodedToken.vitalityPoints, 25);
assert.strictEqual(decodedToken.seedPlanted, true);
assert.strictEqual(decodedToken.quizCompleted, true);
assert.deepStrictEqual(decodedToken.completedStretches, ["neck", "shoulder", "wrist"]);

const tamperedJson = JSON.stringify({
  p: 999999,
  s: -50,
  w: 50,
  v: 10,
  sp: 1,
  qc: 1,
  d: "2026-12-04",
  b: 99,
  h: 99,
  st: ["neck", "evil_script"]
});
const tamperedToken = Buffer.from(tamperedJson, "utf8")
  .toString("base64")
  .replace(/\+/g, "-")
  .replace(/\//g, "_")
  .replace(/=+$/, "");
const clamped = app.decodeTransferToken(tamperedToken);
assert.strictEqual(clamped.points, 1000, "Tampered points must clamp to 1000");
assert.strictEqual(clamped.sunPoints, 0, "Negative sunPoints must clamp to 0");
assert.strictEqual(clamped.breathingSessionsToday, 2, "Breathing must clamp to daily limit");
assert.strictEqual(clamped.hydrationGlasses, 8, "Hydration must clamp to daily limit");
assert.deepStrictEqual(clamped.completedStretches, ["neck"], "Invalid stretch IDs must be stripped");
assert.strictEqual(app.decodeTransferToken("!!!invalid-token!!!"), null, "Invalid token must return null");

const mergedSameDay = app.applyLocalTransfer(
  { visitorId: "v_new_phone", points: 150, sunPoints: 0, waterPoints: 0, vitalityPoints: 0, activityDate: "2026-12-04" },
  decodedToken,
  "2026-12-04"
);
assert.strictEqual(mergedSameDay.visitorId, "v_new_phone", "Preserves target device visitorId");
assert.strictEqual(mergedSameDay.points, 150, "Never lowers higher local points");
assert.strictEqual(mergedSameDay.lastView, "garden");
assert.strictEqual(mergedSameDay.hydrationGlasses, 8);

const mergedNextDay = app.applyLocalTransfer(
  { visitorId: "v_new_phone", points: 0 },
  decodedToken,
  "2026-12-05"
);
assert.strictEqual(mergedNextDay.points, 135, "Preserves cumulative points on next day");
assert.strictEqual(mergedNextDay.hydrationGlasses, 0, "Resets daily counters when moved on a new day");

assert.ok(
  app.buildMovePlantUrl("https://wellscape-758f0.web.app/", { points: 40, lastSubmittedPoints: null }).indexOf("?move=") !== -1,
  "Unsynced session should build private ?move= URL"
);
assert.strictEqual(
  app.buildMovePlantUrl("https://wellscape-758f0.web.app/", {
    visitorId: "v_abc123",
    points: 40,
    lastSubmittedPoints: 40,
    pendingCloudSync: false
  }),
  "https://wellscape-758f0.web.app/?id=v_abc123",
  "Synced session should build ?id= URL"
);

console.log("All Move My Plant QR transfer checks passed!");
