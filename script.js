const planForm = document.getElementById("planForm");
const planResult = document.getElementById("planResult");
const coachForm = document.getElementById("coachForm");
const coachAnswer = document.getElementById("coachAnswer");
const dailyPlan = document.getElementById("dailyPlan");
const weekPicker = document.getElementById("weekPicker");
const runLogForm = document.getElementById("runLogForm");
const runInsights = document.getElementById("runInsights");
const historyDashboard = document.getElementById("historyDashboard");
const racePlannerGrid = document.getElementById("racePlannerGrid");
const checkInForm = document.getElementById("checkInForm");
const appInsights = document.getElementById("appInsights");
const trainingCalendar = document.getElementById("trainingCalendar");
const orderedDays = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
const storageKey = "strideiq-state-v1";

let generatedWeeks = [];
let selectedWeekIndex = 0;
let latestPlanContext = null;
let loggedRuns = [];
let sessionStatuses = {};
let planTweaks = {};
let bodyCheckins = [];
const todayIso = new Date().toISOString().split("T")[0];

const raceCalendar = [
  {
    name: "Run Melbourne",
    dateLabel: "Mid-year city race",
    distance: "Half Marathon",
    location: "Melbourne",
    course: "Flat",
    weather: "Cool",
    elevation: "Low",
    vibe: "Big-city energy with a strong community feel and multiple distances.",
    bestFor: ["Half Marathon", "10K", "General Fitness"]
  },
  {
    name: "Nike Melbourne Marathon Festival",
    dateLabel: "Classic spring goal race",
    distance: "Marathon",
    location: "Melbourne",
    course: "Flat",
    weather: "Mild",
    elevation: "Low",
    vibe: "The biggest marathon weekend in Melbourne, ideal if you want a major local race atmosphere.",
    bestFor: ["Marathon", "Half Marathon", "10K"]
  },
  {
    name: "Run the Tan Goal Race",
    dateLabel: "Short local speed target",
    distance: "5K",
    location: "Melbourne",
    course: "Rolling",
    weather: "Mild",
    elevation: "Moderate",
    vibe: "Great for building leg strength and chasing a sharper shorter-distance effort around a well-known Melbourne running spot.",
    bestFor: ["5K", "10K", "General Fitness"]
  },
  {
    name: "Melbourne 10K Road Goal",
    dateLabel: "Fast city effort",
    distance: "10K",
    location: "Melbourne",
    course: "Flat",
    weather: "Mild",
    elevation: "Low",
    vibe: "A strong option if you want to focus on pace, race rhythm, and a cleaner personal best attempt.",
    bestFor: ["10K", "General Fitness"]
  },
  {
    name: "You Yangs Trail Challenge",
    dateLabel: "Adventure build",
    distance: "Half Marathon",
    location: "Victoria",
    course: "Trail",
    weather: "Mild",
    elevation: "High",
    vibe: "Better for strength, fun, and scenery than pure time-chasing, with a more adventurous Victorian feel.",
    bestFor: ["Half Marathon", "General Fitness"]
  },
  {
    name: "Albert Park 5K Goal",
    dateLabel: "Flat local benchmark",
    distance: "5K",
    location: "Melbourne",
    course: "Flat",
    weather: "Cool",
    elevation: "Low",
    vibe: "Perfect if you want a low-pressure Melbourne-based target and regular chances to improve pace.",
    bestFor: ["5K", "General Fitness"]
  },
  {
    name: "Great Ocean Road Running Festival",
    dateLabel: "Scenic challenge race",
    distance: "Half Marathon",
    location: "Victoria",
    course: "Rolling",
    weather: "Mild",
    elevation: "Moderate",
    vibe: "A scenic Victorian goal race if you want something memorable and are happy to trade a little speed for experience.",
    bestFor: ["Half Marathon", "10K", "General Fitness"]
  }
];

const goalMileage = {
  "5K": "18-28 km",
  "10K": "24-38 km",
  "Half Marathon": "32-52 km",
  "Marathon": "48-72 km",
  "General Fitness": "16-30 km"
};

const levelFocus = {
  Beginner: "Keep effort mostly easy, build confidence, and protect recovery days.",
  Intermediate: "Blend aerobic mileage with one purposeful workout each week.",
  Advanced: "Use sharper quality sessions while preserving easy-day discipline."
};

const challengeAdvice = {
  Consistency: "Keep your minimum week simple: short easy runs, one long run, and a lighter cutback every 3 to 4 weeks.",
  Endurance: "Prioritize long-run progression and finish some easy runs with steady final minutes.",
  Speed: "Use one tempo or interval workout weekly and avoid turning recovery days into hard efforts.",
  Recovery: "Add a full rest day, easy cooldown walks, and aim for sleep and fueling within 60 minutes after key sessions.",
  Confidence: "Track completed sessions, not perfect sessions, and rehearse race pace in small pieces."
};

const goalPeakKm = {
  "5K": 28,
  "10K": 38,
  "Half Marathon": 52,
  "Marathon": 72,
  "General Fitness": 30
};

const predictedPaces = {
  Beginner: {
    "5K": 7.1,
    "10K": 7.35,
    "Half Marathon": 7.55,
    "Marathon": 7.9,
    "General Fitness": 7.2
  },
  Intermediate: {
    "5K": 5.95,
    "10K": 6.15,
    "Half Marathon": 6.35,
    "Marathon": 6.7,
    "General Fitness": 6.1
  },
  Advanced: {
    "5K": 4.75,
    "10K": 4.95,
    "Half Marathon": 5.15,
    "Marathon": 5.45,
    "General Fitness": 5.0
  }
};

const coachKnowledge = [
  {
    title: "Nutrition and fueling",
    keywords: ["eat", "nutrition", "fuel", "carb", "gel", "food", "breakfast", "snack", "protein", "calories"],
    answer: {
      summary: "Fueling works best when it matches the session. Easy runs need less planning, while long runs and workouts benefit from simple carbohydrates before and after.",
      points: [
        "Before a harder or longer run, use easy-to-digest carbs 1 to 3 hours before, like toast, oats, banana, rice, or a bagel.",
        "After running, aim for carbs plus protein within about an hour so you restore energy and support recovery.",
        "For runs longer than about 75 to 90 minutes, practice taking carbs during the run rather than waiting for race day.",
        "Keep high-fiber, greasy, or unfamiliar foods away from key sessions if your stomach is sensitive."
      ],
      followUp: "If you tell the assistant whether the run is easy, long, or race day, it can give a tighter fueling suggestion."
    }
  },
  {
    title: "Hydration and electrolytes",
    keywords: ["hydration", "water", "electrolyte", "sweat", "cramp", "salt", "dehydrated"],
    answer: {
      summary: "Good hydration is about replacing enough fluid and sodium to stay steady, not forcing huge amounts of water.",
      points: [
        "Start important runs reasonably hydrated rather than trying to catch up during the run.",
        "In hot weather or longer sessions, fluid plus sodium usually works better than plain water alone.",
        "After a very sweaty session, include both fluid and salty foods or electrolytes during recovery.",
        "If your stomach feels sloshy or you are drinking far more than thirst suggests, back off a little."
      ],
      followUp: "If you mention weather, run length, or whether you cramp, the coach can narrow the advice."
    }
  },
  {
    title: "Recovery and soreness",
    keywords: ["recovery", "sore", "sleep", "rest", "fatigue", "tired", "doms", "massage", "foam roll"],
    answer: {
      summary: "Recovery improves most from simple habits done consistently: sleep, food, easy running, and not stacking hard days together.",
      points: [
        "Protect the day after hard sessions by keeping the effort very easy or taking full rest if your stride feels off.",
        "Prioritize sleep because it helps adaptation, soreness, and motivation more than most add-ons.",
        "A short walk, easy spin, or light mobility often helps better than adding more hard training.",
        "If soreness becomes sharp pain, worsens as you run, or changes your form, treat it more cautiously."
      ],
      followUp: "If the soreness is in a specific area like shin, knee, calf, or Achilles, ask again with that detail."
    }
  },
  {
    title: "Pacing and race execution",
    keywords: ["pace", "split", "race", "faster", "speed", "tempo", "interval", "negative split"],
    answer: {
      summary: "Most runners do best when they start controlled, settle into rhythm, and avoid turning the first quarter of the race into the fastest part.",
      points: [
        "Use easy days to stay easy and save real effort for workouts, race pace work, and the final part of key long runs.",
        "If you blow up late in races, you are probably starting too fast rather than lacking toughness.",
        "A sensible plan is slightly conservative early, steady through the middle, and only faster late if you still feel strong.",
        "Your logged runs on this page can help shape a more realistic target pace than guessing from one best run."
      ],
      followUp: "Ask about a specific distance like 5K, 10K, half marathon, or marathon for race-specific pacing."
    }
  },
  {
    title: "Strength and gym work",
    keywords: ["strength", "gym", "lift", "weights", "squat", "deadlift", "core", "glutes"],
    answer: {
      summary: "Strength work helps runners most when it improves durability and power without ruining key run sessions.",
      points: [
        "Two short sessions each week is usually enough for most runners.",
        "Focus on calves, hamstrings, glutes, single-leg stability, and trunk control.",
        "Lift hard enough to matter, but avoid leaving your legs trashed before workouts or long runs.",
        "If you are in a heavy running phase, reduce gym volume before removing strength completely."
      ],
      followUp: "You can ask for a simple 20-minute strength plan for runners if you want something practical."
    }
  },
  {
    title: "Injury risk and return-to-run",
    keywords: ["injury", "pain", "shin", "knee", "achilles", "calf", "plantar", "itb", "hamstring"],
    answer: {
      summary: "The biggest mistake is often waiting too long to reduce load when warning signs are already there.",
      points: [
        "Pain that gets worse during the run, stays sharp the next day, or changes your gait deserves caution.",
        "Reduce intensity first, then total volume if symptoms keep hanging around.",
        "Swap one or two runs for lower-impact cardio if needed while symptoms settle.",
        "If pain becomes localized, intense, or persistent, get medical input rather than forcing through it."
      ],
      followUp: "If you tell the coach exactly where it hurts and when it starts, it can give more targeted training advice."
    }
  },
  {
    title: "Weight loss and body composition",
    keywords: ["lose weight", "fat loss", "body fat", "weight", "lean", "cut"],
    answer: {
      summary: "Trying to improve running and aggressively diet at the same time often backfires, especially during harder training blocks.",
      points: [
        "Keep any calorie deficit moderate so your energy, sleep, and recovery do not crash.",
        "Protein and carbs both matter: protein supports muscle, carbs support training quality.",
        "If performance is dropping, hunger is extreme, or you feel flat all week, you may be under-fueled.",
        "Aim for consistency over fast scale changes if you care about running well."
      ],
      followUp: "If you want, ask for guidance on balancing fat loss with 5K, half marathon, or general fitness training."
    }
  },
  {
    title: "Shoes and gear",
    keywords: ["shoe", "shoes", "watch", "gear", "garmin", "coros", "nike", "asics", "brooks"],
    answer: {
      summary: "Good gear should make training more reliable and comfortable, not more complicated.",
      points: [
        "Shoes should match your comfort and training needs more than hype or trends.",
        "A watch helps most with pacing control, consistency, and reviewing effort across runs.",
        "If shoes are old and legs feel more beat up than usual, rotating a fresher pair can help.",
        "Do not introduce brand-new shoes, socks, or fueling on race day."
      ],
      followUp: "If you share your current shoes or watch, the assistant can give more specific guidance."
    }
  },
  {
    title: "Beginner training and consistency",
    keywords: ["beginner", "start running", "starting", "consistent", "motivation", "habit", "new runner"],
    answer: {
      summary: "Beginners improve fastest by staying consistent, keeping most running easy, and avoiding the trap of testing fitness every session.",
      points: [
        "Use a schedule you can repeat, not the most ambitious week you can survive once.",
        "Easy running should feel controlled enough that you could talk in short sentences.",
        "It is normal for the first few weeks to feel awkward before they feel smooth.",
        "Missing one run is not failure. The real goal is getting back on track quickly."
      ],
      followUp: "If you tell the coach how many days you can run, it can tailor beginner advice more closely."
    }
  },
  {
    title: "Race week and taper",
    keywords: ["taper", "race week", "race day", "carb load", "nervous", "nerves", "pre race"],
    answer: {
      summary: "Race week is for staying sharp and calm, not for squeezing in late fitness.",
      points: [
        "Reduce volume but keep a little rhythm so your legs do not feel flat.",
        "Eat normally with a bias toward carbs instead of doing anything extreme.",
        "Protect sleep, hydration, and logistics like kit, travel, and start time.",
        "If nerves rise, keep your routine boring and familiar rather than changing everything."
      ],
      followUp: "Ask for a 3-day or 7-day race-week checklist if you want something structured."
    }
  }
];

function getPlanPhases(weeks, goal) {
  const buildWeeks = Math.max(2, Math.floor(weeks * 0.45));
  const sharpenWeeks = Math.max(1, Math.floor(weeks * 0.35));
  const taperWeeks = Math.max(1, weeks - buildWeeks - sharpenWeeks);

  return [
    {
      title: `Base build · Weeks 1-${buildWeeks}`,
      body: `Establish routine, mostly easy running, and gradual mileage growth geared toward your ${goal} target.`
    },
    {
      title: `Specific prep · Weeks ${buildWeeks + 1}-${buildWeeks + sharpenWeeks}`,
      body: "Introduce goal-focused workouts like tempo efforts, pace practice, hills, or longer steady finishes."
    },
    {
      title: `Freshen up · Final ${taperWeeks} week${taperWeeks > 1 ? "s" : ""}`,
      body: "Reduce volume slightly, keep some rhythm, and arrive feeling fresh instead of flat."
    }
  ];
}

function getWeeklyStructure(days, level, goal) {
  const base = [
    "Easy run focused on relaxed aerobic effort",
    "Strength or mobility work for 20 to 30 minutes",
    "Workout day with intervals, hills, or tempo pacing",
    "Recovery jog or full rest depending on energy",
    "Long run with calm pacing and controlled finish"
  ];

  if (days <= 3) {
    return [
      base[0],
      base[2],
      base[4]
    ];
  }

  if (days === 4) {
    return [
      base[0],
      base[2],
      "Easy run plus short strides",
      base[4]
    ];
  }

  if (days === 5) {
    return [
      base[0],
      base[1],
      base[2],
      base[3],
      base[4]
    ];
  }

  return [
    base[0],
    "Optional second easy run or low-impact cross-training",
    base[1],
    base[2],
    base[3],
    "Easy run plus strides or hill sprints",
    base[4]
  ];
}

function getAgeAdjustment(age) {
  if (age >= 55) {
    return {
      kmFactor: 0.9,
      note: "Extra recovery is built in so the plan stays sustainable."
    };
  }

  if (age >= 40) {
    return {
      kmFactor: 0.96,
      note: "Recovery is slightly protected so harder days are spaced more carefully."
    };
  }

  return {
    kmFactor: 1,
    note: "Your plan can handle a standard progression if recovery is good."
  };
}

function getSelectedDays() {
  const selected = Array.from(document.querySelectorAll('input[name="availableDay"]:checked'))
    .map((input) => input.value);
  return selected.length > 0 ? selected : ["Tuesday", "Thursday", "Saturday", "Sunday"];
}

function formatTimeFromMinutes(totalMinutes) {
  const totalSeconds = Math.round(totalMinutes * 60);
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  if (hours > 0) {
    return `${hours}:${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
  }

  return `${minutes}:${String(seconds).padStart(2, "0")}`;
}

function addDaysToDate(dateString, daysToAdd) {
  const date = new Date(`${dateString}T00:00:00`);
  date.setDate(date.getDate() + daysToAdd);
  return date.toISOString().split("T")[0];
}

function formatDateLabel(dateString) {
  const date = new Date(`${dateString}T00:00:00`);
  return date.toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function parseTimeToMinutes(value) {
  if (!value.trim()) {
    return null;
  }

  const parts = value.trim().split(":").map(Number);
  if (parts.some(Number.isNaN)) {
    return null;
  }

  if (parts.length === 2) {
    return parts[0] + parts[1] / 60;
  }

  if (parts.length === 3) {
    return parts[0] * 60 + parts[1] + parts[2] / 60;
  }

  return null;
}

function formatPace(minutesPerKm) {
  const wholeMinutes = Math.floor(minutesPerKm);
  let seconds = Math.round((minutesPerKm - wholeMinutes) * 60);
  let minutes = wholeMinutes;
  if (seconds === 60) {
    minutes += 1;
    seconds = 0;
  }
  return `${minutes}:${String(seconds).padStart(2, "0")}/km`;
}

function getSavedRunProfile(goal) {
  if (loggedRuns.length === 0) {
    return null;
  }

  const goalDistance = getGoalDistance(goal);
  const recentRuns = loggedRuns.slice(-5);
  const averagePace = recentRuns.reduce((sum, run) => sum + run.pace, 0) / recentRuns.length;
  const averageEffort = recentRuns.reduce((sum, run) => sum + run.effort, 0) / recentRuns.length;
  const hardestRecentRun = recentRuns.some((run) => run.effort >= 8);
  const predictedTimes = recentRuns.map((run) => getRiegelPrediction(run.distance, run.time, goalDistance));
  const averagePredictedTime = predictedTimes.reduce((sum, time) => sum + time, 0) / predictedTimes.length;
  const racePace = averagePredictedTime / goalDistance;

  return {
    averagePace,
    averageEffort,
    hardestRecentRun,
    missedRunsCount: Object.values(sessionStatuses).filter((value) => value === "missed").length,
    predictedFinishTime: averagePredictedTime,
    racePace,
    easyPace: racePace + 0.45,
    workoutPace: Math.max(3.9, racePace - 0.2),
    longRunPace: racePace + 0.3
  };
}

function getPredictedRaceTimes(goal, level, age, weeks, days, watchType, courseType, weatherType, elevationType) {
  const distances = {
    "5K": 5,
    "10K": 10,
    "Half Marathon": 21.1,
    "Marathon": 42.2,
    "General Fitness": 5
  };
  const basePace = predictedPaces[level][goal];
  const ageOffset = age >= 55 ? 0.4 : age >= 40 ? 0.2 : 0;
  const trainingBoost = Math.min(0.45, Math.max(0, (weeks - 8) * 0.04 + (days - 3) * 0.06));
  const gearBoost = watchType === "GPS Running Watch" ? 0.08 : watchType === "Smartwatch" ? 0.04 : 0;
  const courseOffset = { Flat: 0, Rolling: 0.08, Hilly: 0.18, Trail: 0.3 }[courseType];
  const weatherOffset = { Cool: -0.04, Mild: 0, Warm: 0.08, Hot: 0.16 }[weatherType];
  const elevationOffset = { Low: 0, Moderate: 0.06, High: 0.14 }[elevationType];
  const predictedPace = Math.max(4.2, basePace + ageOffset - trainingBoost - gearBoost + courseOffset + weatherOffset + elevationOffset);
  const stretchPace = Math.max(4.0, predictedPace - 0.18);
  const distance = distances[goal];

  return {
    realistic: formatTimeFromMinutes(predictedPace * distance),
    stretch: formatTimeFromMinutes(stretchPace * distance),
    racePace: formatPace(predictedPace),
    splitStrategy: predictedPace < 5.2 ? "Controlled first third, steady middle, push late." : "Start calm, hold rhythm, and save your best effort for the final quarter."
  };
}

function getGearSummary(watchType, shoeModel) {
  const parts = [];
  if (watchType && watchType !== "None") {
    parts.push(watchType);
  }
  if (shoeModel.trim()) {
    parts.push(shoeModel.trim());
  }
  return parts.length > 0 ? parts.join(" • ") : "No gear added";
}

function getGoalDistance(goal) {
  const distances = {
    "5K": 5,
    "10K": 10,
    "Half Marathon": 21.1,
    "Marathon": 42.2,
    "General Fitness": 5
  };
  return distances[goal];
}

function renderRacePlanner() {
  racePlannerGrid.innerHTML = raceCalendar.map((race, index) => `
    <article class="race-card">
      <p class="eyebrow">Suggested race</p>
      <h3>${race.name}</h3>
      <p>${race.vibe}</p>
      <div class="race-meta">
        <span>${race.distance}</span>
        <span>${race.location}</span>
        <span>${race.dateLabel}</span>
      </div>
      <div class="race-tags">
        <span>${race.course} course</span>
        <span>${race.weather} weather</span>
        <span>${race.elevation} elevation</span>
      </div>
      <button type="button" class="secondary-btn" data-race-index="${index}">Use this race</button>
    </article>
  `).join("");

  racePlannerGrid.querySelectorAll("[data-race-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const race = raceCalendar[Number(button.dataset.raceIndex)];
      document.getElementById("goal").value = race.distance;
      document.getElementById("courseType").value = race.course;
      document.getElementById("weatherType").value = race.weather;
      document.getElementById("elevationType").value = race.elevation;
      document.getElementById("targetRace").value = race.name;
      document.getElementById("weeks").value = race.distance === "Marathon" ? 18 : race.distance === "Half Marathon" ? 12 : 8;
      document.getElementById("extraDays").value = 0;
      document.getElementById("challenge").value = race.course === "Trail" || race.elevation === "High" ? "Endurance" : "Speed";

      planResult.className = "plan-card";
      planResult.innerHTML = `
        <h3>${race.name} loaded</h3>
        <p class="intro">
          Your planner is now set up around <strong>${race.name}</strong>. The goal, course, weather, elevation, and a sensible training block length have been filled in for you.
        </p>
        <p class="intro">
          Next step: adjust anything you want, then generate your plan to build specifically for this race style.
        </p>
      `;

      document.getElementById("planner").scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}

function saveState() {
  localStorage.setItem(storageKey, JSON.stringify({
    latestPlanContext,
    loggedRuns,
    sessionStatuses,
    planTweaks,
    bodyCheckins
  }));
}

function loadState() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) || "{}");
    latestPlanContext = saved.latestPlanContext || null;
    loggedRuns = Array.isArray(saved.loggedRuns) ? saved.loggedRuns : [];
    sessionStatuses = saved.sessionStatuses || {};
    planTweaks = saved.planTweaks || {};
    bodyCheckins = Array.isArray(saved.bodyCheckins) ? saved.bodyCheckins : [];
  } catch (error) {
    latestPlanContext = null;
    loggedRuns = [];
    sessionStatuses = {};
    planTweaks = {};
    bodyCheckins = [];
  }
}

function restorePlanForm() {
  if (!latestPlanContext) {
    return;
  }

  document.getElementById("startDate").value = latestPlanContext.startDate || todayIso;
  document.getElementById("goal").value = latestPlanContext.goal || "5K";
  document.getElementById("level").value = latestPlanContext.level || "Beginner";
  document.getElementById("age").value = latestPlanContext.age || 30;
  document.getElementById("weeks").value = latestPlanContext.weeks || 12;
  document.getElementById("extraDays").value = latestPlanContext.extraDays || 0;
  document.getElementById("days").value = latestPlanContext.days || 4;
  document.getElementById("runTime").value = latestPlanContext.runTime || "Morning";
  document.getElementById("watchType").value = latestPlanContext.watchType || "None";
  document.getElementById("shoeModel").value = latestPlanContext.shoeModel || "";
  document.getElementById("courseType").value = latestPlanContext.courseType || "Flat";
  document.getElementById("weatherType").value = latestPlanContext.weatherType || "Cool";
  document.getElementById("elevationType").value = latestPlanContext.elevationType || "Low";
  document.getElementById("challenge").value = latestPlanContext.challenge || "Consistency";
  document.getElementById("targetRace").value = latestPlanContext.targetRace || "Custom plan";

  document.querySelectorAll('input[name="availableDay"]').forEach((input) => {
    input.checked = Array.isArray(latestPlanContext.availableDays)
      ? latestPlanContext.availableDays.includes(input.value)
      : ["Tuesday", "Thursday", "Saturday", "Sunday"].includes(input.value);
  });
}

function rerenderSavedPlan() {
  if (!latestPlanContext) {
    return;
  }

  const predictedTimes = getPredictedRaceTimes(
    latestPlanContext.goal,
    latestPlanContext.level,
    latestPlanContext.age,
    latestPlanContext.weeks + ((latestPlanContext.extraDays || 0) / 7),
    latestPlanContext.days,
    latestPlanContext.watchType,
    latestPlanContext.courseType,
    latestPlanContext.weatherType,
    latestPlanContext.elevationType
  );
  const gearSummary = getGearSummary(latestPlanContext.watchType, latestPlanContext.shoeModel || "");
  const savedRunProfile = getSavedRunProfile(latestPlanContext.goal);
  const stretchMinutes = savedRunProfile
    ? Math.max(savedRunProfile.predictedFinishTime - (latestPlanContext.goal === "Marathon" ? 8 : 3), 0)
    : null;
  const personalizedPrediction = savedRunProfile ? {
    realistic: formatTimeFromMinutes(savedRunProfile.predictedFinishTime),
    stretch: formatTimeFromMinutes(stretchMinutes),
    racePace: formatPace(savedRunProfile.racePace)
  } : predictedTimes;

  generatedWeeks = createWeeklyPlan(
    latestPlanContext.weeks,
    latestPlanContext.days,
    latestPlanContext.goal,
    latestPlanContext.level,
    latestPlanContext.challenge,
    latestPlanContext.age,
    latestPlanContext.availableDays,
    latestPlanContext.runTime
  );
  selectedWeekIndex = 0;

  planResult.className = "plan-card";
  planResult.innerHTML = `
    <h3>${latestPlanContext.targetRace || "Saved"} ${latestPlanContext.goal} plan</h3>
    <p class="intro">
      Your saved plan has been restored automatically. You have ${latestPlanContext.weeks}-week${latestPlanContext.extraDays ? ` and ${latestPlanContext.extraDays}-day` : ""} build with ${latestPlanContext.days} runs per week.
    </p>
    <div class="plan-tags">
      <span class="tag">${latestPlanContext.goal}</span>
      <span class="tag">Age ${latestPlanContext.age}</span>
      <span class="tag">${latestPlanContext.weeks}w ${latestPlanContext.extraDays || 0}d to race</span>
      <span class="tag">${latestPlanContext.days} runs per week</span>
      <span class="tag">${latestPlanContext.runTime} runs</span>
      <span class="tag">${latestPlanContext.level} level</span>
      <span class="tag">${(latestPlanContext.availableDays || []).join(", ")}</span>
      <span class="tag">${gearSummary}</span>
    </div>
    <p class="intro">
      Predicted finish time: <strong>${personalizedPrediction.realistic}</strong>. Suggested race pace: <strong>${personalizedPrediction.racePace}</strong>.
    </p>
    <p class="intro">
      Plan starts <strong>${formatDateLabel(latestPlanContext.startDate || todayIso)}</strong> and race day is <strong>${formatDateLabel(latestPlanContext.raceDate || addDaysToDate(latestPlanContext.startDate || todayIso, (latestPlanContext.weeks * 7) + (latestPlanContext.extraDays || 0)))}</strong>.
    </p>
  `;

  renderWeekPicker();
  renderDailyPlan();
  renderHistoryDashboard(latestPlanContext.goal);
  renderTrainingCalendar();
  renderAppInsights();
}

function getSessionKey(weekNumber, day) {
  return `week-${weekNumber}-${day}`;
}

function getTweakKey(weekNumber, day) {
  return `tweak-${weekNumber}-${day}`;
}

function getHistorySummary(goal) {
  if (loggedRuns.length === 0) {
    return null;
  }

  const recentRuns = loggedRuns.slice(-5);
  const recentAveragePace = recentRuns.reduce((sum, run) => sum + run.pace, 0) / recentRuns.length;
  const recentAverageDistance = recentRuns.reduce((sum, run) => sum + run.distance, 0) / recentRuns.length;
  const recentAverageEffort = recentRuns.reduce((sum, run) => sum + run.effort, 0) / recentRuns.length;
  const firstPace = recentRuns[0].pace;
  const latestPace = recentRuns[recentRuns.length - 1].pace;
  const paceTrend = latestPace < firstPace ? "improving" : latestPace > firstPace + 0.08 ? "slowing" : "steady";
  const fatigueFlag = recentAverageEffort >= 7.8 || recentRuns.filter((run) => run.effort >= 8).length >= 2;
  const profile = getSavedRunProfile(goal);

  return {
    recentAveragePace,
    recentAverageDistance,
    recentAverageEffort,
    paceTrend,
    fatigueFlag,
    profile
  };
}

function getGuidedWorkout(entry) {
  if (entry.title.includes("Workout")) {
    return "Warm up 10 to 15 minutes, complete the quality set with controlled effort, then cool down 10 minutes.";
  }
  if (entry.title.includes("Long run")) {
    return "Start calmly, settle into rhythm, and practice race fueling or fluids if the run is long enough.";
  }
  if (entry.title.includes("Easy run")) {
    return "Keep it conversational and finish feeling like you could still do more.";
  }
  return "Use this day to reset, walk, and arrive fresher for the next key run.";
}

function getRouteNote(entry, context) {
  if (!context) {
    return "Pick a route that matches the session goal.";
  }
  if (entry.title.includes("Workout")) {
    return context.courseType === "Flat"
      ? "Best on a flat loop, track, or treadmill for cleaner pace control."
      : "Use a route where you can hold effort steady even if terrain changes.";
  }
  if (entry.title.includes("Long run")) {
    return context.courseType === "Trail"
      ? "Choose rolling terrain and practice patience, fueling, and footing."
      : "Choose a simple route with minimal stop-start interruptions.";
  }
  if (entry.title.includes("Easy run")) {
    return "Use your lowest-stress route so the session stays genuinely easy.";
  }
  return "No route needed today unless you want a short recovery walk.";
}

function getCompletionStats() {
  const values = Object.values(sessionStatuses);
  return {
    done: values.filter((value) => value === "done").length,
    missed: values.filter((value) => value === "missed").length
  };
}

function getStreakCount() {
  return Object.values(sessionStatuses).filter((value) => value === "done").length;
}

function getPBs() {
  if (loggedRuns.length === 0) {
    return null;
  }

  const pb5k = loggedRuns
    .filter((run) => run.distance >= 5)
    .reduce((best, run) => (!best || run.pace < best.pace ? run : best), null);
  const pb10k = loggedRuns
    .filter((run) => run.distance >= 10)
    .reduce((best, run) => (!best || run.pace < best.pace ? run : best), null);
  const longestRun = loggedRuns
    .reduce((best, run) => (!best || run.distance > best.distance ? run : best), null);

  return { pb5k, pb10k, longestRun };
}

function getAchievements() {
  const achievements = [];
  const pbs = getPBs();
  if (loggedRuns.length >= 1) achievements.push("First logged run");
  if (loggedRuns.length >= 5) achievements.push("Five runs logged");
  if (getCompletionStats().done >= 8) achievements.push("Eight planned sessions completed");
  if (pbs?.longestRun?.distance >= 10) achievements.push("Double-digit long run");
  if (getStreakCount() >= 3) achievements.push("Strong consistency streak");
  return achievements;
}

function renderTrainingCalendar() {
  if (generatedWeeks.length === 0) {
    trainingCalendar.innerHTML = `
      <article class="calendar-card">
        <h4>Calendar pending</h4>
        <p>Generate a plan to unlock the calendar view.</p>
      </article>
    `;
    return;
  }

  trainingCalendar.innerHTML = generatedWeeks.map((week) => `
    <article class="calendar-card">
      <h4>Week ${week.weekNumber}</h4>
      <p>${week.totalKm} km total</p>
      <div class="calendar-days">
        ${week.dailyEntries.map((entry) => `
          <span class="${entry.title.includes("Workout") ? "quality" : entry.title.includes("Long run") ? "long" : entry.km === 0 ? "rest" : ""}">
            <strong>${entry.day.slice(0, 3)}</strong><br>${entry.km > 0 ? `${entry.km} km` : "Rest"}<br>${entry.title}
          </span>
        `).join("")}
      </div>
    </article>
  `).join("");
}

function renderAppInsights() {
  if (!latestPlanContext) {
    appInsights.className = "plan-card";
    appInsights.innerHTML = `
      <h3>App-style insights will appear here</h3>
      <p class="intro">Generate a plan and add runs or check-ins to unlock reminders, streaks, guided workout notes, and a shareable summary.</p>
    `;
    return;
  }

  const summary = getHistorySummary(latestPlanContext.goal);
  const latestCheckIn = bodyCheckins[bodyCheckins.length - 1];
  const reminders = [];

  if (summary?.fatigueFlag) {
    reminders.push("Recent effort looks high, so keep the next hard session controlled.");
  }
  if (getCompletionStats().missed >= 2) {
    reminders.push("You have missed a few sessions, so keep the next week steady rather than forcing extra volume.");
  }
  if (latestCheckIn && (latestCheckIn.sleepHours < 6 || latestCheckIn.sorenessLevel >= 7 || latestCheckIn.stressLevel >= 8)) {
    reminders.push("Your latest check-in suggests recovery should be the priority before another quality day.");
  }
  if (!reminders.length) {
    reminders.push("Training looks manageable right now. Stay consistent and protect your easy days.");
  }

  const shoeMileage = latestPlanContext.shoeModel
    ? loggedRuns.reduce((sum, run) => sum + run.distance, 0).toFixed(1)
    : null;

  appInsights.className = "plan-card";
  appInsights.innerHTML = `
    <h3>Runner app insights</h3>
    <div class="metric-row">
      <span class="metric-pill">Race countdown: ${(latestPlanContext.weeks * 7) + (latestPlanContext.extraDays || 0)} days</span>
      <span class="metric-pill">Current streak: ${getStreakCount()}</span>
      <span class="metric-pill">Target race: ${latestPlanContext.targetRace || "Custom plan"}</span>
    </div>
    <div class="insight-list">
      <article class="insight-card">
        <h4>Smart reminders</h4>
        <p>${reminders.join(" ")}</p>
      </article>
      <article class="insight-card">
        <h4>Body check-in</h4>
        <p>${latestCheckIn ? `Sleep ${latestCheckIn.sleepHours}h, soreness ${latestCheckIn.sorenessLevel}/10, stress ${latestCheckIn.stressLevel}/10, motivation ${latestCheckIn.motivationLevel}/10.` : "No check-in yet. Add one to get recovery-aware nudges."}</p>
      </article>
      <article class="insight-card">
        <h4>Shoe tracker</h4>
        <p>${latestPlanContext.shoeModel ? `${latestPlanContext.shoeModel} has about ${shoeMileage} km logged in this app.` : "Add a shoe model in the planner to track mileage."}</p>
      </article>
      <article class="insight-card">
        <h4>Shareable summary</h4>
        <p>${latestPlanContext.targetRace || "Custom plan"} | ${latestPlanContext.goal} | ${latestPlanContext.weeks}w ${latestPlanContext.extraDays || 0}d to go | ${summary?.profile ? `Race pace ${formatPace(summary.profile.racePace)}` : "Build in progress"}</p>
      </article>
    </div>
    <div class="summary-box">
      <p><strong>Community-style goal:</strong> Favorite race is ${latestPlanContext.targetRace || "Custom plan"} and your saved challenge is ${latestPlanContext.challenge}.</p>
    </div>
  `;
}

function handleCheckIn(event) {
  event.preventDefault();
  const sleepHours = Number(document.getElementById("sleepHours").value);
  const sorenessLevel = Number(document.getElementById("sorenessLevel").value);
  const stressLevel = Number(document.getElementById("stressLevel").value);
  const motivationLevel = Number(document.getElementById("motivationLevel").value);

  if (!sleepHours || !sorenessLevel || !stressLevel || !motivationLevel) {
    renderAppInsights();
    return;
  }

  bodyCheckins.push({
    sleepHours,
    sorenessLevel,
    stressLevel,
    motivationLevel
  });
  saveState();
  renderAppInsights();
}

function renderHistoryDashboard(goal) {
  const summary = getHistorySummary(goal);
  const completion = getCompletionStats();
  const pbs = getPBs();
  const achievements = getAchievements();
  if (!summary) {
    historyDashboard.innerHTML = `
      <article class="history-card">
        <h4>No run history yet</h4>
        <p>Log runs to unlock pace trends, fatigue checks, race prediction updates, and PB tracking.</p>
      </article>
    `;
    return;
  }

  historyDashboard.innerHTML = `
    <article class="history-card">
      <h4>Recent trend</h4>
      <p>Average pace: <strong>${formatPace(summary.recentAveragePace)}</strong></p>
      <p>Trend: <strong>${summary.paceTrend}</strong></p>
      <p>Current streak: <strong>${getStreakCount()}</strong></p>
    </article>
    <article class="history-card">
      <h4>Training load</h4>
      <p>Average run: <strong>${summary.recentAverageDistance.toFixed(1)} km</strong></p>
      <p>Average effort: <strong>${summary.recentAverageEffort.toFixed(1)}/10</strong></p>
      <p>Completed planned runs: <strong>${completion.done}</strong></p>
    </article>
    <article class="history-card">
      <h4>Fatigue flag</h4>
      <p>${summary.fatigueFlag ? "Recent effort looks high, so lighter training may help." : "Load looks manageable right now."}</p>
      <p>Missed sessions tracked: <strong>${completion.missed}</strong></p>
    </article>
    <article class="history-card">
      <h4>Best current guidance</h4>
      <ul>
        <li>Race pace: ${formatPace(summary.profile.racePace)}</li>
        <li>Easy pace: ${formatPace(summary.profile.easyPace)}</li>
        <li>Long-run pace: ${formatPace(summary.profile.longRunPace)}</li>
      </ul>
    </article>
    <article class="history-card">
      <h4>PB tracker</h4>
      <p>5K best: <strong>${pbs?.pb5k ? formatPace(pbs.pb5k.pace) : "Not yet"}</strong></p>
      <p>10K best: <strong>${pbs?.pb10k ? formatPace(pbs.pb10k.pace) : "Not yet"}</strong></p>
      <p>Longest run: <strong>${pbs?.longestRun ? `${pbs.longestRun.distance.toFixed(1)} km` : "Not yet"}</strong></p>
    </article>
    <article class="history-card">
      <h4>Achievements</h4>
      <ul>
        ${achievements.length ? achievements.map((item) => `<li>${item}</li>`).join("") : "<li>Log more runs to unlock achievements.</li>"}
      </ul>
    </article>
  `;
}

function getRiegelPrediction(distanceKm, timeMinutes, targetDistanceKm) {
  return timeMinutes * Math.pow(targetDistanceKm / distanceKm, 1.06);
}

function renderRunInsights(prediction, run, profile) {
  runInsights.className = "plan-card";
  runInsights.innerHTML = `
    <h3>Updated race prediction</h3>
    <p class="intro">
      Based on your latest ${run.distance.toFixed(1)} km run at ${formatPace(run.pace)} and effort ${run.effort}/10,
      your current race estimate is <strong>${prediction.finishTime}</strong>.
    </p>
    <div class="metric-row">
      <span class="metric-pill">Suggested race pace: ${prediction.racePace}</span>
      <span class="metric-pill">Recent run effort: ${run.effort}/10</span>
      <span class="metric-pill">Logged runs: ${loggedRuns.length}</span>
    </div>
    <div class="metric-row">
      <span class="metric-pill">Easy pace: ${formatPace(profile.easyPace)}</span>
      <span class="metric-pill">Workout pace: ${formatPace(profile.workoutPace)}</span>
      <span class="metric-pill">Long run pace: ${formatPace(profile.longRunPace)}</span>
    </div>
    <p class="intro">
      Guidance: if this run felt harder than expected, start a little slower than ${prediction.racePace}. If it felt controlled,
      that pace is a solid race-day target.
    </p>
    <p class="intro">
      Plan adaptation: ${profile.hardestRecentRun ? "a hard recent workout was detected, so the next week will be softened slightly." : "recent training looks manageable, so the current build can continue."}
    </p>
  `;
  saveState();
}

function handleRunLog(event) {
  event.preventDefault();

  if (!latestPlanContext) {
    runInsights.className = "plan-card";
    runInsights.innerHTML = `
      <h3>Generate a plan first</h3>
      <p class="intro">Create your running plan before logging runs so the race prediction has a goal to work from.</p>
    `;
    return;
  }

  const distance = Number(document.getElementById("runDistance").value);
  const timeMinutes = parseTimeToMinutes(document.getElementById("runTimeTotal").value);
  const manualPaceMinutes = parseTimeToMinutes(document.getElementById("runPace").value);
  const effort = Number(document.getElementById("runEffort").value);

  if (!distance || (!timeMinutes && !manualPaceMinutes) || !effort) {
    runInsights.className = "plan-card";
    runInsights.innerHTML = `
      <h3>Missing run details</h3>
      <p class="intro">Add at least distance, either total time or pace, and an effort score so the prediction can update properly.</p>
    `;
    return;
  }

  const derivedPace = manualPaceMinutes || (timeMinutes / distance);
  const derivedTime = timeMinutes || (manualPaceMinutes * distance);
  const goalDistance = getGoalDistance(latestPlanContext.goal);
  const rawPredictedTime = getRiegelPrediction(distance, derivedTime, goalDistance);
  const effortAdjustment = effort >= 9 ? 0.97 : effort >= 7 ? 1 : 1.03;
  const adjustedPredictedTime = rawPredictedTime * effortAdjustment;
  const racePaceMinutes = adjustedPredictedTime / goalDistance;

  const run = {
    distance,
    time: derivedTime,
    pace: derivedPace,
    effort
  };

  loggedRuns.push(run);
  const profile = getSavedRunProfile(latestPlanContext.goal);

  renderRunInsights({
    finishTime: formatTimeFromMinutes(profile ? profile.predictedFinishTime : adjustedPredictedTime),
    racePace: formatPace(profile ? profile.racePace : racePaceMinutes)
  }, run, profile || {
    easyPace: derivedPace + 0.45,
    workoutPace: Math.max(3.9, derivedPace - 0.2),
    longRunPace: derivedPace + 0.3,
    hardestRecentRun: effort >= 8
  });

  if (latestPlanContext) {
    generatedWeeks = createWeeklyPlan(
      latestPlanContext.weeks,
      latestPlanContext.days,
      latestPlanContext.goal,
      latestPlanContext.level,
      latestPlanContext.challenge,
      latestPlanContext.age,
      latestPlanContext.availableDays,
      latestPlanContext.runTime
    );
    renderWeekPicker();
    renderDailyPlan();
    renderHistoryDashboard(latestPlanContext.goal);
    renderTrainingCalendar();
    renderAppInsights();
  }
}

function buildDailyTemplate(days, challenge, availableDays, runTime) {
  const week = orderedDays.map((day) => ({
    day,
    title: "Rest or mobility",
    detail: `Keep this ${day.toLowerCase()} light so training fits around the rest of your week.`,
    type: "recovery-day",
    km: 0
  }));

  const preferredSlots = availableDays.slice(0, Math.max(days, availableDays.length));
  const runSlots = preferredSlots.slice(0, Math.min(days, availableDays.length));
  const longRunDay = runSlots.includes("Sunday") ? "Sunday" : runSlots[runSlots.length - 1];
  const workoutDay = runSlots.find((day) => day !== longRunDay) || longRunDay;

  runSlots.forEach((day, index) => {
    const entry = week[orderedDays.indexOf(day)];
    entry.type = "run-day";
    entry.detail = `${runTime} run that fits around your other commitments.`;

    if (day === longRunDay) {
      entry.title = "Long run";
      entry.detail = `${runTime} endurance run with steady pacing and extra recovery after.`;
    } else if (day === workoutDay) {
      entry.title = "Workout day";
      entry.detail = `${runTime} quality session with controlled tempo, hills, or intervals.`;
    } else if (index === runSlots.length - 2 && runSlots.length >= 4) {
      entry.title = "Easy run";
      entry.detail = `${runTime} easy aerobic running with relaxed effort throughout.`;
    } else {
      entry.title = "Easy run";
      entry.detail = `${runTime} run to build consistency without overloading your week.`;
    }
  });

  if (runSlots.length < days) {
    const missing = days - runSlots.length;
    week[0].detail = `You wanted ${days} runs, but only ${runSlots.length} available day${runSlots.length === 1 ? "" : "s"} were selected. Add ${missing} more day${missing === 1 ? "" : "s"} for a fuller plan.`;
  }

  if (challenge === "Recovery") {
    const restDay = week.find((entry) => entry.type === "recovery-day");
    if (restDay) {
      restDay.title = "Full recovery day";
      restDay.detail = "Prioritize sleep, food, hydration, and gentle movement only.";
    }
  }

  if (challenge === "Speed") {
    const qualityDay = week.find((entry) => entry.title === "Workout day");
    if (qualityDay) {
      qualityDay.detail = `${runTime} sharper session with controlled fast work and calm recoveries.`;
    }
  }

  if (challenge === "Endurance") {
    const longRun = week.find((entry) => entry.title === "Long run");
    if (longRun) {
      longRun.detail = `${runTime} long run with patient pacing and gradual endurance progress.`;
    }
  }

  return week;
}

function getWeeklyTarget(weekNumber, totalWeeks, goal, level, age) {
  const levelFactor = {
    Beginner: 0.82,
    Intermediate: 1,
    Advanced: 1.14
  };
  const ageAdjustment = getAgeAdjustment(age);
  const peakKm = goalPeakKm[goal] * levelFactor[level] * ageAdjustment.kmFactor;
  const buildEnd = Math.max(3, Math.floor(totalWeeks * 0.55));
  const sharpenEnd = Math.max(buildEnd + 1, Math.floor(totalWeeks * 0.83));
  let ratio;

  if (weekNumber === 1) {
    ratio = 0.44;
  } else if (weekNumber <= buildEnd) {
    ratio = 0.44 + ((weekNumber - 1) / Math.max(1, buildEnd - 1)) * 0.24;
  } else if (weekNumber <= sharpenEnd) {
    ratio = 0.68 + ((weekNumber - buildEnd) / Math.max(1, sharpenEnd - buildEnd)) * 0.16;
  } else {
    const taperSpan = Math.max(1, totalWeeks - sharpenEnd);
    ratio = 0.84 - ((weekNumber - sharpenEnd) / taperSpan) * 0.18;
  }

  if (weekNumber % 4 === 0 && weekNumber !== totalWeeks) {
    ratio -= 0.06;
  }

  return Math.max(12, Math.round(peakKm * ratio));
}

function distributeWeeklyKm(template, totalKm) {
  const weights = template.map((entry) => {
    if (entry.title.includes("Long run")) return 0.38;
    if (entry.title.includes("Workout")) return 0.24;
    if (entry.title.includes("Easy run")) return 0.18;
    if (entry.title.includes("Recovery jog")) return 0.12;
    return 0;
  });

  const totalWeight = weights.reduce((sum, value) => sum + value, 0) || 1;
  let assigned = 0;

  const plan = template.map((entry, index) => {
    if (weights[index] === 0) {
      return { ...entry, km: 0 };
    }

    const rawKm = Math.max(2, Math.round((totalKm * weights[index]) / totalWeight));
    assigned += rawKm;
    return { ...entry, km: rawKm };
  });

  const runDays = plan.filter((entry) => entry.km > 0);
  if (runDays.length > 0 && assigned !== totalKm) {
    runDays[runDays.length - 1].km += totalKm - assigned;
  }

  const longRun = plan.find((entry) => entry.title.includes("Long run"));
  if (longRun && longRun.km > 15) {
    let extraKm = longRun.km - 15;
    longRun.km = 15;

    const otherRunDays = plan.filter((entry) => entry.km > 0 && entry !== longRun);
    let index = 0;
    while (extraKm > 0 && otherRunDays.length > 0) {
      otherRunDays[index % otherRunDays.length].km += 1;
      extraKm -= 1;
      index += 1;
    }
  }

  return plan;
}

function createWeeklyPlan(weeks, days, goal, level, challenge, age, availableDays, runTime) {
  const savedRunProfile = getSavedRunProfile(goal);
  return Array.from({ length: weeks }, (_, index) => {
    const weekNumber = index + 1;
    let totalKm = getWeeklyTarget(weekNumber, weeks, goal, level, age);
    if (savedRunProfile && savedRunProfile.hardestRecentRun && weekNumber === 1) {
      totalKm = Math.max(10, Math.round(totalKm * 0.88));
    }
    const previousWeekMissed = orderedDays
      .map((day) => sessionStatuses[getSessionKey(weekNumber - 1, day)])
      .filter((status) => status === "missed").length;
    if (previousWeekMissed >= 2) {
      totalKm = Math.max(10, Math.round(totalKm * 0.9));
    }
    const template = buildDailyTemplate(days, challenge, availableDays, runTime);
    const dailyEntries = distributeWeeklyKm(template, totalKm).map((entry) => {
      if (!savedRunProfile || entry.km === 0) {
        const tweak = planTweaks[getTweakKey(weekNumber, entry.day)];
        if (!tweak) {
          return entry;
        }
        return {
          ...entry,
          title: tweak.title || entry.title,
          km: typeof tweak.km === "number" ? tweak.km : entry.km
        };
      }

      let suggestedPace = "";
      if (entry.title.includes("Workout")) {
        suggestedPace = formatPace(savedRunProfile.workoutPace);
      } else if (entry.title.includes("Long run")) {
        suggestedPace = formatPace(savedRunProfile.longRunPace);
      } else {
        suggestedPace = formatPace(savedRunProfile.easyPace);
      }

      const baseEntry = {
        ...entry,
        detail: `${entry.detail} Suggested pace: ${suggestedPace}.`
      };
      const tweak = planTweaks[getTweakKey(weekNumber, entry.day)];
      if (!tweak) {
        return baseEntry;
      }
      return {
        ...baseEntry,
        title: tweak.title || baseEntry.title,
        km: typeof tweak.km === "number" ? tweak.km : baseEntry.km
      };
    });
    const focus =
      weekNumber === weeks
        ? "Freshen up and arrive ready."
        : savedRunProfile && savedRunProfile.hardestRecentRun && weekNumber === 1
          ? "Recovery-adjusted week after a hard recent session."
          : previousWeekMissed >= 2
            ? "Reduced-load week because recent runs were missed."
          : weekNumber % 4 === 0
          ? "Cutback week to absorb training."
          : weekNumber <= Math.floor(weeks * 0.45)
            ? "Build relaxed aerobic volume."
            : "Sharpen race-specific strength and pacing.";

    return {
      weekNumber,
      totalKm,
      focus,
      dailyEntries
    };
  });
}

function renderWeekPicker() {
  weekPicker.innerHTML = generatedWeeks.map((week, index) => `
    <article class="week-chip ${index === selectedWeekIndex ? "active" : ""}" data-week-index="${index}">
      <h4>Week ${week.weekNumber}</h4>
      <p>${week.totalKm} km target</p>
      <span>${week.focus}</span>
    </article>
  `).join("");

  weekPicker.querySelectorAll("[data-week-index]").forEach((chip) => {
    chip.addEventListener("click", () => {
      selectedWeekIndex = Number(chip.dataset.weekIndex);
      renderWeekPicker();
      renderDailyPlan();
    });
  });
}

function setSessionStatus(weekNumber, day, status) {
  sessionStatuses[getSessionKey(weekNumber, day)] = status;
  saveState();
  if (latestPlanContext) {
    generatedWeeks = createWeeklyPlan(
      latestPlanContext.weeks,
      latestPlanContext.days,
      latestPlanContext.goal,
      latestPlanContext.level,
      latestPlanContext.challenge,
      latestPlanContext.age,
      latestPlanContext.availableDays,
      latestPlanContext.runTime
    );
    renderWeekPicker();
    renderDailyPlan();
    renderHistoryDashboard(latestPlanContext.goal);
    renderTrainingCalendar();
    renderAppInsights();
  }
}

function updatePlanTweak(weekNumber, day, updates) {
  const key = getTweakKey(weekNumber, day);
  const existing = planTweaks[key] || {};
  planTweaks[key] = { ...existing, ...updates };
  saveState();

  if (latestPlanContext) {
    generatedWeeks = createWeeklyPlan(
      latestPlanContext.weeks,
      latestPlanContext.days,
      latestPlanContext.goal,
      latestPlanContext.level,
      latestPlanContext.challenge,
      latestPlanContext.age,
      latestPlanContext.availableDays,
      latestPlanContext.runTime
    );
    renderWeekPicker();
    renderDailyPlan();
    renderTrainingCalendar();
    renderAppInsights();
  }
}

function renderDailyPlan() {
  if (generatedWeeks.length === 0) {
    return;
  }

  const currentWeek = generatedWeeks[selectedWeekIndex];

  dailyPlan.innerHTML = `
    <article class="week-summary">
      <h4>Week ${currentWeek.weekNumber}</h4>
      <p>${currentWeek.totalKm} km total</p>
      <span>${currentWeek.focus}</span>
    </article>
    ${currentWeek.dailyEntries.map((entry) => `
    <article class="day-card ${entry.type}">
      <h4>${entry.day}</h4>
      <div class="km-badge">${entry.km > 0 ? `${entry.km} km` : "Rest day"}</div>
      <p>${entry.title}</p>
      <span>${entry.detail}${entry.km > 0 ? ` Route note: ${getRouteNote(entry, latestPlanContext)} Guided cue: ${getGuidedWorkout(entry)}` : ""}</span>
      ${entry.km > 0 ? `
      <div class="day-edit-grid">
        <select data-edit-type="session" data-week="${currentWeek.weekNumber}" data-day="${entry.day}">
          <option value="Easy run" ${entry.title === "Easy run" ? "selected" : ""}>Easy run</option>
          <option value="Workout day" ${entry.title === "Workout day" ? "selected" : ""}>Workout day</option>
          <option value="Long run" ${entry.title === "Long run" ? "selected" : ""}>Long run</option>
          <option value="Rest or mobility" ${entry.title === "Rest or mobility" ? "selected" : ""}>Rest or mobility</option>
        </select>
        <div class="distance-tweaks">
          <button type="button" data-edit-km="-1" data-week="${currentWeek.weekNumber}" data-day="${entry.day}">-1 km</button>
          <button type="button" data-edit-km="1" data-week="${currentWeek.weekNumber}" data-day="${entry.day}">+1 km</button>
        </div>
      </div>
      <div class="day-actions">
        <button type="button" class="${sessionStatuses[getSessionKey(currentWeek.weekNumber, entry.day)] === "done" ? "active" : ""}" data-status="done" data-week="${currentWeek.weekNumber}" data-day="${entry.day}">Done</button>
        <button type="button" class="${sessionStatuses[getSessionKey(currentWeek.weekNumber, entry.day)] === "missed" ? "active" : ""}" data-status="missed" data-week="${currentWeek.weekNumber}" data-day="${entry.day}">Missed</button>
      </div>
      ` : ""}
    </article>
  `).join("")}
  `;

  dailyPlan.querySelectorAll("[data-status]").forEach((button) => {
    button.addEventListener("click", () => {
      setSessionStatus(Number(button.dataset.week), button.dataset.day, button.dataset.status);
    });
  });

  dailyPlan.querySelectorAll("[data-edit-type='session']").forEach((select) => {
    select.addEventListener("change", () => {
      updatePlanTweak(Number(select.dataset.week), select.dataset.day, { title: select.value, km: select.value === "Rest or mobility" ? 0 : undefined });
    });
  });

  dailyPlan.querySelectorAll("[data-edit-km]").forEach((button) => {
    button.addEventListener("click", () => {
      const weekNumber = Number(button.dataset.week);
      const day = button.dataset.day;
      const currentWeekData = generatedWeeks.find((week) => week.weekNumber === weekNumber);
      const currentEntry = currentWeekData?.dailyEntries.find((item) => item.day === day);
      if (!currentEntry) {
        return;
      }
      const nextKm = Math.max(0, currentEntry.km + Number(button.dataset.editKm));
      updatePlanTweak(weekNumber, day, { km: nextKm });
    });
  });
}

function renderPlan(event) {
  event.preventDefault();

  const name = document.getElementById("name").value.trim() || "Runner";
  const startDate = document.getElementById("startDate").value || todayIso;
  const goal = document.getElementById("goal").value;
  const level = document.getElementById("level").value;
  const age = Number(document.getElementById("age").value);
  const weeks = Number(document.getElementById("weeks").value);
  const extraDays = Number(document.getElementById("extraDays").value);
  const days = Number(document.getElementById("days").value);
  const runTime = document.getElementById("runTime").value;
  const watchType = document.getElementById("watchType").value;
  const shoeModel = document.getElementById("shoeModel").value;
  const courseType = document.getElementById("courseType").value;
  const weatherType = document.getElementById("weatherType").value;
  const elevationType = document.getElementById("elevationType").value;
  const challenge = document.getElementById("challenge").value;
  const availableDays = getSelectedDays();
  const ageAdjustment = getAgeAdjustment(age);
  const totalDaysToRace = (weeks * 7) + extraDays;
  const raceDate = addDaysToDate(startDate, totalDaysToRace);
  const predictedTimes = getPredictedRaceTimes(goal, level, age, weeks + (extraDays / 7), days, watchType, courseType, weatherType, elevationType);
  const gearSummary = getGearSummary(watchType, shoeModel);
  const savedRunProfile = getSavedRunProfile(goal);
  const stretchMinutes = savedRunProfile
    ? Math.max(savedRunProfile.predictedFinishTime - (goal === "Marathon" ? 8 : 3), 0)
    : null;
  const personalizedPrediction = savedRunProfile ? {
    realistic: formatTimeFromMinutes(savedRunProfile.predictedFinishTime),
    stretch: formatTimeFromMinutes(stretchMinutes),
    racePace: formatPace(savedRunProfile.racePace)
  } : predictedTimes;
  latestPlanContext = {
    goal,
    level,
    age,
    startDate,
    raceDate,
    weeks,
    extraDays,
    days,
    watchType,
    challenge,
    availableDays,
    runTime,
    courseType,
    weatherType,
    elevationType,
    shoeModel: shoeModel.trim(),
    targetRace: document.getElementById("targetRace").value || "Custom plan"
  };

  const mileage = goalMileage[goal];
  const focus = levelFocus[level];
  const advice = challengeAdvice[challenge];
  const phases = getPlanPhases(weeks, goal);
  const weeklyStructure = getWeeklyStructure(days, level, goal);
  generatedWeeks = createWeeklyPlan(weeks, days, goal, level, challenge, age, availableDays, runTime);
  selectedWeekIndex = 0;

  planResult.className = "plan-card";
  planResult.innerHTML = `
    <h3>${name}'s ${goal} plan</h3>
    <p class="intro">
      This ${weeks}-week${extraDays ? ` and ${extraDays}-day` : ""} outline is built for a ${level.toLowerCase()} runner training ${days} days per week.
      Aim for roughly <strong>${mileage}</strong> at peak, adjusted to how well you recover and your recent training history.
    </p>
    <div class="plan-tags">
      <span class="tag">${goal}</span>
      <span class="tag">Age ${age}</span>
      <span class="tag">Starts ${formatDateLabel(startDate)}</span>
      <span class="tag">Race ${formatDateLabel(raceDate)}</span>
      <span class="tag">${weeks}w ${extraDays}d to race</span>
      <span class="tag">${days} runs per week</span>
      <span class="tag">${runTime} runs</span>
      <span class="tag">${level} level</span>
      <span class="tag">${availableDays.join(", ")}</span>
      <span class="tag">${gearSummary}</span>
      <span class="tag">${courseType} course</span>
      <span class="tag">${weatherType} weather</span>
    </div>
    <div class="phase-list">
      ${phases.map((phase) => `
        <article class="phase">
          <h4>${phase.title}</h4>
          <p>${phase.body}</p>
        </article>
      `).join("")}
    </div>
    <h4>Suggested weekly structure</h4>
    <ul>
      ${weeklyStructure.map((item) => `<li>${item}</li>`).join("")}
    </ul>
    <h4>Weekly kilometer progression</h4>
    <p class="intro">
      Your plan now includes clickable weeks below, with total weekly km targets and daily run distances for each week. Sessions are placed on the days you said you can realistically fit them in.
    </p>
    <h4>Race-day prediction</h4>
    <p class="intro">
      Predicted finish time: <strong>${personalizedPrediction.realistic}</strong>. Stretch goal: <strong>${personalizedPrediction.stretch}</strong>.
      This estimate is based on your age, training frequency, goal, and ${savedRunProfile ? "your saved runs." : "the amount of time you have to prepare."}
    </p>
    <p class="intro">
      Suggested starting race pace: <strong>${personalizedPrediction.racePace}</strong>. ${savedRunProfile ? `Easy pace: <strong>${formatPace(savedRunProfile.easyPace)}</strong>. Workout pace: <strong>${formatPace(savedRunProfile.workoutPace)}</strong>.` : "Log real runs below to make this prediction smarter."}
    </p>
    <p class="intro">
      Race execution: <strong>${predictedTimes.splitStrategy}</strong> Course factors like ${courseType.toLowerCase()} terrain, ${weatherType.toLowerCase()} weather, and ${elevationType.toLowerCase()} elevation are now included.
    </p>
    <p class="intro">
      Plan starts <strong>${formatDateLabel(startDate)}</strong> and race day is <strong>${formatDateLabel(raceDate)}</strong>, which gives you <strong>${totalDaysToRace} days</strong> to prepare for ${latestPlanContext.targetRace}.
    </p>
    <h4>Coaching notes</h4>
    <p class="intro">${focus} ${advice} ${ageAdjustment.note}</p>
    <p class="intro">
      Best fit: target ${runTime.toLowerCase()} sessions on ${availableDays.join(", ")} and keep at least one very easy day each week. Take fueling seriously after hard sessions,
      and back off early if soreness changes your stride or lingers for several days.
    </p>
    <p class="intro">
      Build style: this version starts more gently, increases weekly distance in smaller steps, and keeps long runs capped at 15 km.
    </p>
    ${savedRunProfile ? `<p class="intro">Saved-run adjustment: recent training is now shaping your paces, race prediction, and the next week's workload.</p>` : ""}
  `;

  renderWeekPicker();
  renderDailyPlan();
  renderHistoryDashboard(goal);
  renderTrainingCalendar();
  renderAppInsights();
  saveState();
}

function answerCoach(event) {
  event.preventDefault();
  const question = document.getElementById("question").value.trim();

  if (!question) {
    coachAnswer.innerHTML = `
      <h3>Ask anything fitness-related</h3>
      <p>Try topics like race pacing, long-run fueling, shin pain, recovery, strength, hydration, race week, shoes, or weight loss while training.</p>
    `;
    return;
  }

  const q = question.toLowerCase();
  const scoredTopics = coachKnowledge
    .map((topic) => ({
      ...topic,
      score: topic.keywords.reduce((count, keyword) => count + (q.includes(keyword) ? 1 : 0), 0)
    }))
    .filter((topic) => topic.score > 0)
    .sort((a, b) => b.score - a.score);

  const bestTopic = scoredTopics[0];
  const secondaryTopic = scoredTopics[1];

  if (!bestTopic) {
    coachAnswer.innerHTML = `
      <h3>General coaching guidance</h3>
      <p>Keep the basics strong first: most running easy, hard sessions purposeful, recovery taken seriously, and fueling good enough to support the work you are doing.</p>
      <p>Try asking with more detail like your goal distance, where it hurts, how long the run is, or whether the issue is about pacing, nutrition, strength, sleep, or race prep.</p>
    `;
    return;
  }

  coachAnswer.innerHTML = `
    <h3>${bestTopic.title}</h3>
    ${latestPlanContext ? `<p><strong>Your context:</strong> ${latestPlanContext.goal}, ${latestPlanContext.runTime.toLowerCase()} runs, ${latestPlanContext.days} days per week.${loggedRuns.length ? ` ${loggedRuns.length} saved run${loggedRuns.length === 1 ? "" : "s"} on file.` : ""}</p>` : ""}
    <p>${bestTopic.answer.summary}</p>
    <ul>
      ${bestTopic.answer.points.map((point) => `<li>${point}</li>`).join("")}
    </ul>
    ${getHistorySummary(latestPlanContext?.goal || "General Fitness")?.fatigueFlag ? `<p><strong>Training note:</strong> Your recent runs look hard enough that extra recovery may help before another quality day.</p>` : ""}
    ${secondaryTopic ? `<p><strong>Also relevant:</strong> ${secondaryTopic.answer.summary}</p>` : ""}
    <p>${bestTopic.answer.followUp}</p>
  `;
}

loadState();
restorePlanForm();
if (!document.getElementById("startDate").value) {
  document.getElementById("startDate").value = todayIso;
}
renderRacePlanner();
renderHistoryDashboard(latestPlanContext?.goal || "General Fitness");
renderTrainingCalendar();
renderAppInsights();
rerenderSavedPlan();
planForm.addEventListener("submit", renderPlan);
coachForm.addEventListener("submit", answerCoach);
runLogForm.addEventListener("submit", handleRunLog);
checkInForm.addEventListener("submit", handleCheckIn);
