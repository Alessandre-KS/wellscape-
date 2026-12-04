(function (root) {
  "use strict";

  var STORAGE_KEYS = {
    SESSION: "wellscape_session_v1",
    LOCAL_BOARD: "wellscape_local_board_v1",
    MOCK_GLOBAL: "wellscape_mock_global_v1",
    BOOTH_URL: "wellscape_booth_url_v1"
  };

  var QUIZ_QUESTIONS = [
    {
      id: "sleep",
      pillar: "Sleep & Recovery",
      question: "How rested do you usually feel when waking up for your day?",
      tip: "Aim for a consistent wind-down cue 30 minutes before bed—dimming screens helps your body reset naturally.",
      options: [
        { label: "7–9 hours of solid sleep; I wake up refreshed", score: 25, tag: "Optimal" },
        { label: "6–7 hours; mostly okay with slight grogginess", score: 18, tag: "Steady" },
        { label: "Irregular sleep; often tired by midday", score: 10, tag: "Needs care" },
        { label: "Under 5 hours or restless most nights", score: 5, tag: "Priority" }
      ]
    },
    {
      id: "hydration",
      pillar: "Daily Hydration",
      question: "How much plain water do you typically drink during a busy day?",
      tip: "Keep a glass or bottle beside your workspace and take three sips every time you switch tasks.",
      options: [
        { label: "7–8+ glasses steadily throughout the day", score: 25, tag: "Optimal" },
        { label: "5–6 glasses, mostly around meals", score: 18, tag: "Steady" },
        { label: "2–4 glasses; I rely mostly on coffee or tea", score: 10, tag: "Needs care" },
        { label: "1 glass or less; I frequently forget to drink", score: 5, tag: "Priority" }
      ]
    },
    {
      id: "movement",
      pillar: "Movement & Posture",
      question: "How often do you step away from screens to move or stretch?",
      tip: "Try a 60-second shoulder and neck stretch after every hour of desk or screen work.",
      options: [
        { label: "30+ minutes of active movement plus regular stretch breaks", score: 25, tag: "Optimal" },
        { label: "Light walking or occasional stretches during the day", score: 18, tag: "Steady" },
        { label: "Mostly seated, with only brief walks", score: 10, tag: "Needs care" },
        { label: "Seated for hours at a time with almost no breaks", score: 5, tag: "Priority" }
      ]
    },
    {
      id: "stress",
      pillar: "Stress & Mental Load",
      question: "How manageable has your daily stress level felt this week?",
      tip: "Use a 30-second box breathing pause (4s inhale, 4s hold, 4s exhale) between responsibilities to lower tension.",
      options: [
        { label: "Calm and balanced; I have reliable ways to unwind", score: 25, tag: "Optimal" },
        { label: "Manageable, though busy schedules spike tension", score: 18, tag: "Steady" },
        { label: "Frequently overwhelmed with little downtime", score: 10, tag: "Needs care" },
        { label: "Constantly drained or running on empty", score: 5, tag: "Priority" }
      ]
    }
  ];

  var DAILY_LIMITS = {
    breathing: 2,
    hydration: 8,
    stretches: 3
  };

  var PLANT_STAGES = [
    {
      stage: 1,
      name: "Dormant Seed",
      minPoints: 0,
      nextThreshold: 20,
      nextName: "Green Sprout",
      caption: "Your wellness seed is nestled in rich soil. Complete the check or an activity to sprout!"
    },
    {
      stage: 2,
      name: "Green Sprout",
      minPoints: 20,
      nextThreshold: 120,
      nextName: "Thriving Sapling",
      caption: "First fresh leaves! Keep nurturing daily with breathwork, water, and stretches."
    },
    {
      stage: 3,
      name: "Thriving Sapling",
      minPoints: 120,
      nextThreshold: 250,
      nextName: "Flowering Bud",
      caption: "Strong roots and steady stems—your daily habits are taking hold."
    },
    {
      stage: 4,
      name: "Flowering Bud",
      minPoints: 250,
      nextThreshold: 400,
      nextName: "Radiant Tree",
      caption: "Vibrant petals are opening! A little more daily care brings full bloom."
    },
    {
      stage: 5,
      name: "Radiant Tree",
      minPoints: 400,
      nextThreshold: null,
      nextName: null,
      caption: "Full sanctuary bloom! Your mind, body, and virtual garden are flourishing."
    }
  ];

  var STRETCHES = [
    {
      id: "neck",
      title: "Neck Tilt Release",
      desc: "Sit tall, relax your shoulders, and gently tilt your right ear toward your right shoulder for 10s, then switch sides.",
      svg: '<svg viewBox="0 0 90 90" width="84" height="84" fill="none"><circle cx="45" cy="28" r="13" fill="#E6F0E9" stroke="#446B51" stroke-width="2.5"/><path d="M24 68C24 53 33 46 45 46C57 46 66 53 66 68" stroke="#608C6E" stroke-width="3" stroke-linecap="round"/><path d="M26 24C20 27 19 35 24 39" stroke="#E4A853" stroke-width="2.5" stroke-linecap="round"/><path d="M64 24C70 27 71 35 66 39" stroke="#E4A853" stroke-width="2.5" stroke-linecap="round"/></svg>'
    },
    {
      id: "shoulder",
      title: "Shoulder Roll Reset",
      desc: "Lift both shoulders up toward your ears, roll them slowly backward and down in big circles to release upper-back tension.",
      svg: '<svg viewBox="0 0 90 90" width="84" height="84" fill="none"><circle cx="45" cy="26" r="12" fill="#E6F0E9" stroke="#446B51" stroke-width="2.5"/><path d="M22 68C22 51 32 45 45 45C58 45 68 51 68 68" stroke="#608C6E" stroke-width="3" stroke-linecap="round"/><path d="M20 42A10 10 0 1 1 30 52" stroke="#E4A853" stroke-width="2.5" stroke-linecap="round"/><path d="M70 42A10 10 0 1 0 60 52" stroke="#E4A853" stroke-width="2.5" stroke-linecap="round"/></svg>'
    },
    {
      id: "wrist",
      title: "Wrist & Finger Stretch",
      desc: "Extend one arm forward with palm facing out, gently pull fingers back with your other hand for 10s, then switch hands.",
      svg: '<svg viewBox="0 0 90 90" width="84" height="84" fill="none"><path d="M18 54H48L58 34" stroke="#446B51" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/><path d="M58 34L66 28M58 34L68 35M58 34L65 42" stroke="#608C6E" stroke-width="2.5" stroke-linecap="round"/><path d="M40 30C47 26 55 26 60 30" stroke="#6EA8C7" stroke-width="2.5" stroke-linecap="round" stroke-dasharray="3 3"/></svg>'
    }
  ];

  var HYDRATION_TIPS = [
    "Keep a reusable bottle within arm’s reach while working or studying.",
    "Even mild hydration dips can trigger afternoon fatigue and headaches.",
    "Pair every cup of coffee or tea with one glass of plain water.",
    "Cool or room-temperature water helps refresh focus between tasks."
  ];

  var SEED_MOCK_GLOBAL = [];

  function evaluateQuiz(answers) {
    var total = 0;
    var pillarScores = [];
    for (var i = 0; i < QUIZ_QUESTIONS.length; i++) {
      var q = QUIZ_QUESTIONS[i];
      var chosenIdx = answers && typeof answers[q.id] === "number" ? answers[q.id] : 3;
      var option = q.options[chosenIdx] || q.options[q.options.length - 1];
      total += option.score;
      pillarScores.push({
        id: q.id,
        pillar: q.pillar,
        score: option.score,
        max: 25,
        tag: option.tag,
        tip: q.tip
      });
    }

    var sortedLowest = pillarScores.slice().sort(function (a, b) {
      return a.score - b.score;
    });

    var tips = [];
    for (var j = 0; j < sortedLowest.length && tips.length < 3; j++) {
      if (sortedLowest[j].score < 25 || tips.length < 2) {
        tips.push(sortedLowest[j].pillar + ": " + sortedLowest[j].tip);
      }
    }

    return {
      score: Math.max(0, Math.min(100, total)),
      pillarScores: pillarScores,
      tips: tips
    };
  }

  function getPlantStage(points) {
    var safePts = Math.max(0, Number(points) || 0);
    var active = PLANT_STAGES[0];
    for (var i = 0; i < PLANT_STAGES.length; i++) {
      if (safePts >= PLANT_STAGES[i].minPoints) {
        active = PLANT_STAGES[i];
      }
    }

    var progressPercent = 100;
    if (active.nextThreshold !== null) {
      var span = active.nextThreshold - active.minPoints;
      progressPercent = Math.min(100, Math.max(0, Math.round(((safePts - active.minPoints) / span) * 100)));
    }

    return {
      stage: active.stage,
      name: active.name,
      minPoints: active.minPoints,
      nextThreshold: active.nextThreshold,
      nextName: active.nextName,
      progressPercent: progressPercent,
      caption: active.caption
    };
  }

  var BLOCKED_NICKNAME_ROOTS = [
    "fuck", "fck", "fuk", "shit", "bitch", "porn", "hentai", "penis", "vagina",
    "boob", "dildo", "blowjob", "handjob", "milf", "nsfw", "nude", "horny",
    "orgasm", "rape", "nigg", "fagg", "retard", "whore", "slut", "cunt",
    "cock", "dick", "pussy", "asshole", "bastard", "motherf", "bdsm",
    "onlyfans", "sex", "xxx", "puta", "putang", "tangina", "gago", "ulol",
    "tarantado", "pakyu", "kantot", "jakol", "iyot", "kupal", "burat",
    "puke", "puki", "bilat", "kepyas", "kiffy", "bayag", "libog", "chupa",
    "titi", "tite", "pota", "punyeta", "hinayupak", "etits", "pokpok"
  ];

  var BLOCKED_NICKNAME_WORDS = [
    "ass", "cum", "tit", "tits", "bobo", "tanga", "suso", "bastos",
    "hoe", "thot", "anal", "fap", "kys", "nazi", "hitler", "69"
  ];

  var LEET_MAP = {
    "0": "o",
    "1": "i",
    "3": "e",
    "4": "a",
    "5": "s",
    "7": "t",
    "8": "b",
    "@": "a",
    "$": "s"
  };

  // ponytail: wordlist + leetspeak heuristic; upgrade path is Firebase App Check + moderation API or presenter admin view
  function isCleanNickname(raw) {
    if (typeof raw !== "string") return false;
    var trimmed = raw.trim();
    if (!/^[a-zA-Z0-9 ._-]+$/.test(trimmed)) return false;

    var lower = trimmed.toLowerCase();
    var mapped = lower.replace(/[0134578@$]/g, function (ch) {
      return LEET_MAP[ch] || ch;
    });

    var compactRaw = mapped.replace(/[^a-z0-9]/g, "");
    var compact1 = mapped.replace(/(.)\1{2,}/g, "$1").replace(/[^a-z0-9]/g, "");
    var compact2 = mapped.replace(/(.)\1{2,}/g, "$1$1").replace(/[^a-z0-9]/g, "");

    for (var i = 0; i < BLOCKED_NICKNAME_ROOTS.length; i++) {
      var root = BLOCKED_NICKNAME_ROOTS[i];
      if (
        compactRaw.indexOf(root) !== -1 ||
        compact1.indexOf(root) !== -1 ||
        compact2.indexOf(root) !== -1
      ) {
        return false;
      }
    }

    var tokenSources = [lower, mapped, mapped.replace(/(.)\1{2,}/g, "$1")];
    for (var s = 0; s < tokenSources.length; s++) {
      var tokens = tokenSources[s].split(/[^a-z0-9]+/);
      for (var t = 0; t < tokens.length; t++) {
        if (!tokens[t]) continue;
        if (BLOCKED_NICKNAME_WORDS.indexOf(tokens[t]) !== -1) {
          return false;
        }
      }
    }

    return true;
  }

  function sanitizeNickname(raw) {
    if (typeof raw !== "string") {
      return { valid: false, value: "", error: "Please enter a nickname." };
    }
    // Strip ASCII control characters and normalize whitespace
    var cleaned = raw.replace(/[\u0000-\u001F\u007F]/g, "").replace(/\s+/g, " ").trim();
    if (cleaned.length < 2) {
      return { valid: false, value: cleaned, error: "Nickname must be at least 2 characters." };
    }
    if (cleaned.length > 16) {
      cleaned = cleaned.slice(0, 16).trim();
    }
    if (!/^[a-zA-Z0-9 ._-]+$/.test(cleaned)) {
      return { valid: false, value: cleaned, error: "Use only letters, numbers, spaces, or . _ -" };
    }
    if (!isCleanNickname(cleaned)) {
      return { valid: false, value: cleaned, error: "Please choose a respectful, family-friendly nickname." };
    }
    return { valid: true, value: cleaned, error: "" };
  }

  function sortLeaderboard(entries, limit) {
    var max = typeof limit === "number" ? limit : 10;
    if (!Array.isArray(entries)) return [];
    return entries
      .slice()
      .sort(function (a, b) {
        var diff = (Number(b.points) || 0) - (Number(a.points) || 0);
        if (diff !== 0) return diff;
        return (Number(a.createdAt) || 0) - (Number(b.createdAt) || 0);
      })
      .slice(0, max);
  }

  function deriveVisitorUrl(boothHref) {
    if (typeof boothHref !== "string") return "";
    var clean = boothHref.trim().split(/[?#]/)[0];
    return clean.replace(/\/booth(?:\.html)?\/?$/i, "/");
  }

  function upsertLeaderboardEntry(entries, entry, limit) {
    var list = Array.isArray(entries) ? entries.slice() : [];
    var idx = -1;
    if (entry && entry.id) {
      for (var i = 0; i < list.length; i++) {
        if (list[i] && list[i].id === entry.id) {
          idx = i;
          break;
        }
      }
    }
    if (idx !== -1) {
      list[idx] = entry;
    } else if (entry) {
      list.push(entry);
    }
    return sortLeaderboard(list, limit);
  }

  function getSubmitButtonState(session, rawNickname) {
    var pts = Number(session && session.points) || 0;
    if (pts <= 0) {
      return { disabled: true, label: "Earn Points First" };
    }
    if (session && session.pendingCloudSync) {
      return { disabled: false, label: "Sync Score" };
    }
    var hasSubmitted = session && session.lastSubmittedPoints !== null && session.lastSubmittedPoints !== undefined;
    if (!hasSubmitted) {
      return { disabled: false, label: "Post Score" };
    }
    var lastPts = Number(session.lastSubmittedPoints) || 0;
    var nickClean = sanitizeNickname(rawNickname).value;
    if (pts <= lastPts && nickClean === (session.lastSubmittedNickname || "")) {
      return { disabled: true, label: "Score Posted \u2713" };
    }
    return { disabled: false, label: "Update Score" };
  }

  function shouldAutoSync(session) {
    if (!session || typeof session !== "object") return false;
    var pts = Number(session.points) || 0;
    if (pts <= 0) return false;
    if (!sanitizeNickname(session.lastSubmittedNickname).valid) return false;
    if (session.pendingCloudSync) return true;
    if (session.lastSubmittedPoints === null || session.lastSubmittedPoints === undefined) return true;
    return pts > Number(session.lastSubmittedPoints);
  }

  function getLocalDateKey(dateObj) {
    var d = dateObj instanceof Date ? dateObj : new Date();
    var y = String(d.getFullYear());
    var m = String(d.getMonth() + 1);
    var day = String(d.getDate());
    return y + "-" + (m.length < 2 ? "0" + m : m) + "-" + (day.length < 2 ? "0" + day : day);
  }

  function applyDailyReset(session, todayKey) {
    var copy = {};
    if (session && typeof session === "object") {
      for (var k in session) {
        if (Object.prototype.hasOwnProperty.call(session, k)) {
          copy[k] = Array.isArray(session[k]) ? session[k].slice() : session[k];
        }
      }
    }
    var key = todayKey || getLocalDateKey();
    if (!copy.activityDate) {
      copy.activityDate = key;
      return { session: copy, didReset: false };
    }
    if (copy.activityDate !== key) {
      copy.activityDate = key;
      copy.breathingSessionsToday = 0;
      copy.hydrationGlasses = 0;
      copy.completedStretches = [];
      return { session: copy, didReset: true };
    }
    return { session: copy, didReset: false };
  }

  var MAX_GLOBAL_ENTRIES = 200;

  function canAcceptNewGlobalEntry(currentCount, entryExists, maxEntries) {
    if (entryExists) return true;
    var limit = typeof maxEntries === "number" ? maxEntries : MAX_GLOBAL_ENTRIES;
    return (Number(currentCount) || 0) < limit;
  }

  function applyCloudRestore(session, cloudDoc, visitorId) {
    var copy = {};
    if (session && typeof session === "object") {
      for (var k in session) {
        if (Object.prototype.hasOwnProperty.call(session, k)) {
          copy[k] = Array.isArray(session[k]) ? session[k].slice() : session[k];
        }
      }
    }
    if (!cloudDoc || typeof cloudDoc !== "object") {
      return copy;
    }
    if (visitorId) copy.visitorId = visitorId;
    var cloudPts = Number(cloudDoc.points) || 0;
    copy.points = Math.max(Number(copy.points) || 0, cloudPts);
    copy.seedPlanted = true;
    copy.quizCompleted = true;
    if (typeof cloudDoc.nickname === "string" && cloudDoc.nickname.trim()) {
      copy.lastSubmittedNickname = cloudDoc.nickname.trim();
    }
    copy.lastSubmittedPoints = cloudPts;
    copy.pendingCloudSync = false;
    if (typeof cloudDoc.createdAt === "number") {
      copy.submittedCreatedAt = cloudDoc.createdAt;
    }
    copy.lastView = "garden";
    return copy;
  }

  var VALID_STRETCH_IDS = ["neck", "shoulder", "wrist"];

  function toBase64Url(str) {
    var b64 = typeof Buffer !== "undefined"
      ? Buffer.from(str, "utf8").toString("base64")
      : btoa(unescape(encodeURIComponent(str)));
    return b64.replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
  }

  function fromBase64Url(token) {
    var b64 = token.replace(/-/g, "+").replace(/_/g, "/");
    while (b64.length % 4 !== 0) {
      b64 += "=";
    }
    return typeof Buffer !== "undefined"
      ? Buffer.from(b64, "base64").toString("utf8")
      : decodeURIComponent(escape(atob(b64)));
  }

  function clampInt(val, min, max) {
    var num = Math.round(Number(val));
    if (!isFinite(num)) return min;
    return Math.max(min, Math.min(max, num));
  }

  function encodeTransferToken(session) {
    var src = session && typeof session === "object" ? session : {};
    var stretches = Array.isArray(src.completedStretches)
      ? src.completedStretches.filter(function (id) {
          return VALID_STRETCH_IDS.indexOf(id) !== -1;
        })
      : [];
    var compact = {
      p: clampInt(src.points, 0, 1000),
      s: clampInt(src.sunPoints, 0, 1000),
      w: clampInt(src.waterPoints, 0, 1000),
      v: clampInt(src.vitalityPoints, 0, 1000),
      sp: src.seedPlanted ? 1 : 0,
      qc: src.quizCompleted ? 1 : 0,
      d: typeof src.activityDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(src.activityDate)
        ? src.activityDate
        : getLocalDateKey(),
      b: clampInt(src.breathingSessionsToday, 0, DAILY_LIMITS.breathing),
      h: clampInt(src.hydrationGlasses, 0, DAILY_LIMITS.hydration),
      st: stretches
    };
    return toBase64Url(JSON.stringify(compact));
  }

  function decodeTransferToken(token) {
    if (typeof token !== "string" || token.length === 0 || token.length > 1024) {
      return null;
    }
    if (!/^[A-Za-z0-9_-]+$/.test(token)) {
      return null;
    }
    try {
      var parsed = JSON.parse(fromBase64Url(token));
      if (!parsed || typeof parsed !== "object") return null;
      var stretches = [];
      if (Array.isArray(parsed.st)) {
        for (var i = 0; i < parsed.st.length; i++) {
          var id = parsed.st[i];
          if (VALID_STRETCH_IDS.indexOf(id) !== -1 && stretches.indexOf(id) === -1) {
            stretches.push(id);
          }
        }
      }
      var dateStr =
        typeof parsed.d === "string" && /^\d{4}-\d{2}-\d{2}$/.test(parsed.d)
          ? parsed.d
          : getLocalDateKey();
      return {
        points: clampInt(parsed.p, 0, 1000),
        sunPoints: clampInt(parsed.s, 0, 1000),
        waterPoints: clampInt(parsed.w, 0, 1000),
        vitalityPoints: clampInt(parsed.v, 0, 1000),
        seedPlanted: Boolean(parsed.sp),
        quizCompleted: Boolean(parsed.qc),
        activityDate: dateStr,
        breathingSessionsToday: clampInt(parsed.b, 0, DAILY_LIMITS.breathing),
        hydrationGlasses: clampInt(parsed.h, 0, DAILY_LIMITS.hydration),
        completedStretches: stretches
      };
    } catch (err) {
      return null;
    }
  }

  function applyLocalTransfer(session, payload, todayKey) {
    var copy = {};
    if (session && typeof session === "object") {
      for (var k in session) {
        if (Object.prototype.hasOwnProperty.call(session, k)) {
          copy[k] = Array.isArray(session[k]) ? session[k].slice() : session[k];
        }
      }
    }
    if (!payload || typeof payload !== "object") {
      return copy;
    }
    var targetToday = todayKey || getLocalDateKey();
    copy.points = Math.max(Number(copy.points) || 0, Number(payload.points) || 0);
    copy.sunPoints = Math.max(Number(copy.sunPoints) || 0, Number(payload.sunPoints) || 0);
    copy.waterPoints = Math.max(Number(copy.waterPoints) || 0, Number(payload.waterPoints) || 0);
    copy.vitalityPoints = Math.max(Number(copy.vitalityPoints) || 0, Number(payload.vitalityPoints) || 0);
    copy.seedPlanted = Boolean(copy.seedPlanted || payload.seedPlanted);
    copy.quizCompleted = Boolean(copy.quizCompleted || payload.quizCompleted);
    copy.lastView = "garden";

    if (payload.activityDate === targetToday) {
      if (copy.activityDate === targetToday) {
        copy.breathingSessionsToday = Math.max(
          Number(copy.breathingSessionsToday) || 0,
          Number(payload.breathingSessionsToday) || 0
        );
        copy.hydrationGlasses = Math.max(
          Number(copy.hydrationGlasses) || 0,
          Number(payload.hydrationGlasses) || 0
        );
        var existingStretches = Array.isArray(copy.completedStretches) ? copy.completedStretches.slice() : [];
        var incomingStretches = Array.isArray(payload.completedStretches) ? payload.completedStretches : [];
        for (var i = 0; i < incomingStretches.length; i++) {
          if (existingStretches.indexOf(incomingStretches[i]) === -1) {
            existingStretches.push(incomingStretches[i]);
          }
        }
        copy.completedStretches = existingStretches;
      } else {
        copy.activityDate = payload.activityDate;
        copy.breathingSessionsToday = Number(payload.breathingSessionsToday) || 0;
        copy.hydrationGlasses = Number(payload.hydrationGlasses) || 0;
        copy.completedStretches = Array.isArray(payload.completedStretches) ? payload.completedStretches.slice() : [];
      }
    } else {
      copy.activityDate = payload.activityDate || copy.activityDate;
    }

    return applyDailyReset(copy, targetToday).session;
  }

  function buildMovePlantUrl(baseHref, session) {
    var cleanBase = String(baseHref || "").split(/[?#]/)[0];
    if (
      session &&
      session.lastSubmittedPoints !== null &&
      session.lastSubmittedPoints !== undefined &&
      !session.pendingCloudSync &&
      session.visitorId
    ) {
      return cleanBase + "?id=" + encodeURIComponent(session.visitorId);
    }
    return cleanBase + "?move=" + encodeURIComponent(encodeTransferToken(session));
  }

  var exported = {
    QUIZ_QUESTIONS: QUIZ_QUESTIONS,
    PLANT_STAGES: PLANT_STAGES,
    DAILY_LIMITS: DAILY_LIMITS,
    MAX_GLOBAL_ENTRIES: MAX_GLOBAL_ENTRIES,
    evaluateQuiz: evaluateQuiz,
    getPlantStage: getPlantStage,
    isCleanNickname: isCleanNickname,
    sanitizeNickname: sanitizeNickname,
    sortLeaderboard: sortLeaderboard,
    deriveVisitorUrl: deriveVisitorUrl,
    upsertLeaderboardEntry: upsertLeaderboardEntry,
    getSubmitButtonState: getSubmitButtonState,
    shouldAutoSync: shouldAutoSync,
    getLocalDateKey: getLocalDateKey,
    applyDailyReset: applyDailyReset,
    canAcceptNewGlobalEntry: canAcceptNewGlobalEntry,
    applyCloudRestore: applyCloudRestore,
    encodeTransferToken: encodeTransferToken,
    decodeTransferToken: decodeTransferToken,
    applyLocalTransfer: applyLocalTransfer,
    buildMovePlantUrl: buildMovePlantUrl
  };

  if (typeof module !== "undefined" && module.exports) {
    module.exports = exported;
  }

  if (typeof window === "undefined" || typeof document === "undefined") {
    return;
  }

  // --- Browser Runtime Below ---

  function generateVisitorId() {
    return "v_" + Date.now().toString(36) + "_" + Math.random().toString(36).slice(2, 10);
  }

  function defaultSession() {
    return {
      visitorId: generateVisitorId(),
      activityDate: getLocalDateKey(),
      lastView: "home",
      quizCompleted: false,
      seedPlanted: false,
      quizAnswers: {},
      quizResult: null,
      points: 0,
      sunPoints: 0,
      waterPoints: 0,
      vitalityPoints: 0,
      breathingSessionsToday: 0,
      hydrationGlasses: 0,
      completedStretches: [],
      lastSubmittedNickname: "",
      lastSubmittedPoints: null,
      submittedCreatedAt: null,
      pendingCloudSync: false
    };
  }

  var state = {
    currentView: "home",
    quizIndex: 0,
    activeActivity: "breathing",
    breathingDuration: 30,
    breathingRemaining: 30,
    breathingInterval: null,
    stretchIndex: 0,
    stretchRemaining: 20,
    stretchInterval: null,
    boardScope: "global",
    firebaseDb: null,
    firebaseMode: "offline",
    syncInFlight: false,
    currentMoveUrl: "",
    globalEntries: [],
    boothUnsubscribe: null,
    session: loadSession()
  };

  function safeReadJSON(key, fallback) {
    try {
      var raw = window.localStorage.getItem(key);
      if (!raw) return fallback;
      return JSON.parse(raw);
    } catch (err) {
      return fallback;
    }
  }

  function safeWriteJSON(key, val) {
    try {
      window.localStorage.setItem(key, JSON.stringify(val));
    } catch (err) {
      // Ignore quota or private-browsing storage errors
    }
  }

  function readSessionCookie() {
    try {
      var prefix = STORAGE_KEYS.SESSION + "=";
      var parts = document.cookie ? document.cookie.split(";") : [];
      for (var i = 0; i < parts.length; i++) {
        var part = parts[i].trim();
        if (part.indexOf(prefix) === 0) {
          var raw = decodeURIComponent(part.slice(prefix.length));
          var parsed = JSON.parse(raw);
          return parsed && typeof parsed === "object" ? parsed : null;
        }
      }
      return null;
    } catch (err) {
      return null;
    }
  }

  function writeSessionCookie(sessionObj) {
    try {
      var compact = {
        visitorId: sessionObj.visitorId,
        activityDate: sessionObj.activityDate,
        lastView: sessionObj.lastView,
        quizCompleted: Boolean(sessionObj.quizCompleted),
        seedPlanted: Boolean(sessionObj.seedPlanted),
        points: Number(sessionObj.points) || 0,
        sunPoints: Number(sessionObj.sunPoints) || 0,
        waterPoints: Number(sessionObj.waterPoints) || 0,
        vitalityPoints: Number(sessionObj.vitalityPoints) || 0,
        breathingSessionsToday: Number(sessionObj.breathingSessionsToday) || 0,
        hydrationGlasses: Number(sessionObj.hydrationGlasses) || 0,
        completedStretches: Array.isArray(sessionObj.completedStretches) ? sessionObj.completedStretches : [],
        lastSubmittedNickname: sessionObj.lastSubmittedNickname || "",
        lastSubmittedPoints: sessionObj.lastSubmittedPoints !== undefined ? sessionObj.lastSubmittedPoints : null,
        submittedCreatedAt: sessionObj.submittedCreatedAt || null,
        pendingCloudSync: Boolean(sessionObj.pendingCloudSync)
      };
      var encoded = encodeURIComponent(JSON.stringify(compact));
      if (encoded.length <= 3800) {
        document.cookie = STORAGE_KEYS.SESSION + "=" + encoded + "; Max-Age=31536000; SameSite=Lax; path=/";
      }
    } catch (err) {
      // Ignore cookie write errors
    }
  }

  function clearSessionCookie() {
    try {
      document.cookie = STORAGE_KEYS.SESSION + "=; Max-Age=0; SameSite=Lax; path=/";
    } catch (err) {
      // Ignore cookie clear errors
    }
  }

  function loadSession() {
    var saved = safeReadJSON(STORAGE_KEYS.SESSION, null);
    var loadedFromCookie = false;
    if (!saved || typeof saved !== "object") {
      saved = readSessionCookie();
      loadedFromCookie = Boolean(saved);
    }
    if (!saved || typeof saved !== "object") return defaultSession();
    var base = defaultSession();
    for (var k in base) {
      if (Object.prototype.hasOwnProperty.call(saved, k)) {
        base[k] = saved[k];
      }
    }
    if (typeof base.visitorId !== "string" || !base.visitorId) {
      base.visitorId = generateVisitorId();
    }
    if (!saved.activityDate) {
      base.activityDate = "";
    }
    var resetResult = applyDailyReset(base, getLocalDateKey());
    if (resetResult.didReset || loadedFromCookie) {
      safeWriteJSON(STORAGE_KEYS.SESSION, resetResult.session);
      writeSessionCookie(resetResult.session);
    }
    return resetResult.session;
  }

  function ensureFreshDailyState(notify) {
    var resetResult = applyDailyReset(state.session, getLocalDateKey());
    if (resetResult.didReset) {
      state.session = resetResult.session;
      saveSession();
      if (notify) {
        showToast("New day! Your daily micro-activity bonuses have refreshed.", true);
      }
    }
    return resetResult.didReset;
  }

  function saveSession() {
    safeWriteJSON(STORAGE_KEYS.SESSION, state.session);
    writeSessionCookie(state.session);
  }

  function clearActivityTimers() {
    if (state.breathingInterval) {
      window.clearInterval(state.breathingInterval);
      state.breathingInterval = null;
    }
    if (state.stretchInterval) {
      window.clearInterval(state.stretchInterval);
      state.stretchInterval = null;
    }
  }

  function playGentleChime() {
    try {
      var AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      var ctx = new AudioCtx();
      var notes = [523.25, 659.25, 783.99];
      notes.forEach(function (freq, idx) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.value = freq;
        var start = ctx.currentTime + idx * 0.09;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.06, start + 0.03);
        gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.45);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(start);
        osc.stop(start + 0.46);
      });
    } catch (err) {
      // Fail silently if Web Audio is blocked or unavailable
    }
  }

  function showToast(message, celebrate) {
    var container = document.getElementById("toast-container");
    if (!container) return;
    var toast = document.createElement("div");
    toast.className = "toast" + (celebrate ? " toast-celebrate" : "");
    toast.textContent = message;
    container.appendChild(toast);
    window.setTimeout(function () {
      if (toast.parentNode) toast.parentNode.removeChild(toast);
    }, 3200);
  }

  function triggerSparkles() {
    var layer = document.getElementById("sparkle-layer");
    if (!layer) return;
    layer.textContent = "";
    var colors = ["#608C6E", "#E4A853", "#6EA8C7", "#C97B63"];
    for (var i = 0; i < 14; i++) {
      var dot = document.createElement("span");
      dot.className = "sparkle-burst";
      var angle = (Math.PI * 2 * i) / 14;
      var dist = 50 + Math.random() * 55;
      dot.style.left = "50%";
      dot.style.top = "45%";
      dot.style.background = colors[i % colors.length];
      dot.style.setProperty("--tx", Math.round(Math.cos(angle) * dist) + "px");
      dot.style.setProperty("--ty", Math.round(Math.sin(angle) * dist) + "px");
      layer.appendChild(dot);
    }
  }

  function renderPlantSVG(stageNum) {
    var pot =
      '<path d="M74 148H146L138 186C137 190 134 192 130 192H90C86 192 83 190 82 186L74 148Z" fill="#C97B63"/>' +
      '<rect x="68" y="138" width="84" height="14" rx="7" fill="#D98E76"/>' +
      '<ellipse cx="110" cy="138" rx="34" ry="5" fill="#7D5C48"/>';

    if (stageNum === 1) {
      return '<svg viewBox="0 0 220 210">' + pot +
        '<ellipse cx="110" cy="133" rx="10" ry="7" fill="#A57B52"/>' +
        '<path d="M110 126C110 121 114 118 117 118" stroke="#608C6E" stroke-width="2.5" stroke-linecap="round"/>' +
        '</svg>';
    }
    if (stageNum === 2) {
      return '<svg viewBox="0 0 220 210">' + pot +
        '<g class="plant-sway">' +
        '<path d="M110 138V105" stroke="#446B51" stroke-width="4" stroke-linecap="round"/>' +
        '<path d="M110 112C110 98 124 91 134 95C132 108 122 115 110 115" fill="#608C6E"/>' +
        '<path d="M110 118C110 104 96 97 86 101C88 114 98 121 110 121" fill="#81AD8E"/>' +
        '</g></svg>';
    }
    if (stageNum === 3) {
      return '<svg viewBox="0 0 220 210">' + pot +
        '<g class="plant-sway">' +
        '<path d="M110 138V80" stroke="#446B51" stroke-width="4.5" stroke-linecap="round"/>' +
        '<path d="M110 118C110 100 132 90 148 94C144 112 128 122 110 122" fill="#608C6E"/>' +
        '<path d="M110 105C110 88 88 78 72 82C76 100 92 109 110 109" fill="#81AD8E"/>' +
        '<path d="M110 88C110 73 125 65 138 68C135 82 122 90 110 90" fill="#608C6E"/>' +
        '</g></svg>';
    }
    if (stageNum === 4) {
      return '<svg viewBox="0 0 220 210">' + pot +
        '<g class="plant-sway">' +
        '<path d="M110 138V72" stroke="#446B51" stroke-width="5" stroke-linecap="round"/>' +
        '<path d="M110 116C110 96 135 86 154 90C150 110 132 121 110 121" fill="#608C6E"/>' +
        '<path d="M110 102C110 82 85 72 66 77C70 97 88 107 110 107" fill="#81AD8E"/>' +
        '<circle cx="110" cy="60" r="14" fill="#FDF4E3" stroke="#E4A853" stroke-width="2.5"/>' +
        '<circle cx="96" cy="64" r="9" fill="#FBE5B8"/>' +
        '<circle cx="124" cy="64" r="9" fill="#FBE5B8"/>' +
        '<circle cx="110" cy="60" r="7" fill="#E4A853"/>' +
        '</g></svg>';
    }
    return '<svg viewBox="0 0 220 210">' +
      '<circle cx="110" cy="72" r="56" fill="#FDF4E3" opacity="0.75"/>' +
      pot +
      '<g class="plant-sway">' +
      '<path d="M110 138V72" stroke="#6E4E3B" stroke-width="8" stroke-linecap="round"/>' +
      '<path d="M110 96L86 78M110 90L134 74" stroke="#6E4E3B" stroke-width="4.5" stroke-linecap="round"/>' +
      '<circle cx="110" cy="56" r="32" fill="#608C6E"/>' +
      '<circle cx="80" cy="72" r="24" fill="#81AD8E"/>' +
      '<circle cx="140" cy="72" r="24" fill="#608C6E"/>' +
      '<circle cx="96" cy="48" r="5.5" fill="#FDF4E3"/>' +
      '<circle cx="128" cy="54" r="5.5" fill="#E4A853"/>' +
      '<circle cx="82" cy="74" r="4.5" fill="#FDF4E3"/>' +
      '<circle cx="136" cy="76" r="4.5" fill="#FDF4E3"/>' +
      '<path d="M52 48C56 44 62 46 60 52C58 55 52 54 52 48Z" fill="#6EA8C7"/>' +
      '<path d="M164 42C168 38 174 40 172 46C170 49 164 48 164 42Z" fill="#E4A853"/>' +
      '</g></svg>';
  }

  function addGardenPoints(amount, category, label) {
    var prevStage = getPlantStage(state.session.points).stage;
    state.session.points += amount;
    if (category === "sun") state.session.sunPoints += amount;
    if (category === "water") state.session.waterPoints += amount;
    if (category === "vitality") state.session.vitalityPoints += amount;
    if (sanitizeNickname(state.session.lastSubmittedNickname).valid) {
      state.session.pendingCloudSync = true;
    }
    saveSession();

    var nextStage = getPlantStage(state.session.points);
    updateAllViews();

    if (nextStage.stage > prevStage) {
      triggerSparkles();
      playGentleChime();
      showToast("Plant evolved to " + nextStage.name + "!", true);
    } else {
      showToast("+" + amount + " pts (" + label + ")");
    }

    if (shouldAutoSync(state.session) && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      tryAutoSyncToCloud(false);
    }
  }

  function switchView(viewName) {
    clearActivityTimers();
    resetBreathingUI();
    resetStretchUI();

    state.currentView = viewName;
    if (viewName === "home" || viewName === "garden" || viewName === "leaderboard") {
      state.session.lastView = viewName;
      saveSession();
    }

    var views = document.querySelectorAll(".view");
    views.forEach(function (v) {
      v.hidden = v.id !== "view-" + viewName;
    });

    var tabs = document.querySelectorAll(".nav-tab");
    tabs.forEach(function (t) {
      t.classList.toggle("active", t.dataset.view === viewName);
    });

    if (viewName === "quiz") renderQuizStep();
    if (viewName === "results") renderResults();
    if (viewName === "garden") renderGarden();
    if (viewName === "leaderboard") {
      renderLeaderboardSummary();
      refreshLeaderboards();
    }
  }

  function renderQuizStep() {
    var q = QUIZ_QUESTIONS[state.quizIndex];
    var total = QUIZ_QUESTIONS.length;
    var pct = Math.round(((state.quizIndex + 1) / total) * 100);

    document.getElementById("quiz-pillar-label").textContent = q.pillar;
    document.getElementById("quiz-step-text").textContent = "Question " + (state.quizIndex + 1) + " of " + total;
    document.getElementById("quiz-progress-fill").style.width = pct + "%";
    document.getElementById("quiz-progressbar").setAttribute("aria-valuenow", String(pct));
    document.getElementById("quiz-question-text").textContent = q.question;

    var list = document.getElementById("quiz-options-list");
    list.textContent = "";
    var selectedIdx = state.session.quizAnswers[q.id];

    q.options.forEach(function (opt, idx) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "quiz-option" + (selectedIdx === idx ? " selected" : "");
      btn.setAttribute("role", "radio");
      btn.setAttribute("aria-checked", selectedIdx === idx ? "true" : "false");

      var labelSpan = document.createElement("span");
      labelSpan.textContent = opt.label;
      var tagSpan = document.createElement("span");
      tagSpan.className = "quiz-option-tag";
      tagSpan.textContent = opt.tag;

      btn.appendChild(labelSpan);
      btn.appendChild(tagSpan);

      btn.addEventListener("click", function () {
        state.session.quizAnswers[q.id] = idx;
        saveSession();
        renderQuizStep();
      });
      list.appendChild(btn);
    });

    var prevBtn = document.getElementById("quiz-prev-btn");
    var nextBtn = document.getElementById("quiz-next-btn");
    prevBtn.disabled = state.quizIndex === 0;
    nextBtn.disabled = typeof selectedIdx !== "number";
    nextBtn.textContent = state.quizIndex === total - 1 ? "See My Results" : "Next Question";
  }

  function renderResults() {
    var result = state.session.quizResult || evaluateQuiz(state.session.quizAnswers);
    state.session.quizResult = result;
    state.session.quizCompleted = true;
    saveSession();

    document.getElementById("results-score-value").textContent = String(result.score);
    var circumference = 2 * Math.PI * 58;
    var offset = circumference - (result.score / 100) * circumference;
    document.getElementById("results-score-arc").style.strokeDashoffset = String(offset);

    var heading = document.getElementById("results-heading");
    if (result.score >= 80) heading.textContent = "Thriving daily rhythm!";
    else if (result.score >= 55) heading.textContent = "Solid base with room to bloom.";
    else heading.textContent = "A fresh start for healthier habits!";

    var breakdown = document.getElementById("results-pillars-breakdown");
    breakdown.textContent = "";
    result.pillarScores.forEach(function (item) {
      var card = document.createElement("div");
      card.className = "pillar-stat";

      var head = document.createElement("div");
      head.className = "pillar-stat-head";
      var nameEl = document.createElement("span");
      nameEl.textContent = item.pillar;
      var valEl = document.createElement("span");
      valEl.textContent = item.score + "/" + item.max;
      head.appendChild(nameEl);
      head.appendChild(valEl);

      var track = document.createElement("div");
      track.className = "progress-track";
      var fill = document.createElement("div");
      fill.className = "progress-fill";
      fill.style.width = Math.round((item.score / item.max) * 100) + "%";
      track.appendChild(fill);

      card.appendChild(head);
      card.appendChild(track);
      breakdown.appendChild(card);
    });

    var tipsList = document.getElementById("results-tips-list");
    tipsList.textContent = "";
    result.tips.forEach(function (tipText) {
      var li = document.createElement("li");
      li.textContent = tipText;
      tipsList.appendChild(li);
    });

    var plantBtn = document.getElementById("plant-seed-btn");
    if (state.session.seedPlanted) {
      plantBtn.textContent = "Return to Virtual Garden";
    } else {
      plantBtn.textContent = "Plant Your Starter Seed (+20 pts)";
    }
  }

  function renderGarden() {
    ensureFreshDailyState(true);
    var stageInfo = getPlantStage(state.session.points);
    document.getElementById("garden-stage-badge").textContent = "Stage " + stageInfo.stage + " of 5";
    document.getElementById("garden-heading").textContent = stageInfo.name;
    document.getElementById("garden-points-total").textContent = String(state.session.points);

    if (stageInfo.nextThreshold !== null) {
      document.getElementById("garden-next-label").textContent =
        "Next: " + stageInfo.nextName + " at " + stageInfo.nextThreshold + " pts";
    } else {
      document.getElementById("garden-next-label").textContent = "Max Growth Milestone Reached!";
    }
    document.getElementById("garden-progress-pct").textContent = stageInfo.progressPercent + "%";
    document.getElementById("garden-progress-fill").style.width = stageInfo.progressPercent + "%";

    document.getElementById("plant-stage-canvas").innerHTML = renderPlantSVG(stageInfo.stage);
    document.getElementById("plant-status-caption").textContent = stageInfo.caption;

    document.getElementById("meter-sun-val").textContent = state.session.sunPoints + " pts";
    document.getElementById("meter-sun-bar").style.width = Math.min(100, Math.round((state.session.sunPoints / 120) * 100)) + "%";
    document.getElementById("meter-water-val").textContent = state.session.waterPoints + " pts";
    document.getElementById("meter-water-bar").style.width = Math.min(100, Math.round((state.session.waterPoints / 200) * 100)) + "%";
    document.getElementById("meter-vitality-val").textContent = state.session.vitalityPoints + " pts";
    document.getElementById("meter-vitality-bar").style.width = Math.min(100, Math.round((state.session.vitalityPoints / 60) * 100)) + "%";

    renderBreathingUI();
    renderHydrationUI();
    renderStretchCard();
  }

  function updateAllViews() {
    var navPill = document.getElementById("nav-points-pill");
    if (navPill) navPill.textContent = state.session.points + " pts";

    var homeStartBtn = document.getElementById("home-start-btn");
    if (homeStartBtn) {
      homeStartBtn.textContent = state.session.quizCompleted ? "Retake Wellness Check" : "Start 1-Minute Wellness Check";
    }

    if (state.currentView === "garden") renderGarden();
    if (state.currentView === "leaderboard") renderLeaderboardSummary();
    updateSubmitButtonUI();
  }

  // --- Activities: Breathing ---
  function renderBreathingUI() {
    var count = state.session.breathingSessionsToday || 0;
    var pill = document.getElementById("breathing-count-pill");
    var startBtn = document.getElementById("breathing-start-btn");
    if (pill) pill.textContent = count + " / " + DAILY_LIMITS.breathing + " today";
    if (startBtn && !state.breathingInterval) {
      startBtn.disabled = false;
      startBtn.textContent =
        count < DAILY_LIMITS.breathing
          ? "Start Breathing (+15 Sun)"
          : "Practice Breathing (Daily bonus done)";
    }
  }

  function resetBreathingUI() {
    state.breathingRemaining = state.breathingDuration;
    var circle = document.getElementById("breathing-circle");
    var phaseEl = document.getElementById("breathing-phase");
    var timerEl = document.getElementById("breathing-timer");
    if (!circle) return;
    circle.classList.remove("phase-inhale", "phase-hold", "phase-exhale");
    phaseEl.textContent = "Ready";
    timerEl.textContent = state.breathingRemaining + "s";
    renderBreathingUI();
  }

  function startBreathing() {
    if (state.breathingInterval) return;
    ensureFreshDailyState(true);
    var startBtn = document.getElementById("breathing-start-btn");
    var circle = document.getElementById("breathing-circle");
    var phaseEl = document.getElementById("breathing-phase");
    var timerEl = document.getElementById("breathing-timer");

    state.breathingRemaining = state.breathingDuration;
    var elapsed = 0;
    startBtn.disabled = true;
    startBtn.textContent = "Breathing in progress...";

    function tickPhase() {
      var mod = elapsed % 12;
      circle.classList.remove("phase-inhale", "phase-hold", "phase-exhale");
      if (mod < 4) {
        phaseEl.textContent = "Inhale";
        circle.classList.add("phase-inhale");
      } else if (mod < 8) {
        phaseEl.textContent = "Hold";
        circle.classList.add("phase-hold");
      } else {
        phaseEl.textContent = "Exhale";
        circle.classList.add("phase-exhale");
      }
      timerEl.textContent = state.breathingRemaining + "s";
    }

    tickPhase();
    state.breathingInterval = window.setInterval(function () {
      elapsed += 1;
      state.breathingRemaining -= 1;
      if (state.breathingRemaining <= 0) {
        clearActivityTimers();
        ensureFreshDailyState(false);
        var prevCount = state.session.breathingSessionsToday || 0;
        state.session.breathingSessionsToday = prevCount + 1;
        resetBreathingUI();
        if (prevCount < DAILY_LIMITS.breathing) {
          addGardenPoints(15, "sun", "Breathing Session");
        } else {
          saveSession();
          renderBreathingUI();
          showToast("Breathing complete! Daily sunlight bonus resets tomorrow.");
        }
        return;
      }
      tickPhase();
    }, 1000);
  }

  // --- Activities: Hydration ---
  function renderHydrationUI() {
    var count = state.session.hydrationGlasses || 0;
    var pill = document.getElementById("hydration-count-pill");
    var waterRect = document.getElementById("water-level-rect");
    var tipEl = document.getElementById("hydration-tip-text");
    if (pill) pill.textContent = count + " / " + DAILY_LIMITS.hydration + " today";
    if (waterRect) {
      var ratio = Math.min(DAILY_LIMITS.hydration, count) / DAILY_LIMITS.hydration;
      var yPos = 156 - Math.round(ratio * 124);
      waterRect.setAttribute("y", String(yPos));
    }
    if (tipEl) {
      tipEl.textContent = "Tip: " + HYDRATION_TIPS[count % HYDRATION_TIPS.length];
    }
  }

  function logWaterGlass() {
    ensureFreshDailyState(true);
    var glasses = state.session.hydrationGlasses || 0;
    state.session.hydrationGlasses = glasses + 1;
    if (glasses < DAILY_LIMITS.hydration) {
      addGardenPoints(10, "water", "Hydration Glass");
    } else {
      saveSession();
      renderHydrationUI();
      showToast("Logged another glass! Daily water bonus resets tomorrow.");
    }
  }

  // --- Activities: Desk Stretches ---
  function resetStretchUI() {
    state.stretchRemaining = 20;
    var timerEl = document.getElementById("stretch-timer");
    var startBtn = document.getElementById("stretch-start-btn");
    if (timerEl) timerEl.textContent = "20s";
    if (startBtn) {
      startBtn.disabled = false;
      startBtn.textContent = "Start 20s Stretch";
    }
  }

  function renderStretchCard() {
    var s = STRETCHES[state.stretchIndex];
    var doneList = state.session.completedStretches || [];
    document.getElementById("stretch-progress-pill").textContent = doneList.length + " / " + DAILY_LIMITS.stretches + " today";
    document.getElementById("stretch-title").textContent = s.title;
    document.getElementById("stretch-desc").textContent = s.desc;
    document.getElementById("stretch-visual").innerHTML = s.svg;

    var btns = document.querySelectorAll(".stretch-step-btn");
    btns.forEach(function (btn, idx) {
      btn.classList.toggle("active", idx === state.stretchIndex);
      btn.classList.toggle("done", doneList.indexOf(STRETCHES[idx].id) !== -1);
    });
  }

  function startStretch() {
    if (state.stretchInterval) return;
    ensureFreshDailyState(true);
    var startBtn = document.getElementById("stretch-start-btn");
    var timerEl = document.getElementById("stretch-timer");
    var currentStretch = STRETCHES[state.stretchIndex];

    state.stretchRemaining = 20;
    timerEl.textContent = state.stretchRemaining + "s";
    startBtn.disabled = true;
    startBtn.textContent = "Stretching...";

    state.stretchInterval = window.setInterval(function () {
      state.stretchRemaining -= 1;
      timerEl.textContent = Math.max(0, state.stretchRemaining) + "s";
      if (state.stretchRemaining <= 0) {
        clearActivityTimers();
        resetStretchUI();
        ensureFreshDailyState(false);
        var doneList = state.session.completedStretches || [];
        if (doneList.indexOf(currentStretch.id) === -1) {
          doneList.push(currentStretch.id);
          state.session.completedStretches = doneList;
          addGardenPoints(5, "vitality", currentStretch.title);
        } else {
          showToast(currentStretch.title + " completed again! Daily stretch bonuses reset tomorrow.");
        }
        renderStretchCard();
      }
    }, 1000);
  }

  // --- Leaderboard & Firebase ---
  function initFirebase() {
    if (typeof firebase === "undefined" || !firebase.firestore) {
      state.firebaseMode = "offline";
      return;
    }
    try {
      // On Firebase Hosting, /__/firebase/init.js initializes the default app automatically
      if (firebase.apps && firebase.apps.length > 0) {
        state.firebaseDb = firebase.firestore();
        state.firebaseMode = "live";
        return;
      }
      if (typeof window.isWellScapeFirebaseConfigured === "function" && window.isWellScapeFirebaseConfigured()) {
        firebase.initializeApp(window.WELLSCAPE_FIREBASE_CONFIG);
        state.firebaseDb = firebase.firestore();
        state.firebaseMode = "live";
        return;
      }
      state.firebaseMode = "offline";
    } catch (err) {
      state.firebaseDb = null;
      state.firebaseMode = "offline";
    }
  }

  function getMockGlobalEntries() {
    var stored = safeReadJSON(STORAGE_KEYS.MOCK_GLOBAL, []);
    if (!Array.isArray(stored)) return [];
    var realOnly = stored.filter(function (item) {
      return item && !(typeof item.id === "string" && item.id.indexOf("seed-") === 0);
    });
    if (realOnly.length !== stored.length) {
      safeWriteJSON(STORAGE_KEYS.MOCK_GLOBAL, realOnly);
    }
    return realOnly;
  }

  function getLocalEntries() {
    var stored = safeReadJSON(STORAGE_KEYS.LOCAL_BOARD, []);
    return Array.isArray(stored) ? stored : [];
  }

  function setStatusPills(isLive) {
    var text = isLive ? "Live" : "Offline Mode";
    ["firebase-status-pill", "booth-status-pill"].forEach(function (id) {
      var el = document.getElementById(id);
      if (!el) return;
      el.hidden = false;
      el.textContent = text;
      el.classList.toggle("live", isLive);
    });
  }

  function renderLeaderboardList(listEl, entries) {
    if (!listEl) return;
    listEl.textContent = "";
    var sorted = sortLeaderboard(entries, 10);
    if (sorted.length === 0) {
      var empty = document.createElement("li");
      empty.className = "lb-empty";
      empty.textContent = "No entries yet. Grow your plant and be the first on the board!";
      listEl.appendChild(empty);
      return;
    }

    sorted.forEach(function (entry, idx) {
      var rank = idx + 1;
      var li = document.createElement("li");
      li.className = "lb-row" + (rank <= 3 ? " top-" + rank : "");

      var rankEl = document.createElement("span");
      rankEl.className = "lb-rank";
      rankEl.textContent = "#" + rank;

      var metaEl = document.createElement("div");
      metaEl.className = "lb-meta";

      var nameEl = document.createElement("span");
      nameEl.className = "lb-name";
      var rawName = String(entry.nickname || "Gardener");
      nameEl.textContent = isCleanNickname(rawName) ? rawName : "Gardener";

      var stageEl = document.createElement("span");
      stageEl.className = "lb-stage";
      var stageInfo = getPlantStage(entry.points);
      stageEl.textContent = entry.stageName || stageInfo.name;

      metaEl.appendChild(nameEl);
      metaEl.appendChild(stageEl);

      var scoreEl = document.createElement("span");
      scoreEl.className = "lb-score";
      scoreEl.textContent = (Number(entry.points) || 0) + " pts";

      li.appendChild(rankEl);
      li.appendChild(metaEl);
      li.appendChild(scoreEl);
      listEl.appendChild(li);
    });
  }

  function refreshLeaderboards() {
    var mainList = document.getElementById("leaderboard-list");
    var boothList = document.getElementById("booth-leaderboard-list");

    if (state.firebaseDb && state.firebaseMode === "live") {
      state.firebaseDb
        .collection("leaderboard")
        .orderBy("points", "desc")
        .limit(10)
        .get()
        .then(function (snapshot) {
          var docs = [];
          snapshot.forEach(function (doc) {
            docs.push(doc.data());
          });
          state.globalEntries = docs;
          setStatusPills(true);
          renderLeaderboardList(boothList, docs);
          if (state.boardScope === "global") renderLeaderboardList(mainList, docs);
        })
        .catch(function () {
          setStatusPills(false);
          var fallback = getLocalEntries();
          state.globalEntries = fallback;
          renderLeaderboardList(boothList, fallback);
          if (state.boardScope === "global") renderLeaderboardList(mainList, fallback);
        });
    } else {
      setStatusPills(false);
      var localFallback = getLocalEntries();
      state.globalEntries = localFallback;
      renderLeaderboardList(boothList, localFallback);
      if (state.boardScope === "global") {
        renderLeaderboardList(mainList, localFallback);
      }
    }

    if (state.boardScope === "local") {
      renderLeaderboardList(mainList, getLocalEntries());
    }
  }

  function subscribeBoothLeaderboard() {
    var boothList = document.getElementById("booth-leaderboard-list");
    if (!boothList) return;
    if (!state.firebaseDb || state.firebaseMode !== "live") {
      refreshLeaderboards();
      return;
    }
    if (typeof state.boothUnsubscribe === "function") {
      state.boothUnsubscribe();
      state.boothUnsubscribe = null;
    }
    try {
      state.boothUnsubscribe = state.firebaseDb
        .collection("leaderboard")
        .orderBy("points", "desc")
        .limit(10)
        .onSnapshot(
          function (snapshot) {
            var docs = [];
            snapshot.forEach(function (doc) {
              docs.push(doc.data());
            });
            state.globalEntries = docs;
            setStatusPills(true);
            renderLeaderboardList(boothList, docs);
          },
          function () {
            setStatusPills(false);
            var fallback = getLocalEntries();
            state.globalEntries = fallback;
            renderLeaderboardList(boothList, fallback);
          }
        );
    } catch (err) {
      refreshLeaderboards();
    }
  }

  function updateSubmitButtonUI() {
    var submitBtn = document.getElementById("submit-score-btn");
    var input = document.getElementById("nickname-input");
    if (submitBtn) {
      var btnState = getSubmitButtonState(state.session, input ? input.value : "");
      submitBtn.disabled = btnState.disabled;
      submitBtn.textContent = btnState.label;
    }
    var copyBtn = document.getElementById("copy-resume-link-btn");
    if (copyBtn) {
      var hasPosted =
        state.session &&
        state.session.lastSubmittedPoints !== null &&
        state.session.lastSubmittedPoints !== undefined &&
        Boolean(state.session.visitorId);
      copyBtn.hidden = !hasPosted;
    }
  }

  function renderLeaderboardSummary() {
    var stageInfo = getPlantStage(state.session.points);
    document.getElementById("lb-your-points").textContent = state.session.points + " pts";
    document.getElementById("lb-your-stage").textContent = stageInfo.name;
    var input = document.getElementById("nickname-input");
    if (input && !input.value && state.session.lastSubmittedNickname) {
      input.value = state.session.lastSubmittedNickname;
    }
    updateSubmitButtonUI();
  }

  function syncSessionToFirestore(entryNickname) {
    if (!state.firebaseDb || state.firebaseMode !== "live") {
      return Promise.reject({ code: "offline" });
    }
    if (typeof navigator !== "undefined" && navigator.onLine === false) {
      return Promise.reject({ code: "offline" });
    }

    var createdAt = state.session.submittedCreatedAt || Date.now();
    var stageInfo = getPlantStage(state.session.points);
    var cloudEntry = {
      nickname: entryNickname,
      points: state.session.points,
      stage: stageInfo.stage,
      stageName: stageInfo.name,
      createdAt: createdAt
    };

    var entryRef = state.firebaseDb.collection("leaderboard").doc(state.session.visitorId);
    var metaRef = state.firebaseDb.collection("meta").doc("leaderboard");

    return state.firebaseDb
      .runTransaction(function (tx) {
        return Promise.all([tx.get(entryRef), tx.get(metaRef)]).then(function (snaps) {
          var entrySnap = snaps[0];
          var metaSnap = snaps[1];
          if (entrySnap.exists) {
            var existing = entrySnap.data() || {};
            cloudEntry.createdAt = existing.createdAt || createdAt;
            cloudEntry.points = Math.max(cloudEntry.points, Number(existing.points) || 0);
            tx.set(entryRef, cloudEntry);
            return { mode: "updated", entry: cloudEntry };
          }
          var currentCount = metaSnap.exists && typeof metaSnap.data().count === "number" ? metaSnap.data().count : 0;
          if (!canAcceptNewGlobalEntry(currentCount, false, MAX_GLOBAL_ENTRIES)) {
            var fullErr = new Error("Global leaderboard limit reached.");
            fullErr.code = "leaderboard-full";
            throw fullErr;
          }
          tx.set(entryRef, cloudEntry);
          tx.set(metaRef, { count: currentCount + 1, lastVisitorId: state.session.visitorId });
          return { mode: "created", entry: cloudEntry };
        });
      })
      .then(function (res) {
        state.session.lastSubmittedNickname = entryNickname;
        state.session.lastSubmittedPoints = cloudEntry.points;
        state.session.submittedCreatedAt = cloudEntry.createdAt;
        state.session.pendingCloudSync = false;
        saveSession();

        var localEntry = {
          id: state.session.visitorId,
          nickname: entryNickname,
          points: cloudEntry.points,
          stage: cloudEntry.stage,
          stageName: cloudEntry.stageName,
          createdAt: cloudEntry.createdAt
        };
        safeWriteJSON(STORAGE_KEYS.LOCAL_BOARD, upsertLeaderboardEntry(getLocalEntries(), localEntry, 50));
        safeWriteJSON(STORAGE_KEYS.MOCK_GLOBAL, upsertLeaderboardEntry(getMockGlobalEntries(), localEntry, 25));

        updateSubmitButtonUI();
        refreshLeaderboards();
        return res;
      });
  }

  function loadScriptOnce(src) {
    return new Promise(function (resolve, reject) {
      var existing = document.querySelector('script[src="' + src + '"]');
      if (existing) {
        if (existing.dataset.loaded === "true") {
          resolve();
          return;
        }
        existing.addEventListener("load", function () {
          resolve();
        });
        existing.addEventListener("error", function () {
          reject(new Error("Failed to load " + src));
        });
        return;
      }
      var s = document.createElement("script");
      s.src = src;
      s.async = false;
      s.onload = function () {
        s.dataset.loaded = "true";
        resolve();
      };
      s.onerror = function () {
        reject(new Error("Failed to load " + src));
      };
      document.head.appendChild(s);
    });
  }

  function ensureFirebaseLoaded() {
    if (state.firebaseDb && state.firebaseMode === "live") {
      return Promise.resolve(true);
    }
    initFirebase();
    if (state.firebaseDb && state.firebaseMode === "live") {
      return Promise.resolve(true);
    }
    if (window.location.protocol === "file:") {
      return Promise.resolve(false);
    }
    if (typeof firebase !== "undefined" && firebase.apps && firebase.apps.length > 0) {
      initFirebase();
      return Promise.resolve(Boolean(state.firebaseDb));
    }
    return loadScriptOnce("https://www.gstatic.com/firebasejs/10.14.1/firebase-app-compat.js")
      .then(function () {
        return loadScriptOnce("https://www.gstatic.com/firebasejs/10.14.1/firebase-firestore-compat.js");
      })
      .then(function () {
        return loadScriptOnce("/__/firebase/init.js");
      })
      .then(function () {
        initFirebase();
        return Boolean(state.firebaseDb && state.firebaseMode === "live");
      })
      .catch(function () {
        return false;
      });
  }

  function tryAutoSyncToCloud(showSyncToast) {
    if (state.syncInFlight || !shouldAutoSync(state.session)) return;
    if (typeof navigator !== "undefined" && navigator.onLine === false) return;

    state.syncInFlight = true;
    ensureFirebaseLoaded()
      .then(function (ready) {
        if (!ready) return null;
        return syncSessionToFirestore(state.session.lastSubmittedNickname).then(function (res) {
          if (showSyncToast) {
            showToast("Back online! Your garden progress synced to the Leaderboard.", true);
          }
          var feedback = document.getElementById("nickname-feedback");
          if (feedback && feedback.textContent.indexOf("auto-sync") !== -1) {
            feedback.className = "form-hint";
            feedback.textContent = "Synced to the Leaderboard!";
          }
          return res;
        });
      })
      .catch(function (err) {
        if (err && err.code === "leaderboard-full") {
          state.session.pendingCloudSync = false;
          saveSession();
          updateSubmitButtonUI();
        }
      })
      .then(function () {
        state.syncInFlight = false;
      });
  }

  function handleLeaderboardSubmit(evt) {
    evt.preventDefault();
    var input = document.getElementById("nickname-input");
    var feedback = document.getElementById("nickname-feedback");
    var btnState = getSubmitButtonState(state.session, input ? input.value : "");

    if (state.session.points <= 0) {
      feedback.className = "form-hint error";
      feedback.textContent = "Complete the wellness check or an activity before posting.";
      updateSubmitButtonUI();
      return;
    }

    if (btnState.disabled) {
      updateSubmitButtonUI();
      return;
    }

    var check = sanitizeNickname(input.value);
    if (!check.valid) {
      feedback.className = "form-hint error";
      feedback.textContent = check.error;
      return;
    }

    var prevSubmittedPoints = state.session.lastSubmittedPoints;
    var createdAt = state.session.submittedCreatedAt || Date.now();
    var stageInfo = getPlantStage(state.session.points);

    var localEntry = {
      id: state.session.visitorId,
      nickname: check.value,
      points: state.session.points,
      stage: stageInfo.stage,
      stageName: stageInfo.name,
      createdAt: createdAt
    };

    state.session.lastSubmittedNickname = check.value;
    state.session.submittedCreatedAt = createdAt;
    state.session.pendingCloudSync = true;
    saveSession();

    // Upsert on this device right away so offline sessions still reflect their score
    safeWriteJSON(STORAGE_KEYS.LOCAL_BOARD, upsertLeaderboardEntry(getLocalEntries(), localEntry, 50));
    safeWriteJSON(STORAGE_KEYS.MOCK_GLOBAL, upsertLeaderboardEntry(getMockGlobalEntries(), localEntry, 25));

    var submitBtn = document.getElementById("submit-score-btn");
    submitBtn.disabled = true;

    ensureFirebaseLoaded()
      .then(function (ready) {
        if (!ready) {
          throw { code: "offline" };
        }
        return syncSessionToFirestore(check.value);
      })
      .then(function (res) {
        feedback.className = "form-hint";
        feedback.textContent =
          res && res.mode === "updated"
            ? "Score updated on the Leaderboard!"
            : "Score posted to the Leaderboard!";
        updateSubmitButtonUI();
      })
      .catch(function (err) {
        feedback.className = "form-hint";
        if (err && err.code === "leaderboard-full") {
          state.session.pendingCloudSync = false;
          if (prevSubmittedPoints === null || prevSubmittedPoints === undefined) {
            state.session.lastSubmittedPoints = null;
          }
          saveSession();
          feedback.textContent = "Global leaderboard is full (200/200). Your score was saved on this device!";
        } else {
          state.session.pendingCloudSync = true;
          saveSession();
          feedback.textContent = "Saved on this device! Will auto-sync once you're back online.";
        }
        updateSubmitButtonUI();
        refreshLeaderboards();
      });
  }

  // --- Booth / Kiosk Page ---
  function getSafeBoothUrl() {
    var saved = "";
    try {
      saved = window.localStorage.getItem(STORAGE_KEYS.BOOTH_URL) || "";
    } catch (err) {
      saved = "";
    }
    var candidate = saved.trim() || deriveVisitorUrl(window.location.href);
    return candidate;
  }

  function updateBoothQR(urlString) {
    var img = document.getElementById("booth-qr-img");
    var fallback = document.getElementById("booth-qr-fallback");
    var urlInput = document.getElementById("booth-url-input");
    if (!img || !fallback) return;

    var cleanUrl = String(urlString || "").trim();
    if (urlInput && urlInput.value !== cleanUrl) {
      urlInput.value = cleanUrl;
    }

    var isHttp = /^https?:\/\//i.test(cleanUrl);
    if (!isHttp) {
      if (cleanUrl.indexOf("file://") === 0 || cleanUrl === "") {
        img.hidden = true;
        fallback.hidden = false;
        return;
      }
    }

    img.hidden = false;
    fallback.hidden = true;
    img.onerror = function () {
      img.hidden = true;
      fallback.hidden = false;
    };
    img.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=" + encodeURIComponent(cleanUrl);
  }

  function resetVisitorSession() {
    clearActivityTimers();
    state.session = defaultSession();
    state.quizIndex = 0;
    state.stretchIndex = 0;
    try {
      window.localStorage.removeItem(STORAGE_KEYS.SESSION);
    } catch (err) {
      // Ignore storage errors
    }
    clearSessionCookie();

    var nicknameInput = document.getElementById("nickname-input");
    var nicknameFeedback = document.getElementById("nickname-feedback");
    if (nicknameInput) nicknameInput.value = "";
    if (nicknameFeedback) nicknameFeedback.textContent = "";

    if (!document.getElementById("booth-page")) {
      resetBreathingUI();
      resetStretchUI();
      updateAllViews();
    }
    showToast("Ready for a new visitor!");
  }

  function bindVisitorEvents() {
    document.getElementById("brand-home-btn").addEventListener("click", function () {
      switchView("home");
    });

    document.querySelectorAll(".nav-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        switchView(tab.dataset.view);
      });
    });

    document.getElementById("home-start-btn").addEventListener("click", function () {
      state.quizIndex = 0;
      switchView("quiz");
    });

    document.getElementById("home-garden-btn").addEventListener("click", function () {
      switchView("garden");
    });

    document.getElementById("quiz-prev-btn").addEventListener("click", function () {
      if (state.quizIndex > 0) {
        state.quizIndex -= 1;
        renderQuizStep();
      }
    });

    document.getElementById("quiz-next-btn").addEventListener("click", function () {
      if (state.quizIndex < QUIZ_QUESTIONS.length - 1) {
        state.quizIndex += 1;
        renderQuizStep();
      } else {
        state.session.quizResult = evaluateQuiz(state.session.quizAnswers);
        state.session.quizCompleted = true;
        saveSession();
        switchView("results");
      }
    });

    document.getElementById("plant-seed-btn").addEventListener("click", function () {
      if (!state.session.seedPlanted) {
        state.session.seedPlanted = true;
        addGardenPoints(20, "vitality", "Starter Seed Planted");
      }
      switchView("garden");
    });

    document.getElementById("retake-quiz-btn").addEventListener("click", function () {
      state.quizIndex = 0;
      switchView("quiz");
    });

    document.getElementById("garden-save-score-btn").addEventListener("click", function () {
      switchView("leaderboard");
    });

    var moveBtn = document.getElementById("garden-move-btn");
    var moveModal = document.getElementById("move-plant-modal");
    var moveCloseBtn = document.getElementById("move-modal-close-btn");
    var moveDoneBtn = document.getElementById("move-done-btn");
    var moveShareBtn = document.getElementById("move-share-btn");

    function closeMoveModal() {
      if (moveModal) moveModal.hidden = true;
    }

    if (moveBtn && moveModal) {
      moveBtn.addEventListener("click", function () {
        if ((Number(state.session.points) || 0) <= 0) {
          showToast("Grow your plant first before moving it to another device!");
          return;
        }
        var moveUrl = buildMovePlantUrl(window.location.href, state.session);
        state.currentMoveUrl = moveUrl;
        var qrImg = document.getElementById("move-qr-img");
        var qrFallback = document.getElementById("move-qr-fallback");
        if (qrImg && qrFallback) {
          if (!/^https?:\/\//i.test(moveUrl)) {
            qrImg.hidden = true;
            qrFallback.hidden = false;
          } else {
            qrImg.hidden = false;
            qrFallback.hidden = true;
            qrImg.onerror = function () {
              qrImg.hidden = true;
              qrFallback.hidden = false;
            };
            qrImg.src = "https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=" + encodeURIComponent(moveUrl);
          }
        }
        moveModal.hidden = false;
      });

      if (moveCloseBtn) moveCloseBtn.addEventListener("click", closeMoveModal);
      if (moveDoneBtn) moveDoneBtn.addEventListener("click", closeMoveModal);
      moveModal.addEventListener("click", function (evt) {
        if (evt.target === moveModal) closeMoveModal();
      });
      document.addEventListener("keydown", function (evt) {
        if (evt.key === "Escape" && !moveModal.hidden) closeMoveModal();
      });

      if (moveShareBtn) {
        moveShareBtn.addEventListener("click", function () {
          var targetUrl = state.currentMoveUrl || buildMovePlantUrl(window.location.href, state.session);
          if (navigator.share && typeof navigator.share === "function") {
            navigator
              .share({
                title: "My WellScape Plant",
                text: "Open this link on your new phone to continue growing your plant!",
                url: targetUrl
              })
              .catch(function () {
                // User cancelled share sheet
              });
            return;
          }
          if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
            navigator.clipboard
              .writeText(targetUrl)
              .then(function () {
                showToast("Transfer link copied! Send it to your new phone and tap to open.", true);
              })
              .catch(function () {
                showToast("Transfer link ready: " + targetUrl);
              });
          } else {
            showToast("Transfer link ready: " + targetUrl);
          }
        });
      }
    }

    document.getElementById("garden-quiz-btn").addEventListener("click", function () {
      state.quizIndex = 0;
      switchView("quiz");
    });

    document.querySelectorAll(".activity-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        clearActivityTimers();
        resetBreathingUI();
        resetStretchUI();
        var target = tab.dataset.activity;
        state.activeActivity = target;
        document.querySelectorAll(".activity-tab").forEach(function (t) {
          var isActive = t.dataset.activity === target;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        document.querySelectorAll(".activity-pane").forEach(function (pane) {
          pane.hidden = pane.id !== "activity-" + target;
        });
      });
    });

    document.querySelectorAll(".duration-toggle .chip-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        if (state.breathingInterval) return;
        state.breathingDuration = Number(btn.dataset.duration) || 30;
        document.querySelectorAll(".duration-toggle .chip-btn").forEach(function (b) {
          b.classList.toggle("active", b === btn);
        });
        resetBreathingUI();
      });
    });

    document.getElementById("breathing-start-btn").addEventListener("click", startBreathing);
    document.getElementById("breathing-reset-btn").addEventListener("click", function () {
      clearActivityTimers();
      resetBreathingUI();
    });

    document.getElementById("hydration-drink-btn").addEventListener("click", logWaterGlass);

    document.querySelectorAll(".stretch-step-btn").forEach(function (btn) {
      btn.addEventListener("click", function () {
        clearActivityTimers();
        resetStretchUI();
        state.stretchIndex = Number(btn.dataset.stretch) || 0;
        renderStretchCard();
      });
    });

    document.getElementById("stretch-start-btn").addEventListener("click", startStretch);
    document.getElementById("stretch-next-btn").addEventListener("click", function () {
      clearActivityTimers();
      resetStretchUI();
      state.stretchIndex = (state.stretchIndex + 1) % STRETCHES.length;
      renderStretchCard();
    });

    document.getElementById("leaderboard-form").addEventListener("submit", handleLeaderboardSubmit);
    document.getElementById("nickname-input").addEventListener("input", updateSubmitButtonUI);

    var copyResumeBtn = document.getElementById("copy-resume-link-btn");
    if (copyResumeBtn) {
      copyResumeBtn.addEventListener("click", function () {
        if (!state.session || !state.session.visitorId) return;
        var baseHref = window.location.href.split(/[?#]/)[0];
        var resumeUrl = baseHref + "?id=" + encodeURIComponent(state.session.visitorId);
        if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
          navigator.clipboard
            .writeText(resumeUrl)
            .then(function () {
              showToast("Resume link copied! Open it anytime to restore your plant.", true);
            })
            .catch(function () {
              showToast("Resume URL: " + resumeUrl);
            });
        } else {
          showToast("Resume URL: " + resumeUrl);
        }
      });
    }

    document.querySelectorAll(".board-tab").forEach(function (tab) {
      tab.addEventListener("click", function () {
        state.boardScope = tab.dataset.scope;
        document.querySelectorAll(".board-tab").forEach(function (t) {
          var isActive = t.dataset.scope === state.boardScope;
          t.classList.toggle("active", isActive);
          t.setAttribute("aria-selected", isActive ? "true" : "false");
        });
        refreshLeaderboards();
      });
    });

    document.getElementById("refresh-board-btn").addEventListener("click", refreshLeaderboards);
  }

  function bindBoothEvents() {
    var visitorTarget = window.location.protocol === "file:" ? "index.html" : "./";
    var openVisitorLink = document.getElementById("booth-open-visitor-link");
    if (openVisitorLink) {
      openVisitorLink.setAttribute("href", visitorTarget);
    }

    document.getElementById("booth-refresh-btn").addEventListener("click", refreshLeaderboards);

    document.getElementById("booth-new-visitor-btn").addEventListener("click", function () {
      resetVisitorSession();
    });

    document.getElementById("booth-try-here-btn").addEventListener("click", function () {
      resetVisitorSession();
      window.location.href = visitorTarget + "?start=quiz";
    });

    document.getElementById("booth-url-save-btn").addEventListener("click", function () {
      var val = document.getElementById("booth-url-input").value.trim();
      try {
        window.localStorage.setItem(STORAGE_KEYS.BOOTH_URL, val);
      } catch (err) {
        // Ignore storage error
      }
      updateBoothQR(val || deriveVisitorUrl(window.location.href));
      showToast("Visitor QR URL updated!");
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initFirebase();
    var isBoothPage = Boolean(document.getElementById("booth-page"));
    if (isBoothPage) {
      bindBoothEvents();
      updateBoothQR(getSafeBoothUrl());
      subscribeBoothLeaderboard();
      window.addEventListener("online", function () {
        ensureFirebaseLoaded().then(function (ready) {
          if (ready) {
            subscribeBoothLeaderboard();
          } else {
            refreshLeaderboards();
          }
          updateBoothQR(getSafeBoothUrl());
        });
      });
      return;
    }

    bindVisitorEvents();
    updateAllViews();
    renderGarden();
    refreshLeaderboards();

    window.addEventListener("online", function () {
      tryAutoSyncToCloud(true);
      ensureFirebaseLoaded().then(function () {
        refreshLeaderboards();
      });
    });

    if (
      "serviceWorker" in navigator &&
      (window.location.protocol === "https:" ||
        window.location.hostname === "localhost" ||
        window.location.hostname === "127.0.0.1")
    ) {
      navigator.serviceWorker.register("sw.js").catch(function () {
        // Ignore service worker registration errors
      });
    }

    var startParam = "";
    var resumeId = "";
    var moveToken = "";
    try {
      var params = new URLSearchParams(window.location.search);
      startParam = params.get("start") || "";
      resumeId = params.get("id") || "";
      moveToken = params.get("move") || "";
    } catch (err) {
      startParam = "";
      resumeId = "";
      moveToken = "";
    }

    if (startParam === "quiz") {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch (err) {
        // Ignore history errors
      }
      state.quizIndex = 0;
      switchView("quiz");
      return;
    }

    if (moveToken) {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch (err) {
        // Ignore history errors
      }
      var decodedMove = decodeTransferToken(moveToken);
      if (decodedMove) {
        state.session = applyLocalTransfer(state.session, decodedMove, getLocalDateKey());
        saveSession();
        updateAllViews();
        switchView("garden");
        showToast("Your plant has moved to this device!", true);
        return;
      }
    }

    if (resumeId && /^[a-zA-Z0-9_-]{6,64}$/.test(resumeId)) {
      try {
        window.history.replaceState({}, "", window.location.pathname);
      } catch (err) {
        // Ignore history errors
      }
      if (state.firebaseDb && state.firebaseMode === "live") {
        state.firebaseDb
          .collection("leaderboard")
          .doc(resumeId)
          .get()
          .then(function (docSnap) {
            if (docSnap.exists) {
              state.session = applyCloudRestore(state.session, docSnap.data(), resumeId);
              saveSession();
              updateAllViews();
              switchView("garden");
              showToast("Welcome back, " + state.session.lastSubmittedNickname + "! Plant progress restored.", true);
            }
          })
          .catch(function () {
            // Ignore fetch failure silently
          });
        return;
      }
    }

    var savedView = state.session.lastView;
    if (savedView === "garden" || savedView === "leaderboard") {
      switchView(savedView);
    } else if ((state.session.seedPlanted || state.session.points > 0) && !savedView) {
      switchView("garden");
    }

    if (shouldAutoSync(state.session) && (typeof navigator === "undefined" || navigator.onLine !== false)) {
      tryAutoSyncToCloud(true);
    }
  });
})(typeof window !== "undefined" ? window : global);
