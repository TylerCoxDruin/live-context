// Variables used by Scriptable.
// These must be at the very top of the file. Do not edit.
// icon-color: teal; icon-glyph: sf:message.badge.circle.fill;

// Live Context 2.0: one widget that shows what matters right now, on the Home Screen and Lock Screen.
// Copyright (c) 2026 TCD. MIT License: free to use, change and share, as long as this notice stays.
// No warranty. Full text: https://opensource.org/license/mit
//
// Setup: run this script once in Scriptable and follow the steps.
// Everything is changed from Edit Settings when you run it. Your settings stay in Scriptable's own folder.
//
// Services (all free, no account): weather and air quality from Open-Meteo (open-meteo.com, CC BY 4.0), US storm
// warnings from the National Weather Service, addresses from OpenStreetMap, driving times from OSRM. Stock prices come
// from Yahoo Finance. The last three are only contacted if you turn on places, travel or stocks. An OpenWeatherMap key
// is optional.

// MARK: - Configuration

// "en-US" and "US" from the phone's own language and region, for first-time defaults.
const PHONE_LOCALE = String(Device.locale() || "en_US").replace(/@.*/, "").replace(/_/g, "-");
const PHONE_REGION = PHONE_LOCALE.split("-").slice(1).find((part) => /^[A-Z]{2}$/.test(part)) ?? "";
const IN_US = PHONE_REGION === "US";

const DEFAULT_SETTINGS = {
  weather: {
    apiKey: "", // optional OpenWeatherMap key
    units: ["US", "LR", "BS", "BZ", "KY", "PW", "FM", "MH"].includes(PHONE_REGION) ? "imperial" : "metric",
    cityId: null, // OpenWeatherMap city ID, null = use your location
    cacheLimitMinutes: 30, // how long cached weather data stays fresh
    severeAlertsEnabled: IN_US,
    severeAlertProminentMinutes: 20,
    forecastEnabled: true,
  },
  user: {
    name: "there",
    locale: PHONE_LOCALE,
    birthday: null, // MM-DD, null = off
  },
  behavior: {
    eventLookaheadHours: 6, // how far ahead to look for upcoming calendar events
    largeAgendaEnabled: true, // the "Coming up" event list under the main content on the large widget
    reminderChecklistEnabled: true, // large/Duo Glance: today's due reminders, tap one to finish it
    eventAlertEnabled: true, // whether an upcoming event can take over the widget
    lowBatteryThreshold: 0.2, // battery level counted as low, 0 to 1
    batteryAlertEnabled: true, // whether low battery can take over the widget
    weatherAlertEnabled: true, // whether active precipitation can take over the widget
    showDate: !Device.isPad(), // iPad's status bar already shows the date, so default it off there
    rainNowcastEnabled: true,
    rainNowcastLookaheadMinutes: 30, // how soon rain must be to trigger the alert
    feelsLikeEnabled: true, // show "Feels 97°F" instead of the raw temp when they diverge notably
    morningBriefingEnabled: true, // fold today's forecast high into the default view during the morning
    tempSwingAlertEnabled: true, // evening heads-up when tomorrow's high swings hard from today's
    tempSwingThresholdDegrees: 15, // how big the swing must be, in your temperature units
    uvAlertEnabled: true, // daytime heads-up when today's max UV index is extreme
    uvAlertThreshold: 8, // UV index at or above which the alert shows
    // The hour before sunset, from the sun times the weather fetch already returns.
    sunsetAlertEnabled: true,
    sunsetLeadMinutes: 90, // how long before sunset the card starts showing
    aqiAlertEnabled: true, // heads-up when air quality is unhealthy
    aqiAlertThreshold: 101, // US AQI at or above which the alert shows
    commuteEstimateEnabled: false,
    eveningCommuteEnabled: true,
    shortcutArrivalEnabled: true, // prefer an instant Shortcuts "arrived" flag over the polling geofence, when fresh
    shortcutArrivalFreshMinutes: 20, // how long an arrival flag stays valid before being ignored as stale
    shortcutStepsEnabled: false,
    shortcutStepsFreshMinutes: 90,
    shortcutWeatherEnabled: false, // prefer Shortcuts-sourced weather
    shortcutWeatherFreshMinutes: 30,
    shortcutSleepEnabled: false, // last night's sleep total, from Health
    shortcutSleepFreshMinutes: 720,
    shortcutActivityEnabled: false, // today's Activity rings
    shortcutActivityFreshMinutes: 180,
    shortcutNowPlayingEnabled: false, // song or podcast playing now
    shortcutNowPlayingFreshMinutes: 10,
    shortcutMessageEnabled: false, // any message from your own Shortcut
    shortcutMessageFreshMinutes: 60,
    shortcutFocusEnabled: false, // current Focus from Shortcuts
    shortcutFocusFreshMinutes: 480,
    shortcutAlarmEnabled: false, // next alarm from Shortcuts, shown on the Wind Down screen
    batteryShortcutName: "",
    windDownShortcutName: "",
    windDownEnabled: true, // whether the nightly dark reminder screen ever takes over
    windDownStartHour: 22, // hour it starts, 0 to 23
    windDownEndHour: 5, // hour it ends, 0 to 23
    windDownUseSunset: false, // when on, wind-down begins at today's actual sunset hour instead of the fixed one above
    windDownMessage: "Plug in and get some rest",
    windDownChargeReminderEnabled: true, // remind to charge at wind-down when the battery won't comfortably last the night
    windDownChargeThresholdPercent: 30, // battery percent at or below which that reminder shows
    windDownTomorrowEnabled: true, // show tomorrow's first event during wind-down
    windDownMoonPhaseEnabled: true, // use tonight's actual moon phase as the wind-down icon on clear nights
    calendarIds: [], // calendar identifiers to include
    littleMomentsEnabled: true, // Minimal look: a rare line on days like a full moon, when nothing else needs you
    holidayAlertEnabled: IN_US, // whether a recognized US holiday gets its own greeting
    contactBirthdaysEnabled: true, // whether a birthday on the auto-generated Contacts "Birthdays" calendar takes over the widget
    reminderAlertEnabled: true, // a due reminder can take over the widget
    conflictAlertEnabled: true,
    eventWeatherEnabled: true,
    reminderLeadHours: 3,
    reminderOverdueHours: 12,
    travelEstimateEnabled: false,
    assumedTravelSpeedMph: 25,
    leaveByAlertEnabled: false,
    leaveByBufferMinutes: 5, // padding for parking, walking in, etc.
    leaveByLeadMinutes: 30, // how long before leave time the alert appears
    rainLaterEnabled: true,
    rainLaterThresholdPercent: 60, // chance of rain at or above which it's worth mentioning
    highValueEventAlertEnabled: true,
    highValueKeywords: ["urgent", "asap", "interview", "flight", "birthday", "anniversary", "deadline"],
    highValueLookaheadHours: 72, // wider net than eventLookaheadHours, since these matter days out
    highValueDisplayHours: 24,
    sameDayEventsOnly: true,
    arrivalMessageLingerMinutes: 15, // how long the "Welcome to..." message keeps showing after an event starts
    iconStyle: "glyph", // glyph or emoji
    textAlignment: "center", // "left" | "center" | "right"
    priorityOrder: null,
    pinnedState: null,
    multiCardEnabled: true,
    lockScreenShowsWeather: false,
    allDayCardEndHour: 12,
    cardRotationEnabled: true,
    cardRotationHoldMinutes: 90,
    cardRotationRestMinutes: 90,
    smartPrioritiesEnabled: false,
    // Which of the two layouts renders the widget.
    layout: "minimal", // "classic" | "glance" | "minimal"
    // The hours a greeting is worth the headline, in "glance".
    greetingStartHour: 5,
    greetingEndHour: 10,
    pillStyle: "filled",
    backgroundDimming: "off",
    tapToOpenEnabled: true,
    // Activity ring goals when the Shortcut doesn't send its own.
    activityMoveGoal: 500,
    activityExerciseGoal: 30,
    activityStandGoal: 12,
    widgetActionsEnabled: true,
    progressBarsEnabled: true,
    backgroundImageEnabled: false,
    transparentBackground: true,
    glassEdge: "off", // "off" | "dark" | "medium" | "light" | "night"
    // Text color over a background image.
    backgroundImageTextColor: "white", // "white" | "dark" | "auto"
    backgroundImagePillTextColor: "white", // "white" | "dark"
    backgroundImageTextShadowEnabled: true,
    darkBackgroundImageEnabled: false,
    darkBackgroundUseSunset: false, // when on, uses today's real sunset/sunrise instead of the fixed hours below
    darkBackgroundStartHour: 20,
    darkBackgroundEndHour: 7,
  },
  location: {
    geofenceEnabled: false, // off until at least one address below is set
    radiusMeters: 150,
    geofenceLingerMinutes: 45,
    placeCardMode: "context",
    homeAddress: "",
    workAddress: "",
    gymAddress: "",
    workScheduleCalendarId: "",
    workScheduleCalendarTitle: "",
    // Which days you actually work, as JS weekday numbers (0 = Sunday).
    workDays: [1, 2, 3, 4, 5],
  },
  stocks: {
    enabled: true, // inert until tickers are added below
    tickers: [], // up to 4 symbols
    displayMinutes: 60, // how long after market close the recap stays on the widget
  },
};

function parseWidgetParameter(rawParameter) {
  if (!rawParameter) return {};
  if (/^\s*[1-4]\s*$/.test(String(rawParameter))) return { behavior: { lockSlot: Number(rawParameter) } };

  // One widget can have its own look: type "minimal", "glance" or "classic" as its Parameter.
  const [look, text, ...extra] = String(rawParameter).trim().toLowerCase().split(/[\s,]+/);
  if (["minimal", "glance", "classic"].includes(look) && !extra.length && [undefined, "white", "dark", "auto"].includes(text)) {
    return { behavior: { layout: look, ...(text ? { backgroundImageTextColor: text } : {}) } };
  }

  try {
    const parsed = JSON.parse(rawParameter);
    if (typeof parsed === "object" && parsed !== null) {
      const { pin, ...rest } = parsed;
      if (pin != null) {
        rest.behavior = { ...(rest.behavior ?? {}), pinnedState: String(pin) };
      }
      return rest;
    }
  } catch {
  }
  return { weather: { cityId: rawParameter } };
}

function mergeSettings(...layers) {
  return layers.reduce((merged, layer) => ({
    weather: { ...merged.weather, ...layer.weather },
    user: { ...merged.user, ...layer.user },
    behavior: { ...merged.behavior, ...layer.behavior },
    location: { ...merged.location, ...layer.location },
    stocks: { ...merged.stocks, ...layer.stocks },
  }));
}

function sanitizeSettings(s) {
  const orNum = (value, fallback) => (Number.isFinite(value) ? value : fallback);
  const d = DEFAULT_SETTINGS;
  s.weather.cacheLimitMinutes = orNum(s.weather.cacheLimitMinutes, d.weather.cacheLimitMinutes);
  s.behavior.eventLookaheadHours = orNum(s.behavior.eventLookaheadHours, d.behavior.eventLookaheadHours);
  s.behavior.tempSwingThresholdDegrees = orNum(s.behavior.tempSwingThresholdDegrees, d.behavior.tempSwingThresholdDegrees);
  s.behavior.uvAlertThreshold = orNum(s.behavior.uvAlertThreshold, d.behavior.uvAlertThreshold);
  s.behavior.aqiAlertThreshold = orNum(s.behavior.aqiAlertThreshold, d.behavior.aqiAlertThreshold);
  s.behavior.windDownChargeThresholdPercent = orNum(s.behavior.windDownChargeThresholdPercent, d.behavior.windDownChargeThresholdPercent);
  s.weather.severeAlertProminentMinutes = orNum(s.weather.severeAlertProminentMinutes, d.weather.severeAlertProminentMinutes);
  s.behavior.lowBatteryThreshold = orNum(s.behavior.lowBatteryThreshold, d.behavior.lowBatteryThreshold);
  s.behavior.rainNowcastLookaheadMinutes = orNum(s.behavior.rainNowcastLookaheadMinutes, d.behavior.rainNowcastLookaheadMinutes);
  s.behavior.windDownStartHour = orNum(s.behavior.windDownStartHour, d.behavior.windDownStartHour);
  s.behavior.windDownEndHour = orNum(s.behavior.windDownEndHour, d.behavior.windDownEndHour);
  s.behavior.darkBackgroundStartHour = orNum(s.behavior.darkBackgroundStartHour, d.behavior.darkBackgroundStartHour);
  s.behavior.darkBackgroundEndHour = orNum(s.behavior.darkBackgroundEndHour, d.behavior.darkBackgroundEndHour);
  s.behavior.highValueLookaheadHours = orNum(s.behavior.highValueLookaheadHours, d.behavior.highValueLookaheadHours);
  s.behavior.arrivalMessageLingerMinutes = orNum(s.behavior.arrivalMessageLingerMinutes, d.behavior.arrivalMessageLingerMinutes);
  s.location.radiusMeters = orNum(s.location.radiusMeters, d.location.radiusMeters);
  s.location.workDays = Array.isArray(s.location.workDays)
    ? [...new Set(s.location.workDays.map(Number).filter((day) => Number.isInteger(day) && day >= 0 && day <= 6))].sort()
    : [...d.location.workDays];
  s.location.geofenceLingerMinutes = orNum(s.location.geofenceLingerMinutes, d.location.geofenceLingerMinutes);
  if (!["context", "show"].includes(s.location.placeCardMode)) {
    s.location.placeCardMode = d.location.placeCardMode;
  }
  s.stocks.displayMinutes = orNum(s.stocks.displayMinutes, d.stocks.displayMinutes);
  if (!Array.isArray(s.stocks.tickers)) s.stocks.tickers = [];
  s.behavior.assumedTravelSpeedMph = orNum(s.behavior.assumedTravelSpeedMph, d.behavior.assumedTravelSpeedMph);
  if (!["left", "center", "right"].includes(s.behavior.textAlignment)) {
    s.behavior.textAlignment = d.behavior.textAlignment;
  }
  if (s.behavior.pinnedState != null && !DEFAULT_PRIORITY_ORDER.includes(s.behavior.pinnedState)) {
    s.behavior.pinnedState = null;
  }
  if (s.behavior.priorityOrder != null && !Array.isArray(s.behavior.priorityOrder)) {
    s.behavior.priorityOrder = null;
  }
  if (!["off", "subtle", "standard"].includes(s.behavior.backgroundDimming)) {
    s.behavior.backgroundDimming = d.behavior.backgroundDimming;
  }
  if (s.behavior.layout === "focus") s.behavior.layout = "glance";
  if (!["classic", "glance", "minimal"].includes(s.behavior.layout)) {
    s.behavior.layout = d.behavior.layout;
  }
  s.behavior.greetingStartHour = clamp(orNum(s.behavior.greetingStartHour, d.behavior.greetingStartHour), 0, 24);
  s.behavior.greetingEndHour = clamp(orNum(s.behavior.greetingEndHour, d.behavior.greetingEndHour), 0, 24);
  if (!["filled", "outlined", "text"].includes(s.behavior.pillStyle)) {
    s.behavior.pillStyle = s.behavior.plainTextPillsEnabled === true ? "text" : d.behavior.pillStyle;
  }
  if (!VALID_WEATHER_UNITS.includes(s.weather.units)) {
    s.weather.units = d.weather.units;
  }
  s.behavior.shortcutArrivalFreshMinutes = orNum(s.behavior.shortcutArrivalFreshMinutes, d.behavior.shortcutArrivalFreshMinutes);
  s.behavior.shortcutStepsFreshMinutes = orNum(s.behavior.shortcutStepsFreshMinutes, d.behavior.shortcutStepsFreshMinutes);
  s.behavior.shortcutWeatherFreshMinutes = orNum(s.behavior.shortcutWeatherFreshMinutes, d.behavior.shortcutWeatherFreshMinutes);
  s.behavior.shortcutSleepFreshMinutes = orNum(s.behavior.shortcutSleepFreshMinutes, d.behavior.shortcutSleepFreshMinutes);
  s.behavior.shortcutActivityFreshMinutes = orNum(s.behavior.shortcutActivityFreshMinutes, d.behavior.shortcutActivityFreshMinutes);
  s.behavior.shortcutNowPlayingFreshMinutes = orNum(s.behavior.shortcutNowPlayingFreshMinutes, d.behavior.shortcutNowPlayingFreshMinutes);
  s.behavior.shortcutMessageFreshMinutes = orNum(s.behavior.shortcutMessageFreshMinutes, d.behavior.shortcutMessageFreshMinutes);
  s.behavior.shortcutFocusFreshMinutes = orNum(s.behavior.shortcutFocusFreshMinutes, d.behavior.shortcutFocusFreshMinutes);
  s.behavior.allDayCardEndHour = clamp(orNum(s.behavior.allDayCardEndHour, d.behavior.allDayCardEndHour), 0, 24);
  s.behavior.reminderLeadHours = Math.max(orNum(s.behavior.reminderLeadHours, d.behavior.reminderLeadHours), 0);
  s.behavior.reminderOverdueHours = Math.max(orNum(s.behavior.reminderOverdueHours, d.behavior.reminderOverdueHours), 0);
  s.behavior.highValueDisplayHours = Math.max(orNum(s.behavior.highValueDisplayHours, d.behavior.highValueDisplayHours), 0);
  s.behavior.sunsetLeadMinutes = clamp(orNum(s.behavior.sunsetLeadMinutes, d.behavior.sunsetLeadMinutes), 5, 240);
  s.behavior.leaveByBufferMinutes = Math.max(orNum(s.behavior.leaveByBufferMinutes, d.behavior.leaveByBufferMinutes), 0);
  s.behavior.leaveByLeadMinutes = Math.max(orNum(s.behavior.leaveByLeadMinutes, d.behavior.leaveByLeadMinutes), 1);
  s.behavior.rainLaterThresholdPercent = clamp(orNum(s.behavior.rainLaterThresholdPercent, d.behavior.rainLaterThresholdPercent), 1, 100);
  s.behavior.cardRotationHoldMinutes = Math.max(orNum(s.behavior.cardRotationHoldMinutes, d.behavior.cardRotationHoldMinutes), MIN_REFRESH_MINUTES);
  s.behavior.cardRotationRestMinutes = Math.max(orNum(s.behavior.cardRotationRestMinutes, d.behavior.cardRotationRestMinutes), 0);
  return s;
}

function getCurrentSettings() {
  return sanitizeSettings(
    mergeSettings(DEFAULT_SETTINGS, loadStoredSettings(), parseWidgetParameter(args.widgetParameter))
  );
}

// MARK: - File System / Cache

const CACHE_FILENAME = "live-context-cache.json";

let fileManagerMemo = null;
function getFileManager() {
  if (fileManagerMemo) return fileManagerMemo;
  try {
    const iCloudFM = FileManager.iCloud();
    iCloudFM.documentsDirectory(); // throws if no iCloud container is available
    fileManagerMemo = iCloudFM;
  } catch {
    fileManagerMemo = FileManager.local();
  }
  return fileManagerMemo;
}

function ensureFileDownloaded(fm, path) {
  if (fm.isFileStoredIniCloud(path) && !fm.isFileDownloaded(path)) {
    fm.downloadFileFromiCloud(path);
  }
}

// iOS evicts rarely-used iCloud Drive files to reclaim space, leaving a placeholder behind.
async function prepareStorage() {
  const fm = getFileManager();
  const pending = [];
  for (const name of [SETTINGS_FILENAME, CACHE_FILENAME]) {
    const path = storagePath(name);
    if (fm.fileExists(path) && fm.isFileStoredIniCloud(path) && !fm.isFileDownloaded(path)) {
      pending.push(fm.downloadFileFromiCloud(path).catch((e) => console.warn(`Couldn't download ${name}: ${e}`)));
    }
  }
  if (pending.length) await Promise.all(pending);
}

const STORAGE_DIRECTORY_NAME = "Live Context";

let storageDirectoryMemo = null;
function getStorageDirectory() {
  if (storageDirectoryMemo) return storageDirectoryMemo;
  const fm = getFileManager();
  const dir = fm.joinPath(fm.documentsDirectory(), STORAGE_DIRECTORY_NAME);
  if (!fm.isDirectory(dir)) fm.createDirectory(dir, true);
  storageDirectoryMemo = dir;
  return dir;
}

function storagePath(filename) {
  const fm = getFileManager();
  return fm.joinPath(getStorageDirectory(), filename);
}

function readJSONFile(filename, fallback) {
  const fm = getFileManager();
  const path = storagePath(filename);
  if (!fm.fileExists(path)) return fallback;

  try {
    ensureFileDownloaded(fm, path);
    const parsed = JSON.parse(fm.readString(path));
    return parsed !== null && typeof parsed === "object" ? parsed : fallback;
  } catch (e) {
    console.warn(`Couldn't read ${filename}, using fallback: ${e}`);
    return fallback;
  }
}

function writeJSONFile(filename, data) {
  const fm = getFileManager();
  const path = storagePath(filename);
  try {
    fm.writeString(path, JSON.stringify(data));
  } catch (e) {
    console.warn(`Couldn't write ${filename}: ${e}`);
  }
}

// The cache file, parsed once per run and shared by every reader/writer.
let cacheFileMemo = null;
function loadCacheFile() {
  if (cacheFileMemo === null) cacheFileMemo = readJSONFile(CACHE_FILENAME, {});
  return cacheFileMemo;
}

// Stores `data` under `key` with the current timestamp.
let cacheDirty = false;
const cacheDeletedKeys = new Set();

function setCacheEntry(key, data) {
  const cache = loadCacheFile();
  cache[key] = { data, timestamp: Date.now() };
  cacheDeletedKeys.delete(key);
  cacheDirty = true;
}

// Merges with what's on disk, newest wins, then writes once.
function flushCache() {
  if (!cacheDirty || cacheFileMemo === null) return;
  const disk = readJSONFile(CACHE_FILENAME, {});
  for (const [key, diskEntry] of Object.entries(disk)) {
    if (cacheDeletedKeys.has(key)) continue;
    const mine = cacheFileMemo[key];
    if (!mine || (diskEntry?.timestamp ?? 0) > (mine.timestamp ?? 0)) cacheFileMemo[key] = diskEntry;
  }
  writeJSONFile(CACHE_FILENAME, cacheFileMemo);
  cacheDirty = false;
  cacheDeletedKeys.clear();
}

// Removes a single entry outright, rather than just letting it age out.
function clearCacheEntry(key) {
  const cache = loadCacheFile();
  delete cache[key];
  cacheDeletedKeys.add(key);
  cacheDirty = true;
}

// Returns `{ data, ageMinutes, stale }` for `key`, or null if nothing is cached.
function getCacheEntry(key, maxAgeMinutes) {
  const entry = loadCacheFile()[key];
  if (!entry) return null;

  const ageMinutes = (Date.now() - entry.timestamp) / 60000;
  return {
    data: entry.data,
    ageMinutes,
    stale: maxAgeMinutes != null && ageMinutes > maxAgeMinutes,
  };
}

// MARK: - Settings Storage

const SETTINGS_FILENAME = "live-context-settings.json";

function loadStoredSettings() {
  const saved = readJSONFile(SETTINGS_FILENAME, {});
  if (saved.behavior && "windDownEnabled" in saved.behavior && !("layout" in saved.behavior)) {
    saved.behavior = { ...saved.behavior, layout: "classic", transparentBackground: false };
  }
  return saved;
}

function saveStoredSettings(settings) {
  writeJSONFile(SETTINGS_FILENAME, settings);
}

// MARK: - Background Image

const BACKGROUND_IMAGE_FILENAMES = {
  light: "live-context-background.png",
  dark: "live-context-background-dark.png",
};
function getBackgroundImagePath(variant) {
  return storagePath(BACKGROUND_IMAGE_FILENAMES[variant]);
}

const BACKGROUND_DIMMING_OPACITY = { off: 0, subtle: 0.1, standard: 0.2 };

function backgroundDimmingOpacity(settings) {
  return BACKGROUND_DIMMING_OPACITY[settings.behavior.backgroundDimming] ?? 0;
}

function applyLegibilityScrim(image, opacity) {
  const draw = new DrawContext();
  draw.size = image.size;
  draw.opaque = false;
  draw.drawImageInRect(image, new Rect(0, 0, image.size.width, image.size.height));
  draw.setFillColor(new Color("#000000", opacity));
  draw.fillRect(new Rect(0, 0, image.size.width, image.size.height));
  return draw.getImage();
}

function getScrimmedBackgroundPath(variant, opacity) {
  return storagePath(`live-context-background-scrimmed-${variant}-${opacity}.png`);
}

function clearScrimmedBackground(variant) {
  const fm = getFileManager();
  const dir = getStorageDirectory();
  const prefix = `live-context-background-scrimmed-${variant}-`;
  for (const name of fm.listContents(dir)) {
    if (name.startsWith(prefix)) fm.remove(fm.joinPath(dir, name));
  }
}

function loadBackgroundImage(variant, settings) {
  const fm = getFileManager();

  try {
    const path = getBackgroundImagePath(variant);
    const opacity = backgroundDimmingOpacity(settings);

    if (opacity === 0) {
      if (!fm.fileExists(path)) return null;
      ensureFileDownloaded(fm, path);
      return fm.readImage(path);
    }

    const scrimmedPath = getScrimmedBackgroundPath(variant, opacity);
    if (fm.fileExists(scrimmedPath)) {
      ensureFileDownloaded(fm, scrimmedPath);
      return fm.readImage(scrimmedPath);
    }

    if (!fm.fileExists(path)) return null;
    ensureFileDownloaded(fm, path);

    const scrimmed = applyLegibilityScrim(fm.readImage(path), opacity);
    fm.writeImage(scrimmedPath, scrimmed);
    return scrimmed;
  } catch (e) {
    console.warn(`Couldn't read ${variant} background image: ${e}`);
    return null;
  }
}

async function pickBackgroundImage(source, variant) {
  try {
    const image = source === "photos"
      ? await Photos.fromLibrary()
      : FileManager.local().readImage(await DocumentPicker.openFile());

    const fm = getFileManager();
    fm.writeImage(getBackgroundImagePath(variant), image);
    clearScrimmedBackground(variant); // stale render of the previous image
    return true;
  } catch (e) {
    console.warn(`Couldn't import ${variant} background image: ${e}`);
    return false;
  }
}

function clearBackgroundImage(variant) {
  const fm = getFileManager();
  const path = getBackgroundImagePath(variant);
  if (fm.fileExists(path)) fm.remove(path);
  clearScrimmedBackground(variant);
}

// MARK: - Weather

const WEATHER_CACHE_KEY = "weather";
const WEATHER_REQUEST_TIMEOUT_SECONDS = 5;
const NOMINATIM_REQUEST_TIMEOUT_SECONDS = 4;
const VALID_WEATHER_UNITS = ["imperial", "metric"];

function hasApiKey(settings) {
  const key = settings.weather.apiKey?.trim();
  return Boolean(key) && key !== "YOUR_OPENWEATHERMAP_API_KEY"; // the placeholder older versions saved
}

async function fetchWeather(settings) {
  const shortcutWeather = readShortcutWeather(settings);
  if (shortcutWeather) return shortcutWeather;

  const weather = await fetchCurrentWeather(settings);
  if (!hasApiKey(settings) || !openMeteoCanVeto(weather)) return weather;
  const [forecast] = await fetchWeatherExtras(settings, weather.coord);
  return checkAgainstOpenMeteo(weather, forecast?.current);
}

// OpenWeatherMap sometimes reports weather that isn't happening.
function openMeteoCanVeto(weather) {
  const id = weather?.weather?.[0]?.id;
  return (id >= 200 && id < 700) || [701, 721, 741].includes(id);
}

function checkAgainstOpenMeteo(weather, current, now = Date.now()) {
  if (!openMeteoCanVeto(weather) || !current || !(current.code <= 3) || !Number.isFinite(current.clouds)) return weather;
  if (now - current.time > 3600000) return weather; // an old copy from a failed refresh
  const condition = weather.weather[0];
  if (condition.id >= 700 && weather.visibility < 1000) return weather; // thick enough to measure
  return { ...weather, weather: [skyFromClouds(current.clouds, condition.icon?.endsWith("n"))] };
}

async function fetchCurrentWeather(settings) {
  const cached = getCacheEntry(WEATHER_CACHE_KEY, settings.weather.cacheLimitMinutes);
  if (cached && !cached.stale) {
    console.log(`Weather: using cache (${cached.ageMinutes.toFixed(1)}m old)`);
    return cached.data;
  }

  try {
    const data = await (hasApiKey(settings) ? requestWeather(settings) : requestOpenMeteoWeather(settings));
    data.fetchedAt = Date.now();
    setCacheEntry(WEATHER_CACHE_KEY, data);
    return data;
  } catch (e) {
    console.warn(`Couldn't get the weather (${e.message}); using cached data if we have it.`);
    return cached ? cached.data : null;
  }
}

const WMO_CONDITIONS = [   // [highest WMO code, OpenWeatherMap id, main, description, icon]
  [0, 800, "Clear", "clear sky", "01"], [1, 801, "Clouds", "few clouds", "02"], [2, 802, "Clouds", "scattered clouds", "03"],
  [3, 804, "Clouds", "overcast clouds", "04"], [48, 741, "Fog", "fog", "50"], [57, 301, "Drizzle", "drizzle", "09"],
  [61, 500, "Rain", "light rain", "10"], [63, 501, "Rain", "moderate rain", "10"], [65, 502, "Rain", "heavy rain", "10"],
  [67, 511, "Rain", "freezing rain", "13"], [71, 600, "Snow", "light snow", "13"], [73, 601, "Snow", "snow", "13"],
  [77, 602, "Snow", "heavy snow", "13"], [82, 521, "Rain", "rain showers", "09"], [86, 621, "Snow", "snow showers", "13"],
  [99, 211, "Thunderstorm", "thunderstorm", "11"],
];

function openMeteoToWeather(json, coord) {
  const now = json?.current;
  if (!Number.isFinite(now?.temperature_2m)) throw new Error(json?.reason ?? "unexpected response shape");
  const [, id, main, description, icon] = WMO_CONDITIONS.find(([max]) => now.weather_code <= max) ?? WMO_CONDITIONS[3];
  return {
    coord,
    main: { temp: now.temperature_2m, feels_like: now.apparent_temperature, humidity: now.relative_humidity_2m },
    wind: { speed: now.wind_speed_10m },
    clouds: { all: now.cloud_cover },
    sys: { sunrise: json.daily?.sunrise?.[0], sunset: json.daily?.sunset?.[0] },
    weather: [{ id, main, description, icon: icon + (now.is_day ? "d" : "n") }],
  };
}

async function requestOpenMeteoWeather(settings) {
  const location = await getLocation("weather");
  if (!location) throw new Error("no location available");
  const coord = { lat: Number(location.latitude), lon: Number(location.longitude) };
  const imperial = settings.weather.units === "imperial";
  const request = new Request(`https://api.open-meteo.com/v1/forecast?latitude=${coord.lat}&longitude=${coord.lon}` +
    "&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,cloud_cover,wind_speed_10m" +
    "&daily=sunrise,sunset&forecast_days=1&timezone=auto&timeformat=unixtime" +
    `&temperature_unit=${imperial ? "fahrenheit" : "celsius"}&wind_speed_unit=${imperial ? "mph" : "ms"}`);
  request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;
  return openMeteoToWeather(await request.loadJSON(), coord);
}

async function requestWeather(settings) {
  const { apiKey, units, cityId } = settings.weather;

  let query;
  if (cityId) {
    query = `id=${encodeURIComponent(cityId)}`;
  } else {
    const location = await getLocation("weather");
    if (!location) throw new Error("no location available");
    query = `lat=${Number(location.latitude)}&lon=${Number(location.longitude)}`;
  }

  const url = `https://api.openweathermap.org/data/2.5/weather?${query}&units=${units}&appid=${encodeURIComponent(apiKey)}`;
  const request = new Request(url);
  request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;

  const json = await request.loadJSON();
  if (json.cod && Number(json.cod) !== 200) {
    throw new Error(`OpenWeatherMap error ${json.cod}: ${json.message}`);
  }
  return clearUpHaze(json);
}

const CLOUD_BANDS = [
  [10, 800, "Clear", "clear sky", "01"],
  [25, 801, "Clouds", "few clouds", "02"],
  [50, 802, "Clouds", "scattered clouds", "03"],
  [84, 803, "Clouds", "broken clouds", "04"],
  [100, 804, "Clouds", "overcast clouds", "04"],
];
function clearUpHaze(json) {
  const condition = json?.weather?.[0];
  const clouds = json?.clouds?.all;
  if (![701, 721].includes(condition?.id) || !(json.visibility > 5000) || !Number.isFinite(clouds)) return json;
  json.weather[0] = skyFromClouds(clouds, condition.icon?.endsWith("n"));
  return json;
}

function skyFromClouds(clouds, isNight) {
  const [, id, main, description, icon] = CLOUD_BANDS.find(([max]) => clouds <= max) ?? CLOUD_BANDS[4];
  return { id, main, description, icon: icon + (isNight ? "n" : "d") };
}

// MARK: - Forecast (Open-Meteo)

const FORECAST_CACHE_KEY = "openMeteoForecast";
const FORECAST_CACHE_MINUTES = 30;

async function fetchForecast(settings, weather) {
  if (!settings.weather.forecastEnabled) return null;

  const cached = getCacheEntry(FORECAST_CACHE_KEY, FORECAST_CACHE_MINUTES);
  if (cached && !cached.stale) return cached.data;

  const coord = weather?.coord;
  if (!coord) return cached ? cached.data : null;

  try {
    const temperatureUnit = settings.weather.units === "imperial" ? "fahrenheit" : "celsius";
    const url =
      `https://api.open-meteo.com/v1/forecast?latitude=${Number(coord.lat)}&longitude=${Number(coord.lon)}` +
      `&current=weather_code,cloud_cover` +
      `&daily=temperature_2m_max,temperature_2m_min,uv_index_max&minutely_15=precipitation` +
      `&hourly=precipitation_probability,uv_index,temperature_2m` +
      `&forecast_days=2&timezone=auto&temperature_unit=${temperatureUnit}`;
    const request = new Request(url);
    request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;

    const json = await request.loadJSON();
    if (!json?.daily?.temperature_2m_max) {
      throw new Error(json?.reason ?? "unexpected response shape");
    }

    const now = Date.now();
    const minutely15 = (json.minutely_15?.time ?? [])
      .map((time, i) => ({ time: new Date(time).getTime(), precipitation: json.minutely_15.precipitation[i] }))
      .filter((entry) => entry.time >= now - 15 * 60000 && entry.time <= now + 3 * 3600000);

    // Hourly rain chance for the rest of today only.
    const endOfToday = new Date(new Date().setHours(23, 59, 59, 999)).getTime();
    const hourlyRainChance = (json.hourly?.time ?? [])
      .map((time, i) => ({ time: new Date(time).getTime(), chance: json.hourly.precipitation_probability?.[i] }))
      .filter((entry) => Number.isFinite(entry.chance) && entry.time >= now && entry.time <= endOfToday);

    const hourlyUv = (json.hourly?.time ?? [])
      .map((time, i) => ({ time: new Date(time).getTime(), uv: json.hourly.uv_index?.[i] }))
      .filter((entry) => Number.isFinite(entry.uv) && entry.time >= now - 3600000 && entry.time <= endOfToday);

    const hourlyTemp = (json.hourly?.time ?? [])
      .map((time, i) => ({ time: new Date(time).getTime(), temp: json.hourly.temperature_2m?.[i] }))
      .filter((entry) => Number.isFinite(entry.temp) && entry.time >= now - 3600000 && entry.time <= endOfToday);

    const nextHours = (json.hourly?.time ?? [])
      .map((time, i) => ({ time: new Date(time).getTime(), temp: json.hourly.temperature_2m?.[i], rain: json.hourly.precipitation_probability?.[i] }))
      .filter((entry) => Number.isFinite(entry.temp) && entry.time > now - 1800000 && entry.time <= now + 8 * 3600000)
      .slice(0, 8);

    const data = {
      todayHigh: json.daily.temperature_2m_max[0],
      todayLow: json.daily.temperature_2m_min[0],
      tomorrowHigh: json.daily.temperature_2m_max[1],
      uvMaxToday: json.daily.uv_index_max?.[0] ?? null,
      current: json.current
        ? { time: new Date(json.current.time).getTime(), code: json.current.weather_code, clouds: json.current.cloud_cover }
        : null,
      minutely15,
      hourlyRainChance,
      hourlyUv,
      hourlyTemp,
      nextHours,
    };
    setCacheEntry(FORECAST_CACHE_KEY, data);
    return data;
  } catch (e) {
    console.warn(`Couldn't reach Open-Meteo (${e.message}); using cached forecast if we have it.`);
    return cached ? cached.data : null;
  }
}

// US AQI from Open-Meteo's separate (also free, keyless) air-quality API.
const AQI_CACHE_KEY = "airQuality";
const AQI_CACHE_MINUTES = 60;

async function fetchAirQuality(settings, weather) {
  if (!settings.behavior.aqiAlertEnabled) return null;

  const cached = getCacheEntry(AQI_CACHE_KEY, AQI_CACHE_MINUTES);
  if (cached && !cached.stale) return cached.data;

  const coord = weather?.coord;
  if (!coord) return cached ? cached.data : null;

  try {
    const url = `https://air-quality-api.open-meteo.com/v1/air-quality?latitude=${Number(coord.lat)}&longitude=${Number(coord.lon)}&current=us_aqi`;
    const request = new Request(url);
    request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;

    const json = await request.loadJSON();
    const aqi = json?.current?.us_aqi;
    if (!Number.isFinite(aqi)) throw new Error(json?.reason ?? "unexpected response shape");

    setCacheEntry(AQI_CACHE_KEY, aqi);
    return aqi;
  } catch (e) {
    console.warn(`Couldn't reach the air-quality API (${e.message}); using cached AQI if we have it.`);
    return cached ? cached.data : null;
  }
}

function getSunTimes(weather) {
  if (!weather?.sys?.sunrise || !weather?.sys?.sunset) return null;
  return {
    sunrise: new Date(weather.sys.sunrise * 1000),
    sunset: new Date(weather.sys.sunset * 1000),
  };
}

function formatClockTime(date, settings) {
  return new Intl.DateTimeFormat(settings.user.locale, { hour: "numeric", minute: "2-digit" }).format(date);
}

function formatAlertUntil(alert, settings) {
  const expires = alert?.expires ? new Date(alert.expires) : null;
  if (!expires || Number.isNaN(expires.getTime())) return "Check the Weather app for details";
  return `Until ${formatClockTime(expires, settings)}`;
}

// MARK: - Severe Weather Alerts

const NWS_ALERTS_CACHE_KEY = "nwsAlerts";
const NWS_ALERTS_CACHE_MINUTES = 15;
const NWS_USER_AGENT = "LiveContext-Scriptable/2.0";

async function fetchSevereWeatherAlerts(settings, weather) {
  if (!settings.weather.severeAlertsEnabled) return null;

  const cached = getCacheEntry(NWS_ALERTS_CACHE_KEY, NWS_ALERTS_CACHE_MINUTES);
  if (cached && !cached.stale) return cached.data;

  const coord = weather?.coord;
  if (!coord) return cached ? cached.data : null;

  try {
    const url = `https://api.weather.gov/alerts/active?point=${Number(coord.lat)},${Number(coord.lon)}`;
    const request = new Request(url);
    request.headers = { "User-Agent": NWS_USER_AGENT, Accept: "application/geo+json" };
    request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;

    const json = await request.loadJSON();
    const alerts = (json.features ?? [])
      .map((feature) => feature.properties)
      .filter((properties) => properties && ["Severe", "Extreme"].includes(properties.severity));
    setCacheEntry(NWS_ALERTS_CACHE_KEY, alerts);
    return alerts;
  } catch (e) {
    console.warn(`Couldn't reach the National Weather Service (${e.message}); using cached alerts if any.`);
    return cached ? cached.data : null;
  }
}

const SEVERE_ALERT_SEEN_KEY = "severeAlertFirstSeen";
const SEVERE_ALERT_SEEN_PRUNE_MS = 7 * 24 * 3600000;

function severeAlertIdentity(alert) {
  return String(alert?.event ?? "Weather Alert");
}

function trackAlertFirstSeen(alert, activeAlerts) {
  const key = severeAlertIdentity(alert);
  const cached = getCacheEntry(SEVERE_ALERT_SEEN_KEY, null); // null maxAge = never stale
  const seenMap = cached?.data ?? {};
  const now = Date.now();

  const active = new Set((activeAlerts ?? []).map(severeAlertIdentity));
  let changed = false;
  for (const [id, seenAt] of Object.entries(seenMap)) {
    if (!active.has(id) || now - seenAt > SEVERE_ALERT_SEEN_PRUNE_MS) {
      delete seenMap[id];
      changed = true;
    }
  }
  if (!seenMap[key]) {
    seenMap[key] = now;
    changed = true;
  }
  if (changed) setCacheEntry(SEVERE_ALERT_SEEN_KEY, seenMap);
  return seenMap[key];
}

// MARK: - Holidays

// US holidays, worked out from the date (no calendar needed).
const nth = (y, month, weekday, n) => new Date(y, month, 1 + ((weekday - new Date(y, month, 1).getDay() + 7) % 7) + (n - 1) * 7);
const lastOf = (y, month, weekday) => { const d = new Date(y, month + 1, 0); return new Date(y, month, d.getDate() - ((d.getDay() - weekday + 7) % 7)); };
function easter(y) {   // Gregorian Easter
  const f = Math.floor, a = y % 19, b = f(y / 100), c = y % 100, d = f(b / 4), g = f((8 * b + 13) / 25);
  const h = (19 * a + b - d - g + 15) % 30, i = f(c / 4), l = (32 + 2 * (b % 4) + 2 * i - h - (c % 4)) % 7;
  const m = f((a + 11 * h + 19 * l) / 433), month = f((h + l - 7 * m + 90) / 25);
  return new Date(y, month - 1, (h + l - 7 * m + 33 * month + 19) % 32);
}
const HOLIDAYS = [
  { name: "New Year's Day", on: (y) => new Date(y, 0, 1), symbol: "fireworks", emoji: "🎉", tint: "#ffd60a", hello: "Happy New Year" },
  { name: "Martin Luther King Jr. Day", on: (y) => nth(y, 0, 1, 3), symbol: "bird.fill", emoji: "🕊️", tint: "#ffffff", hello: "MLK Day" },
  { name: "Valentine's Day", on: (y) => new Date(y, 1, 14), symbol: "heart.fill", emoji: "❤️", tint: "#ff375f", hello: "Valentine's" },
  { name: "Presidents' Day", on: (y) => nth(y, 1, 1, 3), symbol: "flag.fill", emoji: "🇺🇸", tint: "#409cff", hello: "Presidents Day" },
  { name: "St. Patrick's Day", on: (y) => new Date(y, 2, 17), symbol: "leaf.fill", emoji: "☘️", tint: "#30d158", hello: "St. Patrick's" },
  { name: "Easter", on: easter, symbol: "hare.fill", emoji: "🐣", tint: "#ff8fab", hello: "Happy Easter" },
  { name: "Mother's Day", on: (y) => nth(y, 4, 0, 2), symbol: "camera.macro", emoji: "💐", tint: "#ff8fab", hello: "Mother's Day" },
  { name: "Memorial Day", on: (y) => lastOf(y, 4, 1), symbol: "flag.fill", emoji: "🇺🇸", tint: "#409cff", hello: "Memorial Day" },
  { name: "Father's Day", on: (y) => nth(y, 5, 0, 3), symbol: "mustache.fill", emoji: "👔", tint: "#ffb020", hello: "Father's Day" },
  { name: "Independence Day", on: (y) => new Date(y, 6, 4), symbol: "fireworks", emoji: "🇺🇸", tint: "#ff453a", hello: "Happy Fourth" },
  { name: "Labor Day", on: (y) => nth(y, 8, 1, 1), symbol: "hammer.fill", emoji: "🛠️", tint: "#ffd60a", hello: "Labor Day" },
  { name: "Halloween", on: (y) => new Date(y, 9, 31), symbol: "theatermasks.fill", emoji: "🎃", tint: "#ff9f0a", hello: "Happy Halloween" },
  { name: "Veterans Day", on: (y) => new Date(y, 10, 11), symbol: "medal.fill", emoji: "🎖️", tint: "#409cff", hello: "Veterans Day" },
  { name: "Thanksgiving", on: (y) => nth(y, 10, 4, 4), symbol: "leaf.fill", emoji: "🦃", tint: "#ff9f0a", hello: "Thanksgiving" },
  { name: "Christmas Eve", on: (y) => new Date(y, 11, 24), symbol: "gift.fill", emoji: "🎄", tint: "#30d158", hello: "Christmas Eve" },
  { name: "Christmas Day", on: (y) => new Date(y, 11, 25), symbol: "gift.fill", emoji: "🎄", tint: "#30d158", hello: "Merry Christmas" },
  { name: "New Year's Eve", on: (y) => new Date(y, 11, 31), symbol: "fireworks", emoji: "🥂", tint: "#ffd60a", hello: "New Year's Eve" },
];
const holidayOn = (date) => HOLIDAYS.find((h) => h.on(date.getFullYear()).toDateString() === date.toDateString()) ?? null;
const holidayWords = (name) => HOLIDAYS.find((h) => h.name === name)?.hello ?? name;

function holidayLook(name) {
  const h = HOLIDAYS.find((x) => x.name === name);
  return { glyph: h && SFSymbol.named(h.symbol) ? h.symbol : "sparkles", emoji: h?.emoji ?? "🎉", tint: h?.tint ?? "#ff6482" };
}

function holidayIcon(settings, name) {
  const look = holidayLook(name);
  return settings.behavior.iconStyle === "emoji" ? { emoji: look.emoji } : { glyph: look.glyph };
}

function todaysHoliday(settings, date = new Date()) {
  return settings.behavior.holidayAlertEnabled ? holidayOn(date)?.name ?? null : null;
}

// MARK: - Stocks

// After-close market recap.
const STOCKS_CACHE_KEY = "stockQuotes";
const MAX_STOCK_TICKERS = 4;

function minutesSinceMarketClose(now = new Date()) {
  try {
    const parts = new Intl.DateTimeFormat("en-US", {
      timeZone: "America/New_York",
      weekday: "short",
      hour: "numeric",
      minute: "numeric",
      hour12: false,
    }).formatToParts(now);
    const part = (type) => parts.find((p) => p.type === type)?.value;

    const weekday = part("weekday");
    if (weekday === "Sat" || weekday === "Sun") return null;

    const minutesIntoDay = (Number(part("hour")) % 24) * 60 + Number(part("minute"));
    const closeMinutes = 16 * 60; // 4:00 PM ET
    return minutesIntoDay >= closeMinutes ? minutesIntoDay - closeMinutes : null;
  } catch (e) {
    console.warn(`Couldn't determine market-close time (${e.message}); skipping stock recap.`);
    return null;
  }
}

function isStockRecapWindow(settings) {
  if (!settings.stocks.enabled || settings.stocks.tickers.length === 0) return null;
  const since = minutesSinceMarketClose();
  if (since == null || since >= settings.stocks.displayMinutes) return null;
  return since;
}

async function fetchStockQuotesForRecap(settings) {
  if (isStockRecapWindow(settings) == null) return null;
  const tickers = settings.stocks.tickers.slice(0, MAX_STOCK_TICKERS);
  const tickersKey = tickers.join(",");

  const cached = getCacheEntry(STOCKS_CACHE_KEY, settings.stocks.displayMinutes);
  if (cached && !cached.stale && cached.data.tickersKey === tickersKey) {
    return cached.data.quotes;
  }

  const quotes = [];
  for (const ticker of tickers) {
    try {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${encodeURIComponent(ticker)}?range=1d&interval=1d`;
      const request = new Request(url);
      request.timeoutInterval = WEATHER_REQUEST_TIMEOUT_SECONDS;
      const json = await request.loadJSON();
      const meta = json?.chart?.result?.[0]?.meta;
      if (!Number.isFinite(meta?.regularMarketPrice)) continue;
      quotes.push({
        symbol: meta.symbol ?? ticker,
        price: meta.regularMarketPrice,
        previousClose: meta.chartPreviousClose ?? meta.previousClose ?? null,
      });
    } catch (e) {
      console.warn(`Couldn't fetch quote for ${ticker} (${e.message}); skipping it.`);
    }
  }

  if (quotes.length === 0) return cached ? cached.data.quotes : null;
  setCacheEntry(STOCKS_CACHE_KEY, { tickersKey, quotes });
  return quotes;
}

function formatStockQuote(quote) {
  const price = quote.price.toFixed(2);
  if (!Number.isFinite(quote.previousClose) || quote.previousClose <= 0) {
    return `${quote.symbol} ${price}`;
  }
  const changePct = ((quote.price - quote.previousClose) / quote.previousClose) * 100;
  const arrow = changePct > 0.005 ? "▲" : changePct < -0.005 ? "▼" : "=";
  return `${quote.symbol} ${price} ${arrow}${Math.abs(changePct).toFixed(1)}%`;
}

function stockPillColor(quote) {
  if (!Number.isFinite(quote.previousClose) || quote.previousClose <= 0) return PILL_COLORS.stockFlat;
  const changePct = ((quote.price - quote.previousClose) / quote.previousClose) * 100;
  if (changePct > 0.005) return PILL_COLORS.stockUp;
  if (changePct < -0.005) return PILL_COLORS.stockDown;
  return PILL_COLORS.stockFlat;
}

// MARK: - Calendar

let eventCalendarsPromise = null;
function getEventCalendars() {
  if (!eventCalendarsPromise) eventCalendarsPromise = Calendar.forEvents();
  return eventCalendarsPromise;
}

async function resolveSelectedCalendars(calendarIds) {
  if (!calendarIds || calendarIds.length === 0) return null;

  const allCalendars = await getEventCalendars();
  const idSet = new Set(calendarIds);
  const resolved = allCalendars.filter((calendar) => idSet.has(calendar.identifier));
  return resolved.length > 0 ? resolved : null;
}

async function fetchUpcomingEvents(settings) {
  const now = new Date();
  const widestLookaheadHours = settings.behavior.highValueEventAlertEnabled
    ? Math.max(settings.behavior.eventLookaheadHours, settings.behavior.highValueLookaheadHours)
    : settings.behavior.eventLookaheadHours;
  const lookahead = new Date(now.getTime() + widestLookaheadHours * 3600000);

  try {
    const calendars = await resolveSelectedCalendars(settings.behavior.calendarIds);
    const events = calendars
      ? await CalendarEvent.between(now, lookahead, calendars)
      : await CalendarEvent.between(now, lookahead);
    return events
      .filter((event) => !event.isAllDay)
      .sort((a, b) => a.startDate - b.startDate);
  } catch (e) {
    console.warn(`Couldn't read calendar events (${e.message}); showing none.`);
    return [];
  }
}

// Everything still ahead of you today, regardless of the event lookahead.
async function fetchTodaySchedule(settings) {
  try {
    const now = new Date();
    const endOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1, 0, 0, 0, 0);
    const calendars = await resolveSelectedCalendars(settings.behavior.calendarIds);
    const events = calendars
      ? await CalendarEvent.between(now, endOfDay, calendars)
      : await CalendarEvent.between(now, endOfDay);
    return events
      .filter((event) => !event.isAllDay && event.startDate.getTime() > now.getTime())
      .sort((a, b) => a.startDate - b.startDate);
  } catch (e) {
    console.warn(`Couldn't read today's schedule (${e.message}); the day badge will show the date alone.`);
    return [];
  }
}

// MARK: - Conflicts

const CONFLICT_MAX_EVENT_MINUTES = 180;
const CONFLICT_MIN_OVERLAP_MINUTES = 5;

function findScheduleConflict(events) {
  const appointments = (events ?? [])
    .filter((event) => !event.isAllDay && event.startDate && event.endDate)
    .filter((event) => (event.endDate - event.startDate) / 60000 <= CONFLICT_MAX_EVENT_MINUTES)
    .sort((a, b) => a.startDate - b.startDate);

  for (let i = 0; i < appointments.length; i++) {
    const first = appointments[i];
    for (let j = i + 1; j < appointments.length; j++) {
      const second = appointments[j];
      // Sorted by start, so nothing further along can reach back into `first`.
      if (second.startDate >= first.endDate) break;
      // The same event listed on two calendars (a shared one and your own) isn't a clash with itself.
      if (first.title === second.title && first.startDate.getTime() === second.startDate.getTime()) continue;
      const overlapMinutes = (Math.min(first.endDate, second.endDate) - second.startDate) / 60000;
      if (overlapMinutes >= CONFLICT_MIN_OVERLAP_MINUTES) return { first, second, at: second.startDate };
    }
  }
  return null;
}

// MARK: - Birthdays

async function fetchTodaysBirthdays(settings) {
  if (!settings.behavior.contactBirthdaysEnabled) return [];

  try {
    const calendars = await getEventCalendars();
    const birthdayCalendars = calendars.filter((c) => c.title.toLowerCase().includes("birthday"));
    if (birthdayCalendars.length === 0) return [];

    const startOfDay = new Date();
    startOfDay.setHours(0, 0, 0, 0);
    const endOfDay = new Date(startOfDay.getTime() + 24 * 3600000);

    const events = await CalendarEvent.between(startOfDay, endOfDay, birthdayCalendars);
    const wished = birthdaysDoneToday();
    return events.map((event) => event.title).filter((title) => !wished.includes(title));
  } catch (e) {
    console.warn(`Couldn't read birthdays (${e.message}); skipping.`);
    return [];
  }
}

// MARK: - Reminders

// A reminder is relevant around its due time, not for the whole calendar day it lands on.
async function fetchDueReminders(settings) {
  if (!settings.behavior.reminderAlertEnabled) return [];

  try {
    const now = Date.now();
    const queryStart = new Date(now - settings.behavior.reminderOverdueHours * 3600000 - 24 * 3600000);
    const queryEnd = new Date(now + settings.behavior.reminderLeadHours * 3600000);
    const reminders = await Reminder.incompleteDueBetween(queryStart, queryEnd);
    return reminders
      .filter((reminder) => isReminderRelevantNow(reminder, settings, now))
      .sort((a, b) => a.dueDate - b.dueDate);
  } catch (e) {
    console.warn(`Couldn't read reminders (${e.message}); skipping.`);
    return [];
  }
}

function isReminderRelevantNow(reminder, settings, now) {
  const due = reminder.dueDate?.getTime();
  if (!Number.isFinite(due)) return false;

  const overdueMs = settings.behavior.reminderOverdueHours * 3600000;

  if (reminder.dueDateIncludesTime === false) {
    const day = new Date(due);
    const dayStart = new Date(day.getFullYear(), day.getMonth(), day.getDate(), MORNING_START_HOUR, 0, 0, 0).getTime();
    const dayEnd = new Date(day.getFullYear(), day.getMonth(), day.getDate() + 1, 0, 0, 0, 0).getTime();
    return now >= dayStart && now <= dayEnd + overdueMs;
  }

  return now >= due - settings.behavior.reminderLeadHours * 3600000 && now <= due + overdueMs;
}

// MARK: - Geofencing

// Great-circle distance between two coordinates, in meters.
function haversineDistanceMeters(lat1, lon1, lat2, lon2) {
  const EARTH_RADIUS_METERS = 6371000;
  const toRadians = (degrees) => (degrees * Math.PI) / 180;

  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) * Math.sin(dLon / 2) ** 2;
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return EARTH_RADIUS_METERS * c;
}

const GEOCODE_CACHE_KEY = "geocodedAddressesV2";
const GEOCODE_FAILURE_CACHE_KEY = "geocodeFailures";
const GEOCODE_FAILURE_RETRY_MINUTES = 720;

const NOMINATIM_USER_AGENT = "LiveContext-Scriptable/2.0";

async function requestNominatimCoords(params) {
  const query = Object.entries({ ...params, format: "json", limit: "1", addressdetails: "1" })
    .map(([key, value]) => `${key}=${encodeURIComponent(value)}`)
    .join("&");
  if (!hasRenderBudget(NOMINATIM_REQUEST_TIMEOUT_SECONDS * 1000)) return null;
  const request = new Request(`https://nominatim.openstreetmap.org/search?${query}`);
  request.headers = { "User-Agent": NOMINATIM_USER_AGENT };
  request.timeoutInterval = NOMINATIM_REQUEST_TIMEOUT_SECONDS;

  const results = await request.loadJSON();
  const first = results?.[0];
  if (!first) return null;
  return {
    latitude: Number(first.lat),
    longitude: Number(first.lon),
    postcode: first.address?.postcode ?? null,
  };
}

function parseUSAddressParts(text) {
  const parts = text.split(",").map((p) => p.trim()).filter(Boolean);
  if (parts.length < 2) return null;

  const stateZipMatch = parts[parts.length - 1].match(/^([A-Za-z]{2})\s+(\d{5})(-\d{4})?$/);
  if (!stateZipMatch) return null;

  const city = parts[parts.length - 2];
  const street = parts.slice(0, parts.length - 2).join(", ");
  if (!street || !city) return null;

  return { street, city, state: stateZipMatch[1], postalcode: stateZipMatch[2], country: "US" };
}

function parseCoordinateText(text) {
  const match = String(text).trim().match(
    /^([NS])?\s*(-?\d{1,2}(?:\.\d+)?)\s*°?\s*([NS])?\s*[,\s]\s*([EW])?\s*(-?\d{1,3}(?:\.\d+)?)\s*°?\s*([EW])?$/i
  );
  if (!match) return null;

  let latitude = Number(match[2]);
  let longitude = Number(match[5]);
  const latHemisphere = (match[1] || match[3] || "").toUpperCase();
  const lonHemisphere = (match[4] || match[6] || "").toUpperCase();
  if (latHemisphere === "S") latitude = -Math.abs(latitude);
  if (latHemisphere === "N") latitude = Math.abs(latitude);
  if (lonHemisphere === "W") longitude = -Math.abs(longitude);
  if (lonHemisphere === "E") longitude = Math.abs(longitude);

  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  if (Math.abs(latitude) > 90 || Math.abs(longitude) > 180) return null;
  return { latitude, longitude };
}

const geocodeInFlight = new Map();

async function geocodeViaNominatim(text, cacheKey) {
  if (!text) return null;

  const pasted = parseCoordinateText(text);
  if (pasted) return pasted;

  const hit = getCacheEntry(cacheKey, null)?.data?.[text];
  if (hit) return hit;

  const failures = getCacheEntry(GEOCODE_FAILURE_CACHE_KEY, GEOCODE_FAILURE_RETRY_MINUTES);
  if (failures && !failures.stale && failures.data[text]) return null;

  if (!geocodeInFlight.has(text)) geocodeInFlight.set(text, resolveAddressOverNetwork(text));
  const coords = await geocodeInFlight.get(text);
  if (!coords) return null;

  const latest = getCacheEntry(cacheKey, null)?.data ?? {};
  setCacheEntry(cacheKey, { ...latest, [text]: coords });

  const recordedFailures = getCacheEntry(GEOCODE_FAILURE_CACHE_KEY, null)?.data;
  if (recordedFailures?.[text]) {
    const { [text]: _cleared, ...rest } = recordedFailures;
    setCacheEntry(GEOCODE_FAILURE_CACHE_KEY, rest);
  }
  return coords;
}

async function resolveAddressOverNetwork(text) {
  try {
    const structured = parseUSAddressParts(text);
    let result = structured ? await requestNominatimCoords(structured) : null;

    if (!result && structured) {
      const cityless = await requestNominatimCoords({
        street: structured.street,
        postalcode: structured.postalcode,
        country: structured.country,
      });
      if (cityless?.postcode && cityless.postcode.slice(0, 5) === structured.postalcode) {
        result = cityless;
      }
    }

    if (!result) result = await requestNominatimCoords({ q: text });
    if (!result) {
      const failures = getCacheEntry(GEOCODE_FAILURE_CACHE_KEY, GEOCODE_FAILURE_RETRY_MINUTES);
      const known = failures && !failures.stale ? failures.data : {};
      setCacheEntry(GEOCODE_FAILURE_CACHE_KEY, { ...known, [text]: true });
      return null;
    }
    return { latitude: result.latitude, longitude: result.longitude };
  } catch (e) {
    console.warn(`Couldn't geocode "${text}" via Nominatim (${e.message}); skipping.`);
    return null;
  }
}

async function geocodeAddress(address) {
  return geocodeViaNominatim(address, GEOCODE_CACHE_KEY);
}

const GEOFENCE_PLACES = [
  { settingsKey: "homeAddress", label: "Home" },
  { settingsKey: "workAddress", label: "Work" },
  { settingsKey: "gymAddress", label: "the Gym" },
];

const LOCATION_CACHE_KEY = "locationFix";
const LOCATION_MAX_AGE_MINUTES = { precise: 10, weather: 60 };
let locationFixPromise = null;

async function getLocation(purpose = "precise") {
  const maxAge = LOCATION_MAX_AGE_MINUTES[purpose] ?? LOCATION_MAX_AGE_MINUTES.precise;
  const cached = getCacheEntry(LOCATION_CACHE_KEY, maxAge);
  if (cached && !cached.stale) return cached.data;

  // Two callers in one render share a single in-flight request instead of each starting their own.
  if (!locationFixPromise) {
    locationFixPromise = (async () => {
      try {
        Location.setAccuracyToHundredMeters();
        const fix = await Location.current();
        const coords = {
          latitude: fix.latitude,
          longitude: fix.longitude,
          horizontalAccuracy: fix.horizontalAccuracy,
        };
        setCacheEntry(LOCATION_CACHE_KEY, coords);
        return coords;
      } catch (e) {
        console.warn(`Couldn't determine current location (${e.message}); using the last known one if there is one.`);
        return getCacheEntry(LOCATION_CACHE_KEY, null)?.data ?? null;
      }
    })();
  }
  return locationFixPromise;
}

async function getCurrentLocationSafely() {
  return getLocation("precise");
}

const GEOFENCE_ACCURACY_BUFFER_CAP_METERS = 100;

function effectiveGeofenceRadius(currentLocation, radiusMeters) {
  const accuracy = currentLocation?.horizontalAccuracy;
  if (!Number.isFinite(accuracy) || accuracy <= 0) return radiusMeters;
  return radiusMeters + Math.min(accuracy, GEOFENCE_ACCURACY_BUFFER_CAP_METERS);
}

const GEOFENCE_PRESENCE_KEY = "geofencePresence";

function trackGeofencePresence(label) {
  const entry = getCacheEntry(GEOFENCE_PRESENCE_KEY)?.data;
  if (entry?.place === label && Number.isFinite(entry.arrivedAt)) return entry.arrivedAt;
  const arrivedAt = Date.now();
  setCacheEntry(GEOFENCE_PRESENCE_KEY, { place: label, arrivedAt });
  return arrivedAt;
}

function clearGeofencePresence() {
  if (getCacheEntry(GEOFENCE_PRESENCE_KEY)) clearCacheEntry(GEOFENCE_PRESENCE_KEY);
}

function geofenceResult(label, distanceMeters, coords, settings) {
  const arrivedAt = trackGeofencePresence(label);
  const lingerMinutes = settings.location.geofenceLingerMinutes;
  if (lingerMinutes > 0 && Date.now() - arrivedAt > lingerMinutes * 60000) return null;
  return { label, distanceMeters, coords, arrivedAt };
}

async function checkGeofence(settings, currentLocation) {
  const shortcutPlace = readShortcutArrival(settings);
  if (shortcutPlace) {
    const matched = GEOFENCE_PLACES.find((p) => p.settingsKey.toLowerCase().startsWith(shortcutPlace));
    const address = matched && settings.location[matched.settingsKey];
    if (matched && address) {
      const coords = await geocodeAddress(address);
      return geofenceResult(matched.label, 0, coords, settings);
    }
  }

  const { geofenceEnabled, radiusMeters } = settings.location;
  if (!geofenceEnabled || !currentLocation) return null;

  const configuredPlaces = GEOFENCE_PLACES
    .map((place) => ({ ...place, address: settings.location[place.settingsKey] }))
    .filter((place) => place.address);
  if (configuredPlaces.length === 0) return null;

  const effectiveRadius = effectiveGeofenceRadius(currentLocation, radiusMeters);
  for (const place of configuredPlaces) {
    const coords = await geocodeAddress(place.address);
    if (!coords) continue;

    const distanceMeters = haversineDistanceMeters(
      currentLocation.latitude,
      currentLocation.longitude,
      coords.latitude,
      coords.longitude
    );
    if (distanceMeters <= effectiveRadius) {
      return geofenceResult(place.label, distanceMeters, coords, settings);
    }
  }

  clearGeofencePresence();
  return null;
}

// MARK: - Event Arrival

const NOMINATIM_CACHE_KEY = "nominatimGeocodedLocationsV2";
const EVENT_ARRIVAL_RADIUS_METERS = 150;
const EVENT_ARRIVAL_LEAD_MINUTES = 30; // how early the arrival window opens before the event's start

async function geocodeEventLocation(locationText) {
  return geocodeViaNominatim(locationText, NOMINATIM_CACHE_KEY);
}

function isWithinArrivalWindow(event, settings, now = Date.now()) {
  const windowStart = event.startDate.getTime() - EVENT_ARRIVAL_LEAD_MINUTES * 60000;
  const windowEnd = event.startDate.getTime() + settings.behavior.arrivalMessageLingerMinutes * 60000;
  return now >= windowStart && now <= windowEnd;
}

async function checkEventArrival(candidateEvents, currentLocation) {
  if (!currentLocation || candidateEvents.length === 0) return null;

  const effectiveRadius = effectiveGeofenceRadius(currentLocation, EVENT_ARRIVAL_RADIUS_METERS);
  for (const event of candidateEvents) {
    const coords = await geocodeEventLocation(event.location);
    if (!coords) continue;

    const distanceMeters = haversineDistanceMeters(
      currentLocation.latitude,
      currentLocation.longitude,
      coords.latitude,
      coords.longitude
    );
    if (distanceMeters <= effectiveRadius) {
      return { event, distanceMeters };
    }
  }

  return null;
}

// MARK: - Travel Estimate

const OSRM_ROUTE_CACHE_KEY = "osrmRoutes";
const OSRM_ROUTE_CACHE_MINUTES = 15;
const OSRM_REQUEST_TIMEOUT_SECONDS = 5;

const routeInFlight = new Map();

async function fetchDrivingRoute(fromCoords, toCoords) {
  const round = (value) => Math.round(Number(value) * 1000) / 1000;
  const routeKey = `${round(fromCoords.latitude)},${round(fromCoords.longitude)}>${round(toCoords.latitude)},${round(toCoords.longitude)}`;

  const cached = getCacheEntry(OSRM_ROUTE_CACHE_KEY, OSRM_ROUTE_CACHE_MINUTES);
  if (cached && !cached.stale && cached.data[routeKey]) return cached.data[routeKey];

  if (!routeInFlight.has(routeKey)) routeInFlight.set(routeKey, requestDrivingRoute(fromCoords, toCoords, routeKey, round));
  return routeInFlight.get(routeKey);
}

async function requestDrivingRoute(fromCoords, toCoords, routeKey, round) {
  try {
    if (!hasRenderBudget(OSRM_REQUEST_TIMEOUT_SECONDS * 1000)) return null;
    const url = `https://router.project-osrm.org/route/v1/driving/${round(fromCoords.longitude)},${round(fromCoords.latitude)};${round(toCoords.longitude)},${round(toCoords.latitude)}?overview=false`;
    const request = new Request(url);
    request.timeoutInterval = OSRM_REQUEST_TIMEOUT_SECONDS;
    const json = await request.loadJSON();
    const route = json?.code === "Ok" ? json.routes?.[0] : null;
    if (!route || !Number.isFinite(route.duration) || !Number.isFinite(route.distance)) return null;

    const result = {
      distanceMeters: route.distance,
      minutes: Math.max(Math.round(route.duration / 60), 1),
      estimated: false,
    };
    const latest = getCacheEntry(OSRM_ROUTE_CACHE_KEY, OSRM_ROUTE_CACHE_MINUTES);
    const routes = latest && !latest.stale ? latest.data : {};
    setCacheEntry(OSRM_ROUTE_CACHE_KEY, { ...routes, [routeKey]: result });
    return result;
  } catch (e) {
    console.warn(`Couldn't fetch driving route (${e.message}); falling back to straight-line estimate.`);
    return null;
  }
}

function straightLineEstimate(fromCoords, toCoords, settings) {
  const distanceMeters = haversineDistanceMeters(
    fromCoords.latitude,
    fromCoords.longitude,
    toCoords.latitude,
    toCoords.longitude
  );
  const metersPerMinute = (settings.behavior.assumedTravelSpeedMph * 1609.34) / 60;
  return { distanceMeters, minutes: Math.round(distanceMeters / metersPerMinute), estimated: true };
}

async function computeTravelEstimate(event, currentLocation, settings) {
  if (!currentLocation || !event?.location) return null;

  const coords = await geocodeEventLocation(event.location);
  if (!coords) return null;

  const route = await fetchDrivingRoute(currentLocation, coords);
  return { ...(route ?? straightLineEstimate(currentLocation, coords, settings)), coords };
}

function formatTravelEstimate(travelEstimate) {
  if (!travelEstimate) return "";
  return travelEstimate.minutes <= 1 ? " · ~1 min away" : ` · ~${travelEstimate.minutes} min away`;
}

function leaveByPillColor(minutesUntilLeave) {
  return minutesUntilLeave <= 0 ? PILL_COLORS.leaveNow : PILL_COLORS.countdown;
}

// MARK: - Morning Commute

const MORNING_START_HOUR = 5;
const MORNING_END_HOUR = 10;

const WEEKDAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

function isWorkDayOfWeek(settings, date = new Date()) {
  const days = settings.location.workDays;
  if (!Array.isArray(days) || days.length === 0) return date.getDay() >= 1 && date.getDay() <= 5;
  return days.includes(date.getDay());
}

function isCommuteMorning(settings, date = new Date()) {
  const hour = date.getHours();
  return isWorkDayOfWeek(settings, date) && hour >= MORNING_START_HOUR && hour < MORNING_END_HOUR;
}

// A one-tap "not today", for a day off that doesn't follow any pattern.
const COMMUTE_SKIP_KEY = "commuteSkipDay";

function isCommuteSkippedToday() {
  return getCacheEntry(COMMUTE_SKIP_KEY, null)?.data === rotationDayKey();
}

// Birthdays ticked off on the widget's ○ row and put away for the day.
const BIRTHDAY_DONE_KEY = "birthdayDoneDay";

function birthdaysDoneToday() {
  const entry = getCacheEntry(BIRTHDAY_DONE_KEY, null)?.data;
  return entry?.day === rotationDayKey() ? entry.names ?? [] : [];
}

function markBirthdaysDone(names) {
  setCacheEntry(BIRTHDAY_DONE_KEY, { day: rotationDayKey(), names: [...new Set([...birthdaysDoneToday(), ...names])] });
}

function birthdayFirstName(title) {
  return String(title).replace(/\s*[’']s?\s+birthday\s*$/i, "").trim().split(" ")[0];
}

// The ○ row: tap it once you've wished them, and the birthday leaves the widget for the day.
function birthdayCheckRow(names) {
  const firsts = names.map(birthdayFirstName);
  const who = firsts.length <= 2 ? firsts.join(" & ") : `${firsts.slice(0, -1).join(", ")} & ${firsts[firsts.length - 1]}`;
  return {
    icon: { glyph: "circle", tint: new Color("#ff6482") },
    text: `Wish ${who} a happy birthday`,
    action: { title: `Mark ${who}'s birthday as wished`, id: `birthday-done:${names.join("|")}` },
  };
}

function setCommuteSkippedToday(skipped) {
  if (skipped) setCacheEntry(COMMUTE_SKIP_KEY, rotationDayKey());
  else clearCacheEntry(COMMUTE_SKIP_KEY);
}

// Whether the commute estimate should consider today a work day at all.
async function findWorkCalendar(settings) {
  const { workScheduleCalendarId: id, workScheduleCalendarTitle: title } = settings.location;
  const calendars = await getEventCalendars();
  return calendars.find((c) => c.identifier === id)
    ?? (title ? calendars.find((c) => c.title === title) : null)
    ?? null;
}

// A work badge in the Lock Screen circle the evening before a shift.
const WORK_BADGE_GLYPH = "lanyardcard.fill";

async function fetchUpcomingShift(settings, now = new Date()) {
  if (!settings.location.workScheduleCalendarId) return null;
  try {
    const calendar = await findWorkCalendar(settings);
    if (!calendar) return null;
    const dayOffset = windDownIsAfterMidnight(settings, now) ? 0 : 1;
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset);
    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset + 1);
    const events = await CalendarEvent.between(dayStart, dayEnd, [calendar]);
    return events.filter((event) => !event.isAllDay && event.startDate > now).sort((a, b) => a.startDate - b.startDate)[0] ?? null;
  } catch (e) {
    console.warn(`Couldn't read the work calendar (${e.message}); no work badge.`);
    return null;
  }
}

function workBadgeLines(shift, settings, when) {
  const time = formatClockTime(shift.startDate, settings);
  return { glyph: WORK_BADGE_GLYPH, title: `Work · ${time}`, subtitle: when, inline: `Work ${time}`, compact: { glyph: WORK_BADGE_GLYPH, value: time } };
}

function isSameEvent(a, b) {
  if (!a || !b) return false;
  if (a.identifier && a.identifier === b.identifier) return true;
  return a.title === b.title && +a.startDate === +b.startDate;
}

async function isWorkDayToday(settings) {
  if (isCommuteSkippedToday()) return false;
  if (!isWorkDayOfWeek(settings)) return false;
  if (!settings.location.workScheduleCalendarId) return true;

  const calendar = await findWorkCalendar(settings);
  if (!calendar) return false;

  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date(startOfDay.getTime() + 24 * 3600000);
  const events = await CalendarEvent.between(startOfDay, endOfDay, [calendar]);
  return events.length > 0;
}

const COMMUTE_MAX_DISTANCE_METERS = 100000;

// When the drive home is worth showing.
const EVENING_COMMUTE_START_HOUR = 15;
const EVENING_COMMUTE_END_HOUR = 19;

async function checkEveningCommute(settings, currentLocation, placeLabel) {
  if (!settings.behavior.commuteEstimateEnabled || !settings.behavior.eveningCommuteEnabled) return null;
  if (!currentLocation || placeLabel !== "Work") return null;
  if (isCommuteSkippedToday()) return null;
  const hour = new Date().getHours();
  if (hour < EVENING_COMMUTE_START_HOUR || hour >= EVENING_COMMUTE_END_HOUR) return null;

  const address = settings.location.homeAddress;
  if (!address) return null;
  const coords = await geocodeAddress(address);
  if (!coords) return null;

  const straightLineMeters = haversineDistanceMeters(
    currentLocation.latitude, currentLocation.longitude, coords.latitude, coords.longitude
  );
  if (straightLineMeters > COMMUTE_MAX_DISTANCE_METERS) return null;

  const route = await fetchDrivingRoute(currentLocation, coords);
  const estimate = route ?? straightLineEstimate(currentLocation, coords, settings);
  return { minutes: Math.max(estimate.minutes, 1), distanceMeters: estimate.distanceMeters, coords };
}

async function checkMorningCommute(settings, currentLocation, isWorkDay) {
  if (!settings.behavior.commuteEstimateEnabled || !currentLocation) return null;
  if (isCommuteSkippedToday()) return null;
  if (!isCommuteMorning(settings)) return null;
  if (!isWorkDay) return null;
  const address = settings.location.workAddress;
  if (!address) return null;

  const coords = await geocodeAddress(address);
  if (!coords) return null;

  const straightLineMeters = haversineDistanceMeters(
    currentLocation.latitude,
    currentLocation.longitude,
    coords.latitude,
    coords.longitude
  );
  if (straightLineMeters <= settings.location.radiusMeters) return null;
  if (straightLineMeters > COMMUTE_MAX_DISTANCE_METERS) return null;

  const route = await fetchDrivingRoute(currentLocation, coords);
  const estimate = route ?? straightLineEstimate(currentLocation, coords, settings);
  return { minutes: Math.max(estimate.minutes, 1), distanceMeters: estimate.distanceMeters, coords };
}

// MARK: - Shortcuts Bridge

function shortcutNumber(value) {
  return value != null && value !== "" && Number.isFinite(Number(value)) ? Number(value) : null;
}

function shortcutText(value, field) {
  const text = String(value ?? "").trim();
  if (!text) throw new Error(`"${field}" is required`);
  return text;
}

const SHORTCUT_INPUTS = {
  // { place: "home" | "work" | "gym" }, from an "Arrive" automation.
  arrival: (input) => {
    const place = String(input.place ?? "").toLowerCase();
    if (!["home", "work", "gym"].includes(place)) throw new Error(`"place" must be home, work, or gym, not "${input.place}"`);
    setCacheEntry("shortcutArrival", { place });
  },
  // From a "Leave" automation: clears the arrival flag now rather than letting it age out.
  departure: () => clearCacheEntry("shortcutArrival"),
  // { count }, today's steps from "Find Health Samples".
  steps: (input) => {
    const count = shortcutNumber(input.count);
    if (count == null || count < 0) throw new Error(`"count" must be a non-negative number, not "${input.count}"`);
    setCacheEntry("shortcutSteps", { count: Math.round(count) });
  },
  weather: (input) => {
    const tempF = shortcutNumber(input.tempF);
    if (tempF == null) throw new Error(`"tempF" must be a number, not "${input.tempF}"`);
    setCacheEntry("shortcutWeather", {
      tempF,
      condition: String(input.condition ?? "Clouds"),
      humidityPercent: shortcutNumber(input.humidityPercent),
      windMph: shortcutNumber(input.windMph),
      sunriseISO: input.sunriseISO ?? null,
      sunsetISO: input.sunsetISO ?? null,
    });
  },
  sleep: (input) => {
    const [value, perHour] = [[input.hours, 1], [input.minutes, 60], [input.seconds, 3600]]
      .find(([v]) => shortcutNumber(v) != null) ?? [null, 1];
    const hours = shortcutNumber(value) / perHour;
    if (value == null || hours < 0) throw new Error('one of "hours", "minutes", or "seconds" must be a non-negative number');
    setCacheEntry("shortcutSleep", { hours: Math.round(hours * 100) / 100 });
  },
  // { exerciseMinutes?, standHours?, activeCalories? }: at least one.
  activity: (input) => {
    const ring = (value) => { const n = shortcutNumber(value); return n != null && n >= 0 ? n : null; };
    const data = { exerciseMinutes: ring(input.exerciseMinutes), standHours: ring(input.standHours), activeCalories: ring(input.activeCalories) };
    if (Object.values(data).every((v) => v == null)) throw new Error('send at least one of "exerciseMinutes", "standHours", "activeCalories"');
    for (const key of ["moveGoal", "exerciseGoal", "standGoal"]) {
      const goal = ring(input[key]);
      if (goal) data[key] = goal;
    }
    setCacheEntry("shortcutActivity", data);
  },
  // { title, artist? }, from "Get Currently Playing Media".
  nowPlaying: (input) => {
    setCacheEntry("shortcutNowPlaying", { title: shortcutText(input.title, "title"), artist: input.artist ? String(input.artist).trim() : null });
  },
  // { title, subtitle?, glyph? }: any short message ("Laundry done").
  message: (input) => {
    setCacheEntry("shortcutMessage", {
      title: shortcutText(input.title, "title"),
      subtitle: input.subtitle ? String(input.subtitle).trim() : null,
      glyph: input.glyph ? String(input.glyph).trim() : null,
    });
  },
  // { imageBase64, variant?: "light" | "dark" }: replaces a background image file.
  background: (input) => {
    const variant = String(input.variant ?? "light").toLowerCase();
    if (!BACKGROUND_IMAGE_FILENAMES[variant]) throw new Error(`"variant" must be light or dark, not "${input.variant}"`);
    const data = Data.fromBase64String(String(input.imageBase64 ?? "").trim());
    const image = data && Image.fromData(data);
    if (!image) throw new Error('"imageBase64" must be an image run through "Base64 Encode"');
    getFileManager().writeImage(getBackgroundImagePath(variant), image);
    clearScrimmedBackground(variant);
  },
  // { name }, from a Focus automation.
  focus: (input) => setCacheEntry("shortcutFocus", { name: shortcutText(input.name, "name") }),
  focusOff: () => clearCacheEntry("shortcutFocus"),
  alarm: (input) => {
    const time = Date.parse(String(input.timeISO ?? ""));
    if (!Number.isFinite(time)) throw new Error(`"timeISO" must be an ISO 8601 date, not "${input.timeISO}"`);
    setCacheEntry("shortcutAlarm", { timeISO: new Date(time).toISOString() });
  },
};

function applyShortcutInput(raw) {
  let input = raw;
  if (typeof raw === "string") {
    try { input = JSON.parse(raw); } catch { return false; }
  }
  if (Array.isArray(input)) return input.map(applyShortcutInput).some(Boolean); // a list of them
  if (input?.type == null) return false;
  const write = SHORTCUT_INPUTS[input.type];
  if (!write) {
    console.error(`Unknown type "${input.type}"; expected one of ${Object.keys(SHORTCUT_INPUTS).join(", ")}`);
    return true;
  }
  try {
    write(input);
    console.log(`Recorded ${input.type}.`);
  } catch (e) {
    console.error(`Couldn't record ${input.type}: ${e.message}`);
  }
  return true;
}

function readShortcutArrival(settings) {
  if (!settings.behavior.shortcutArrivalEnabled) return null;
  const cached = getCacheEntry("shortcutArrival", settings.behavior.shortcutArrivalFreshMinutes);
  return cached && !cached.stale ? cached.data.place : null;
}

function readShortcutSteps(settings) {
  if (!settings.behavior.shortcutStepsEnabled) return null;
  const cached = getCacheEntry("shortcutSteps", settings.behavior.shortcutStepsFreshMinutes);
  return cached && !cached.stale ? cached.data.count : null;
}

function convertFromFahrenheit(tempF, units) {
  if (units === "imperial") return tempF;
  const celsius = (tempF - 32) * (5 / 9);
  return celsius;
}

function convertFromMph(mph, units) {
  return units === "imperial" ? mph : mph * 0.44704; // mph -> m/s
}

function readShortcutWeather(settings) {
  if (!settings.behavior.shortcutWeatherEnabled) return null;
  const cached = getCacheEntry("shortcutWeather", settings.behavior.shortcutWeatherFreshMinutes);
  if (!cached || cached.stale) return null;

  const d = cached.data;
  const units = settings.weather.units;
  const conditionToId = { Thunderstorm: 200, Drizzle: 300, Rain: 500, Snow: 600, Fog: 741, Clear: 800, Clouds: 803 };

  const now = Date.now();
  const isNight =
    d.sunriseISO && d.sunsetISO &&
    (now < new Date(d.sunriseISO).getTime() || now > new Date(d.sunsetISO).getTime());

  return {
    main: {
      temp: convertFromFahrenheit(d.tempF, units),
      feels_like: convertFromFahrenheit(d.tempF, units),
      humidity: d.humidityPercent ?? undefined,
    },
    weather: [{
      main: d.condition,
      description: d.condition,
      id: conditionToId[d.condition] ?? 803,
      icon: isNight ? "01n" : "01d",
    }],
    wind: { speed: d.windMph != null ? convertFromMph(d.windMph, units) : undefined },
    sys: {
      sunrise: d.sunriseISO ? Math.floor(new Date(d.sunriseISO).getTime() / 1000) : undefined,
      sunset: d.sunsetISO ? Math.floor(new Date(d.sunsetISO).getTime() / 1000) : undefined,
    },
    coord: null,
  };
}

function readShortcutSleep(settings) {
  if (!settings.behavior.shortcutSleepEnabled) return null;
  const cached = getCacheEntry("shortcutSleep", settings.behavior.shortcutSleepFreshMinutes);
  return cached && !cached.stale ? cached.data.hours : null;
}

function readShortcutActivity(settings) {
  if (!settings.behavior.shortcutActivityEnabled) return null;
  const cached = getCacheEntry("shortcutActivity", settings.behavior.shortcutActivityFreshMinutes);
  return cached && !cached.stale ? cached.data : null;
}

function readShortcutNowPlaying(settings) {
  if (!settings.behavior.shortcutNowPlayingEnabled) return null;
  const cached = getCacheEntry("shortcutNowPlaying", settings.behavior.shortcutNowPlayingFreshMinutes);
  return cached && !cached.stale ? cached.data : null;
}

function readShortcutCustomMessage(settings) {
  if (!settings.behavior.shortcutMessageEnabled) return null;
  const cached = getCacheEntry("shortcutMessage", settings.behavior.shortcutMessageFreshMinutes);
  return cached && !cached.stale ? cached.data : null;
}

function readShortcutFocus(settings) {
  if (!settings.behavior.shortcutFocusEnabled) return null;
  const cached = getCacheEntry("shortcutFocus", settings.behavior.shortcutFocusFreshMinutes);
  return cached && !cached.stale ? cached.data.name : null;
}

function readShortcutAlarm(settings) {
  if (!settings.behavior.shortcutAlarmEnabled) return null;
  const cached = getCacheEntry("shortcutAlarm", null);
  const time = cached ? new Date(cached.data.timeISO) : null;
  if (!time || Number.isNaN(time.getTime())) return null;
  const now = Date.now();
  return time.getTime() > now && time.getTime() <= now + 24 * 3600000 ? time : null;
}

// MARK: - Stat History (streaks & trends)
const STAT_HISTORY_KEY = "statHistory";
const STAT_HISTORY_KEEP_DAYS = 21;

function statHistoryDayKey(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function recordStatHistory(stat, value) {
  const history = getCacheEntry(STAT_HISTORY_KEY)?.data ?? {};
  const days = history[stat] ?? {};
  const today = statHistoryDayKey();
  if (days[today] === value) return;

  days[today] = value;
  const keys = Object.keys(days).sort();
  while (keys.length > STAT_HISTORY_KEEP_DAYS) delete days[keys.shift()];
  history[stat] = days;
  setCacheEntry(STAT_HISTORY_KEY, history);
}

// Compares today's value against the average of the last 7 recorded days (excluding today).
function statTrend(stat, todayValue) {
  const days = getCacheEntry(STAT_HISTORY_KEY)?.data?.[stat] ?? {};
  const today = statHistoryDayKey();
  const priorValues = Object.keys(days)
    .filter((key) => key !== today)
    .sort()
    .slice(-7)
    .map((key) => days[key])
    .filter((value) => Number.isFinite(value));
  if (priorValues.length < 3) return null;

  const average = priorValues.reduce((sum, value) => sum + value, 0) / priorValues.length;
  return { up: todayValue >= average, average };
}

// Consecutive calendar days ending today with a recorded value > 0.
function statStreakDays(stat) {
  const days = getCacheEntry(STAT_HISTORY_KEY)?.data?.[stat] ?? {};
  let streak = 0;
  const cursor = new Date();
  while (streak <= STAT_HISTORY_KEEP_DAYS) {
    if (!(days[statHistoryDayKey(cursor)] > 0)) break;
    streak += 1;
    cursor.setDate(cursor.getDate() - 1);
  }
  return streak;
}

// MARK: - Widget Model

const DEFAULT_PRIORITY_ORDER = [
  "leave-by",
  "high-value-event",
  "rain-incoming",
  "event-arrival",
  "conflict",
  "event-weather",
  "event",
  "custom-message",
  "commute",
  "commute-home",
  "geofence",
  "battery",
  "weather",
  "rain-later",
  "air-quality",
  "uv",
  "sunset",
  "holiday",
  "birthdays",
  "reminders",
  "steps",
  "sleep",
  "activity",
  "stocks",
  "temp-swing",
  "now-playing",
];

// Human-readable names for the priority picker UI.
const PRIORITY_LABELS = {
  "leave-by": "Leave Now",
  "high-value-event": "Starred Event",
  "rain-incoming": "Rain Incoming",
  "event-arrival": "Event Arrival",
  event: "Upcoming Event",
  "custom-message": "Custom Message (Shortcuts)",
  commute: "Morning Commute",
  "commute-home": "Commute Home",
  conflict: "Double-Booked",
  "event-weather": "Weather at Events",
  geofence: "At a Place",
  battery: "Low Battery",
  weather: "Active Weather",
  "rain-later": "Rain Later Today",
  "air-quality": "Air Quality",
  uv: "UV Alert",
  sunset: "Sunset",
  holiday: "Holiday",
  birthdays: "Birthdays",
  reminders: "Reminders Due",
  steps: "Steps (Shortcuts)",
  sleep: "Sleep (Shortcuts)",
  activity: "Activity Rings (Shortcuts)",
  stocks: "Stocks Recap",
  "temp-swing": "Temp Swing",
  "now-playing": "Now Playing (Shortcuts)",
};

function normalizePriorityOrder(storedOrder) {
  const known = new Set(DEFAULT_PRIORITY_ORDER);
  const seen = new Set();
  const order = [];
  for (const key of Array.isArray(storedOrder) ? storedOrder : []) {
    if (known.has(key) && !seen.has(key)) {
      order.push(key);
      seen.add(key);
    }
  }
  for (const key of DEFAULT_PRIORITY_ORDER) {
    if (!seen.has(key)) order.push(key);
  }
  return order;
}

// MARK: - Smart Priorities (routine learning)
const LEARNABLE_PRIORITIES = ["steps", "sleep", "activity", "stocks", "now-playing"];
const ROUTINE_STATS_KEY = "routineStats";
const ROUTINE_MIN_OBSERVATIONS = 8;
const ROUTINE_CELL_CAP = 200;

function routineCellKey(date = new Date()) {
  const dayType = date.getDay() === 0 || date.getDay() === 6 ? "we" : "wd";
  return `${dayType}-${Math.floor(date.getHours() / 3)}`;
}

// Compact place tag for cell keys, from the geofence label ("Home" -> "home").
function routinePlaceKey(placeLabel) {
  const map = { Home: "home", Work: "work", "the Gym": "gym" };
  return placeLabel ? map[placeLabel] ?? null : null;
}

function recordRoutineObservation(presenceByState, placeKey) {
  const stats = getCacheEntry(ROUTINE_STATS_KEY)?.data ?? { cellRenders: {}, states: {} };
  const cells = [routineCellKey()];
  if (placeKey) cells.push(`${placeKey}|${routineCellKey()}`);

  for (const cell of cells) {
    stats.cellRenders[cell] = (stats.cellRenders[cell] ?? 0) + 1;
    for (const [state, present] of Object.entries(presenceByState)) {
      if (!present) continue;
      stats.states[state] = stats.states[state] ?? {};
      stats.states[state][cell] = (stats.states[state][cell] ?? 0) + 1;
    }

    if (stats.cellRenders[cell] > ROUTINE_CELL_CAP) {
      stats.cellRenders[cell] = Math.floor(stats.cellRenders[cell] / 2);
      for (const state of Object.keys(stats.states)) {
        if (stats.states[state][cell]) {
          stats.states[state][cell] = Math.floor(stats.states[state][cell] / 2);
        }
      }
    }
  }

  setCacheEntry(ROUTINE_STATS_KEY, stats);
}

function routineScoresForNow(placeKey) {
  const stats = getCacheEntry(ROUTINE_STATS_KEY)?.data;
  if (!stats) return null;

  const candidates = [];
  if (placeKey) candidates.push({ cell: `${placeKey}|${routineCellKey()}`, cellLabel: `at ${placeKey}` });
  candidates.push({ cell: routineCellKey(), cellLabel: "general" });

  for (const { cell, cellLabel } of candidates) {
    const renders = stats.cellRenders?.[cell] ?? 0;
    if (renders < ROUTINE_MIN_OBSERVATIONS) continue;
    const scores = {};
    for (const state of LEARNABLE_PRIORITIES) {
      scores[state] = (stats.states?.[state]?.[cell] ?? 0) / renders;
    }
    return { scores, cellLabel, renders };
  }
  return null;
}

function applySmartPriorities(order, settings, placeKey) {
  if (!settings.behavior.smartPrioritiesEnabled) return order;
  const scores = routineScoresForNow(placeKey)?.scores;
  if (!scores) return order;

  const slots = [];
  const block = [];
  order.forEach((key, index) => {
    if (LEARNABLE_PRIORITIES.includes(key)) {
      slots.push(index);
      block.push(key);
    }
  });
  if (block.length < 2) return order;

  const configuredIndex = new Map(block.map((key, i) => [key, i]));
  const ranked = [...block].sort(
    (a, b) => (scores[b] - scores[a]) || (configuredIndex.get(a) - configuredIndex.get(b))
  );

  const adjusted = [...order];
  slots.forEach((slot, i) => { adjusted[slot] = ranked[i]; });
  return adjusted;
}

// MARK: - Manual Dismissal
const DISMISSED_CARDS_KEY = "dismissedCards";

// Severe weather is not dismissible.
const UNDISMISSABLE = new Set(["severe-weather", "default"]);

// Reads the ledger, dropping anything whose time is up.
function activeDismissals() {
  const stored = getCacheEntry(DISMISSED_CARDS_KEY, null)?.data ?? {};
  const now = Date.now();
  const live = {};
  for (const [key, until] of Object.entries(stored)) {
    if (Number.isFinite(until) && until > now) live[key] = until;
  }
  return live;
}

function dismissedCardKeys() {
  return new Set(Object.keys(activeDismissals()));
}

function dismissCard(key, hours) {
  if (UNDISMISSABLE.has(key)) return null;
  const live = activeDismissals();
  const until = hours == null
    ? new Date(new Date().setHours(24, 0, 0, 0)).getTime()
    : Date.now() + hours * 3600000;
  live[key] = until;
  setCacheEntry(DISMISSED_CARDS_KEY, live);
  return until;
}

function restoreAllCards() {
  clearCacheEntry(DISMISSED_CARDS_KEY);
}

// MARK: - Card Rotation
const CARD_ROTATION_KEY = "cardRotation";
const ROTATION_MAX_ATTRIBUTED_MINUTES = 60;
const IMMINENT_EVENT_MINUTES = 60;

function rotationDayKey(date = new Date()) {
  return `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`;
}

// Which cards may be benched at all.
function isRotatableCard(model) {
  switch (model.priority) {
    case "default":
    case "severe-weather":
    case "rain-incoming":
    case "event-arrival":
    case "leave-by":
    case "battery":
    case "commute":
    case "custom-message":
    case "now-playing":
      return false;
    case "event":
    case "high-value-event":
      return !model.event || model.event.startDate.getTime() - Date.now() > IMMINENT_EVENT_MINUTES * 60000;
    default:
      return true;
  }
}

function beginCardRotation(settings) {
  if (!settings.behavior.cardRotationEnabled) return null;

  const now = Date.now();
  const state = getCacheEntry(CARD_ROTATION_KEY)?.data ?? { day: null, lastRenderAt: null, lastPrimary: null, states: {} };
  const today = rotationDayKey();
  if (state.day !== today) {
    state.day = today;
    state.states = {};
    state.lastPrimary = null;
  }

  if (state.lastPrimary && state.lastRenderAt) {
    const elapsed = Math.min((now - state.lastRenderAt) / 60000, ROTATION_MAX_ATTRIBUTED_MINUTES);
    if (elapsed > 0) {
      const entry = state.states[state.lastPrimary] ?? { heldMinutes: 0, restUntil: null };
      entry.heldMinutes += elapsed;
      if (entry.heldMinutes >= settings.behavior.cardRotationHoldMinutes) {
        entry.restUntil = now + settings.behavior.cardRotationRestMinutes * 60000;
        entry.heldMinutes = 0;
      }
      state.states[state.lastPrimary] = entry;
    }
  }

  const resting = new Set();
  for (const [key, entry] of Object.entries(state.states)) {
    if (entry.restUntil && entry.restUntil > now) resting.add(key);
  }
  return { state, resting, now };
}

function finishCardRotation(rotation, model) {
  if (!rotation) return;
  rotation.state.lastRenderAt = rotation.now;
  rotation.state.lastPrimary = model && !model.isPinned && isRotatableCard(model) ? model.priority : null;
  setCacheEntry(CARD_ROTATION_KEY, rotation.state);
}

function nextRotationWakeup(rotation) {
  if (!rotation) return null;
  const times = Object.values(rotation.state.states)
    .map((entry) => entry.restUntil)
    .filter((restUntil) => restUntil && restUntil > rotation.now);
  return times.length > 0 ? Math.min(...times) : null;
}

function buildHighValueKeywordPatterns(keywords) {
  const patterns = (keywords ?? [])
    .map((keyword) => {
      try {
        return new RegExp(keyword, "i");
      } catch {
        return null;
      }
    })
    .filter(Boolean);
  return patterns.length > 0 ? patterns : null;
}

function findHighValueEvent(events, patterns) {
  if (!patterns) return null;
  return events.find((event) => patterns.some((pattern) => pattern.test(event.title))) ?? null;
}

// Same calendar day as `now`, in local time.
function startsToday(date, now = new Date()) {
  return (
    date.getFullYear() === now.getFullYear() &&
    date.getMonth() === now.getMonth() &&
    date.getDate() === now.getDate()
  );
}

// The one filter every event has to pass before it can occupy the widget.
function isShowableEvent(event, settings, now = new Date()) {
  return !settings.behavior.sameDayEventsOnly || startsToday(event.startDate, now);
}

const AMBIENT_CARD_HOURS = {
  sleep: [MORNING_START_HOUR, 12],
  steps: [11, 24],
  activity: [11, 24],
  // An umbrella heads-up is only worth anything before you've left for the day.
  "rain-later": [MORNING_START_HOUR, 12],
};

const LEAVE_BY_MAX_HORIZON_MINUTES = 180;
const LEAVE_BY_MAX_TRAVEL_MINUTES = 180;
const LEAVE_BY_NAME_ONLY_MAX_METERS = 50000;

function isVirtualLocation(location) {
  return /https?:|www\.|\bzoom\b|\bteams\b|meet\.google|google meet|\bwebex\b|facetime|\bonline\b|\bvirtual\b|\bphone call\b|\bcall\b/i.test(String(location || ""));
}

// An address-like location: a street number or zip, a comma, or a second line.
function looksLikeAddress(location) {
  return /\d|,|\n/.test(String(location || "").trim());
}
const RAIN_LATER_MIN_LEAD_MINUTES = 90;

function isAmbientCardHour(key, date = new Date()) {
  const window = AMBIENT_CARD_HOURS[key];
  if (!window) return true;
  const hour = date.getHours();
  return hour >= window[0] && hour < window[1];
}

let weatherExtrasPromise = null;
function fetchWeatherExtras(settings, coordSource) {
  if (!weatherExtrasPromise) {
    weatherExtrasPromise = Promise.resolve(coordSource)
      .catch(() => null)
      .then((c) => {
        const lat = c?.lat ?? c?.latitude;
        const lon = c?.lon ?? c?.longitude;
        const shim = Number.isFinite(lat) && Number.isFinite(lon) ? { coord: { lat, lon } } : null;
        return Promise.all([
          fetchForecast(settings, shim),
          fetchSevereWeatherAlerts(settings, shim),
          fetchAirQuality(settings, shim),
        ]);
      });
  }
  return weatherExtrasPromise;
}

function usesPlaces(settings) {
  return settings.location.geofenceEnabled || settings.behavior.travelEstimateEnabled || settings.behavior.leaveByAlertEnabled;
}

async function buildWidgetModel(settings, weather, collectSecondary = false, excludedPriorities = null, forLockScreen = false) {
  const weatherExtrasReady = fetchWeatherExtras(settings, weather?.coord ?? null);
  const stockQuotesReady = fetchStockQuotesForRecap(settings);
  const [events, contactBirthdays, dueReminders, todaySchedule] = await Promise.all([
    fetchUpcomingEvents(settings),
    fetchTodaysBirthdays(settings),
    fetchDueReminders(settings),
    settings.behavior.layout !== "classic" || settings.behavior.conflictAlertEnabled
      ? fetchTodaySchedule(settings)
      : Promise.resolve([]),
  ]);

  const battery = { level: Device.batteryLevel(), isCharging: Device.isCharging() };

  const now = Date.now();
  const futureEvents = events.filter((event) => event.startDate.getTime() > now);

  const normalHorizon = new Date(now + settings.behavior.eventLookaheadHours * 3600000);
  const standardEvents = futureEvents.filter(
    (event) => event.startDate <= normalHorizon && isShowableEvent(event, settings)
  );
  const nextEvent = standardEvents[0] ?? null;

  const keywordPatterns = buildHighValueKeywordPatterns(settings.behavior.highValueKeywords);
  const highValueEvent = settings.behavior.highValueEventAlertEnabled
    ? findHighValueEvent(futureEvents, keywordPatterns)
    : null;
  const highValueEventIsDue =
    highValueEvent != null &&
    highValueEvent.startDate.getTime() - now <= settings.behavior.highValueDisplayHours * 3600000 &&
    isShowableEvent(highValueEvent, settings);

  const arrivalCandidates = events.filter((event) => usesPlaces(settings) && event.location && isWithinArrivalWindow(event, settings));
  const featuredEventForTravel = highValueEvent ?? nextEvent;
  const couldBeCommuteMorning =
    settings.behavior.commuteEstimateEnabled &&
    !isCommuteSkippedToday() &&
    isCommuteMorning(settings) &&
    Boolean(settings.location.workAddress);
  const isWorkDay = couldBeCommuteMorning ? await isWorkDayToday(settings) : true;
  const couldBeLeaveBy =
    settings.behavior.leaveByAlertEnabled &&
    Boolean(featuredEventForTravel?.location) &&
    !isVirtualLocation(featuredEventForTravel.location) &&
    featuredEventForTravel.startDate.getTime() - now <= LEAVE_BY_MAX_HORIZON_MINUTES * 60000;
  const needsCurrentLocation =
    settings.location.geofenceEnabled ||
    arrivalCandidates.length > 0 ||
    couldBeLeaveBy ||
    (settings.behavior.travelEstimateEnabled && Boolean(featuredEventForTravel?.location)) ||
    (couldBeCommuteMorning && isWorkDay);
  const currentLocation = needsCurrentLocation ? await getCurrentLocationSafely() : null;

  const [eventArrival, geofence, commute] = await Promise.all([
    checkEventArrival(arrivalCandidates, currentLocation),
    checkGeofence(settings, currentLocation),
    checkMorningCommute(settings, currentLocation, isWorkDay),
  ]);

  const placeLabel = geofence?.label ?? getCacheEntry(GEOFENCE_PRESENCE_KEY)?.data?.place ?? null;
  const placeKey = routinePlaceKey(placeLabel);

  const eveningCommute = await checkEveningCommute(settings, currentLocation, placeLabel);
  const conflict = settings.behavior.conflictAlertEnabled ? findScheduleConflict(todaySchedule) : null;

  const leaveByTravel = couldBeLeaveBy && !eventArrival
    ? await computeTravelEstimate(featuredEventForTravel, currentLocation, settings)
    : null;
  let leaveBy = null;
  const plausibleTrip =
    leaveByTravel &&
    leaveByTravel.minutes <= LEAVE_BY_MAX_TRAVEL_MINUTES &&
    (looksLikeAddress(featuredEventForTravel.location) || leaveByTravel.distanceMeters <= LEAVE_BY_NAME_ONLY_MAX_METERS);
  if (plausibleTrip && leaveByTravel.estimated !== true) {
    const minutesUntilStart = (featuredEventForTravel.startDate.getTime() - now) / 60000;
    const minutesUntilLeave = Math.round(
      minutesUntilStart - leaveByTravel.minutes - settings.behavior.leaveByBufferMinutes
    );
    if (minutesUntilStart > 0 && minutesUntilLeave <= settings.behavior.leaveByLeadMinutes) {
      leaveBy = { event: featuredEventForTravel, travelEstimate: leaveByTravel, minutesUntilLeave };
    }
  }

  const [[forecast, severeAlerts, airQuality], stockQuotes] = await Promise.all([weatherExtrasReady, stockQuotesReady]);

  const eventWeather = findEventWeather(standardEvents, forecast, settings);

  const rainLater =
    settings.behavior.rainLaterEnabled && isAmbientCardHour("rain-later")
      ? findRainLaterToday(forecast?.hourlyRainChance, settings.behavior.rainLaterThresholdPercent, RAIN_LATER_MIN_LEAD_MINUTES)
      : null;

  const isBatteryLow =
    !battery.isCharging && battery.level >= 0 && battery.level <= settings.behavior.lowBatteryThreshold;
  const minutesUntilRain = settings.behavior.rainNowcastEnabled
    ? findImminentRainMinutes(forecast?.minutely15, settings.behavior.rainNowcastLookaheadMinutes)
    : null;
  const holiday = todaysHoliday(settings);
  const shortcutSteps = readShortcutSteps(settings);
  const shortcutSleep = readShortcutSleep(settings);
  const shortcutActivity = readShortcutActivity(settings);
  const shortcutNowPlaying = readShortcutNowPlaying(settings);

  if (shortcutSteps != null) recordStatHistory("steps", shortcutSteps);
  if (shortcutSleep != null) recordStatHistory("sleep", shortcutSleep);
  if (shortcutActivity?.exerciseMinutes != null) recordStatHistory("exerciseMinutes", shortcutActivity.exerciseMinutes);

  if (settings.behavior.smartPrioritiesEnabled) {
    recordRoutineObservation({
      steps: shortcutSteps != null,
      sleep: shortcutSleep != null,
      activity: Boolean(shortcutActivity && (shortcutActivity.exerciseMinutes != null || shortcutActivity.standHours != null || shortcutActivity.activeCalories != null)),
      stocks: Boolean(stockQuotes && stockQuotes.length > 0),
      "now-playing": Boolean(shortcutNowPlaying),
    }, placeKey);
  }
  const shortcutMessage = readShortcutCustomMessage(settings);
  const hour = new Date().getHours();

  const todayHighText =
    settings.behavior.morningBriefingEnabled && forecast && hour >= MORNING_START_HOUR && hour < 12
      ? `↑${Math.round(forecast.todayHigh)}°`
      : null;

  // Evening heads-up when tomorrow's high swings hard against today's.
  const swing = forecast ? forecast.tomorrowHigh - forecast.todayHigh : 0;
  const tempSwing =
    settings.behavior.tempSwingAlertEnabled && forecast &&
    hour >= 16 && hour <= 22 &&
    Math.abs(swing) >= settings.behavior.tempSwingThresholdDegrees
      ? { delta: swing, tomorrowHigh: forecast.tomorrowHigh, todayHigh: forecast.todayHigh }
      : null;

  const uvNow = currentUvIndex(forecast) ?? forecast?.uvMaxToday ?? null;
  const uvPeak = uvPeakAhead(forecast);
  const uvToday =
    settings.behavior.uvAlertEnabled && uvNow != null &&
    hour >= 9 && hour < 16 &&
    uvNow >= settings.behavior.uvAlertThreshold
      ? Math.round(uvNow)
      : null;

  const sunsetMinutes = settings.behavior.sunsetAlertEnabled
    ? minutesUntilSunset(weather, settings.behavior.sunsetLeadMinutes)
    : null;

  const badAir =
    settings.behavior.aqiAlertEnabled && Number.isFinite(airQuality) &&
    airQuality >= settings.behavior.aqiAlertThreshold
      ? Math.round(airQuality)
      : null;

  let ambientAlert = null;
  if (severeAlerts && severeAlerts.length > 0) {
    const alert = severeAlerts[0];
    const firstSeenAt = trackAlertFirstSeen(alert, severeAlerts);
    const prominentWindowMs = settings.weather.severeAlertProminentMinutes * 60000;
    if (Date.now() - firstSeenAt < prominentWindowMs) {
      return { priority: "severe-weather", weather, alert, events: standardEvents };
    }
    ambientAlert = alert.event ?? "Weather Alert";
  }

  const priorityCandidates = {
    "leave-by": () => (leaveBy ? { priority: "leave-by", weather, ...leaveBy, events: standardEvents } : null),
    "high-value-event": async () => {
      if (!highValueEvent || !highValueEventIsDue) return null;
      const travelEstimate = settings.behavior.travelEstimateEnabled
        ? await computeTravelEstimate(highValueEvent, currentLocation, settings)
        : null;
      return { priority: "high-value-event", weather, event: highValueEvent, travelEstimate, events: standardEvents };
    },
    "rain-incoming": () => (minutesUntilRain != null ? { priority: "rain-incoming", weather, minutesUntilRain, events: standardEvents } : null),
    "event-arrival": () => (eventArrival ? { priority: "event-arrival", weather, event: eventArrival.event, events: standardEvents } : null),
    event: async () => {
      if (!nextEvent || !settings.behavior.eventAlertEnabled) return null;
      const travelEstimate = settings.behavior.travelEstimateEnabled
        ? await computeTravelEstimate(nextEvent, currentLocation, settings)
        : null;
      return { priority: "event", weather, event: nextEvent, travelEstimate, events: standardEvents };
    },
    "custom-message": () => (shortcutMessage ? { priority: "custom-message", weather, message: shortcutMessage, events: standardEvents } : null),
    commute: () => (commute ? { priority: "commute", weather, commute, events: standardEvents } : null),
    "commute-home": () => (eveningCommute ? { priority: "commute-home", weather, commute: eveningCommute, events: standardEvents } : null),
    conflict: () => (conflict ? { priority: "conflict", weather, conflict, events: standardEvents } : null),
    "event-weather": () => (eventWeather ? { priority: "event-weather", weather, eventWeather, event: eventWeather.event, events: standardEvents } : null),
    geofence: () => (geofence && settings.location.placeCardMode === "show" ? { priority: "geofence", weather, geofence, events: standardEvents } : null),
    battery: () => (isBatteryLow && settings.behavior.batteryAlertEnabled ? { priority: "battery", weather, battery, events: standardEvents } : null),
    weather: () => (isPrecipitationImminent(weather) && settings.behavior.weatherAlertEnabled ? { priority: "weather", weather, events: standardEvents } : null),
    sunset: () => (sunsetMinutes != null ? { priority: "sunset", weather, sunsetMinutes, events: standardEvents } : null),
    "rain-later": () => (rainLater ? { priority: "rain-later", weather, rainLater, events: standardEvents } : null),
    "air-quality": () => (badAir != null ? { priority: "air-quality", weather, aqi: badAir, events: standardEvents } : null),
    uv: () => (uvToday != null ? { priority: "uv", weather, uvIndex: uvToday, uvPeak, events: standardEvents } : null),
    holiday: () => (holiday && isAllDayCardWindow(settings) ? { priority: "holiday", weather, holiday, events: standardEvents } : null),
    birthdays: () => (contactBirthdays.length > 0 && isAllDayCardWindow(settings) ? { priority: "birthdays", weather, contactBirthdays, events: standardEvents } : null),
    reminders: () => (dueReminders.length > 0 ? { priority: "reminders", weather, dueReminders, events: standardEvents } : null),
    steps: () => (shortcutSteps != null && isAmbientCardHour("steps") ? { priority: "steps", weather, steps: shortcutSteps, events: standardEvents } : null),
    sleep: () => (shortcutSleep != null && isAmbientCardHour("sleep") ? { priority: "sleep", weather, hours: shortcutSleep, events: standardEvents } : null),
    activity: () => {
      const hasActivityData = shortcutActivity && (
        shortcutActivity.exerciseMinutes != null ||
        shortcutActivity.standHours != null ||
        shortcutActivity.activeCalories != null
      );
      return hasActivityData && isAmbientCardHour("activity") ? { priority: "activity", weather, activity: shortcutActivity, events: standardEvents } : null;
    },
    stocks: () => (stockQuotes && stockQuotes.length > 0 ? { priority: "stocks", weather, stockQuotes, events: standardEvents } : null),
    "temp-swing": () => (tempSwing ? { priority: "temp-swing", weather, tempSwing, events: standardEvents } : null),
    "now-playing": () => (shortcutNowPlaying ? { priority: "now-playing", weather, nowPlaying: shortcutNowPlaying, events: standardEvents } : null),
  };

  async function pickPriority(rotation) {
    const pinned = settings.behavior.pinnedState;
    if (pinned && priorityCandidates[pinned]) {
      const candidate = await priorityCandidates[pinned]();
      if (candidate) {
        candidate.secondaryCards = [];
        candidate.isPinned = true;
        return candidate;
      }
    }

    const candidates = [];
    let primaryIndex = -1;
    const dismissed = dismissedCardKeys();
    const order = applySmartPriorities(normalizePriorityOrder(settings.behavior.priorityOrder), settings, placeKey);
    for (const key of order) {
      if (excludedPriorities?.has(key)) continue;
      if (dismissed.has(key)) continue;
      const candidate = await priorityCandidates[key]?.();
      if (!candidate) continue;
      candidates.push(candidate);
      if (primaryIndex < 0 && !rotation?.resting.has(key)) primaryIndex = candidates.length - 1;
      if (primaryIndex >= 0 && (!collectSecondary || candidates.length >= primaryIndex + (forLockScreen ? 5 : 3))) break;
    }

    const model = candidates[primaryIndex] ?? { priority: "default", weather, todayHighText, events: standardEvents };
    model.secondaryCards = collectSecondary
      ? candidates.filter((_, index) => index !== primaryIndex).slice(0, forLockScreen ? 4 : 2)
      : [];
    return model;
  }

  const rotation = forLockScreen ? null : beginCardRotation(settings);
  const model = await pickPriority(rotation);
  if (forLockScreen) model.upcomingShift = await fetchUpcomingShift(settings);
  model.todaySchedule = todaySchedule;
  model.forecast = forecast;
  model.forecastNext = forecast?.nextHours ?? null;  // the iPhone Duo's hourly strip
  model.rainNext = (forecast?.minutely15 ?? []).filter((bucket) => bucket.time >= Date.now() - 15 * 60000).slice(0, 8);
  model.activityToday = shortcutActivity;            // the iPhone Duo's rings row
  finishCardRotation(rotation, model);
  model.rotationWakeup = nextRotationWakeup(rotation);
  return ambientAlert ? { ...model, ambientAlert } : model;
}

function isPrecipitationImminent(weather) {
  const condition = weather?.weather?.[0]?.main;
  return ["Thunderstorm", "Drizzle", "Rain", "Snow"].includes(condition);
}

function findImminentRainMinutes(minutely15, lookaheadMinutes) {
  if (!minutely15 || minutely15.length === 0) return null;
  const now = Date.now();

  for (const bucket of minutely15) {
    if (bucket.precipitation <= 0) continue;
    const bucketEnd = bucket.time + 15 * 60000;
    if (bucketEnd <= now) continue; // already over
    if (bucket.time <= now) return null; // raining right now
    const minutesUntil = Math.round((bucket.time - now) / 60000);
    return minutesUntil <= lookaheadMinutes ? minutesUntil : null;
  }
  return null;
}

function findRainLaterToday(hourlyRainChance, thresholdPercent, skipWithinMinutes) {
  if (!hourlyRainChance || hourlyRainChance.length === 0) return null;
  const now = Date.now();
  const earliest = now + skipWithinMinutes * 60000;

  for (const entry of hourlyRainChance) {
    if (entry.time < earliest) continue;
    if (entry.chance >= thresholdPercent) return { chance: entry.chance, time: entry.time };
  }
  return null;
}

function currentUvIndex(forecast) {
  const series = forecast?.hourlyUv;
  if (!series || series.length === 0) return null;

  const now = Date.now();
  let current = null;
  for (const entry of series) {
    // Each bucket covers one hour.
    if (entry.time <= now && now < entry.time + 3600000) current = entry.uv;
  }
  return current;
}

function uvPeakAhead(forecast) {
  const series = forecast?.hourlyUv;
  if (!series || series.length === 0) return null;

  const now = Date.now();
  let peak = null;
  for (const entry of series) {
    if (entry.time + 3600000 <= now) continue; // already over
    if (!peak || entry.uv > peak.uv) peak = { uv: entry.uv, time: entry.time };
  }
  return peak;
}

// What the UV card says on its second line.
function describeUvTrend(uvNow, peak, settings) {
  if (!peak) return "Wear sunscreen";

  const withinPeakHour = Math.abs(peak.time - Date.now()) < 3600000;
  if (withinPeakHour || Math.round(peak.uv) <= Math.round(uvNow)) {
    return `Peaking now · easing after ${formatClockTime(new Date(peak.time + 3600000), settings)}`;
  }
  return `Climbing to ${Math.round(peak.uv)} by ${formatClockTime(new Date(peak.time), settings)}`;
}

// Minutes until sunset, or null once it has passed / is too far off to care about.
function minutesUntilSunset(weather, leadMinutes) {
  const times = getSunTimes(weather);
  if (!times) return null;

  const minutes = (times.sunset.getTime() - Date.now()) / 60000;
  if (minutes <= 0 || minutes > leadMinutes) return null;
  return Math.round(minutes);
}

function describeSunset(minutes, weather, settings) {
  const at = getSunTimes(weather);
  const clock = at ? formatClockTime(at.sunset, settings) : null;
  if (minutes <= 10) return clock ? `Going down at ${clock}` : "Going down now";
  if (minutes <= 60) return clock ? `Golden hour · ${clock}` : "Golden hour";
  return clock ? `Sets at ${clock}` : "Light fading";
}

const WEATHER_STALE_MINUTES = 90;

// " · 2h old" when the reading is stale, "" otherwise.
function weatherStaleSuffix(weather) {
  const fetchedAt = Number(weather?.fetchedAt);
  if (!Number.isFinite(fetchedAt) || fetchedAt <= 0) return "";
  const minutes = (Date.now() - fetchedAt) / 60000;
  if (minutes < WEATHER_STALE_MINUTES) return "";
  return minutes < 120 ? ` · ${Math.round(minutes)}m old` : ` · ${Math.floor(minutes / 60)}h old`;
}

// The hourly forecast for a given moment.
function hourAt(series, ms) {
  return (series ?? []).find((entry) => entry.time <= ms && ms < entry.time + 3600000)
    ?? (series ?? []).find((entry) => Math.abs(entry.time - ms) < 3600000)
    ?? null;
}

// Forecast for the hour of today's next event worth warning about.
const EVENT_HEAT_THRESHOLD = { imperial: 95, metric: 35 };

function findEventWeather(events, forecast, settings) {
  if (!settings.behavior.eventWeatherEnabled || !forecast) return null;
  const hot = EVENT_HEAT_THRESHOLD[settings.weather.units] ?? EVENT_HEAT_THRESHOLD.metric;
  for (const event of events ?? []) {
    if (!event.location) continue;
    const at = event.startDate.getTime();
    const rain = hourAt(forecast.hourlyRainChance, at);
    if (rain && rain.chance >= settings.behavior.rainLaterThresholdPercent) {
      return { event, kind: "rain", chance: Math.round(rain.chance) };
    }
    const temp = hourAt(forecast.hourlyTemp, at);
    if (temp && temp.temp >= hot) return { event, kind: "heat", temp: Math.round(temp.temp) };
  }
  return null;
}

// MARK: - Refresh Scheduling

const MIN_REFRESH_MINUTES = 10;
const MAX_REFRESH_MINUTES = 60;
const ERROR_RETRY_MINUTES = 15;

function clamp(value, min, max) {
  return Math.min(Math.max(value, min), max);
}

// Tells iOS when it's worth asking for a fresh render.
function computeRefreshDate(model, settings) {
  const now = Date.now();
  const stateRefresh = refreshDateForState(model, settings, now);
  const swap = nextBackgroundSwap(settings, model.weather, now);
  const windDown = nextWindDownStart(settings, model.weather, now);
  return new Date(Math.min(stateRefresh.getTime(), model.rotationWakeup || Infinity, swap > now ? swap : Infinity, windDown));
}

function nextWindDownStart(settings, weather, now) {
  if (!settings.behavior.windDownEnabled) return Infinity;
  const sunset = settings.behavior.windDownUseSunset ? getSunTimes(weather)?.sunset : null;
  const start = new Date(now);
  start.setHours(sunset ? sunset.getHours() : settings.behavior.windDownStartHour, 0, 0, 0);
  if (start.getTime() <= now) start.setDate(start.getDate() + 1);
  return start.getTime();
}

function refreshDateForState(model, settings, now) {
  switch (model.priority) {
    case "rain-incoming": {
      const rainStart = now + model.minutesUntilRain * 60000;
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return rainStart < nextTick ? new Date(rainStart) : new Date(nextTick);
    }
    case "high-value-event": {
      const minutesUntilStart = (model.event.startDate - now) / 60000;
      const cadenceMinutes = minutesUntilStart > MAX_REFRESH_MINUTES ? MAX_REFRESH_MINUTES : MIN_REFRESH_MINUTES;
      const nextTick = now + cadenceMinutes * 60000;
      return model.event.startDate < nextTick ? model.event.startDate : new Date(nextTick);
    }
    case "event": {
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return model.event.startDate < nextTick ? model.event.startDate : new Date(nextTick);
    }
    case "leave-by": {
      const leaveAt = now + model.minutesUntilLeave * 60000;
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return leaveAt > now && leaveAt < nextTick ? new Date(leaveAt) : new Date(nextTick);
    }
    case "event-arrival": {
      const windowEnd = model.event.startDate.getTime() + settings.behavior.arrivalMessageLingerMinutes * 60000;
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return windowEnd < nextTick ? new Date(windowEnd) : new Date(nextTick);
    }
    case "stocks": {
      const since = minutesSinceMarketClose() ?? settings.stocks.displayMinutes;
      const minutesLeft = Math.max(settings.stocks.displayMinutes - since, 1);
      const windowEnd = now + minutesLeft * 60000;
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return windowEnd < nextTick ? new Date(windowEnd) : new Date(nextTick);
    }
    case "sunset": {
      const sunsetAt = now + model.sunsetMinutes * 60000;
      const nextTick = now + MIN_REFRESH_MINUTES * 60000;
      return new Date(sunsetAt > now && sunsetAt < nextTick ? sunsetAt : nextTick);
    }
    case "uv": {
      const topOfNextHour = new Date(now).setMinutes(60, 0, 0);
      return new Date(clamp(topOfNextHour, now + MIN_REFRESH_MINUTES * 60000, now + MAX_REFRESH_MINUTES * 60000));
    }
    case "conflict": {
      const startsAt = model.conflict.at.getTime();
      const nextTick = now + MAX_REFRESH_MINUTES * 60000;
      return new Date(startsAt > now && startsAt < nextTick ? Math.max(startsAt, now + MIN_REFRESH_MINUTES * 60000) : nextTick);
    }
    case "severe-weather":
    case "battery":
    case "weather":
    case "geofence":
    case "commute":
    case "commute-home":
      return new Date(now + MIN_REFRESH_MINUTES * 60000);
    default: {
      const minutes = clamp(settings.weather.cacheLimitMinutes, MIN_REFRESH_MINUTES, MAX_REFRESH_MINUTES);
      return new Date(now + minutes * 60000);
    }
  }
}

// MARK: - Widget UI helpers

function getGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return "Good night";
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  if (hour < 21) return "Good evening";
  return "Good night";
}

function getShortGreeting(date = new Date()) {
  const hour = date.getHours();
  if (hour < 5) return "Night";
  if (hour < 12) return "Morning";
  if (hour < 17) return "Afternoon";
  if (hour < 21) return "Evening";
  return "Night";
}

function ordinalSuffix(day) {
  if (day >= 11 && day <= 13) return "th";
  switch (day % 10) {
    case 1: return "st";
    case 2: return "nd";
    case 3: return "rd";
    default: return "th";
  }
}

function formatShortOrdinalDate(settings, date = new Date()) {
  const month = new Intl.DateTimeFormat(settings.user.locale, { month: "short" }).format(date);
  const day = date.getDate();
  return `${month} ${day}${ordinalSuffix(day)}`;
}

function isBirthdayToday(settings, date = new Date()) {
  const birthday = settings.user.birthday;
  if (!birthday) return false;

  const [month, day] = birthday.split("-").map(Number);
  return date.getMonth() + 1 === month && date.getDate() === day;
}

// Month and day for the date badge.
function formatDatePills(settings, date = new Date()) {
  const month = new Intl.DateTimeFormat(settings.user.locale, { month: "short" }).format(date).toUpperCase();
  const day = String(date.getDate());
  return { month, day };
}

function formatCountdownValue(startDate) {
  const minutesUntil = Math.round((startDate - new Date()) / 60000);
  if (minutesUntil <= 1) return "Now";
  if (minutesUntil < 60) return `${minutesUntil}m`;

  const totalHours = Math.floor(minutesUntil / 60);
  const minutes = minutesUntil % 60;
  if (totalHours < 24) {
    return minutes > 0 ? `${totalHours}h ${minutes}m` : `${totalHours}h`;
  }

  const days = Math.floor(totalHours / 24);
  const hours = totalHours % 24;
  return hours > 0 ? `${days}d ${hours}h` : `${days}d`;
}

function formatCountdown(startDate) {
  const minutesUntil = Math.round((startDate - new Date()) / 60000);
  return minutesUntil <= 1 ? "Starting now" : `In ${formatCountdownValue(startDate)}`;
}

// MARK: - Live Dates & Gauges
function isDateLike(value) {
  return typeof value?.getTime === "function";
}

// Time left as text, like "6m" or "1h 49m".
function staticCountdown(date) {
  return Math.round((date - Date.now()) / 60000) <= 1 ? "1m" : formatCountdownValue(date);
}

function addTextOrLiveDate(container, value, live = false) {
  if (!isDateLike(value)) return container.addText(String(value));
  if (!live) return container.addText(staticCountdown(value));
  const date = container.addDate(value);
  date.applyRelativeStyle();
  return date;
}

function minutesFromNow(minutes) {
  return new Date(Date.now() + minutes * 60000);
}

// How far through a countdown we are, 0 to 1.
function approachFraction(minutesLeft, windowMinutes) {
  return clamp(1 - minutesLeft / windowMinutes, 0, 1);
}

const RING_COLORS = { move: new Color("#fa114f"), exercise: new Color("#a6ff00"), stand: new Color("#00f0ff") };

function activityRings(activity, settings) {
  if (!activity) return null;
  const b = settings.behavior;
  const ring = (value, goal, color, unit) => ({
    fraction: value == null ? 0 : clamp(value / (goal || 1), 0, 1),
    color,
    label: value == null ? "-" : `${Math.round(value)} ${unit}`,
    has: value != null,
  });
  const rings = [
    ring(activity.activeCalories, activity.moveGoal ?? b.activityMoveGoal ?? 500, RING_COLORS.move, "cal"),
    ring(activity.exerciseMinutes, activity.exerciseGoal ?? b.activityExerciseGoal ?? 30, RING_COLORS.exercise, "min"),
    ring(activity.standHours, activity.standGoal ?? b.activityStandGoal ?? 12, RING_COLORS.stand, "hr"),
  ];
  return rings.some((r) => r.has) ? rings : null;
}

function addRingCluster(container, rings, size, thickness) {
  if (typeof container.addProgress !== "function") return null;
  let host = container, outer = null, diameter = size;
  for (const r of rings) {
    const ring = host.addProgress(r.fraction * 100, {
      style: "circular",
      progressColor: r.color,
      trackColor: new Color(r.color.hex, 0.25),
      thickness,
    });
    ring.size = new Size(diameter, diameter);
    outer = outer ?? ring;
    host = ring;
    diameter -= (thickness + 2) * 2;
  }
  return outer;
}

const RAIN_BLUE = new Color("#5ac8fa");

function rainHasAny(buckets) {
  return (buckets ?? []).some((bucket) => (bucket.precipitation ?? 0) > 0);
}

function addRainChart(container, buckets, k, trackColor) {
  const height = Math.round(14 * k), width = Math.max(4, Math.round(6 * k)), gap = Math.max(2, Math.round(3 * k));
  return addAlignedRow(container, (row) => {
    const chart = row.addStack();
    chart.bottomAlignContent();
    chart.size = new Size(0, height);
    buckets.slice(0, 8).forEach((bucket, i) => {
      if (i > 0) chart.addSpacer(gap);
      const mm = Math.max(0, bucket.precipitation ?? 0);
      const bar = chart.addStack();
      bar.size = new Size(width, mm > 0 ? Math.max(3, Math.round(height * Math.min(1, Math.sqrt(mm / 2.5)))) : 2);
      bar.cornerRadius = width / 2;
      bar.backgroundColor = mm > 0 ? RAIN_BLUE : trackColor;
    });
  });
}

// Today's due (and up to a week overdue) reminders for the large/Duo checklist, soonest first.
async function fetchChecklist(limit) {
  try {
    const now = new Date();
    const start = new Date(now.getFullYear(), now.getMonth(), now.getDate() - 7);
    const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    const due = await Reminder.incompleteDueBetween(start, end);
    // Tomorrow's all-day reminders are due exactly at midnight: not today's.
    return due.filter((r) => r.dueDate && r.dueDate < end).sort((a, b) => a.dueDate - b.dueDate).slice(0, limit);
  } catch (e) {
    console.warn(`Couldn't read reminders for the checklist (${e.message}).`);
    return [];
  }
}

function addChecklistRows(widget, model, settings, style) {
  const lead = model.priority === "reminders" ? model.dueReminders?.[0]?.identifier : null;
  const items = (model.checklist ?? []).filter((r) => r.identifier !== lead);
  if (!items.length) return;
  widget.addSpacer(8);
  for (const reminder of items) {
    const row = addIconTextRow(widget, { glyph: "circle" }, reminder.title, style);
    if (settings.behavior.widgetActionsEnabled !== false && typeof row?.setAction === "function") {
      row.setAction(`Mark ${reminder.title} done`, { id: `reminder-done:${reminder.identifier}` });
    }
  }
}

// The rings with their values beside them, one line each in the ring's colour.
function addRingsRow(container, rings, k, small) {
  return addAlignedRow(container, (row) => {
    addRingCluster(row, rings, Math.round((small ? 34 : 40) * k), Math.max(3, Math.round(4 * k)));
    row.addSpacer(8);
    const legend = row.addStack();
    legend.layoutVertically();
    for (const r of rings) {
      const text = legend.addText(r.label);
      text.font = Font.semiboldSystemFont(Math.round(11 * k));
      text.textColor = r.color;
      text.lineLimit = 1;
    }
  });
}

function ringImage(fraction) {
  const size = 120, width = 11;
  const ctx = new DrawContext();
  ctx.size = new Size(size, size);
  ctx.opaque = false;
  ctx.respectScreenScale = true;
  const inset = width / 2 + 2;
  const radius = size / 2 - inset;
  ctx.setLineWidth(width);
  ctx.setStrokeColor(new Color("#ffffff", 0.25));
  ctx.strokeEllipse(new Rect(inset, inset, size - inset * 2, size - inset * 2));

  const filled = clamp(fraction, 0, 1);
  if (filled > 0) {
    const steps = Math.max(2, Math.ceil(filled * 96));
    const points = [];
    for (let i = 0; i <= steps; i++) {
      const angle = -Math.PI / 2 + (i / steps) * filled * 2 * Math.PI;
      points.push(new Point(size / 2 + radius * Math.cos(angle), size / 2 + radius * Math.sin(angle)));
    }
    const path = new Path();
    path.addLines(points);
    ctx.addPath(path);
    ctx.setStrokeColor(Color.white());
    ctx.strokePath();
  }
  return ctx.getImage();
}

function formatTemperature(weather, settings) {
  if (!weather?.main) return "--°";
  const unitLetter = { imperial: "F", metric: "C" }[settings.weather.units] ?? "";
  return `${Math.round(weather.main.temp)}°${unitLetter}`;
}

function feelsLikeThreshold(settings) {
  return settings.weather.units === "imperial" ? 8 : 4.5;
}

// The text for every temperature pill.
function temperaturePillText(weather, settings, todayHighText) {
  let text = formatTemperature(weather, settings);
  const feels = weather?.main?.feels_like;
  const actual = weather?.main?.temp;
  if (
    settings.behavior.feelsLikeEnabled &&
    Number.isFinite(feels) && Number.isFinite(actual) &&
    Math.abs(feels - actual) >= feelsLikeThreshold(settings)
  ) {
    const unitLetter = { imperial: "F", metric: "C" }[settings.weather.units] ?? "";
    text = `Feels ${Math.round(feels)}°${unitLetter}`;
  }
  return todayHighText ? `${text} ${todayHighText}` : text;
}

function describeWeather(weather) {
  const description = weather?.weather?.[0]?.description;
  if (!description) return "Weather update";
  return description.charAt(0).toUpperCase() + description.slice(1);
}

function shortWeather(weather) {
  const main = weather?.weather?.[0]?.main;
  return { Clouds: "Cloudy", Thunderstorm: "Storms", Mist: "Misty", Fog: "Foggy", Haze: "Hazy", Smoke: "Smoky", Dust: "Dusty", Sand: "Dusty", Ash: "Ash", Squall: "Windy" }[main]
    ?? main ?? describeWeather(weather);
}

function formatDistance(meters, settings) {
  if (settings.weather.units === "imperial") {
    const feet = meters * 3.28084;
    return feet >= 1000 ? `${(feet / 5280).toFixed(1)} mi` : `${Math.round(feet)} ft`;
  }
  return meters >= 1000 ? `${(meters / 1000).toFixed(1)} km` : `${Math.round(meters)} m`;
}

// Extra context that only fits on medium/large layouts.
function formatWeatherDetail(weather, settings) {
  if (!weather?.main) return null;

  const windSpeed = weather.wind?.speed;
  const windUnit = settings.weather.units === "imperial" ? "mph" : "m/s";

  const parts = [];
  if (weather.main.humidity != null) parts.push(`${weather.main.humidity}% humidity`);
  if (windSpeed != null) parts.push(`${Math.round(windSpeed)} ${windUnit} wind`);

  const sunTimes = getSunTimes(weather);
  if (sunTimes) {
    const hoursUntilSunset = (sunTimes.sunset - Date.now()) / 3600000;
    if (hoursUntilSunset > 0 && hoursUntilSunset <= 4) {
      parts.push(`Sunset ${formatClockTime(sunTimes.sunset, settings)}`);
    }
  }
  return parts.length ? parts.join(" · ") : null;
}

function weatherSymbolName(weather) {
  const condition = weather?.weather?.[0];
  if (!condition) return "cloud.slash";

  const { id, icon } = condition;
  const isNight = icon?.endsWith("n");

  if (id >= 200 && id <= 232) return "cloud.bolt.rain.fill";
  if (id >= 300 && id <= 321) return "cloud.drizzle.fill";
  if (id >= 500 && id <= 531) return "cloud.rain.fill";
  if (id >= 600 && id <= 622) return "cloud.snow.fill";
  if (id >= 701 && id <= 781) return "cloud.fog.fill";
  if (id === 800) return isNight ? "moon.stars.fill" : "sun.max.fill";
  if (id === 801) return isNight ? "cloud.moon.fill" : "cloud.sun.fill";
  return "cloud.fill";
}

function batterySymbolName(level) {
  const percent = Math.round(level * 100);
  if (percent <= 10) return "battery.0";
  if (percent <= 35) return "battery.25";
  if (percent <= 65) return "battery.50";
  if (percent <= 90) return "battery.75";
  return "battery.100";
}

// MARK: - Widget UI

const PRIMARY_COLOR = Color.dynamic(Color.black(), Color.white());
const SECONDARY_COLOR = Color.dynamic(new Color("#5f6368"), new Color("#9aa0a6"));

function resolvedPrimaryColor(settings, hasBackgroundImage) {
  if (!hasBackgroundImage) return PRIMARY_COLOR;
  if (settings.behavior.backgroundImageTextColor === "auto") return Color.dynamic(new Color("#1c1c1e"), Color.white());
  return settings.behavior.backgroundImageTextColor === "dark" ? Color.black() : Color.white();
}

let seeThrough = false;
const SEE_THROUGH_TEXT_SHADOW = { shadowColor: new Color("#000000", 0.6), shadowRadius: 3, shadowOffset: new Point(0, 1) };

function resolvedSecondaryColor(settings, hasBackgroundImage) {
  if (!hasBackgroundImage) return SECONDARY_COLOR;
  if (settings.behavior.backgroundImageTextColor === "auto") return Color.dynamic(new Color("#3c3c3c"), seeThrough ? Color.white() : new Color("#d0d0d0"));
  if (seeThrough && settings.behavior.backgroundImageTextColor !== "dark") return Color.white();
  return settings.behavior.backgroundImageTextColor === "dark" ? new Color("#3c3c3c") : new Color("#d0d0d0");
}

const BACKGROUND_TEXT_SHADOW_ON_LIGHT = { shadowColor: new Color("#000000", 0.45), shadowRadius: 2, shadowOffset: new Point(0, 1) };
const BACKGROUND_TEXT_SHADOW_ON_DARK = { shadowColor: new Color("#ffffff", 0.6), shadowRadius: 2, shadowOffset: new Point(0, 1) };

const AUTO_TEXT_SHADOW = { shadowColor: Color.dynamic(new Color("#ffffff", 0.35), new Color("#000000", 0.6)), shadowRadius: 2, shadowOffset: new Point(0, 1) };

function resolvedTextShadow(settings, hasBackgroundImage) {
  if (hasBackgroundImage && settings.behavior.backgroundImageTextColor === "auto") return seeThrough || settings.behavior.backgroundImageTextShadowEnabled ? AUTO_TEXT_SHADOW : null;
  if (hasBackgroundImage && seeThrough && settings.behavior.backgroundImageTextColor !== "dark") return SEE_THROUGH_TEXT_SHADOW;
  if (!hasBackgroundImage || !settings.behavior.backgroundImageTextShadowEnabled) return null;
  return settings.behavior.backgroundImageTextColor === "dark"
    ? BACKGROUND_TEXT_SHADOW_ON_DARK
    : BACKGROUND_TEXT_SHADOW_ON_LIGHT;
}

function applyTextShadow(label, shadow) {
  label.shadowColor = shadow.shadowColor;
  label.shadowRadius = shadow.shadowRadius;
  label.shadowOffset = shadow.shadowOffset;
}

function resolvedPillTextColor(settings, hasBackgroundImage) {
  if (!hasBackgroundImage) return Color.white();
  return settings.behavior.backgroundImagePillTextColor === "dark" ? Color.black() : Color.white();
}

function resolvedPillTextShadow(settings, hasBackgroundImage) {
  if (!hasBackgroundImage || !settings.behavior.backgroundImageTextShadowEnabled) return null;
  return settings.behavior.backgroundImagePillTextColor === "dark"
    ? BACKGROUND_TEXT_SHADOW_ON_DARK
    : BACKGROUND_TEXT_SHADOW_ON_LIGHT;
}

const FAMILY_FONT_SCALE = { small: 0.85, medium: 1, large: 1.15 };
const BASE_PRIMARY_SIZE = 26;
const BASE_SECONDARY_SIZE = 20;
const BASE_TERTIARY_SIZE = 16;

function fontScale(family) {
  return FAMILY_FONT_SCALE[family] ?? FAMILY_FONT_SCALE.medium;
}

function primaryStyle(family) {
  const size = Math.round(BASE_PRIMARY_SIZE * fontScale(family));
  return { color: PRIMARY_COLOR, size, iconSize: size, font: Font.boldSystemFont(size) };
}

function secondaryStyle(family) {
  const size = Math.round(BASE_SECONDARY_SIZE * fontScale(family));
  return { color: SECONDARY_COLOR, size, iconSize: Math.round(size * 0.9), font: Font.systemFont(size) };
}

function tertiaryStyle(family) {
  const size = Math.round(BASE_TERTIARY_SIZE * fontScale(family));
  return { color: SECONDARY_COLOR, size, iconSize: Math.round(size * 0.9), font: Font.systemFont(size) };
}

function scaledStyle(style, factor) {
  const size = Math.round(style.size * factor);
  return { ...style, size, iconSize: Math.round(style.iconSize * factor), font: Font.systemFont(size) };
}

const ICON_LIBRARY = {
  windDownMoon: { glyph: "moon.zzz.fill", emoji: "😴" },
  alarm: { glyph: "alarm.fill", emoji: "⏰" },
  reminder: { glyph: "bolt.fill", emoji: "🔌" },
  error: { glyph: "exclamationmark.triangle.fill", emoji: "⚠️" },
  retry: { glyph: "arrow.clockwise", emoji: "🔄" },
  rain: { glyph: "cloud.rain.fill", emoji: "🌧️" },
  thermometer: { glyph: "thermometer", emoji: "🌡️" },
  highValue: { glyph: "star.circle.fill", emoji: "⭐" },
  calendar: { glyph: "calendar", emoji: "📅" },
  arrival: { glyph: "figure.walk", emoji: "🚶" },
  arrivalLocation: { glyph: "mappin.and.ellipse", emoji: "📍" },
  geofence: { glyph: "mappin.circle.fill", emoji: "📌" },
  wind: { glyph: "wind", emoji: "🌬️" },
  agenda: { glyph: "list.bullet", emoji: "📋" },
  gift: { glyph: "gift.fill", emoji: "🎁" },
  stocks: { glyph: "chart.line.uptrend.xyaxis", emoji: "📈" },
  severeWeather: { glyph: "exclamationmark.triangle.fill", emoji: "🚨" },
  holiday: { glyph: "sparkles", emoji: "🎉" },
  reminderDue: { glyph: "checkmark.circle.fill", emoji: "✅" },
  commute: { glyph: "car.fill", emoji: "🚗" },
  commuteHome: { glyph: "house.fill", emoji: "🏠" },
  conflict: { glyph: "calendar.badge.exclamationmark", emoji: "⚠️" },
  leaveBy: { glyph: "timer", emoji: "🏃" },
  umbrella: { glyph: "umbrella.fill", emoji: "☂️" },
  airQuality: { glyph: "aqi.medium", emoji: "😮‍💨" },
  uv: { glyph: "sun.max.fill", emoji: "🧴" },
  sunset: { glyph: "sunset.fill", emoji: "🌇" },
  tempColder: { glyph: "thermometer.snowflake", emoji: "🥶" },
  tempWarmer: { glyph: "thermometer.sun.fill", emoji: "🥵" },
  tomorrow: { glyph: "calendar.badge.clock", emoji: "🌅" },
  steps: { glyph: "figure.walk.circle.fill", emoji: "👟" },
  sleep: { glyph: "bed.double.fill", emoji: "💤" },
  activity: { glyph: "figure.run.circle.fill", emoji: "🏃" },
  nowPlaying: { glyph: "music.note", emoji: "🎵" },
  customMessage: { glyph: "bell.badge.fill", emoji: "📣" },
};

// Resolves a library key to whichever style the user has chosen.
function icon(settings, key) {
  const entry = ICON_LIBRARY[key];
  return settings.behavior.iconStyle === "emoji" ? { emoji: entry.emoji } : { glyph: entry.glyph };
}

function weatherEmoji(weather) {
  const condition = weather?.weather?.[0];
  if (!condition) return "🌫️";

  const { id, icon: iconCode } = condition;
  const isNight = iconCode?.endsWith("n");

  if (id >= 200 && id <= 232) return "⛈️";
  if (id >= 300 && id <= 321) return "🌦️";
  if (id >= 500 && id <= 531) return "🌧️";
  if (id >= 600 && id <= 622) return "🌨️";
  if (id >= 701 && id <= 781) return "🌫️";
  if (id === 800) return isNight ? "🌙" : "☀️";
  if (id === 801) return isNight ? "☁️" : "🌤️";
  return "☁️";
}

function weatherIcon(settings, weather) {
  if (settings.behavior.iconStyle === "emoji") return { emoji: weatherEmoji(weather) };
  return { glyph: weatherSymbolName(weather) };
}

function batteryIcon(settings, level) {
  if (settings.behavior.iconStyle === "emoji") return { emoji: "🪫" };
  return { glyph: batterySymbolName(level) };
}

function customMessageIcon(settings, message) {
  if (settings.behavior.iconStyle === "emoji") return icon(settings, "customMessage");
  if (message.glyph && SFSymbol.named(message.glyph)) return { glyph: message.glyph };
  return icon(settings, "customMessage");
}

let currentTextAlignment = "center";

const RENDER_BUDGET_MS = 11000;
let renderDeadline = Number.POSITIVE_INFINITY;

function hasRenderBudget(reserveMs = 0) {
  return Date.now() + reserveMs < renderDeadline;
}

let currentPillStyle = "filled";

function addAlignedRow(container, buildContent, url) {
  const outerRow = container.addStack();
  if (url) outerRow.url = url;
  if (currentTextAlignment !== "left") outerRow.addSpacer();

  const row = outerRow.addStack();
  row.centerAlignContent();
  buildContent(row);

  if (currentTextAlignment !== "right") outerRow.addSpacer();
  return outerRow;
}

function addIconCell(row, iconDescriptor, color, iconSize) {
  if (!iconDescriptor) return false;
  if (iconDescriptor.emoji) {
    const emojiCell = row.addText(iconDescriptor.emoji);
    emojiCell.font = Font.systemFont(iconSize);
  } else {
    const symbol = SFSymbol.named(iconDescriptor.glyph);
    symbol.applyFont(Font.systemFont(iconSize));
    const image = row.addImage(symbol.image);
    const isBattery = iconDescriptor.glyph.startsWith("battery.");
    image.imageSize = isBattery ? new Size(iconSize * 1.8, iconSize) : new Size(iconSize, iconSize);
    image.tintColor = iconDescriptor.tint ?? color;
  }
  return true;
}

function addIconTextRow(container, iconDescriptor, text, { color, iconSize, font, shadow }, url) {
  return addAlignedRow(container, (row) => {
    if (addIconCell(row, iconDescriptor, color, iconSize)) row.addSpacer(6);

    const parts = Array.isArray(text) ? text : [text];
    parts.forEach((part, index) => {
      if (index > 0) row.addSpacer(4);
      const label = addTextOrLiveDate(row, part, currentTextAlignment === "left" && index === parts.length - 1);
      label.font = font;
      label.textColor = color;
      label.lineLimit = 1;
      label.minimumScaleFactor = 0.8;
      if (shadow) applyTextShadow(label, shadow);
    });
  }, url);
}

const PILL_COLORS = {
  dateMonth: new Color("#e5484d"),
  frame: new Color("#52525b"),
  temperature: new Color("#f59e0b"),
  countdown: new Color("#3b82f6"),
  battery: new Color("#ef4444"),
  distance: new Color("#10b981"),
  stockUp: new Color("#22c55e"),
  stockDown: new Color("#ef4444"),
  stockFlat: new Color("#6b7280"),
  uv: new Color("#8b5cf6"),
  coldSwing: new Color("#0ea5e9"),
  warmSwing: new Color("#f97316"),
  rainLater: new Color("#0284c7"),
  sunset: new Color("#fb923c"),
  leaveNow: new Color("#ef4444"),
};

const OUTLINED_PILL_BORDER_WIDTH = 3;

// US AQI severity coloring, matching the EPA scale's own bands.
function aqiPillColor(aqi) {
  if (aqi >= 201) return new Color("#8b5cf6"); // very unhealthy+
  if (aqi >= 151) return new Color("#ef4444"); // unhealthy
  return new Color("#f97316"); // unhealthy for sensitive groups
}

function addPillContent(pillStack, text, style, iconDescriptor) {
  const pillTextColor = style.pillTextColor ?? Color.white();

  const label = addTextOrLiveDate(pillStack, text);
  label.font = style.font;
  label.textColor = pillTextColor;
  label.lineLimit = 1;
  label.minimumScaleFactor = 0.8;
  if (style.pillShadow) applyTextShadow(label, style.pillShadow);

  if (iconDescriptor) {
    pillStack.addSpacer(4);
    const iconSize = style.iconSize;
    if (iconDescriptor.emoji) {
      const emojiCell = pillStack.addText(iconDescriptor.emoji);
      emojiCell.font = Font.systemFont(iconSize);
    } else {
      const symbol = SFSymbol.named(iconDescriptor.glyph);
      symbol.applyFont(Font.systemFont(iconSize));
      const image = pillStack.addImage(symbol.image);
      image.imageSize = new Size(iconSize, iconSize);
      image.tintColor = pillTextColor;
    }
  }
}

function addPill(container, text, backgroundColor, style, iconDescriptor, url) {
  const pill = container.addStack();
  if (currentPillStyle === "outlined") {
    pill.borderWidth = OUTLINED_PILL_BORDER_WIDTH;
    pill.borderColor = backgroundColor;
  } else {
    pill.backgroundColor = backgroundColor;
  }
  pill.cornerRadius = style.iconSize;
  pill.setPadding(4, 10, 4, 10);
  pill.centerAlignContent();
  if (url) pill.url = url;
  addPillContent(pill, text, style, iconDescriptor);
}

// A vivid chip inset in a thin, even gray frame (the temperature pill).
function addFramedPill(container, text, color, style, iconDescriptor, url) {
  if (currentPillStyle === "outlined") {
    addPill(container, text, color, style, iconDescriptor, url);
    return;
  }

  const outer = container.addStack();
  outer.backgroundColor = PILL_COLORS.frame;
  outer.cornerRadius = style.iconSize;
  outer.setPadding(3, 3, 3, 3);
  outer.centerAlignContent();
  if (url) outer.url = url;

  const chip = outer.addStack();
  chip.backgroundColor = color;
  chip.cornerRadius = style.iconSize;
  chip.setPadding(4, 10, 4, 10);
  chip.centerAlignContent();
  addPillContent(chip, text, style, iconDescriptor);
}

function addDateBadge(container, month, day, style, url, accent = PILL_COLORS.dateMonth) {
  if (currentPillStyle === "outlined") {
    const outer = container.addStack();
    outer.borderWidth = OUTLINED_PILL_BORDER_WIDTH;
    outer.borderColor = accent;
    outer.cornerRadius = style.iconSize;
    outer.setPadding(4, 10, 4, 10);
    outer.centerAlignContent();
    if (url) outer.url = url;

    addPillContent(outer, month, style);
    outer.addSpacer(6);
    const dayLabel = outer.addText(day);
    dayLabel.font = style.font;
    dayLabel.textColor = style.pillTextColor ?? Color.white();
    dayLabel.lineLimit = 1;
    if (style.pillShadow) applyTextShadow(dayLabel, style.pillShadow);
    return;
  }

  const outer = container.addStack();
  outer.backgroundColor = PILL_COLORS.frame;
  outer.cornerRadius = style.iconSize;
  outer.setPadding(3, 3, 3, 10);
  outer.centerAlignContent();
  if (url) outer.url = url;

  const chip = outer.addStack();
  chip.backgroundColor = accent;
  chip.cornerRadius = style.iconSize;
  chip.setPadding(4, 10, 4, 10);
  chip.centerAlignContent();
  addPillContent(chip, month, style);

  outer.addSpacer(6);
  const dayLabel = outer.addText(day);
  dayLabel.font = style.font;
  dayLabel.textColor = style.pillTextColor ?? Color.white();
  dayLabel.lineLimit = 1;
  if (style.pillShadow) applyTextShadow(dayLabel, style.pillShadow);
}

function addPlainTextSegment(row, text, style, url) {
  const label = addTextOrLiveDate(row, text);
  label.font = style.font;
  label.textColor = style.color;
  label.lineLimit = 1;
  if (style.shadow) applyTextShadow(label, style.shadow);
  if (url) label.url = url;
}

function addMixedRow(widget, segments, style, url) {
  addAlignedRow(widget, (row) => {
    segments.forEach((segment, index) => {
      if (index > 0) row.addSpacer(6);
      if (typeof segment === "string" || isDateLike(segment)) {
        const label = addTextOrLiveDate(row, segment, currentTextAlignment === "left" && index === segments.length - 1);
        label.font = style.font;
        label.textColor = style.color;
        label.lineLimit = 1;
        if (style.shadow) applyTextShadow(label, style.shadow);
      } else if (segment.dateBadge) {
        if (currentPillStyle === "text") {
          addPlainTextSegment(row, `${segment.dateBadge.month} ${segment.dateBadge.day}`, style, segment.url);
        } else {
          addDateBadge(row, segment.dateBadge.month, segment.dateBadge.day, style, segment.url, segment.color);
        }
      } else if (segment.framedPill) {
        if (currentPillStyle === "text") {
          addPlainTextSegment(row, segment.framedPill, style, segment.url);
        } else {
          addFramedPill(row, segment.framedPill, segment.color, style, segment.icon, segment.url);
        }
      } else if (currentPillStyle === "text") {
        addPlainTextSegment(row, segment.pill, style, segment.url);
      } else {
        addPill(row, segment.pill, segment.color, style, segment.icon, segment.url);
      }
    });
  }, url);
}

// MARK: - Wind-Down Mode

function isAllDayCardWindow(settings) {
  const endHour = settings.behavior.allDayCardEndHour;
  if (endHour >= 24) return true;
  if (endHour <= 0) return false;
  return new Date().getHours() < endHour;
}

function isWindDownTime(settings, weather) {
  if (!settings.behavior.windDownEnabled) return false;

  const focusName = readShortcutFocus(settings);
  if (focusName && /sleep|bed|wind.?down/i.test(focusName)) return true;

  const sunset = settings.behavior.windDownUseSunset ? getSunTimes(weather)?.sunset : null;
  const start = sunset ? sunset.getHours() : settings.behavior.windDownStartHour;
  const { windDownEndHour: end } = settings.behavior;
  if (start === end) return false;

  const hour = new Date().getHours();
  return start < end ? hour >= start && hour < end : hour >= start || hour < end;
}

function computeWindDownRefreshDate() {
  const now = new Date();
  return new Date(now.getFullYear(), now.getMonth(), now.getDate(), now.getHours() + 1, 0, 0, 0);
}

function withColor(style, color, shadow, pillTextColor, pillShadow) {
  return {
    ...style,
    color,
    shadow: shadow || null,
    pillTextColor: pillTextColor || Color.white(),
    pillShadow: pillShadow || null,
  };
}

function isWindyTonight(weather, settings) {
  const windSpeed = weather?.wind?.speed;
  if (windSpeed == null) return false;
  const threshold = settings.weather.units === "imperial" ? 20 : 9; // ~20 mph either way
  return windSpeed >= threshold;
}

function windDownWeatherHeadsUp(settings, weather) {
  const condition = weather?.weather?.[0]?.main;
  if (condition === "Thunderstorm") return "Storms tonight";
  if (condition === "Snow") return "Snow tonight";
  if (condition === "Rain" || condition === "Drizzle") return "Rain tonight";
  if (isWindyTonight(weather, settings)) return "Windy tonight";
  return null;
}

// Tonight's actual moon phase, as one of the eight standard phase glyphs.
const SYNODIC_MONTH_DAYS = 29.53058867;
const KNOWN_NEW_MOON_UTC = Date.UTC(2000, 0, 6, 18, 14);
const MOON_PHASE_GLYPHS = [
  "moonphase.new.moon", "moonphase.waxing.crescent", "moonphase.first.quarter", "moonphase.waxing.gibbous",
  "moonphase.full.moon", "moonphase.waning.gibbous", "moonphase.last.quarter", "moonphase.waning.crescent",
];
const MOON_PHASE_EMOJI = ["🌑", "🌒", "🌓", "🌔", "🌕", "🌖", "🌗", "🌘"];

function moonPhaseIcon(settings, date = new Date()) {
  const daysSinceNewMoon = (date.getTime() - KNOWN_NEW_MOON_UTC) / 86400000;
  const phase = ((daysSinceNewMoon % SYNODIC_MONTH_DAYS) + SYNODIC_MONTH_DAYS) % SYNODIC_MONTH_DAYS;
  const index = Math.round((phase / SYNODIC_MONTH_DAYS) * 8) % 8;

  if (settings.behavior.iconStyle === "emoji") return { emoji: MOON_PHASE_EMOJI[index] };
  const glyph = MOON_PHASE_GLYPHS[index];
  return SFSymbol.named(glyph) ? { glyph } : { glyph: "moon.stars.fill" };
}

function windDownIsAfterMidnight(settings, date = new Date()) {
  return date.getHours() < settings.behavior.windDownEndHour;
}

async function fetchTomorrowFirstEvent(settings) {
  if (!settings.behavior.windDownTomorrowEnabled) return null;

  const now = new Date();
  const afterMidnight = windDownIsAfterMidnight(settings, now);

  if (!afterMidnight && settings.behavior.sameDayEventsOnly) return null;

  const dayOffset = afterMidnight ? 0 : 1;

  try {
    const dayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset, 0, 0, 0, 0);
    const dayEnd = new Date(now.getFullYear(), now.getMonth(), now.getDate() + dayOffset + 1, 0, 0, 0, 0);
    const calendars = await resolveSelectedCalendars(settings.behavior.calendarIds);
    const events = calendars
      ? await CalendarEvent.between(dayStart, dayEnd, calendars)
      : await CalendarEvent.between(dayStart, dayEnd);
    const timed = events
      .filter((event) => !event.isAllDay && event.startDate.getTime() > now.getTime())
      .sort((a, b) => a.startDate - b.startDate);
    return timed[0] ?? null;
  } catch (e) {
    console.warn(`Couldn't read the waking day's events (${e.message}); skipping the preview.`);
    return null;
  }
}

async function renderWindDownWidget(settings, family, weather) {
  const widget = new ListWidget();
  const variant = selectedBackgroundVariant(settings, weather);
  const backgroundImage = variant ? loadBackgroundImage(variant, settings) : null;
  if (backgroundImage) {
    widget.backgroundImage = backgroundImage;
  } else {
    const gradient = new LinearGradient();
    gradient.colors = [new Color("#161d34"), Color.black()];
    gradient.locations = [0, 1];
    gradient.startPoint = new Point(0, 0);
    gradient.endPoint = new Point(0, 1);
    widget.backgroundGradient = gradient;
  }
  const windDownShadow = resolvedTextShadow(settings, Boolean(backgroundImage));
  widget.setPadding(14, 14, 14, 14);

  const ACCENT = new Color("#a5b4fc"); // soft lavender
  const MUTED = new Color("#9aa0a6");

  const batteryPercent = Math.round(Device.batteryLevel() * 100);
  const isChargeWarning =
    settings.behavior.windDownChargeReminderEnabled &&
    !Device.isCharging() &&
    Device.batteryLevel() >= 0 &&
    batteryPercent <= settings.behavior.windDownChargeThresholdPercent;
  const weatherHeadsUp = windDownWeatherHeadsUp(settings, weather);
  const tomorrowEvent = await fetchTomorrowFirstEvent(settings);
  const tomorrowText = tomorrowEvent
    ? `${tomorrowEvent.title} · ${formatClockTime(tomorrowEvent.startDate, settings)}`
    : null;

  const hasWarning = isChargeWarning || Boolean(weatherHeadsUp);

  const tapEnabled = settings.behavior.tapToOpenEnabled;
  const weatherURL = tapEnabled ? "weather://" : null;
  const primaryUrl = !tapEnabled
    ? null
    : settings.behavior.windDownShortcutName
    ? shortcutURL(settings.behavior.windDownShortcutName)
    : "weather://";
  const tomorrowUrl = tapEnabled && tomorrowEvent ? calendarURL(tomorrowEvent.startDate) : null;
  const secondLineUrl = isChargeWarning ? null : weatherHeadsUp ? weatherURL : tomorrowUrl;

  if (family === "small") {
    widget.addSpacer();
    addMixedRow(widget, ["Wind Down"], withColor(scaledStyle(primaryStyle(family), 0.75), ACCENT, windDownShadow), primaryUrl);
    widget.addSpacer(4);
    const shortSecondLine = isChargeWarning
      ? `Charge: ${batteryPercent}%`
      : weatherHeadsUp ?? (tomorrowEvent ? tomorrowEvent.title : settings.behavior.windDownMessage);
    addMixedRow(widget, [shortSecondLine], withColor(secondaryStyle(family), MUTED, windDownShadow), secondLineUrl);
    widget.addSpacer();
    widget.refreshAfterDate = computeWindDownRefreshDate();
    return widget;
  }

  const windDownIcon = weather
    ? weatherIcon(settings, weather)
    : settings.behavior.windDownMoonPhaseEnabled
    ? moonPhaseIcon(settings)
    : icon(settings, "windDownMoon");

  widget.addSpacer();
  addIconTextRow(widget, windDownIcon, "Wind Down", withColor(primaryStyle(family), ACCENT, windDownShadow), primaryUrl);
  widget.addSpacer(4);

  if (isChargeWarning) {
    addMixedRow(widget, [{ pill: `${batteryPercent}%`, color: PILL_COLORS.battery }, "charge tonight"], withColor(secondaryStyle(family), MUTED, windDownShadow));
  } else {
    const secondLine = weatherHeadsUp ?? tomorrowText ?? settings.behavior.windDownMessage;
    const secondLineIcon = weatherHeadsUp
      ? icon(settings, "windDownMoon")
      : tomorrowText
      ? icon(settings, "tomorrow")
      : icon(settings, "reminder");
    addIconTextRow(widget, secondLineIcon, secondLine, withColor(secondaryStyle(family), MUTED, windDownShadow), secondLineUrl);
  }

  if (hasWarning && tomorrowText) {
    widget.addSpacer(4);
    addIconTextRow(widget, icon(settings, "tomorrow"), tomorrowText, withColor(tertiaryStyle(family), MUTED, windDownShadow), tomorrowUrl);
  }

  const alarmTime = readShortcutAlarm(settings);
  if (alarmTime) {
    widget.addSpacer(4);
    addIconTextRow(widget, icon(settings, "alarm"), `Alarm · ${formatClockTime(alarmTime, settings)}`, withColor(tertiaryStyle(family), MUTED, windDownShadow));
  }
  widget.addSpacer();

  widget.refreshAfterDate = computeWindDownRefreshDate();
  return widget;
}

function setupWidget(family) {
  const widget = new ListWidget();
  const words = widget.addText(family === "accessoryCircular" ? "Set up" : "Tap to set up Live Context");
  words.font = Font.mediumSystemFont(family === "accessoryCircular" ? 12 : 15);
  words.minimumScaleFactor = 0.7;
  widget.url = URLScheme.forRunningScript();
  widget.refreshAfterDate = new Date(Date.now() + 5 * 60000);
  return widget;
}

async function createWidget(settings, family = "small") {
  if (config.runsInWidget && isFirstRun()) return setupWidget(family);
  if (family === "extraLarge") family = "large";
  currentDuoLayout = family === "extraLargePortrait";
  if (currentDuoLayout) family = "large";
  currentTextAlignment = settings.behavior.textAlignment ?? "center";
  currentPillStyle = settings.behavior.pillStyle ?? "filled";
  renderDeadline = Date.now() + RENDER_BUDGET_MS;

  try {
    if (!settings.weather.cityId || !hasApiKey(settings)) fetchWeatherExtras(settings, getLocation("weather"));
    if (settings.location.geofenceEnabled) getLocation("precise");
    const weather = await fetchWeather(settings);

    if (String(family).startsWith("accessory")) {
      if (isWindDownTime(settings, weather)) {
        const lines = await windDownAccessoryLines(settings, weather, family);
        const widget = renderAccessoryWidget(lines, family, settings);
        widget.refreshAfterDate = computeWindDownRefreshDate();
        return widget;
      }
      const fullModel = await buildWidgetModel(settings, weather, true, accessoryExcludedPriorities(settings, family), true);
      if (isCircle(family)) {
        fullModel.checklist = await fetchChecklist(99);
      }
      const model = accessoryCard(fullModel, settings, family);
      const lines = model.priority === "quiet-line" ? quietLine(model, settings) : accessoryLines(model, settings);
      const widget = renderAccessoryWidget(lines, family, settings);
      widget.refreshAfterDate = new Date(Math.min(computeRefreshDate(model, settings).getTime(), isCircle(family) ? nextCircleChange(weather) : Infinity));
      return widget;
    }

    if (settings.behavior.layout === "minimal") {
      const near = { ...settings, behavior: { ...settings.behavior, eventLookaheadHours: Math.min(settings.behavior.eventLookaheadHours, MINIMAL_EVENT_MINUTES / 60), reminderLeadHours: Math.min(settings.behavior.reminderLeadHours, 1) } };
      const model = await buildWidgetModel(near, weather, false, MINIMAL_SKIPS);
      const widget = renderWidget(model, near, family);
      // Wake up as the next event comes into range, not a whole refresh later.
      const wake = (model.todaySchedule ?? []).map((event) => event.startDate - MINIMAL_EVENT_MINUTES * 60000).filter((time) => time > Date.now());
      widget.refreshAfterDate = new Date(Math.min(widget.refreshAfterDate.getTime(), ...wake));
      return widget;
    }

    if (isWindDownTime(settings, weather)) {
      return await renderWindDownWidget(settings, family, weather);
    }

    const collectSecondary = settings.behavior.multiCardEnabled && family !== "small";
    const model = await buildWidgetModel(settings, weather, collectSecondary);
    if (family === "large" && settings.behavior.reminderChecklistEnabled !== false) {
      model.checklist = await fetchChecklist(currentDuoLayout ? 5 : 3);
    }
    return renderWidget(model, settings, family);
  } catch (e) {
    console.error(`Widget failed to build: ${e}`);
    // Scriptable 1.8 keeps a widget's last good content when an update fails.
    const lastGood = getCacheEntry(LAST_GOOD_RENDER_KEY, null)?.data;
    if (config.runsInWidget && Number.isFinite(lastGood) && Date.now() - lastGood < 2 * 3600000) {
      flushCache();
      throw e;
    }
    renderFailed = true;
    return renderErrorWidget(settings, family);
  } finally {
    flushCache();
  }
}

// MARK: - Lock Screen (Accessory) Widgets

const CIRCLE_CARDS = new Set(["battery", "sunset", "uv", "air-quality", "steps", "sleep", "activity", "stocks"]);
const isCircle = (family) => family === "accessoryCircular";

function circleSlot(settings) {
  return Math.max(1, Math.min(4, Number(settings.behavior.lockSlot) || 1));
}

function accessoryExcludedPriorities(settings, family) {
  const excluded = new Set(DEFAULT_PRIORITY_ORDER.filter((key) => CIRCLE_CARDS.has(key) !== isCircle(family)));
  excluded.add("uv");   // Home Screen only
  if (settings.behavior.lockScreenShowsWeather) excluded.add("weather");
  return excluded;
}

function accessoryCard(model, settings, family) {
  if (model.isPinned) return model;
  if (!isCircle(family)) return model.priority === "default" ? { ...model, priority: "quiet-line" } : model;

  const { weather, events } = model;
  const all = [model, ...(model.secondaryCards ?? [])].filter((card) => CIRCLE_CARDS.has(card.priority));
  const ambient = (card) => card.priority === "steps" || card.priority === "activity";
  // Alerts first (low battery, bad air, sunset coming up), then this part of the day's own numbers.
  const cards = [...all.filter((card) => !ambient(card)), ...circleFacts(model, settings, all.filter(ambient))];
  cards.push({ priority: "battery", weather, events, battery: { level: Math.max(0, Device.batteryLevel()) } });   // offline: always known
  return cards[Math.min(circleSlot(settings), cards.length) - 1];
}

// What the circle shows when nothing is urgent: a different number for each part of the day.
const CIRCLE_PARTS = [5, 8, 10, 12, 15, 19, 21];

function circleFacts(model, settings, ambient, now = new Date()) {
  const { weather, events, forecast } = model;
  const hour = now.getHours(), sun = getSunTimes(weather);
  const fact = (glyph, value, unit, title) => ({ priority: "fact", weather, events, lines: { glyph, title, subtitle: null, compact: { glyph, value: String(value), unit } } });
  const current = weather ? Math.round(weather.main.temp) : null;
  const degrees = (temp, glyph, unit, title) => (Number.isFinite(temp) && Math.round(temp) !== current ? fact(glyph, `${Math.round(temp)}\u00b0`, unit, title) : null);

  const due = (model.checklist ?? []).length;
  const rain = Math.max(0, ...(forecast?.hourlyRainChance ?? []).map((entry) => entry.chance));
  const at7 = (forecast?.hourlyTemp ?? []).find((entry) => new Date(entry.time).getHours() === 19 && entry.time > now);
  const swing = forecast ? Math.abs(forecast.tomorrowHigh - forecast.todayHigh) >= settings.behavior.tempSwingThresholdDegrees : false;
  const facts = {
    high: degrees(forecast?.todayHigh, "thermometer.high", "HIGH", "Today's high"),
    rain: rain >= 20 ? fact("umbrella.fill", `${rain}%`, "RAIN", "Chance of rain") : null,
    low: degrees(Math.min(...(forecast?.nextHours ?? []).map((entry) => entry.temp)), "thermometer.low", "LOW", "Overnight low"),
    charge: !Device.isCharging() && Device.batteryLevel() >= 0 && Device.batteryLevel() <= 0.5
      ? { priority: "battery", weather, events, battery: { level: Device.batteryLevel() } } : null,
    due: due ? fact("checklist", due, "DUE", "Reminders due") : null,
    steps: ambient[0] ?? null,
    tonight: degrees(at7?.temp, "moon.fill", at7 && formatClockTime(new Date(at7.time), settings).replace(/:00(?=\s?[AP]M)/i, ""), "This evening"),
    tomorrow: swing ? null : degrees(forecast?.tomorrowHigh, "thermometer.medium", "TMRW", "Tomorrow's high"),
    shift: model.upcomingShift ? { priority: "work-shift", shift: model.upcomingShift, weather, events } : null,
    sunrise: sun ? { priority: "default", weather, events, alternate: true } : null,
  };
  const order = hour < 5 ? ["sunrise"]
    : hour < 8 ? ["high", "rain", "due"]
    : hour < 10 ? ["rain", "due", "high"]
    : hour < 12 ? ["due", "rain", "high"]
    : hour < 15 ? ["due", "rain", "shift", "tonight"]
    : hour < 19 && !(sun && now >= sun.sunset) ? ["tonight", "due", "steps"]
    : hour < 19 ? ["tomorrow", "low", "due"]
    : hour < 21 ? ["shift", "low", "sunrise"]
    : ["charge", "sunrise", "shift"];
  return order.map((key) => facts[key]).filter(Boolean);
}

function nextCircleChange(weather, now = new Date()) {
  const sunset = getSunTimes(weather)?.sunset;
  const times = CIRCLE_PARTS.map((hour) => new Date(now.getFullYear(), now.getMonth(), now.getDate(), hour).getTime());
  if (sunset) times.push(sunset.getTime() + 60000);
  return Math.min(...times.filter((time) => time > now.getTime()), Infinity);
}

// The line above the time when no card applies: the holiday, a later event, then the weather.
function quietLine(model, settings) {
  const holiday = todaysHoliday(settings);
  if (holiday) {
    const lines = accessoryLines({ priority: "holiday", holiday }, settings);
    if (isAllDayCardWindow(settings) || !model.weather || settings.behavior.lockScreenShowsWeather) return lines;
    const words = `${formatTemperature(model.weather, settings)} ${shortWeather(model.weather)}`;
    return { ...lines, title: words, subtitle: null, inline: `${holidayLook(holiday).emoji} ${words}` };
  }
  const next = model.events?.[0];
  if (next) {
    const time = formatClockTime(next.startDate, settings).replace(/:00(?=\s?[AP]M)/i, "");
    return { glyph: "calendar", title: next.title, subtitle: time, inline: `${time} \u00b7 ${clipWords(next.title, INLINE_MAX_WIDTH - inlineWidth(`${time} \u00b7 `))}` };
  }
  if (model.weather && !settings.behavior.lockScreenShowsWeather) return accessoryLines({ ...model, priority: "default" }, settings);
  const hour = new Date().getHours(), when = hour < 5 || hour >= 17 ? "tonight" : "today";
  return { glyph: "calendar", title: `Nothing on ${when}`, subtitle: null, inline: `Nothing on ${when}` };
}

async function windDownAccessoryLines(settings, weather, family) {
  const line = [], circle = [];

  const batteryPercent = Math.round(Device.batteryLevel() * 100);
  const isChargeWarning =
    settings.behavior.windDownChargeReminderEnabled &&
    !Device.isCharging() &&
    Device.batteryLevel() >= 0 &&
    batteryPercent <= settings.behavior.windDownChargeThresholdPercent;
  if (isChargeWarning) {
    const batteryGlyph = batterySymbolName(Device.batteryLevel());
    circle.push({
      glyph: batteryGlyph,
      title: `Charge · ${batteryPercent}%`,
      subtitle: "Before bed",
      compact: { glyph: batteryGlyph, value: `${batteryPercent}%` },
    });
  }

  const weatherHeadsUp = windDownWeatherHeadsUp(settings, weather);
  if (weatherHeadsUp) {
    const weatherGlyph = weatherSymbolName(weather);
    line.push({
      glyph: weatherGlyph,
      title: weatherHeadsUp,
      subtitle: null,
      compact: { glyph: weatherGlyph, value: weatherHeadsUp.split(" ")[0] },
    });
  }

  const shift = await fetchUpcomingShift(settings);
  const tomorrowEvent = await fetchTomorrowFirstEvent(settings);
  if (tomorrowEvent && !isSameEvent(tomorrowEvent, shift)) {
    line.push({
      glyph: "calendar",
      title: tomorrowEvent.title,
      subtitle: `${windDownIsAfterMidnight(settings) ? "Later today" : "Tomorrow"} · ${formatClockTime(tomorrowEvent.startDate, settings)}`,
      inline: `${formatClockTime(tomorrowEvent.startDate, settings)} ${clipInline(tomorrowEvent.title, INLINE_MAX_WIDTH - inlineWidth(`${formatClockTime(tomorrowEvent.startDate, settings)} `))}`,
      compact: { glyph: "calendar", value: "Tmrw" },
    });
  }

  const alarmTime = readShortcutAlarm(settings);
  if (alarmTime) {
    line.push({
      glyph: "alarm.fill",
      title: `Alarm · ${formatClockTime(alarmTime, settings)}`,
      subtitle: null,
      compact: { glyph: "alarm.fill", value: formatClockTime(alarmTime, settings).replace(/\s+/g, "") },
    });
  }

  const [forecast] = await fetchWeatherExtras(settings, weather?.coord ?? null);
  if (forecast?.tomorrowHigh != null) {
    const high = Math.round(forecast.tomorrowHigh);
    line.push({
      glyph: "thermometer.sun.fill",
      title: `Tomorrow · ${high}°`,
      subtitle: "Forecast high",
      inline: `Tomorrow ${high}°`,
      compact: { glyph: "thermometer.sun.fill", value: `${high}°` },
    });
  }

  const stepsToday = readShortcutSteps(settings);
  if (stepsToday != null) {
    circle.push({
      glyph: "figure.walk.circle.fill",
      title: `${stepsToday.toLocaleString()} steps`,
      subtitle: "Today",
      inline: `${stepsToday.toLocaleString()} steps today`,
      compact: { glyph: "figure.walk.circle.fill", value: compactNumber(stepsToday) },
    });
  }

  const sleepHours = readShortcutSleep(settings);
  if (sleepHours != null) {
    const hours = Math.floor(sleepHours);
    const minutes = Math.round((sleepHours - hours) * 60);
    const duration = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
    circle.push({
      glyph: "bed.double.fill",
      title: `${duration} sleep`,
      subtitle: "Last night",
      compact: { glyph: "bed.double.fill", value: minutes > 0 ? `${hours}h${minutes}` : `${hours}h` },
    });
  }

  if (shift) circle.splice(isChargeWarning ? 1 : 0, 0, workBadgeLines(shift, settings, windDownIsAfterMidnight(settings) ? "Later today" : "Tomorrow"));
  const moonGlyph = moonPhaseIcon(settings).glyph ?? "moon.stars.fill";
  circle.push({ glyph: moonGlyph, title: "Wind Down", subtitle: null, compact: { glyph: moonGlyph, value: "Zzz" } });
  line.push({ glyph: "bed.double.fill", title: "Good night", subtitle: settings.behavior.windDownMessage, inline: "Good night" });

  return isCircle(family) ? circle[Math.min(circleSlot(settings), circle.length) - 1] : line[0];
}

const INLINE_MAX_WIDTH = 18;

function inlineWidth(text) {
  let width = 0;
  for (const ch of text) {
    width += /[ijl.,:;'!·| ]/.test(ch) ? 0.5
      : /[frt°]/.test(ch) ? 0.75
      : /[mwMW%…]/.test(ch) ? 1.7
      : /[A-Z0-9~&]/.test(ch) ? 1.25
      : /[^\u0000-\u024F]/.test(ch) ? 1.9 // emoji, ♪, CJK
      : 1.08;
  }
  return width;
}

function clipInline(text, room = INLINE_MAX_WIDTH) {
  if (inlineWidth(text) <= room) return text;
  let cut = text;
  while (cut && inlineWidth(cut) + 1.7 > room) cut = cut.slice(0, -1);
  return `${cut.trimEnd()}…`;
}

// Whole words only, for titles beside a time: "Lunch with Alex" → "Lunch".
function clipWords(text, room = INLINE_MAX_WIDTH) {
  if (inlineWidth(text) <= room) return text;
  const words = String(text).split(/\s+/);
  while (words.length > 1) {
    words.pop();
    const cut = words.join(" ").replace(/(\s+(with|and|at|for|the|to|of|in|on|a))+$/i, "").replace(/[\s,:;\u2013\u2014-]+$/, "");   // no dangling "Lunch with"
    if (inlineWidth(cut) <= room) return cut;
  }
  return clipInline(text, room);
}

function inlineText(lines) {
  const candidates = [
    lines.inline,
    lines.subtitle ? `${lines.title} · ${lines.subtitle}` : null,
    lines.title,
  ].filter(Boolean);

  for (const candidate of candidates) {
    if (inlineWidth(candidate) <= INLINE_MAX_WIDTH) return candidate;
  }
  return clipWords(candidates.reduce((best, c) => (inlineWidth(c) < inlineWidth(best) ? c : best), candidates[0] ?? ""));   // whole words, not "Scattered cl…"
}

function compactNumber(value) {
  if (value >= 10000) return `${Math.round(value / 1000)}k`;
  if (value >= 1000) return `${(value / 1000).toFixed(1)}k`;
  return String(Math.round(value));
}

// Each state's Lock Screen forms.
function accessoryLines(model, settings) {
  const weather = model.weather;
  const temp = weather ? formatTemperature(weather, settings) : null;
  const compactTemp = weather ? `${Math.round(weather.main.temp)}°` : null;

  switch (model.priority) {
    case "fact":
      return model.lines;
    case "work-shift":
      return workBadgeLines(model.shift, settings, windDownIsAfterMidnight(settings) ? "Later today" : "Tomorrow");
    case "severe-weather":
      return { glyph: "exclamationmark.triangle.fill", title: model.alert.event ?? "Severe Weather", subtitle: formatAlertUntil(model.alert, settings), inline: model.alert.event ?? "Severe Weather", compact: { glyph: "exclamationmark.triangle.fill", value: "Alert" } };
    case "leave-by": {
      if (model.minutesUntilLeave <= 0) {
        return { glyph: "timer", title: "Leave now", subtitle: model.event.title, inline: `Leave now · ${model.event.title}`, compact: { glyph: "timer", value: "Now" }, gauge: { fraction: 1, label: "Now" } };
      }
      const leaveAt = minutesFromNow(model.minutesUntilLeave);
      return {
        glyph: "timer",
        title: `Leave for ${model.event.title}`,
        until: leaveAt,
        subtitle: `${model.travelEstimate.minutes} min drive`,
        inline: `Leave by ${formatClockTime(leaveAt, settings)}`,
        compact: { glyph: "timer", value: `${model.minutesUntilLeave}m` },
        gauge: { fraction: approachFraction(model.minutesUntilLeave, settings.behavior.leaveByLeadMinutes) },
      };
    }
    case "high-value-event":
    case "event": {
      const glyph = model.priority === "high-value-event" ? "star.circle.fill" : "calendar";
      const start = model.event.startDate;
      const clock = formatClockTime(start, settings);
      const shortClock = clock.replace(/:00(?=\s?[AP]M)/i, "");
      const name = clipWords(model.event.title, INLINE_MAX_WIDTH - inlineWidth(`${shortClock} · `));
      const next = (model.events ?? []).find((e) => e.startDate > start && e.identifier !== model.event.identifier);
      return {
        glyph,
        title: model.event.title,
        until: start,
        subtitle: next ? `Then ${next.title} ${formatClockTime(next.startDate, settings)}` : model.event.location || null,
        inline: `${shortClock} · ${name}`,
        compact: { glyph, value: formatCountdownValue(start).replace(/\s+/g, "") },
        gauge: { fraction: approachFraction((start - Date.now()) / 60000, 180) },
      };
    }
    case "event-arrival":
      return { glyph: "figure.walk", title: `Welcome to ${model.event.title}!`, subtitle: model.event.location, inline: `At ${model.event.title}`, compact: { glyph: "figure.walk", value: "Here" } };
    case "rain-incoming":
      return {
        glyph: "cloud.rain.fill",
        title: "Rain coming",
        until: minutesFromNow(model.minutesUntilRain),
        subtitle: temp,
        inline: `Rain ~${formatClockTime(minutesFromNow(model.minutesUntilRain), settings)}`,
        compact: { glyph: "cloud.rain.fill", value: `${model.minutesUntilRain}m` },
        gauge: { fraction: approachFraction(model.minutesUntilRain, settings.behavior.rainNowcastLookaheadMinutes) },
      };
    case "custom-message": {
      const glyph = model.message.glyph && SFSymbol.named(model.message.glyph) ? model.message.glyph : "bell.badge.fill";
      return { glyph, title: model.message.title, subtitle: model.message.subtitle, inline: model.message.title, compact: { glyph, value: "New" } };
    }
    case "commute":
      return { glyph: "car.fill", title: `Commute ~${model.commute.minutes} min`, subtitle: formatDistance(model.commute.distanceMeters, settings), compact: { glyph: "car.fill", value: `${model.commute.minutes}m` } };
    case "commute-home":
      return { glyph: "house.fill", title: `Home in ~${model.commute.minutes} min`, subtitle: formatDistance(model.commute.distanceMeters, settings), inline: `Home ~${model.commute.minutes} min`, compact: { glyph: "house.fill", value: `${model.commute.minutes}m` } };
    case "event-weather": {
      const { event, kind, chance, temp: degrees } = model.eventWeather;
      const glyph = kind === "rain" ? "umbrella.fill" : "thermometer.sun.fill";
      const what = kind === "rain" ? `Rain ${chance}%` : `${degrees}°`;
      return {
        glyph,
        title: kind === "rain" ? `Rain likely for ${event.title}` : `Hot for ${event.title}`,
        subtitle: `${what} at ${formatClockTime(event.startDate, settings)}`,
        inline: `${what} · ${event.title}`,
        compact: { glyph, value: kind === "rain" ? `${chance}%` : `${degrees}°` },
        gauge: kind === "rain" ? { fraction: chance / 100, label: `${chance}%` } : undefined,
      };
    }
    case "conflict": {
      const when = formatClockTime(model.conflict.at, settings);
      return {
        glyph: "calendar.badge.exclamationmark",
        title: `Double-booked ${when}`,
        subtitle: `${model.conflict.first.title} · ${model.conflict.second.title}`,
        inline: `Clash ${when}: ${clipInline(model.conflict.second.title, INLINE_MAX_WIDTH - inlineWidth(`Clash ${when}: `))}`,
        compact: { glyph: "calendar.badge.exclamationmark", value: when.replace(/\s+/g, "") },
      };
    }
    case "geofence":
      return { glyph: "mappin.circle.fill", title: `At ${model.geofence.label}`, subtitle: `Since ${formatClockTime(new Date(model.geofence.arrivedAt), settings)}`, compact: { glyph: "mappin.circle.fill", value: model.geofence.label.replace(/^the /, "") } };
    case "battery":
      return { glyph: batterySymbolName(model.battery.level), title: `Battery ${Math.round(model.battery.level * 100)}%`, subtitle: "Charge soon", compact: { glyph: batterySymbolName(model.battery.level), value: `${Math.round(model.battery.level * 100)}%` }, gauge: { fraction: model.battery.level, label: `${Math.round(model.battery.level * 100)}%` } };
    case "weather":
      return { glyph: weatherSymbolName(model.weather), title: describeWeather(model.weather), subtitle: temp, inline: `${shortWeather(model.weather)} now`, compact: { glyph: weatherSymbolName(model.weather), value: compactTemp } };
    case "sunset":
      return {
        glyph: "sunset.fill",
        title: "Sunset",
        until: getSunTimes(model.weather)?.sunset ?? minutesFromNow(model.sunsetMinutes),
        subtitle: describeSunset(model.sunsetMinutes, model.weather, settings),
        inline: `Sunset ${formatClockTime(getSunTimes(model.weather)?.sunset ?? minutesFromNow(model.sunsetMinutes), settings)}`,
        compact: { glyph: "sunset.fill", value: `${model.sunsetMinutes}m` },
        gauge: { fraction: approachFraction(model.sunsetMinutes, settings.behavior.sunsetLeadMinutes) },
      };
    case "rain-later": {
      const when = formatClockTime(new Date(model.rainLater.time), settings);
      return { glyph: "umbrella.fill", title: `Rain ${model.rainLater.chance}%`, subtitle: `Around ${when}`, inline: `Rain ${model.rainLater.chance}% ~${when}`, compact: { glyph: "umbrella.fill", value: `${model.rainLater.chance}%` } };
    }
    case "air-quality":
      return { glyph: "aqi.medium", title: `AQI ${model.aqi}`, subtitle: "Poor air quality", compact: { glyph: "aqi.medium", value: String(model.aqi) }, gauge: { fraction: model.aqi / 300, label: String(model.aqi) } };
    case "uv":
      return {
        glyph: "sun.max.fill",
        title: `UV ${model.uvIndex} now`,
        subtitle: describeUvTrend(model.uvIndex, model.uvPeak, settings),
        inline: `UV ${model.uvIndex} now`,
        compact: { glyph: "sun.max.fill", value: `UV${model.uvIndex}` },
        gauge: { fraction: model.uvIndex / 11, label: String(model.uvIndex) },
      };
    case "holiday":
      return {
        glyph: holidayLook(model.holiday).glyph, title: holidayWords(model.holiday), subtitle: temp,
        inline: `${holidayLook(model.holiday).emoji} ${holidayWords(model.holiday)}`, inlineGlyph: false,
        compact: { glyph: holidayLook(model.holiday).glyph, value: "Today" },
      };
    case "birthdays":
      return {
        glyph: "gift.fill",
        title: model.contactBirthdays.length === 1 ? "Birthday Today" : `${model.contactBirthdays.length} Birthdays Today`,
        subtitle: model.contactBirthdays.join(", "),
        inline: model.contactBirthdays.length === 1
          ? [model.contactBirthdays[0], model.contactBirthdays[0].split(" ")[0]].map((name) => `${name}'s birthday`).find((line) => inlineWidth(line) <= INLINE_MAX_WIDTH)
          : `${model.contactBirthdays.length} birthdays today`,
        compact: { glyph: "gift.fill", value: String(model.contactBirthdays.length) },
      };
    case "reminders":
      return {
        glyph: "checkmark.circle.fill",
        title: model.dueReminders.length === 1 ? "1 Reminder Due" : `${model.dueReminders.length} Reminders Due`,
        subtitle: model.dueReminders[0].title,
        inline: model.dueReminders.length === 1 ? `Due: ${clipInline(model.dueReminders[0].title, INLINE_MAX_WIDTH - inlineWidth("Due: "))}` : `${model.dueReminders.length} reminders due`,
        compact: { glyph: "checkmark.circle.fill", value: String(model.dueReminders.length) },
      };
    case "steps": {
      const streak = statStreakDays("steps");
      return { glyph: "figure.walk.circle.fill", title: `${model.steps.toLocaleString()} steps`, subtitle: streak >= 2 ? `${streak}-day streak` : "Today", compact: { glyph: "figure.walk.circle.fill", value: compactNumber(model.steps) } };
    }
    case "sleep": {
      const hours = Math.floor(model.hours);
      const minutes = Math.round((model.hours - hours) * 60);
      return { glyph: "bed.double.fill", title: minutes > 0 ? `${hours}h ${minutes}m sleep` : `${hours}h sleep`, subtitle: "Last night", compact: { glyph: "bed.double.fill", value: minutes > 0 ? `${hours}h${minutes}` : `${hours}h` } };
    }
    case "activity": {
      const parts = [];
      if (model.activity.exerciseMinutes != null) parts.push(`${Math.round(model.activity.exerciseMinutes)}m exercise`);
      if (model.activity.activeCalories != null) parts.push(`${Math.round(model.activity.activeCalories)} cal`);
      if (model.activity.standHours != null) parts.push(`${Math.round(model.activity.standHours)}h stand`);
      const compactValue = model.activity.exerciseMinutes != null
        ? `${Math.round(model.activity.exerciseMinutes)}m`
        : model.activity.activeCalories != null
        ? String(Math.round(model.activity.activeCalories))
        : `${Math.round(model.activity.standHours)}h`;
      return { glyph: "figure.run.circle.fill", title: "Activity", subtitle: parts.join(" · "), inline: parts[0] ? `${parts[0]} today` : "Activity", compact: { glyph: "figure.run.circle.fill", value: compactValue }, rings: activityRings(model.activity, settings) };
    }
    case "stocks": {
      const first = model.stockQuotes[0];
      const changePct = ((first.price - first.previousClose) / first.previousClose) * 100;
      const arrow = changePct > 0.005 ? "▲" : changePct < -0.005 ? "▼" : "=";
      return { glyph: "chart.line.uptrend.xyaxis", title: "Markets Closed", subtitle: model.stockQuotes.map((quote) => formatStockQuote(quote)).join("  "), inline: formatStockQuote(first), compact: { glyph: "chart.line.uptrend.xyaxis", value: `${arrow}${Math.abs(changePct).toFixed(1)}%` } };
    }
    case "temp-swing":
      return {
        glyph: model.tempSwing.delta < 0 ? "thermometer.snowflake" : "thermometer.sun.fill",
        title: model.tempSwing.delta < 0 ? "Colder Tomorrow" : "Warmer Tomorrow",
        subtitle: `High ${Math.round(model.tempSwing.tomorrowHigh)}° (today ${Math.round(model.tempSwing.todayHigh)}°)`,
        inline: `${model.tempSwing.delta < 0 ? "Colder" : "Warmer"} tomorrow · ${Math.round(model.tempSwing.tomorrowHigh)}°`,
        compact: { glyph: model.tempSwing.delta < 0 ? "thermometer.snowflake" : "thermometer.sun.fill", value: `${Math.round(model.tempSwing.tomorrowHigh)}°` },
      };
    case "now-playing":
      return { glyph: "music.note", title: model.nowPlaying.title, subtitle: model.nowPlaying.artist, inline: `♪ ${model.nowPlaying.title}`, compact: { glyph: "music.note", value: "♪" } };
    default: {
      const sun = model.alternate ? getSunTimes(weather) : null;
      if (sun) {
        const now = new Date();
        const setting = now >= sun.sunrise && now < sun.sunset;
        const next = setting ? sun.sunset : now < sun.sunrise ? sun.sunrise : new Date(sun.sunrise.getTime() + 86400000);
        const glyph = setting ? "sunset.fill" : "sunrise.fill";
        const time = formatClockTime(next, settings);
        return { glyph, title: `${setting ? "Sunset" : "Sunrise"} ${time}`, subtitle: null, compact: { glyph, value: time.replace(/\s+/g, "") } };
      }
      const nextEvent = model.events?.[0] ?? null;
      const showWeather = weather && !settings.behavior.lockScreenShowsWeather;
      const title = showWeather
        ? `${temp} ${describeWeather(weather)}${weatherStaleSuffix(weather)}`
        : nextEvent ? nextEvent.title : `${getGreeting()}, ${settings.user.name}`;
      const subtitle = showWeather
        ? (nextEvent ? `${nextEvent.title} · ${formatClockTime(nextEvent.startDate, settings)}` : null)
        : nextEvent ? `At ${formatClockTime(nextEvent.startDate, settings)}` : null;
      const idleGlyph = showWeather ? weatherSymbolName(weather) : nextEvent ? "calendar" : "sparkles";
      // "52°F Scattered clouds" is too wide beside the date ("Scattered cl…"): fall back to one word.
      const inline = showWeather
        ? [title, `${temp} ${shortWeather(weather)}${weatherStaleSuffix(weather)}`, `${temp} ${shortWeather(weather)}`].find((line) => inlineWidth(line) <= INLINE_MAX_WIDTH) ?? temp
        : null;
      return {
        glyph: idleGlyph,
        title,
        subtitle,
        inline,
        compact: { glyph: idleGlyph, value: showWeather ? compactTemp : nextEvent ? formatClockTime(nextEvent.startDate, settings).replace(/\s+/g, "") : String(new Date().getDate()) },
      };
    }
  }
}

function renderAccessoryWidget(lines, family, settings) {
  const widget = new ListWidget();
  widget.setPadding(0, 0, 0, 0);

  // Inline allows one image and one text.
  if (family === "accessoryInline") {
    const symbol = lines.inlineGlyph !== false && lines.glyph && SFSymbol.named(lines.glyph);
    if (symbol) widget.addImage(symbol.image);
    widget.addText(inlineText(lines));
    return widget;
  }

  if (family === "accessoryCircular") {
    widget.addAccessoryWidgetBackground = true;
    if (lines.rings && typeof widget.addProgress === "function") {
      widget.addSpacer();
      const row = widget.addStack();
      row.addSpacer();
      addRingCluster(row, lines.rings, 62, 6);
      row.addSpacer();
      widget.addSpacer();
      return widget;
    }
    let box = widget;
    if (lines.gauge && typeof widget.addProgress === "function") {
      box = widget.addProgress(clamp(lines.gauge.fraction, 0, 1) * 100, {
        style: "circular",
        progressColor: Color.white(),
        trackColor: new Color("#ffffff", 0.25),
        thickness: 5,
      });
      box.size = new Size(64, 64);
      box.layoutVertically();
    } else if (lines.gauge) {
      widget.backgroundImage = ringImage(lines.gauge.fraction);
    }
    box.addSpacer();
    const compact = lines.compact ?? { glyph: lines.glyph, value: lines.title };
    const centered = (build) => {
      const row = box.addStack();
      row.addSpacer();
      const item = build(row);
      row.addSpacer();
      return item;
    };
    if (compact.glyph && SFSymbol.named(compact.glyph)) {
      const symbol = SFSymbol.named(compact.glyph);
      symbol.applyFont(Font.semiboldSystemFont(12));
      centered((row) => { row.addImage(symbol.image).imageSize = new Size(13, 13); });
      box.addSpacer(1);
    }
    const ticking = lines.until && lines.until - Date.now() < 3600000;
    let value = ticking ? null : lines.until ? formatClockTime(lines.until, settings) : lines.gauge?.label ?? compact.value;
    // "7:00 PM" -> "7:00" with a small "PM" under it, like Apple's alarm.
    const clock = value && String(value).match(/^(\d{1,2}:\d{2})\s*([AP]M)$/i);
    if (clock) value = clock[1];
    const label = centered((row) => {
      const text = ticking ? row.addDate(lines.until) : row.addText(String(value));
      if (ticking) text.applyTimerStyle();
      return text;
    });
    label.font = Font.semiboldRoundedSystemFont(box === widget ? 20 : 16);
    label.lineLimit = 1;
    label.minimumScaleFactor = 0.5;
    label.centerAlignText();
    const small = clock ? clock[2].toUpperCase() : ticking || lines.until ? null : compact.unit;   // "PM", or what the number is
    if (small) {
      const unit = centered((row) => row.addText(small));
      unit.font = Font.mediumSystemFont(9);
      unit.textOpacity = 0.7;
    }
    box.addSpacer();
    return widget;
  }

  const leftRow = (build) => {
    const row = widget.addStack();
    row.centerAlignContent();
    build(row);
    row.addSpacer();
    return row;
  };
  widget.addSpacer();
  leftRow((row) => {
    const glyph = lines.glyph && SFSymbol.named(lines.glyph) ? lines.glyph : null;
    if (glyph) {
      const symbol = SFSymbol.named(glyph);
      symbol.applyFont(Font.semiboldSystemFont(13));
      const image = row.addImage(symbol.image);
      image.imageSize = new Size(14, 14);
      row.addSpacer(5);
    }
    const title = row.addText(lines.title);
    title.font = Font.semiboldSystemFont(15);
    title.lineLimit = 1;
    title.minimumScaleFactor = 0.75;
  });

  if (lines.until) {
    widget.addSpacer(1);
    leftRow((row) => {
      for (const part of ["in", lines.until]) {
        if (part !== "in") row.addSpacer(4);
        const text = addTextOrLiveDate(row, part, true);
        text.font = Font.mediumSystemFont(13);
        text.lineLimit = 1;
      }
    });
  }

  const bar = lines.gauge && typeof widget.addProgress === "function";
  if (bar) {
    widget.addSpacer(4);
    leftRow((row) => {
      const progress = row.addProgress(clamp(lines.gauge.fraction, 0, 1) * 100, {
        style: "linear",
        progressColor: Color.white(),
        trackColor: new Color("#ffffff", 0.25),
        thickness: 3,
      });
      progress.size = new Size(140, 3);
    });
  }

  if (lines.subtitle) {
    widget.addSpacer(bar ? 3 : 2);
    leftRow((row) => {
      const subtitle = row.addText(lines.subtitle);
      subtitle.font = Font.systemFont(13);
      subtitle.textOpacity = 0.7;
      subtitle.lineLimit = lines.until || bar ? 1 : 2;
      subtitle.minimumScaleFactor = 0.85;
    });
  }
  widget.addSpacer();
  return widget;
}

function renderErrorWidget(settings, family = "small") {
  const widget = new ListWidget();
  widget.setPadding(14, 14, 14, 14);
  widget.addSpacer();
  addIconTextRow(widget, icon(settings, "error"), "Widget error", primaryStyle(family));
  widget.addSpacer(4);
  addIconTextRow(widget, icon(settings, "retry"), "Open the script to reconfigure", secondaryStyle(family));
  if (typeof widget.addRefreshButton === "function") {
    widget.addSpacer(8);
    widget.addRefreshButton("Try Again");
  }
  widget.addSpacer();
  widget.refreshAfterDate = new Date(Date.now() + ERROR_RETRY_MINUTES * 60000);
  return widget;
}

// The two-row primary status, shared by every widget size.
function addPrimaryRows(widget, model, settings, family, hasBackgroundImage) {
  const primary = withColor(
    primaryStyle(family),
    resolvedPrimaryColor(settings, hasBackgroundImage),
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );
  const secondary = withColor(
    secondaryStyle(family),
    resolvedSecondaryColor(settings, hasBackgroundImage),
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );

  switch (model.priority) {
    case "severe-weather":
      addIconTextRow(widget, icon(settings, "severeWeather"), model.alert.event ?? "Severe Weather Alert", primary);
      widget.addSpacer(4);
      addIconTextRow(widget, icon(settings, "thermometer"), formatAlertUntil(model.alert, settings), secondary);
      break;

    case "rain-incoming":
      addIconTextRow(widget, icon(settings, "rain"),
        model.minutesUntilRain <= 1 ? "Rain starting now" : ["Rain in", minutesFromNow(model.minutesUntilRain)], primary);
      widget.addSpacer(6);
      addMixedRow(widget, [{ framedPill: temperaturePillText(model.weather, settings), color: PILL_COLORS.temperature }], secondary);
      break;

    case "leave-by":
      addIconTextRow(widget, icon(settings, "leaveBy"),
        model.minutesUntilLeave <= 0 ? "Leave now" : ["Leave in", minutesFromNow(model.minutesUntilLeave)], primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `${model.travelEstimate.minutes} min drive`, color: leaveByPillColor(model.minutesUntilLeave) },
        `· ${model.event.title}`,
      ], secondary);
      break;

    case "high-value-event":
      addIconTextRow(widget, icon(settings, "highValue"), model.event.title, primary);
      widget.addSpacer(6);
      addMixedRow(widget, eventCountdownSegments(model), secondary);
      break;

    case "event":
      addIconTextRow(widget, icon(settings, "calendar"), model.event.title, primary);
      widget.addSpacer(6);
      addMixedRow(widget, eventCountdownSegments(model), secondary);
      break;

    case "custom-message":
      addIconTextRow(widget, customMessageIcon(settings, model.message), model.message.title, primary);
      if (model.message.subtitle) {
        widget.addSpacer(4);
        addMixedRow(widget, [model.message.subtitle], secondary);
      }
      break;

    case "event-arrival":
      addIconTextRow(widget, icon(settings, "arrival"), `Welcome to ${model.event.title}!`, primary);
      widget.addSpacer(4);
      addIconTextRow(widget, icon(settings, "arrivalLocation"), model.event.location, secondary);
      break;

    case "commute-home":
      addIconTextRow(widget, icon(settings, "commuteHome"), "Commute Home", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `~${model.commute.minutes} min`, color: PILL_COLORS.distance },
        `· ${formatDistance(model.commute.distanceMeters, settings)}`,
      ], secondary);
      break;

    case "event-weather": {
      const { kind, chance, temp: degrees } = model.eventWeather;
      addIconTextRow(widget, headlineIcon(settings, model), accessoryLines(model, settings).title, primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: kind === "rain" ? `${chance}%` : `${degrees}°`, color: kind === "rain" ? PILL_COLORS.rainLater : PILL_COLORS.warmSwing },
        `at ${formatClockTime(model.eventWeather.event.startDate, settings)}`,
      ], secondary);
      break;
    }

    // Both titles named, so you know which two things to untangle without opening the calendar first.
    case "conflict":
      addIconTextRow(widget, icon(settings, "conflict"), `Double-booked ${formatClockTime(model.conflict.at, settings)}`, primary);
      widget.addSpacer(6);
      addMixedRow(widget, [`${model.conflict.first.title} · ${model.conflict.second.title}`], secondary);
      break;

    case "commute":
      addIconTextRow(widget, icon(settings, "commute"), "Commute to Work", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `~${model.commute.minutes} min`, color: PILL_COLORS.distance },
        `· ${formatDistance(model.commute.distanceMeters, settings)}`,
      ], secondary);
      break;

    case "geofence":
      addIconTextRow(widget, icon(settings, "geofence"), `At ${model.geofence.label}`, primary);
      widget.addSpacer(6);
      addMixedRow(widget, ["Since", { pill: formatClockTime(new Date(model.geofence.arrivedAt), settings), color: PILL_COLORS.distance }], secondary);
      break;

    case "battery":
      addIconTextRow(widget, batteryIcon(settings, model.battery.level), "Battery Low", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [{ pill: `${Math.round(model.battery.level * 100)}%`, color: PILL_COLORS.battery }, "charge soon"], secondary);
      break;

    case "weather":
      addIconTextRow(widget, weatherIcon(settings, model.weather), describeWeather(model.weather), primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { framedPill: temperaturePillText(model.weather, settings), color: PILL_COLORS.temperature },
        ...(weatherStaleSuffix(model.weather) ? [weatherStaleSuffix(model.weather).replace(/^ · /, "· ")] : []),
      ], secondary);
      break;

    case "sunset":
      addIconTextRow(widget, icon(settings, "sunset"),
        ["Sunset in", getSunTimes(model.weather)?.sunset ?? minutesFromNow(model.sunsetMinutes)], primary);
      widget.addSpacer(6);
      addMixedRow(widget, [describeSunset(model.sunsetMinutes, model.weather, settings)], secondary);
      break;

    case "rain-later":
      addIconTextRow(widget, icon(settings, "umbrella"), "Rain Later Today", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `${model.rainLater.chance}%`, color: PILL_COLORS.rainLater },
        `· around ${formatClockTime(new Date(model.rainLater.time), settings)}`,
      ], secondary);
      break;

    case "air-quality":
      addIconTextRow(widget, icon(settings, "airQuality"), "Poor Air Quality", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `AQI ${model.aqi}`, color: aqiPillColor(model.aqi) },
        model.aqi >= 151 ? "· limit time outside" : "· sensitive groups take care",
      ], secondary);
      break;

    case "uv":
      addIconTextRow(widget, icon(settings, "uv"), "High UV Right Now", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `UV ${model.uvIndex}`, color: PILL_COLORS.uv },
        `· ${describeUvTrend(model.uvIndex, model.uvPeak, settings).toLowerCase()}`,
      ], secondary);
      break;

    case "temp-swing": {
      const colder = model.tempSwing.delta < 0;
      addIconTextRow(widget, icon(settings, colder ? "tempColder" : "tempWarmer"), colder ? "Colder Tomorrow" : "Warmer Tomorrow", primary);
      widget.addSpacer(6);
      addMixedRow(widget, [
        { pill: `${Math.round(model.tempSwing.tomorrowHigh)}°`, color: colder ? PILL_COLORS.coldSwing : PILL_COLORS.warmSwing },
        `high · today ${Math.round(model.tempSwing.todayHigh)}°`,
      ], secondary);
      break;
    }

    case "holiday":
      addIconTextRow(widget, holidayIcon(settings, model.holiday), holidayWords(model.holiday), primary);
      widget.addSpacer(6);
      addMixedRow(widget, [{ framedPill: temperaturePillText(model.weather, settings), color: PILL_COLORS.temperature, icon: weatherIcon(settings, model.weather) }], secondary);
      break;

    case "birthdays": {
      const isSingle = model.contactBirthdays.length === 1;
      addIconTextRow(widget, icon(settings, "gift"), isSingle ? "Birthday Today" : `${model.contactBirthdays.length} Birthdays Today`, primary);
      widget.addSpacer(4);
      if (family === "large") {
        for (const name of model.contactBirthdays) {
          widget.addSpacer(4);
          addIconTextRow(widget, icon(settings, "gift"), name, secondary);
        }
      } else {
        addIconTextRow(widget, icon(settings, "gift"), model.contactBirthdays.join(", "), secondary);
      }
      break;
    }

    case "reminders": {
      const count = model.dueReminders.length;
      addIconTextRow(widget, icon(settings, "reminderDue"), count === 1 ? "1 Reminder Due" : `${count} Reminders Due`, primary);
      widget.addSpacer(4);
      addIconTextRow(widget, icon(settings, "reminderDue"), model.dueReminders[0].title, secondary);
      break;
    }

    case "steps": {
      addIconTextRow(widget, icon(settings, "steps"), "Today's Steps", primary);
      widget.addSpacer(6);
      const segments = [{ pill: model.steps.toLocaleString(), color: PILL_COLORS.distance }];
      const extras = [];
      const trend = statTrend("steps", model.steps);
      if (trend) extras.push(trend.up ? "↑ vs your avg" : "↓ vs your avg");
      const streak = statStreakDays("steps");
      if (streak >= 2) extras.push(`${streak}-day streak`);
      if (extras.length > 0) segments.push(extras.join(" · "));
      addMixedRow(widget, segments, secondary);
      break;
    }

    case "sleep": {
      const hours = Math.floor(model.hours);
      const minutes = Math.round((model.hours - hours) * 60);
      const durationText = minutes > 0 ? `${hours}h ${minutes}m` : `${hours}h`;
      addIconTextRow(widget, icon(settings, "sleep"), "Last Night's Sleep", primary);
      widget.addSpacer(6);
      const segments = [{ pill: durationText, color: PILL_COLORS.distance }];
      const trend = statTrend("sleep", model.hours);
      if (trend) segments.push(trend.up ? "↑ vs your avg" : "↓ vs your avg");
      addMixedRow(widget, segments, secondary);
      break;
    }

    case "activity": {
      const { exerciseMinutes, standHours, activeCalories } = model.activity;
      const segments = [];
      if (exerciseMinutes != null) segments.push({ pill: `${Math.round(exerciseMinutes)}m`, color: PILL_COLORS.distance });
      if (activeCalories != null) segments.push({ pill: `${Math.round(activeCalories)} cal`, color: PILL_COLORS.temperature });
      if (standHours != null) segments.push({ pill: `${Math.round(standHours)}h stand`, color: PILL_COLORS.uv });
      addIconTextRow(widget, icon(settings, "activity"), "Today's Activity", primary);
      widget.addSpacer(6);
      addMixedRow(widget, segments, secondary);
      break;
    }

    case "stocks":
      addIconTextRow(widget, icon(settings, "stocks"), "Markets Closed", primary);
      widget.addSpacer(6);
      addMixedRow(widget, model.stockQuotes.map((quote) => ({ pill: formatStockQuote(quote), color: stockPillColor(quote) })), secondary);
      break;

    case "now-playing":
      addIconTextRow(widget, icon(settings, "nowPlaying"), model.nowPlaying.title, primary);
      if (model.nowPlaying.artist) {
        widget.addSpacer(4);
        addMixedRow(widget, [model.nowPlaying.artist], secondary);
      }
      break;

    default: {
      const isBirthday = isBirthdayToday(settings);
      if (family === "small" && !isBirthday) {
        renderSmallDefaultView(widget, model, settings, primary, secondary);
        break;
      }
      if (isBirthday) {
        addIconTextRow(widget, icon(settings, "gift"), `Happy Birthday, ${settings.user.name}!`, primary);
      } else {
        addMixedRow(widget, [`${getGreeting()}, ${settings.user.name}`], primary);
      }
      widget.addSpacer(6);
      addDefaultSubtitleRow(widget, model.weather, settings, secondary, model.todayHighText);
    }
  }
}

function eventCountdownSegments(model) {
  const segments = ["In", { pill: model.event.startDate, color: PILL_COLORS.countdown }];
  const travel = formatTravelEstimate(model.travelEstimate).replace(/^ · /, "");
  if (travel) segments.push(travel);
  return segments;
}

// The default view's second line.
function addDefaultSubtitleRow(widget, weather, settings, style, todayHighText) {
  const tapEnabled = settings.behavior.tapToOpenEnabled;
  const showDate = settings.behavior.showDate;

  const tempText = weather ? temperaturePillText(weather, settings, todayHighText) : null;
  const isEnrichedTemp = tempText && tempText !== formatTemperature(weather, settings);
  const rowStyle = isEnrichedTemp ? scaledStyle(style, 0.88) : style;

  const tempSegment = weather ? {
    framedPill: tempText,
    color: PILL_COLORS.temperature,
    icon: isEnrichedTemp ? null : weatherIcon(settings, weather),
    url: tapEnabled ? "weather://" : null,
  } : null;

  const segments = [];
  if (showDate) {
    segments.push("It's");
    const { month, day } = formatDatePills(settings);
    segments.push({ dateBadge: { month, day }, url: tapEnabled ? calendarURL(new Date()) : null });
  }
  if (tempSegment) {
    if (segments.length > 0) segments.push("and");
    segments.push(tempSegment);
    const stale = weatherStaleSuffix(weather);
    if (stale) segments.push(stale.replace(/^ · /, "· "));
  }
  if (segments.length === 0) {
    segments.push("Weather unavailable");
  }

  addMixedRow(widget, segments, rowStyle);
}

function renderSmallDefaultView(widget, model, settings, primary, secondary) {
  addMixedRow(widget, [`${getShortGreeting()} ${settings.user.name}`], primary);

  let hasSecondLine = false;
  if (settings.behavior.showDate) {
    widget.addSpacer(4);
    addMixedRow(widget, [formatShortOrdinalDate(settings)], secondary);
    hasSecondLine = true;
  }

  if (model.weather) {
    widget.addSpacer(4);
    addIconTextRow(widget, weatherIcon(settings, model.weather), formatTemperature(model.weather, settings), secondary);
  } else if (!hasSecondLine) {
    widget.addSpacer(4);
    addMixedRow(widget, ["Weather unavailable"], secondary);
  }
}

function addOptionalThirdLine(widget, model, settings, family, hasBackgroundImage) {
  const style = withColor(
    tertiaryStyle(family),
    resolvedSecondaryColor(settings, hasBackgroundImage),
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );

  if (model.ambientAlert) {
    if (family === "small") return;
    widget.addSpacer(4);
    addIconTextRow(widget, icon(settings, "severeWeather"), model.ambientAlert, style);
    return;
  }

  const weatherForwardStates = ["weather", "rain-incoming", "default"];
  if (family !== "large" || !weatherForwardStates.includes(model.priority)) return;
  const detail = formatWeatherDetail(model.weather, settings);
  if (!detail) return;
  widget.addSpacer(4);
  addIconTextRow(widget, icon(settings, "wind"), detail, style);
}

function addAgendaRows(widget, model, settings, family, hasBackgroundImage) {
  const upcoming = model.events.filter((event) => event.identifier !== model.event?.identifier).slice(0, currentDuoLayout ? 5 : 3);
  if (upcoming.length === 0) return;

  const tertiary = withColor(
    tertiaryStyle(family),
    resolvedSecondaryColor(settings, hasBackgroundImage),
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );
  widget.addSpacer(8);
  addIconTextRow(widget, icon(settings, "agenda"), "Coming up", tertiary);
  for (const event of upcoming) {
    // Each event opens Calendar at its own time (instead of the whole widget's tap).
    const url = settings.behavior.tapToOpenEnabled ? calendarURL(event.startDate) : null;
    addIconTextRow(widget, icon(settings, "calendar"), `${event.title} · ${formatClockTime(event.startDate, settings)}`, tertiary, url);
  }
}

// MARK: - Widget Actions
const LAST_GOOD_RENDER_KEY = "lastGoodRender";
let renderFailed = false;

async function handleWidgetAction(action, settings) {
  const id = String(action?.id ?? "");
  try {
    if (id === "refresh-weather") {
      clearCacheEntry(WEATHER_CACHE_KEY);
      clearCacheEntry(FORECAST_CACHE_KEY);
    } else if (id === "commute-skip") {
      setCommuteSkippedToday(true);
    } else if (id.startsWith("birthday-done:")) {
      markBirthdaysDone(id.slice("birthday-done:".length).split("|").filter(Boolean));
    } else if (id.startsWith("reminder-done:")) {
      const target = id.slice("reminder-done:".length);
      const reminder = (await fetchDueReminders(settings)).find((r) => r.identifier === target)
        ?? (await fetchChecklist(50)).find((r) => r.identifier === target);
      if (reminder) {
        reminder.isCompleted = true;
        reminder.save();
      }
    }
  } catch (e) {
    console.warn(`Widget action ${id} failed (${e.message}).`);
  }
}

// MARK: - Tap to Open

const APPLE_EPOCH_OFFSET_SECONDS = 978307200; // seconds between the Unix epoch

function calendarURL(date) {
  const appleEpochSeconds = Math.round(date.getTime() / 1000) - APPLE_EPOCH_OFFSET_SECONDS;
  return `calshow:${appleEpochSeconds}`;
}

function mapsURL(coords, label) {
  return `maps://?ll=${coords.latitude},${coords.longitude}&q=${encodeURIComponent(label)}`;
}

function shortcutURL(name) {
  return `shortcuts://run-shortcut?name=${encodeURIComponent(name)}`;
}

function resolveWidgetURL(settings, model) {
  if (!settings.behavior.tapToOpenEnabled) return null;

  switch (model.priority) {
    case "leave-by":
      return model.travelEstimate?.coords
        ? mapsURL(model.travelEstimate.coords, model.event.title)
        : calendarURL(model.event.startDate);
    case "high-value-event":
    case "event":
    case "event-arrival":
      return calendarURL(model.event.startDate);
    case "birthdays":
      return calendarURL(new Date());
    case "geofence":
      return model.geofence.coords ? mapsURL(model.geofence.coords, model.geofence.label) : null;
    case "commute":
      return mapsURL(model.commute.coords, "Work");
    case "commute-home":
      return mapsURL(model.commute.coords, "Home");
    case "conflict":
      return calendarURL(model.conflict.at);
    case "event-weather":
      return calendarURL(model.eventWeather.event.startDate);
    case "stocks":
      return model.stockQuotes?.[0]?.symbol ? `stocks://${encodeURIComponent(model.stockQuotes[0].symbol)}` : "stocks://";
    case "battery":
      return settings.behavior.batteryShortcutName ? shortcutURL(settings.behavior.batteryShortcutName) : null;
    case "severe-weather":
    case "rain-incoming":
    case "weather":
    case "rain-later":
    case "sunset":
    case "air-quality":
    case "uv":
    case "temp-swing":
    case "default":
      return "weather://";
    default:
      return null;
  }
}

// Whether the dark background slot should be used right now.
function isDarkBackgroundTime(settings, weather) {
  if (!settings.behavior.darkBackgroundUseSunset) {
    const { darkBackgroundStartHour: start, darkBackgroundEndHour: end } = settings.behavior;
    if (start === end) return false;
    const hour = new Date().getHours();
    return start < end ? hour >= start && hour < end : hour >= start || hour < end;
  }

  const sunTimes = getSunTimes(weather);
  if (!sunTimes) return false;
  const now = new Date();
  return now >= sunTimes.sunset || now < sunTimes.sunrise;
}

function nextBackgroundSwap(settings, weather, now = Date.now()) {
  const b = settings.behavior;
  if (b.glassEdge !== "night" && (!b.backgroundImageEnabled || !b.darkBackgroundImageEnabled)) return null;
  const sun = b.darkBackgroundUseSunset ? getSunTimes(weather) : null;
  if (b.darkBackgroundUseSunset && !sun) return null;
  const edges = sun
    ? [sun.sunrise.getTime(), sun.sunset.getTime()]
    : [b.darkBackgroundStartHour, b.darkBackgroundEndHour].map((h) => new Date(now).setHours(h, 0, 0, 0));
  return Math.min(...edges.map((t) => (t > now ? t : t + 86400000)));
}

// Picks which background slot to load, if any.
function selectedBackgroundVariant(settings, weather) {
  const { backgroundImageEnabled, darkBackgroundImageEnabled } = settings.behavior;
  const wantsDark = isDarkBackgroundTime(settings, weather);

  if (wantsDark && darkBackgroundImageEnabled) return "dark";
  if (!wantsDark && backgroundImageEnabled) return "light";
  if (darkBackgroundImageEnabled) return "dark";
  if (backgroundImageEnabled) return "light";
  return null;
}

// MARK: - Headline Helpers

function isGreetingHour(settings, date = new Date()) {
  const { greetingStartHour: start, greetingEndHour: end } = settings.behavior;
  const hour = date.getHours();
  return start <= end ? hour >= start && hour < end : hour >= start || hour < end;
}

// Which library icon fronts a state's headline.
const HEADLINE_ICONS = {
  "severe-weather": "severeWeather",
  "leave-by": "leaveBy",
  "high-value-event": "highValue",
  "rain-incoming": "rain",
  "event-arrival": "arrival",
  event: "calendar",
  commute: "commute",
  "commute-home": "commuteHome",
  conflict: "conflict",
  geofence: "geofence",
  "rain-later": "umbrella",
  "air-quality": "airQuality",
  uv: "uv",
  sunset: "sunset",
  holiday: "holiday",
  birthdays: "gift",
  reminders: "reminderDue",
  steps: "steps",
  sleep: "sleep",
  activity: "activity",
  stocks: "stocks",
  "now-playing": "nowPlaying",
};

function headlineIcon(settings, model) {
  switch (model.priority) {
    case "battery": return batteryIcon(settings, model.battery.level);
    case "weather": return weatherIcon(settings, model.weather);
    case "temp-swing": return icon(settings, model.tempSwing.delta < 0 ? "tempColder" : "tempWarmer");
    case "event-weather": return icon(settings, model.eventWeather.kind === "rain" ? "umbrella" : "tempWarmer");
    case "custom-message": return customMessageIcon(settings, model.message);
    case "holiday": return holidayIcon(settings, model.holiday);
    default: {
      const key = HEADLINE_ICONS[model.priority];
      return key ? icon(settings, key) : null;
    }
  }
}

// MARK: - Glance Layout

function glanceStyle(size, bold, color, settings, hasBackgroundImage) {
  return withColor(
    { size, iconSize: size, font: bold ? Font.semiboldSystemFont(size) : Font.systemFont(size) },
    color,
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );
}

// What leads the left column.
function glanceLead(model, settings) {
  if (model.priority !== "default") {
    const lines = accessoryLines(model, settings);
    // The temperature has its own spot, so a headline with nothing else to add gets the day's range.
    if (model.weather && model.forecast && lines.subtitle === formatTemperature(model.weather, settings)) {
      lines.subtitle = `High ${Math.round(model.forecast.todayHigh)}° · Low ${Math.round(model.forecast.todayLow)}°`;
    }
    const reminder = model.priority === "reminders" ? model.dueReminders?.[0] : null;
    return {
      icon: headlineIcon(settings, model),
      text: lines.title,
      until: lines.until,
      detail: lines.until ? null : lines.subtitle,
      eventId: model.event?.identifier ?? model.conflict?.second?.identifier,
      gauge: lines.gauge,
      rings: lines.rings,
      skipCommute: model.priority === "commute" || model.priority === "commute-home",
      action: reminder?.identifier ? { title: `Mark ${reminder.title} done`, id: `reminder-done:${reminder.identifier}` } : null,
      check: model.priority === "birthdays" && model.contactBirthdays?.length ? birthdayCheckRow(model.contactBirthdays) : null,
    };
  }
  if (isGreetingHour(settings)) {
    const name = settings.user.name && settings.user.name !== "there" ? `, ${settings.user.name}` : "";
    return { icon: null, text: `${getGreeting()}${name}`, greeting: true };
  }
  const next = (model.todaySchedule ?? [])[0];
  return next
    ? { icon: icon(settings, "calendar"), text: next.title, until: next.startDate, eventId: next.identifier }
    : { icon: null, text: "Nothing else today" };
}

// The icon row: today's next event the headline isn't already about, then the runner-up cards.
const LEAD_TINTS = {
  "high-value-event": "#8ab4ff", event: "#8ab4ff", conflict: "#8ab4ff", "event-weather": "#8ab4ff",
  "rain-incoming": "#5ac8fa", "rain-later": "#5ac8fa", weather: "#5ac8fa", "temp-swing": "#5ac8fa",
  "severe-weather": "#ff453a", battery: "#ffd60a", uv: "#ffd60a", sunset: "#ff9f0a", "air-quality": "#bf5af2",
  reminders: "#ff9f0a", holiday: "#ff6482", birthdays: "#ff6482", activity: "#a6ff00", steps: "#a6ff00",
  sleep: "#bf5af2", stocks: "#30d158", "now-playing": "#ff6482",
};

function leadTint(priority) {
  return LEAD_TINTS[priority] ? new Color(LEAD_TINTS[priority]) : null;
}

function glanceItems(model, settings, lead, limit, skipEvents = false) {
  const chips = (model.secondaryCards ?? []).map((card) => {
    if (card.priority === "birthdays" && card.contactBirthdays?.length) return birthdayCheckRow(card.contactBirthdays);
    const lines = accessoryLines(card, settings);
    return { icon: headlineIcon(settings, card), text: lines.inline ?? lines.title, eventId: card.event?.identifier };
  });
  const taken = new Set([lead.eventId, ...chips.map((chip) => chip.eventId)].filter(Boolean));
  const next = skipEvents ? null : (model.todaySchedule ?? []).find((event) => !taken.has(event.identifier));
  const items = next
    ? [{ icon: icon(settings, "calendar"), text: `${next.title} · ${formatClockTime(next.startDate, settings)}` }, ...chips]
    : chips;
  return items.slice(0, limit);
}

function renderGlanceWidget(widget, model, settings, family, hasBackgroundImage) {
  const previousAlignment = currentTextAlignment;
  currentTextAlignment = "left";
  try {
    const k = fontScale(family);
    const primary = resolvedPrimaryColor(settings, hasBackgroundImage);
    const secondary = resolvedSecondaryColor(settings, hasBackgroundImage);
    const style = (size, bold, color) => glanceStyle(Math.round(size * k), bold, color, settings, hasBackgroundImage);
    const header = { ...style(13, false, secondary), font: Font.mediumSystemFont(Math.round(13 * k)) };
    const headline = style(22, true, primary);
    const body = style(15, false, primary);
    const quiet = style(13, false, secondary);
    const alert = style(12, false, PILL_COLORS.sunset);
    const small = family === "small";
    const weather = model.weather;
    const lead = glanceLead(model, settings);

    const columns = small ? null : widget.addStack();
    if (columns) columns.centerAlignContent();
    const left = columns ? columns.addStack() : widget;
    if (columns) {
      left.layoutVertically();
      left.spacing = 2;
    }

    const date = new Intl.DateTimeFormat(settings.user.locale, small
      ? { weekday: "short", month: "short", day: "numeric" }
      : { weekday: "long", month: "short", day: "numeric" }).format(new Date());
    addIconTextRow(left, null, date, header);
    left.addSpacer(3);
    const tint = model.priority === "holiday" ? new Color(holidayLook(model.holiday).tint) : leadTint(model.priority);
    const actions = settings.behavior.widgetActionsEnabled !== false;
    const tappable = (row) => {
      if (actions && lead.action && typeof row?.setAction === "function") row.setAction(lead.action.title, { id: lead.action.id });
    };
    tappable(addIconTextRow(left, lead.icon && tint ? { ...lead.icon, tint } : lead.icon, lead.text, headline));
    const ringsOn = lead.rings && settings.behavior.progressBarsEnabled !== false && typeof left.addProgress === "function";
    if (ringsOn) addRingsRow(left, lead.rings, k, small);  // Scriptable 1.8 rings instead of the "32m exercise · ..." line
    else if (lead.until) addIconTextRow(left, null, ["in", lead.until], body);
    else if (lead.check) {
      const checkRow = addIconTextRow(left, lead.check.icon, lead.check.text, quiet);
      if (actions && typeof checkRow?.setAction === "function") checkRow.setAction(lead.check.action.title, { id: lead.check.action.id });
    }
    else if (lead.detail) tappable(addIconTextRow(left, null, lead.detail, quiet));
    // Rain on its way (or falling): the next two hours instead of a bar.
    const rainChart = ["rain-incoming", "weather"].includes(model.priority) && rainHasAny(model.rainNext)
      && settings.behavior.progressBarsEnabled !== false;
    if (rainChart || lead.gauge) left.addSpacer(4);
    if (rainChart) addRainChart(left, model.rainNext, k, new Color(secondary.hex, 0.3));
    // Scriptable 1.8's native bar, for cards that measure something.
    else if (lead.gauge && settings.behavior.progressBarsEnabled !== false && typeof left.addProgress === "function") {
      addAlignedRow(left, (row) => {
        const bar = row.addProgress(clamp(lead.gauge.fraction, 0, 1) * 100, {
          style: "linear",
          progressColor: tint ?? primary,
          trackColor: new Color(secondary.hex, 0.3),
          thickness: 3,
        });
        bar.size = new Size(Math.round((small ? 96 : 110) * k), 3);
      });
    }

    if (small) {
      if (weather) {
        const high = model.todayHighText ? ` ${model.todayHighText}` : "";
        addIconTextRow(left, weatherIcon(settings, weather), `${Math.round(weather.main.temp)}°${high}${weatherStaleSuffix(weather)}`, quiet);
      }
      if (model.ambientAlert) addIconTextRow(left, icon(settings, "severeWeather"), model.ambientAlert, alert);
      return;
    }

    const agendaBelow = family === "large" && settings.behavior.largeAgendaEnabled && model.priority !== "severe-weather";
    const items = glanceItems(model, settings, lead, family === "large" ? 2 : 1, agendaBelow);
    if (items.length) {
      left.addSpacer(6);
      items.forEach((item) => {
        const itemRow = addIconTextRow(left, item.icon, item.text, quiet);
        if (item.action && actions && typeof itemRow?.setAction === "function") itemRow.setAction(item.action.title, { id: item.action.id });
      });
    }

    // The weather column.
    if (weather) {
      columns.addSpacer(10);
      const divider = columns.addStack();
      divider.size = new Size(1, Math.round(64 * k));
      divider.backgroundColor = new Color("#8e8e93", 0.35);
      columns.addSpacer(12);
      const right = columns.addStack();
      right.layoutVertically();
      right.size = new Size(Math.round(80 * k), 0);
      // Tap the weather to fetch it fresh (Scriptable 1.8 widget action).
      if (actions && typeof right.setAction === "function") right.setAction("Refresh weather", { id: "refresh-weather" });
      const centered = (build) => {
        const row = right.addStack();
        row.addSpacer();
        build(row);
        row.addSpacer();
      };
      centered((row) => addIconCell(row, weatherIcon(settings, weather), primary, Math.round(20 * k)));
      centered((row) => addPlainTextSegment(row, `${Math.round(weather.main.temp)}°`, style(34, true, primary)));
      centered((row) => addPlainTextSegment(row, model.todayHighText ?? shortWeather(weather), quiet));
      const stale = weatherStaleSuffix(weather).replace(/^ · /, "");
      if (stale) centered((row) => addPlainTextSegment(row, stale, alert));
      if (model.ambientAlert) {
        centered((row) => {
          const label = row.addText(model.ambientAlert);
          label.font = alert.font;
          label.textColor = alert.color;
          label.lineLimit = 2;
          label.minimumScaleFactor = 0.7;
          label.centerAlignText();
        });
      }
    }

    if (currentDuoLayout) addDuoExtras(widget, model, settings, k, style, quiet, primary, rainChart);
    if (family === "large" && settings.behavior.reminderChecklistEnabled !== false) addChecklistRows(widget, model, settings, quiet);

    if (family === "large" && settings.behavior.largeAgendaEnabled && model.priority !== "severe-weather") {
      addAgendaRows(widget, model, settings, family, hasBackgroundImage);
    }
  } finally {
    currentTextAlignment = previousAlignment;
  }
}

// MARK: - Minimal Layout

const MINIMAL_EVENT_MINUTES = 60; // how close an event has to be before it shows
const MINIMAL_SKIPS = new Set(["high-value-event", "conflict", "geofence", "sunset", "uv", "steps", "sleep", "activity", "stocks", "now-playing", "temp-swing"]);

// The full moon nearest a date (Meeus, Astronomical Algorithms).
function nearestFullMoon(date) {
  const k = Math.round((date / 86400000 + 2440587.5 - 2451550.09766) / 29.530588861 - 0.5) + 0.5;
  const rad = (degrees) => (degrees * Math.PI) / 180;
  const sun = rad(2.5534 + 29.1053567 * k), moon = rad(201.5643 + 385.81693528 * k), node = rad(160.7108 + 390.67050284 * k);
  const julian = 2451550.09766 + 29.530588861 * k - 0.40614 * Math.sin(moon) + 0.17302 * Math.sin(sun)
    + 0.01614 * Math.sin(2 * moon) + 0.01043 * Math.sin(2 * node) + 0.00734 * Math.sin(moon - sun);
  return new Date((julian - 2440587.5) * 86400000);
}

// Small surprises for an otherwise empty widget: { glyph, title, detail } or null.
function littleMoment(settings, weather, now = new Date()) {
  if (settings.behavior.littleMomentsEnabled === false) return null;
  const hour = now.getHours(), day = `${now.getMonth() + 1}/${now.getDate()}`;
  if (hour >= 18) {
    const midnight = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
    if (Math.abs(nearestFullMoon(midnight) - midnight) <= 12 * 3600000) return { glyph: "moonphase.full.moon", title: "Full moon tonight", detail: "Go look up." };
  }
  if (day === "12/31" && hour >= 17) return { glyph: "sparkles", title: `Last night of ${now.getFullYear()}`, detail: "Make it a good one." };
  if (hour >= 8 && hour < 12) {
    if (now.getDay() === 5 && now.getDate() === 13) return { glyph: "exclamationmark.triangle.fill", title: "Friday the 13th", detail: "Watch out for ladders." };
    if (day === "2/29") return { glyph: "calendar", title: "Leap day", detail: "See you in four years." };
    if (day === "3/14") return { glyph: "chart.pie.fill", title: "Pi Day", detail: "3.14159 and so on." };
    const latitude = weather?.coord?.lat;
    if ((day === "6/21" || day === "12/21") && Math.abs(latitude) > 15) {
      return (day === "6/21") === latitude > 0
        ? { glyph: "sun.max.fill", title: "Longest day of the year", detail: "Use all of it." }
        : { glyph: "sunset.fill", title: "Shortest day of the year", detail: "Brighter from here." };
    }
  }
  if (now.getDay() === 5 && hour >= 16 && hour < 18) return { glyph: "party.popper.fill", title: "It's Friday", detail: "You made it." };
  return null;
}

function renderMinimalWidget(widget, model, settings, family, hasBackgroundImage) {
  const previousAlignment = currentTextAlignment;
  currentTextAlignment = "left";
  try {
    const k = fontScale(family);
    const small = family === "small";
    const primary = resolvedPrimaryColor(settings, hasBackgroundImage);
    const secondary = resolvedSecondaryColor(settings, hasBackgroundImage);
    const style = (size, bold, color) => glanceStyle(Math.round(size * k), bold, color, settings, hasBackgroundImage);
    const top = { ...style(20, false, primary), font: Font.mediumSystemFont(Math.round(20 * k)) };
    const quiet = style(15, false, secondary);
    const weather = model.weather;

    const date = new Intl.DateTimeFormat(settings.user.locale, { weekday: "short", month: "short", day: "numeric" }).format(new Date());
    const temperature = weather ? `${Math.round(weather.main.temp)}°${weatherStaleSuffix(weather)}` : null;
    if (small || !temperature) {
      addIconTextRow(widget, null, date, top);
      if (temperature) addIconTextRow(widget, weatherIcon(settings, weather), temperature, top);
    } else {
      addAlignedRow(widget, (row) => {
        addPlainTextSegment(row, date, top);
        row.addSpacer(Math.round(12 * k));
        addIconCell(row, weatherIcon(settings, weather), primary, top.iconSize);
        row.addSpacer(5);
        addPlainTextSegment(row, temperature, top);
      });
    }

    const moment = model.priority === "default" && !model.ambientAlert ? littleMoment(settings, weather) : null;
    if (moment) {
      widget.addSpacer(Math.round(8 * k));
      addIconTextRow(widget, { glyph: SFSymbol.named(moment.glyph) ? moment.glyph : "sparkles" }, moment.title, style(18, true, primary));
      addIconTextRow(widget, null, moment.detail, quiet);
    }
    if (model.priority !== "default") {
      const lead = glanceLead(model, settings);
      if (model.priority === "reminders") {
        const more = model.dueReminders.length - 1;
        lead.text = model.dueReminders[0].title;
        lead.detail = more > 0 ? `Due · ${more} more` : "Due";
      }
      if (model.priority === "holiday") lead.icon = { emoji: holidayLook(model.holiday).emoji };
      const bright = lead.icon?.emoji ? null : leadTint(model.priority);
      const textColor = hasBackgroundImage ? settings.behavior.backgroundImageTextColor : "white";
      const tint = !bright || textColor === "dark" ? null : textColor === "auto" ? Color.dynamic(new Color("#1c1c1e"), bright) : bright;
      const actions = settings.behavior.widgetActionsEnabled !== false;
      const tappable = (row, action) => {
        if (actions && action && typeof row?.setAction === "function") row.setAction(action.title, { id: action.id });
      };
      widget.addSpacer(Math.round(8 * k));
      tappable(addIconTextRow(widget, lead.icon && tint ? { ...lead.icon, tint } : lead.icon, lead.text, style(18, true, primary)), lead.action);
      if (lead.until) addIconTextRow(widget, null, ["in", lead.until], quiet);
      else if (lead.check) tappable(addIconTextRow(widget, lead.check.icon, lead.check.text, quiet), lead.check.action);
      else if (lead.detail) addIconTextRow(widget, null, lead.detail, quiet);
    }
    if (model.ambientAlert) {
      widget.addSpacer(4);
      addIconTextRow(widget, icon(settings, "severeWeather"), model.ambientAlert, style(13, false, PILL_COLORS.sunset));
    }
  } finally {
    currentTextAlignment = previousAlignment;
  }
}

let currentDuoLayout = false;

function addDuoExtras(widget, model, settings, k, style, quiet, primary, rainShown) {
  const hours = model.forecastNext ?? [];
  if (hours.length >= 3) {
    widget.addSpacer(12);
    const strip = widget.addStack();
    const hourFormat = new Intl.DateTimeFormat(settings.user.locale, { hour: "numeric" });
    const rainStyle = { ...quiet, color: new Color("#5ac8fa") };
    hours.slice(0, 6).forEach((entry, i) => {
      if (i > 0) strip.addSpacer();
      const column = strip.addStack();
      column.layoutVertically();
      column.centerAlignContent();
      const centered = (build) => build(column.addStack());
      centered((row) => addPlainTextSegment(row, i === 0 ? "Now" : hourFormat.format(new Date(entry.time)), quiet));
      centered((row) => addPlainTextSegment(row, `${Math.round(entry.temp)}°`, style(17, true, primary)));
      const rain = Number.isFinite(entry.rain) && entry.rain >= 20 ? `${Math.round(entry.rain)}%` : " ";
      centered((row) => addPlainTextSegment(row, rain, rainStyle));
    });
  }
  if (!rainShown && rainHasAny(model.rainNext) && settings.behavior.progressBarsEnabled !== false) {
    widget.addSpacer(10);
    addRainChart(widget, model.rainNext, k, new Color(quiet.color.hex, 0.3));
  }
  const rings = model.priority === "activity" ? null : activityRings(model.activityToday, settings);
  if (rings && settings.behavior.progressBarsEnabled !== false && typeof widget.addProgress === "function") {
    widget.addSpacer(12);
    addRingsRow(widget, rings, k, false);
  }
}

// backgroundStyle "transparent" needs iOS/iPadOS 27.2 or newer.
function supportsTransparentBackground() {
  const [major, minor] = String(Device.systemVersion()).split(".").map(Number);
  return major > 27 || (major === 27 && (minor || 0) >= 2);
}

// MARK: - Glass Edge

// iOS adds the same light around the rim of every widget, over whatever the widget draws.
const GLASS_EDGE_MASKS = {
  dark: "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JEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEmSJEm/fuo2gSRJZrkkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIk3ZeGTSBJ0pMhtgkkSTLWJUnSoYv1iAZNG0KSpEpr0rBalyTpidKyCSRJejLEREXZLkmSKqxBE2ISHIqXJKn6hXr4KyKxNSRJqrSEqKjWIyJbQ5KkSouKWMdaXZKkJ6JeD8fWJUnSE6AGJOQ2hCRJlRYPjq1DZmtIklRpWZHtYe6cJEmqsKg4to7VuiRJT1K17uloJEmqtrio1uuktoUkSZWXDgbhY+q2hiRJlVUvEr0GxC5wkySp4mLiolpveGxdkqTKx3pjMAhvtS5JUrXlRbYDJJ5CVpKkCiuS/HRMRO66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",
  medium: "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",
  light: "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LkmS2q6ktG9dkqSnIPWtl2AjvCRJLVfVsV5Zq0uS9DTq9boR3rnrkiS127yu1iVJ0hNhrEuS9KRi3QFzkiS1XwWQeRwkSXo61bokSXoisW4TvCRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRtxX3cJEkyyyVJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJkiRJ+g2KHgJJksxySZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSZIkSfoi0UMgSZKhLkmSjHVJkvR1Yj0QyTwQkiS1Wka0Wpck6YmluyRJehIigcxolySp9WV6Vse6JEl6ItX6xZ+SJKnViR4J1uuSJD0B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",
};

function glassEdgeMask(settings, weather, family) {
  let look = settings.behavior.glassEdge;
  if (family !== "medium" || !look || look === "off") return null;
  if (look === "night") look = isDarkBackgroundTime(settings, weather) ? "dark" : "light";
  return GLASS_EDGE_MASKS[look] ? Image.fromData(Data.fromBase64String(GLASS_EDGE_MASKS[look])) : null;
}

function addGlassEdgeBody(widget, mask) {
  widget.setPadding(0, 0, 0, 0);
  const body = widget.addStack();
  body.layoutVertically();
  body.setPadding(14, 14, 14, 14);
  body.backgroundImage = mask;
  const fullWidth = body.addStack();
  fullWidth.addText(" ").font = Font.systemFont(1);
  fullWidth.addSpacer();
  return body;
}

function renderWidget(model, settings, family) {
  currentTextAlignment = settings.behavior.textAlignment ?? "center";
  // Previews have no wallpaper behind them, so they keep the normal card and its readable colors.
  seeThrough = Boolean(config.runsInWidget) && settings.behavior.transparentBackground !== false && supportsTransparentBackground();
  const widget = new ListWidget();
  widget.setPadding(14, 14, 14, 14);

  const variant = selectedBackgroundVariant(settings, model.weather);
  let backgroundImage = variant ? loadBackgroundImage(variant, settings) : null;
  if (!backgroundImage && variant === "dark" && settings.behavior.backgroundImageEnabled) {
    backgroundImage = loadBackgroundImage("light", settings);
  } else if (!backgroundImage && variant === "light" && settings.behavior.darkBackgroundImageEnabled) {
    backgroundImage = loadBackgroundImage("dark", settings);
  }
  if (backgroundImage) widget.backgroundImage = backgroundImage;
  const hasBackgroundImage = Boolean(backgroundImage) || seeThrough;
  // Scriptable 1.8: the real wallpaper instead of the image.
  if (seeThrough) {
    widget.backgroundStyle = "transparent";
  }

  const url = resolveWidgetURL(settings, model);
  if (url) widget.url = url;

  const mask = seeThrough ? glassEdgeMask(settings, model.weather, family) : null;
  const body = mask ? addGlassEdgeBody(widget, mask) : widget;

  body.addSpacer();

  if (settings.behavior.layout === "minimal") {
    renderMinimalWidget(body, model, settings, family, hasBackgroundImage);
  } else if (settings.behavior.layout === "glance") {
    renderGlanceWidget(body, model, settings, family, hasBackgroundImage);
  } else {
    addPrimaryRows(body, model, settings, family, hasBackgroundImage);
    addOptionalThirdLine(body, model, settings, family, hasBackgroundImage);
    addSecondaryCardChips(body, model, settings, family, hasBackgroundImage);

    if (family === "large" && settings.behavior.largeAgendaEnabled && model.priority !== "severe-weather") {
      addAgendaRows(body, model, settings, family, hasBackgroundImage);
    }
  }

  body.addSpacer();

  widget.refreshAfterDate = computeRefreshDate(model, settings);
  return widget;
}

function addSecondaryCardChips(widget, model, settings, family, hasBackgroundImage) {
  if (family === "small" || !settings.behavior.multiCardEnabled) return;
  const maxChips = family === "large" ? 2 : 1;
  const cards = (model.secondaryCards ?? []).slice(0, maxChips);
  if (cards.length === 0) return;

  const chipStyle = withColor(
    scaledStyle(secondaryStyle(family), 0.8),
    resolvedSecondaryColor(settings, hasBackgroundImage),
    resolvedTextShadow(settings, hasBackgroundImage),
    resolvedPillTextColor(settings, hasBackgroundImage),
    resolvedPillTextShadow(settings, hasBackgroundImage)
  );

  const segments = cards.map((card) => {
    const lines = accessoryLines(card, settings);
    return {
      pill: lines.title,
      color: PILL_COLORS.frame,
      icon: lines.glyph && SFSymbol.named(lines.glyph) ? { glyph: lines.glyph } : null,
      url: resolveWidgetURL(settings, card),
    };
  });

  widget.addSpacer(8);
  addMixedRow(widget, segments, chipStyle);
}

// MARK: - Settings Menu

async function presentActionSheet(title, message, actions) {
  const sheet = new Alert();
  sheet.title = title;
  if (message) sheet.message = message;
  for (const action of actions) sheet.addAction(action.label);
  sheet.addCancelAction("Cancel");
  return actions[await sheet.presentSheet()]?.key ?? null;
}

function isFirstRun() {
  return !getFileManager().fileExists(storagePath(SETTINGS_FILENAME));
}

// Two taps and iOS's own permission questions.
async function firstRunSetup() {
  const hello = new Alert();
  hello.title = "Welcome to Live Context";
  hello.message = "iOS will ask for three things:\n\nLocation, for the weather\nCalendar, for events coming up\nReminders, for what's due\n\nAllow the ones you want on your widget.";
  hello.addAction("Continue");
  await hello.presentAlert();

  const missing = [];
  for (const [what, ask] of [["the weather", () => Location.current()], ["events", () => Calendar.forEvents()], ["reminders", () => Calendar.forReminders()]]) {
    try { await ask(); } catch (e) { missing.push(what); }
  }

  const settings = getCurrentSettings();
  if (supportsTransparentBackground()) {
    const text = new Alert();
    text.title = "Is your wallpaper light or dark?";
    text.message = "This picks a text color you can read on it.";
    text.addAction("Light");
    text.addAction("Dark or Colorful");
    text.addAction("It Changes with Dark Mode");
    settings.behavior.backgroundImageTextColor = ["dark", "white", "auto"][await text.presentAlert()] ?? "white";
  }
  saveStoredSettings(settings);

  const done = new Alert();
  done.title = "Now add the widget";
  done.message = [
    "1. Touch and hold your Home Screen, then tap Edit and Add Widget.",
    "2. Search for Scriptable and add the medium size.",
    `3. Touch and hold the new widget, tap Edit Widget, and set Script to ${Script.name()}.`,
    ...(missing.length ? [`\nIt couldn't get ${missing.join(", ").replace(/, ([^,]*)$/, " or $1")}, so that won't show. To change it, open the Settings app and find Scriptable.`] : []),
  ].join("\n");
  done.addAction("See a Preview");
  done.addCancelAction("Done");
  return (await done.presentAlert()) === 0 ? "preview-medium" : null;
}

async function presentMainMenu() {
  const settings = getCurrentSettings();
  const actions = [{ key: "dismiss", label: "Hide a Card…" }];

  const hidden = Object.keys(activeDismissals());
  if (hidden.length === 1) actions.push({ key: "restore", label: `Show ${PRIORITY_LABELS[hidden[0]] ?? hidden[0]} Again` });
  else if (hidden.length > 1) actions.push({ key: "restore", label: `Show ${hidden.length} Hidden Cards Again` });

  // Only worth offering when there's actually a commute to silence.
  if (settings.behavior.commuteEstimateEnabled && settings.location.workAddress) {
    actions.push(isCommuteSkippedToday()
      ? { key: "unskip-commute", label: "Show Today's Commute" }
      : { key: "skip-commute", label: "Skip Today's Commute" });
  }

  actions.push(
    { key: "preview", label: "Preview Widget…" },
    { key: "settings", label: "Edit Settings" },
    { key: "more", label: "More…" },
  );

  const choice = await presentActionSheet("Live Context", null, actions);
  if (choice !== "more") return choice;

  return presentActionSheet("More", null, [
    { key: "setup", label: "Run Setup Again" },
    { key: "background", label: "Create Background" },
    { key: "permissions", label: "Check Permissions" },
    { key: "diagnostics", label: "Run Diagnostics" },
  ]);
}

// MARK: - Background Maker

// Parts of this section come from Widget Blur by Maxwell Zeryck (github.com/mzeryck/Widget-Blur), used under the MIT
// License:
//
// Copyright (c) 2022 Maxwell Zeryck
//
// Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated
// documentation files (the "Software"), to deal in the Software without restriction, including without limitation the
// rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to
// permit persons to whom the Software is furnished to do so, subject to the following conditions:
//
// The above copyright notice and this permission notice shall be included in all copies or substantial portions of the
// Software.
//
// THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE
// WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR
// COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR
// OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.

const PHONE_PIXELS = {
  2778: { small: 510, medium: 1092, large: 1146, left: 96, right: 678, top: 246, middle: 882, bottom: 1518 },
  2688: { small: 507, medium: 1080, large: 1137, left: 81, right: 654, top: 228, middle: 858, bottom: 1488 },
  2532: { small: 474, medium: 1014, large: 1062, left: 78, right: 618, top: 231, middle: 819, bottom: 1407 },
  2208: { small: 471, medium: 1044, large: 1071, left: 99, right: 672, top: 114, middle: 696, bottom: 1278 },
  1792: { small: 338, medium: 720, large: 758, left: 54, right: 436, top: 160, middle: 580, bottom: 1000 },
  1624: { small: 310, medium: 658, large: 690, left: 46, right: 394, top: 142, middle: 522, bottom: 902 },
  1334: { small: 296, medium: 642, large: 648, left: 54, right: 400, top: 60, middle: 412, bottom: 764 },
  1136: { small: 282, medium: 584, large: 622, left: 30, right: 332, top: 59, middle: 399, bottom: 399 },
  2001: { small: 444, medium: 963, large: 972, left: 81, right: 600, top: 90, middle: 618, bottom: 1146 },
  // 11 Pro / XS / X and 12 mini share a height but not row positions.
  2436: {
    variants: {
      "iPhone 11 Pro, XS, or X": { small: 465, medium: 987, large: 1035, left: 69, right: 591, top: 213, middle: 783, bottom: 1353 },
      "iPhone 12 mini": { small: 465, medium: 987, large: 1035, left: 69, right: 591, top: 231, middle: 801, bottom: 1371 },
    },
  },
};
// Fractions of the screenshot for everything else.
const PHONE_FALLBACK = { small: 0.403, medium: 0.860, largeH: 0.418, cols: [0.070, 0.527], rows: [0.089, 0.321, 0.552] };
const IPAD_FALLBACK = {
  portrait: { small: 0.220, medium: 0.455, largeH: 0.300, xl: 0.930, cols: [0.060, 0.370, 0.680], rows: [0.050, 0.270, 0.490, 0.710] },
  landscape: { small: 0.165, medium: 0.342, largeH: 0.300, xl: 0.700, cols: [0.050, 0.290, 0.530, 0.770], rows: [0.070, 0.360, 0.650] },
};

async function pickIndex(title, labels) {
  const key = await presentActionSheet(title, null, labels.map((label, i) => ({ key: String(i), label })));
  return key == null ? null : Number(key);
}

function geometryFromExact(e) {
  // A collapsed row (the SE's middle and bottom coincide) is offered once.
  const rows = [...new Set([e.top, e.middle, e.bottom])];
  return {
    sizes: { small: { w: e.small, h: e.small }, medium: { w: e.medium, h: e.small }, large: { w: e.medium, h: e.large } },
    cols: [e.left, e.right],
    rows,
  };
}

function geometryFromFractions(W, H, f) {
  const side = f.small * W;
  const sizes = { small: { w: side, h: side }, medium: { w: f.medium * W, h: side }, large: { w: f.medium * W, h: f.largeH * H } };
  if (f.xl) sizes.extraLarge = { w: f.xl * W, h: f.largeH * H };
  return { sizes, cols: f.cols.map((c) => c * W), rows: f.rows.map((r) => r * H) };
}

// Every slot a widget of this size can sit in, lettered.
function widgetPositions(geometry, sizeKey) {
  const { cols, rows, sizes } = geometry;
  const rowNames = rows.length === 3 ? ["Top", "Middle", "Bottom"] : rows.length === 2 ? ["Top", "Bottom"] : rows.map((_, i) => `Row ${i + 1}`);
  const colNames = cols.length === 2 ? ["Left", "Right"] : cols.map((_, i) => `Col ${i + 1}`);
  const size = sizes[sizeKey];
  const out = [];
  if (sizeKey === "small") {
    rows.forEach((y, ri) => cols.forEach((x, ci) => out.push({ label: `${rowNames[ri]} ${colNames[ci]}`, x, y })));
  } else if (sizeKey === "large") {
    rows.slice(0, 2).forEach((y, ri) => out.push({ label: ri ? "Bottom" : "Top", x: cols[0], y }));
  } else {
    rows.forEach((y, ri) => out.push({ label: rowNames[ri], x: cols[0], y }));
  }
  return out.map((p, i) => ({ ...p, w: size.w, h: size.h, letter: "ABCDEFGHIJKLMNOPQR"[i] }));
}

function drawGridPreview(image, positions, highlight) {
  const draw = new DrawContext();
  draw.size = image.size;
  draw.opaque = true;
  draw.drawImageAtPoint(image, new Point(0, 0));
  const fontSize = Math.round(image.size.width * 0.05);
  draw.setFont(Font.boldSystemFont(fontSize));
  draw.setTextAlignedCenter();
  for (const p of positions) {
    const active = p.letter === highlight;
    const rect = new Rect(p.x, p.y, p.w, p.h);
    draw.setFillColor(new Color("#4da3ff", active ? 0.45 : 0.18));
    draw.fillRect(rect);
    draw.setStrokeColor(new Color(active ? "#ffffff" : "#4da3ff"));
    draw.setLineWidth(active ? 10 : 5);
    draw.strokeRect(rect);
    draw.setTextColor(new Color("#ffffff", active ? 1 : 0.85));
    draw.drawTextInRect(p.letter, new Rect(p.x, p.y + p.h / 2 - fontSize, p.w, fontSize * 1.6));
  }
  return draw.getImage();
}

// Device -> widget size -> lettered slot -> confirm.
async function selectWidgetCrop(image) {
  const W = image.size.width;
  const H = image.size.height;
  const device = await pickIndex("Which device is this screenshot from?", ["iPhone", "iPad"]);
  if (device == null) return null;

  let geometry;
  if (device === 1) {
    geometry = geometryFromFractions(W, H, IPAD_FALLBACK[W > H ? "landscape" : "portrait"]);
  } else {
    const entry = PHONE_PIXELS[H];
    if (entry?.variants) {
      const names = Object.keys(entry.variants);
      const which = await pickIndex("Which iPhone is this?", names);
      if (which == null) return null;
      geometry = geometryFromExact(entry.variants[names[which]]);
    } else {
      geometry = entry ? geometryFromExact(entry) : geometryFromFractions(W, H, PHONE_FALLBACK);
    }
  }

  const sizeKeys = Object.keys(geometry.sizes);
  const sizeIdx = await pickIndex("What size is the widget?", sizeKeys.map((k) => ({ small: "Small", medium: "Medium", large: "Large", extraLarge: "Extra Large" })[k]));
  if (sizeIdx == null) return null;
  const positions = widgetPositions(geometry, sizeKeys[sizeIdx]);

  for (;;) {
    await QuickLook.present(drawGridPreview(image, positions, null), false);
    const pick = await pickIndex("Which lettered box is the widget in?", positions.map((p) => `${p.letter}   ${p.label}`));
    if (pick == null) return null;
    const p = positions[pick];
    await QuickLook.present(drawGridPreview(image, positions, p.letter), false);
    const confirm = await pickIndex("Is the widget inside the white box?", ["Yes, use this", "No, pick again"]);
    if (confirm == null) return null;
    if (confirm === 0) {
      const x = clamp(Math.round(p.x), 0, W - 1);
      const y = clamp(Math.round(p.y), 0, H - 1);
      return new Rect(x, y, clamp(Math.round(p.w), 1, W - x), clamp(Math.round(p.h), 1, H - y));
    }
  }
}

function cropImage(image, rect) {
  const draw = new DrawContext();
  draw.size = new Size(rect.width, rect.height);
  draw.drawImageAtPoint(image, new Point(-rect.x, -rect.y));
  return draw.getImage();
}

// Only a canvas can read pixels, so this runs in a WebView.
const BACKGROUND_BLUR_FRACTION = 0.018;

async function blurImage(image) {
  const radius = Math.max(1, Math.round(image.size.width * BACKGROUND_BLUR_FRACTION));
  const view = new WebView();
  await view.loadHTML(`<img id="src" src="data:image/png;base64,${Data.fromPNG(image).toBase64String()}">`);
  const url = await view.evaluateJavaScript(`
    const img = document.getElementById("src"), w = img.naturalWidth, h = img.naturalHeight, r = ${radius};
    const canvas = document.createElement("canvas");
    canvas.width = w; canvas.height = h;
    const ctx = canvas.getContext("2d");
    ctx.drawImage(img, 0, 0);
    const out = ctx.getImageData(0, 0, w, h);
    let a = Float32Array.from(out.data), b = new Float32Array(a.length);
    // One running-sum box pass along every row (or column), edges clamped.
    function pass(src, dst, lines, len, lineStep, step) {
      for (let l = 0; l < lines; l++) {
        const base = l * lineStep;
        for (let c = 0; c < 3; c++) {
          let sum = 0;
          for (let k = -r; k <= r; k++) sum += src[base + Math.min(Math.max(k, 0), len - 1) * step + c];
          for (let i = 0; i < len; i++) {
            dst[base + i * step + c] = sum / (2 * r + 1);
            sum += src[base + Math.min(i + r + 1, len - 1) * step + c] - src[base + Math.max(i - r, 0) * step + c];
          }
        }
      }
    }
    for (let n = 0; n < 3; n++) {
      pass(a, b, h, w, w * 4, 4);
      pass(b, a, w, h, 4, w * 4);
    }
    out.data.set(a);
    ctx.putImageData(out, 0, 0);
    canvas.toDataURL();
  `);
  return Image.fromData(Data.fromBase64String(url.slice(url.indexOf(",") + 1)));
}

async function createBackground() {
  const variant = await presentActionSheet(
    "Create Background",
    "First take a screenshot of an empty Home Screen page in edit (jiggle) mode. Which appearance is it?",
    [{ key: "light", label: "Light Mode" }, { key: "dark", label: "Dark Mode" }]
  );
  if (!variant) return;
  let screenshot;
  try {
    screenshot = await Photos.fromLibrary();
  } catch {
    return; // picker dismissed
  }
  const crop = await selectWidgetCrop(screenshot);
  if (!crop) return;
  const style = await pickIndex("Background style", ["Slightly blurred", "Sharp (fully transparent look)"]);
  if (style == null) return;

  const image = cropImage(style === 0 ? await blurImage(screenshot) : screenshot, crop);
  getFileManager().writeImage(getBackgroundImagePath(variant), image);
  clearScrimmedBackground(variant);
  const settings = getCurrentSettings();
  settings.behavior[variant === "dark" ? "darkBackgroundImageEnabled" : "backgroundImageEnabled"] = true;
  saveStoredSettings(settings);

  const done = new Alert();
  done.title = "Background saved";
  done.message = `The widget uses it from its next refresh.${variant === "light" ? " For Dark Mode, run this again with a Dark Mode screenshot." : ""}`;
  done.addAction("OK");
  await done.present();
}

async function runDiagnostics() {
  const settings = getCurrentSettings();
  const lines = [];
  clearCacheEntry(GEOCODE_FAILURE_CACHE_KEY);

  try {
    const calendars = await getEventCalendars();
    const calendarIds = settings.behavior.calendarIds ?? [];
    lines.push(`✅ Calendar access OK (${calendars.length} calendars, ${calendarIds.length === 0 ? "all" : calendarIds.length} selected)`);
    if (calendarIds.length > 0) {
      const resolved = await resolveSelectedCalendars(calendarIds);
      if (resolved) {
        lines.push(`Searching: ${resolved.map((c) => c.title).join(", ")}`);
        if (resolved.length < calendarIds.length) {
          lines.push(`⚠️ ${calendarIds.length - resolved.length} selected calendar(s) can't be found and will be skipped. They may have been deleted or renamed.`);
        }
      } else {
        lines.push("⚠️ None of your picked calendars can be found, so all of them are being checked.");
      }
    }
  } catch {
    lines.push("❌ No calendar access. Check iOS Settings → Privacy → Calendars → Scriptable.");
  }

  const events = await fetchUpcomingEvents(settings);
  const lookaheadHours = settings.behavior.eventLookaheadHours;
  const horizon = Date.now() + lookaheadHours * 3600000;
  const standardCount = events.filter((event) => event.startDate.getTime() <= horizon).length;
  lines.push(`📅 ${standardCount} event(s) within ${lookaheadHours}h, ${events.length} in the wider high-value window. All-day events are always excluded.`);
  if (events[0]) {
    const where = events[0].location ? ` @ ${events[0].location}` : " (no location set)";
    lines.push(`Next: "${events[0].title}" ${formatCountdown(events[0].startDate)}${where}`);
  }
  if (settings.behavior.conflictAlertEnabled) {
    const clash = findScheduleConflict(await fetchTodaySchedule(settings));
    lines.push(clash
      ? `⚠️ Double-booked at ${formatClockTime(clash.at, settings)}: "${clash.first.title}" and "${clash.second.title}".`
      : "✅ No clashes in the rest of today's schedule.");
  }

  if (settings.behavior.sameDayEventsOnly) {
    const laterDay = events.filter((event) => !startsToday(event.startDate));
    lines.push(
      laterDay.length === 0
        ? "📆 Today's Events Only: on. No later events to hold back right now."
        : `📆 Today's Events Only: on. Holding back ${laterDay.length} later event(s), starting with "${laterDay[0].title}".`
    );
  } else {
    lines.push("📆 Today's Events Only: off. Tomorrow's events can show today.");
  }
  if (!settings.behavior.eventAlertEnabled) {
    lines.push("⚠️ Event Alerts are off, so events won't show on the widget.");
  }

  const location = await getCurrentLocationSafely();
  lines.push(location ? "✅ Location access OK" : "❌ Location unavailable. Check iOS Settings → Privacy → Location Services → Scriptable.");

  const arrivalCandidates = events.filter((event) => usesPlaces(settings) && event.location && isWithinArrivalWindow(event, settings));
  lines.push(`🚶 ${arrivalCandidates.length} event(s) currently in their arrival window (${EVENT_ARRIVAL_LEAD_MINUTES}m before start to ${settings.behavior.arrivalMessageLingerMinutes}m after).`);
  if (location) {
    for (const event of arrivalCandidates.slice(0, 2)) {
      const coords = await geocodeEventLocation(event.location);
      if (!coords) {
        lines.push(`"${event.title}": couldn't find "${event.location}" on the map, so the welcome message won't show.`);
        continue;
      }
      const distance = haversineDistanceMeters(location.latitude, location.longitude, coords.latitude, coords.longitude);
      lines.push(`"${event.title}": you're ${Math.round(distance)}m from it (needs ≤${EVENT_ARRIVAL_RADIUS_METERS}m).`);
    }
  }

  if (settings.location.geofenceEnabled) {
    const configuredPlaces = GEOFENCE_PLACES
      .map((place) => ({ ...place, address: settings.location[place.settingsKey] }))
      .filter((place) => place.address);
    if (configuredPlaces.length === 0) {
      lines.push("📌 Geofence is on, but no Home/Work/Gym address is set in Places.");
    } else if (!location) {
      lines.push(`📌 Geofence configured for ${configuredPlaces.map((p) => p.label).join(", ")}, but location is unavailable to check distance.`);
    } else {
      for (const place of configuredPlaces) {
        const coords = await geocodeAddress(place.address);
        if (!coords) {
          lines.push(`${place.label}: couldn't find "${place.address}" on the map, so this place won't work.`);
          continue;
        }
        const distance = haversineDistanceMeters(location.latitude, location.longitude, coords.latitude, coords.longitude);
        lines.push(`${place.label}: you're ${Math.round(distance)}m away (needs ≤${settings.location.radiusMeters}m).`);
      }
    }
  }

  {
    const presencePlace = getCacheEntry(GEOFENCE_PRESENCE_KEY)?.data?.place ?? null;
    if (settings.location.geofenceEnabled || presencePlace) {
      lines.push(`🧭 Place: ${presencePlace ? `at ${presencePlace}` : "away from your saved places"}. ${settings.location.placeCardMode === "show" ? "Shows as a card" : "Doesn't show on the widget"}.`);
    }
  }

  if (settings.behavior.commuteEstimateEnabled) {
    if (isCommuteSkippedToday()) {
      lines.push("🚗 Commute: hidden for today via the main menu. Back automatically tomorrow.");
    }
    if (settings.behavior.eveningCommuteEnabled) {
      const place = getCacheEntry(GEOFENCE_PRESENCE_KEY, null)?.data?.place ?? null;
      lines.push(!settings.location.homeAddress
        ? "🏠 Commute Home: on, but no Home address is set, so it can't show."
        : `🏠 Commute Home: shows from ${EVENING_COMMUTE_START_HOUR}:00 to ${EVENING_COMMUTE_END_HOUR}:00 while you're at work. Right now you're ${place ? `at ${place}` : "away from your saved places"}.`);
    }
    const today = WEEKDAY_NAMES[new Date().getDay()];
    const workDays = settings.location.workDays;
    const dayList = !Array.isArray(workDays) || workDays.length === 0
      ? "Mon, Tue, Wed, Thu, Fri (default)"
      : workDays.map((day) => WEEKDAY_NAMES[day]).join(", ");
    lines.push(isWorkDayOfWeek(settings)
      ? `🚗 Work Days: ${dayList}. Today is ${today}, a work day, so the commute can show this morning.`
      : `🚗 Work Days: ${dayList}. Today is ${today}, not a work day, so the commute won't show.`);

    if (settings.location.workScheduleCalendarId) {
      const workCalendar = await findWorkCalendar(settings);
      if (!workCalendar) {
        lines.push("🧑‍💼 Work Schedule Calendar can't be found (deleted, renamed, or re-synced), so the commute stays hidden. Pick it again in Edit Settings → You.");
      } else {
        const events = await CalendarEvent.between(
          new Date(new Date().setHours(0, 0, 0, 0)),
          new Date(new Date().setHours(24, 0, 0, 0)),
          [workCalendar]
        );
        lines.push(events.length > 0
          ? `🧑‍💼 Work Schedule Calendar ("${workCalendar.title}"): shift found today.`
          : `🧑‍💼 Work Schedule Calendar ("${workCalendar.title}"): no shift today, so the commute won't show.`);
      }
    } else {
      lines.push("🧑‍💼 No Work Schedule Calendar set, so every day in Work Days counts as a work day. Set one under Calendar & Events if your schedule changes every week.");
    }
  }

  if (settings.behavior.shortcutArrivalEnabled) {
    const place = readShortcutArrival(settings);
    lines.push(place ? `🔗 Shortcuts arrival: at ${place} (within the last ${settings.behavior.shortcutArrivalFreshMinutes}m).` : "🔗 Shortcuts arrival: nothing recent, using your location instead.");
  }
  if (settings.behavior.shortcutStepsEnabled) {
    const steps = readShortcutSteps(settings);
    lines.push(steps != null ? `🔗 Shortcuts steps: ${steps.toLocaleString()}.` : "🔗 Shortcuts steps: no fresh data from a Shortcut yet.");
  }
  if (settings.behavior.shortcutWeatherEnabled) {
    const shortcutWeather = readShortcutWeather(settings);
    lines.push(shortcutWeather ? `🔗 Shortcuts weather: in use (${Math.round(shortcutWeather.main.temp)}°, ${shortcutWeather.weather[0].main}).` : "🔗 Shortcuts weather: nothing recent, using the usual weather source.");
  }
  if (settings.behavior.shortcutSleepEnabled) {
    const hours = readShortcutSleep(settings);
    lines.push(hours != null ? `🔗 Shortcuts sleep: ${hours}h.` : "🔗 Shortcuts sleep: no fresh data from a Shortcut yet.");
  }
  if (settings.behavior.shortcutActivityEnabled) {
    const activity = readShortcutActivity(settings);
    lines.push(activity ? `🔗 Shortcuts activity: ${activity.exerciseMinutes ?? "-"}m exercise, ${activity.standHours ?? "-"}h stand, ${activity.activeCalories ?? "-"} cal.` : "🔗 Shortcuts activity: no fresh data from a Shortcut yet.");
  }
  if (settings.behavior.shortcutNowPlayingEnabled) {
    const nowPlaying = readShortcutNowPlaying(settings);
    lines.push(nowPlaying ? `🔗 Shortcuts now playing: "${nowPlaying.title}"${nowPlaying.artist ? ` by ${nowPlaying.artist}` : ""}.` : "🔗 Shortcuts now playing: no fresh data from a Shortcut yet.");
  }
  if (settings.behavior.shortcutMessageEnabled) {
    const message = readShortcutCustomMessage(settings);
    lines.push(message ? `🔗 Shortcuts custom message: "${message.title}".` : "🔗 Shortcuts custom message: no fresh message from a Shortcut yet.");
  }
  if (settings.behavior.shortcutFocusEnabled) {
    const focusName = readShortcutFocus(settings);
    lines.push(focusName ? `🔗 Shortcuts focus: ${focusName}${/sleep|bed|wind.?down/i.test(focusName) ? " (turns on Wind Down)" : ""}.` : "🔗 Shortcuts focus: none active (or the automation hasn't fired yet).");
  }
  if (settings.behavior.shortcutAlarmEnabled) {
    const alarmTime = readShortcutAlarm(settings);
    lines.push(alarmTime ? `🔗 Shortcuts alarm: next at ${formatClockTime(alarmTime, settings)}.` : "🔗 Shortcuts alarm: none upcoming within 24h (or no Shortcut has sent one).");
  }

  if (settings.behavior.smartPrioritiesEnabled) {
    const diagPlaceKey = routinePlaceKey(getCacheEntry(GEOFENCE_PRESENCE_KEY)?.data?.place ?? null);
    const stats = getCacheEntry(ROUTINE_STATS_KEY)?.data;
    const generalRenders = stats?.cellRenders?.[routineCellKey()] ?? 0;
    const result = routineScoresForNow(diagPlaceKey);
    if (!result) {
      lines.push(`🧠 Smart Priorities: still learning this time of day, ${generalRenders} of ${ROUTINE_MIN_OBSERVATIONS} so far. Your own order is used until then.`);
    } else {
      const ranked = [...LEARNABLE_PRIORITIES]
        .sort((a, b) => result.scores[b] - result.scores[a])
        .map((state) => `${PRIORITY_LABELS[state] ?? state} ${(result.scores[state] * 100).toFixed(0)}%`)
        .join(", ");
      lines.push(`🧠 Smart Priorities (${result.cellLabel} pattern, ${result.renders} observations): ${ranked}. The percent is how often each one has data at this time of day.`);
    }
  }

  lines.push("🤝 Lock Screen: the line above the time shows what's happening and the circle shows a number, so they never match. For more circles, set the Parameter to 2 or 3.");
  lines.push(
    settings.behavior.allDayCardEndHour >= 24
      ? "🎂 All-day cards (birthdays, holidays): shown all day."
      : settings.behavior.allDayCardEndHour <= 0
      ? "🎂 All-day cards (birthdays, holidays): off."
      : `🎂 All-day cards (birthdays, holidays): lead until ${settings.behavior.allDayCardEndHour}:00, then step aside${isAllDayCardWindow(settings) ? " (inside the window now)" : " (past the window now)"}.`
  );

  if (settings.behavior.cardRotationEnabled) {
    const rotationState = getCacheEntry(CARD_ROTATION_KEY)?.data;
    const nowMs = Date.now();
    const entries = Object.entries(rotationState?.states ?? {}).filter(([, entry]) => entry.heldMinutes > 0 || entry.restUntil > nowMs);
    lines.push(`♻️ Card rotation: on. A card leads for up to ${settings.behavior.cardRotationHoldMinutes} min a day, then rests ${settings.behavior.cardRotationRestMinutes} min.`);
    if (rotationState?.day !== rotationDayKey() || entries.length === 0) {
      lines.push("   No card has led long enough to rest yet.");
    } else {
      for (const [key, entry] of entries) {
        const label = PRIORITY_LABELS[key] ?? key;
        const resting = entry.restUntil > nowMs ? `resting ${Math.ceil((entry.restUntil - nowMs) / 60000)} more min` : `${Math.round(entry.heldMinutes)} of ${settings.behavior.cardRotationHoldMinutes} min used`;
        lines.push(`   ${label}: ${resting}.`);
      }
    }
  } else {
    lines.push("♻️ Card rotation: off. The top card stays up as long as it has something to say.");
  }

  if (settings.behavior.reminderAlertEnabled) {
    lines.push(`✅ Reminder window: from ${settings.behavior.reminderLeadHours}h before a due time until ${settings.behavior.reminderOverdueHours}h after. Reminders with no time set show during their own day (from ${MORNING_START_HOUR}:00) instead.`);
  }

  // Anything manually silenced, and when it comes back.
  const hidden = activeDismissals();
  const hiddenKeys = Object.keys(hidden);
  lines.push(hiddenKeys.length === 0
    ? "🙈 Nothing is manually hidden."
    : `🙈 Manually hidden: ${hiddenKeys.map((key) => `${PRIORITY_LABELS[key] ?? key} (back ${formatClockTime(new Date(hidden[key]), settings)})`).join(", ")}. Un-hide from the main menu.`);

  if (settings.behavior.sunsetAlertEnabled) {
    const times = getSunTimes(weather);
    const soon = minutesUntilSunset(weather, settings.behavior.sunsetLeadMinutes);
    lines.push(!times
      ? "🌇 Sunset countdown: on, but there's no sunset time yet."
      : soon != null
      ? `🌇 Sunset countdown: showing, ${soon} min to sunset at ${formatClockTime(times.sunset, settings)}.`
      : `🌇 Sunset countdown: not yet. Sunset is at ${formatClockTime(times.sunset, settings)} and the card shows ${settings.behavior.sunsetLeadMinutes} min before.`);
  }

  lines.push(settings.behavior.leaveByAlertEnabled
    ? `🏃 Leave-by alerts: on. Shows ${settings.behavior.leaveByLeadMinutes} min before you need to leave, with a ${settings.behavior.leaveByBufferMinutes} min buffer. Won't show if it can't get a real route.`
    : "🏃 Leave-by alerts: off. Turn on under Calendar & Events to get \"Leave in N min\" for events with a location (needs Location access).");

  const weather = await fetchWeather(settings);
  if (weather) {
    lines.push(`🌤️ Weather OK: ${formatTemperature(weather, settings)}, ${describeWeather(weather)}.`);
  } else {
    lines.push(`❌ Weather: nothing could be fetched. Check that Scriptable has Location access and a connection${hasApiKey(settings) ? ", and that the OpenWeatherMap key is right (new ones take a few minutes to start working)" : ""}.`);
  }
  if (settings.weather.severeAlertsEnabled) {
    const alerts = await fetchSevereWeatherAlerts(settings, weather);
    lines.push(alerts == null
      ? "⚠️ Couldn't check National Weather Service alerts (no weather coordinates yet, or the request failed)."
      : `🚨 ${alerts.length} active Severe/Extreme NWS alert(s) for this location.`);
    if (alerts && alerts.length > 0) {
      const seen = getCacheEntry(SEVERE_ALERT_SEEN_KEY, null)?.data ?? {};
      const key = severeAlertIdentity(alerts[0]);
      const firstSeen = seen[key];
      const windowMs = settings.weather.severeAlertProminentMinutes * 60000;
      if (!firstSeen) {
        lines.push(`   "${key}" hasn't shown yet. It gets the whole widget for ${settings.weather.severeAlertProminentMinutes} min on the next refresh.`);
      } else {
        const heldFor = Math.round((Date.now() - firstSeen) / 60000);
        lines.push(Date.now() - firstSeen < windowMs
          ? `   "${key}" first seen ${heldFor} min ago. Leads for another ${Math.max(Math.round((windowMs - (Date.now() - firstSeen)) / 60000), 1)} min.`
          : `   "${key}" first seen ${heldFor} min ago. It had its turn, so it stays as a small note until the alert ends.`);
      }
    }
  }

  if (settings.weather.forecastEnabled) {
    const forecast = await fetchForecast(settings, weather);
    if (forecast) {
      const rainMinutes = findImminentRainMinutes(forecast.minutely15, settings.behavior.rainNowcastLookaheadMinutes);
      lines.push(`🌦️ Forecast OK: today ${Math.round(forecast.todayHigh)}°/${Math.round(forecast.todayLow)}°, tomorrow high ${Math.round(forecast.tomorrowHigh)}°. ${rainMinutes != null ? `Rain in ~${rainMinutes}m.` : "No rain in the nowcast window."}`);
      const uvNow = currentUvIndex(forecast);
      const peak = uvPeakAhead(forecast);
      if (uvNow == null) {
        lines.push(`☀️ UV: no hourly data yet. It'll show up on the next refresh. Day's peak ${forecast.uvMaxToday ?? "?"}.`);
      } else {
        const alerting = uvNow >= settings.behavior.uvAlertThreshold;
        lines.push(`☀️ UV right now: ${uvNow.toFixed(1)} (alerts at ${settings.behavior.uvAlertThreshold}+, 9:00 to 16:00). Day's peak ${forecast.uvMaxToday ?? "?"}${peak ? `, highest still ahead ${peak.uv.toFixed(1)} at ${formatClockTime(new Date(peak.time), settings)}` : ""}. ${alerting ? "High enough to show the warning." : "Not high enough to show the warning."}`);
      }
      if (settings.behavior.rainLaterEnabled) {
        const later = findRainLaterToday(forecast.hourlyRainChance, settings.behavior.rainLaterThresholdPercent, RAIN_LATER_MIN_LEAD_MINUTES);
        const peak = Math.max(0, ...(forecast.hourlyRainChance ?? []).map((entry) => entry.chance));
        lines.push(later
          ? `☂️ Rain later today: ${later.chance}% around ${formatClockTime(new Date(later.time), settings)}${isAmbientCardHour("rain-later") ? "" : " (outside the morning window, so it won't show)"}.`
          : `☂️ Rain later today: nothing at/above ${settings.behavior.rainLaterThresholdPercent}% for the rest of today (peak ${peak}%).`);
      }
    } else {
      lines.push("⚠️ Couldn't fetch the Open-Meteo forecast (no weather coordinates yet, or the request failed).");
    }
  }

  if (settings.behavior.aqiAlertEnabled) {
    const aqi = await fetchAirQuality(settings, weather);
    lines.push(Number.isFinite(aqi)
      ? `🫁 Air quality: US AQI ${Math.round(aqi)} (alerts at ${settings.behavior.aqiAlertThreshold}+).`
      : "⚠️ Couldn't fetch air quality (no weather coordinates yet, or the request failed).");
  }

  const holiday = todaysHoliday(settings);
  lines.push(holiday ? `🎉 Today is ${holiday}` : "🎉 No holiday today.");

  if (settings.behavior.contactBirthdaysEnabled) {
    const birthdays = await fetchTodaysBirthdays(settings);
    lines.push(birthdays.length > 0
      ? `🎂 ${birthdays.length} birthday(s) today: ${birthdays.join(", ")}`
      : "🎂 No birthdays found today on a \"Birthdays\" calendar. Make sure your Contacts have birthdays saved.");
  }

  if (settings.behavior.reminderAlertEnabled) {
    const dueReminders = await fetchDueReminders(settings);
    lines.push(dueReminders.length > 0
      ? `✅ ${dueReminders.length} reminder(s) due/overdue: "${dueReminders[0].title}"${dueReminders.length > 1 ? ", ..." : ""}`
      : "✅ No reminders due or overdue right now.");
  }

  const alert = new Alert();
  alert.title = "Diagnostics";
  alert.message = lines.join("\n\n");
  alert.addAction("Done");
  await alert.presentAlert();
}

async function checkPermission(name, testFn) {
  try {
    await testFn();
    console.log(`${name}: granted`);
    return { name, granted: true };
  } catch (e) {
    console.warn(`${name}: not granted (${e.message})`);
    return { name, granted: false, error: e.message };
  }
}

async function presentPermissionResult(name, granted) {
  const alert = new Alert();
  alert.title = granted ? "Access Granted" : "Access Not Granted";
  alert.message = granted
    ? `${name} is working.`
    : `${name} isn't available. It was either denied or iOS never asked.`;
  alert.addAction("Continue");
  await alert.presentAlert();
}

async function runPermissionCheck() {
  const checks = [
    { name: "Location", run: async () => { await Location.current(); } },
    { name: "Calendar (Events)", run: async () => { await Calendar.forEvents(); } },
    { name: "Reminders", run: async () => { await Calendar.forReminders(); } },
    {
      name: "Contacts",
      run: async () => {
        const container = await ContactsContainer.default();
        await Contact.all([container]);
      },
    },
    {
      name: "Notifications",
      run: async () => {
        const notification = new Notification();
        notification.title = "Live Context Permission Check";
        notification.body = "This is just a test. You can clear it.";
        await notification.schedule();
      },
    },
    { name: "Photos", run: async () => { await Photos.fromLibrary(); } },
  ];

  const results = [];
  for (const check of checks) {
    const result = await checkPermission(check.name, check.run);
    results.push(result);
    await presentPermissionResult(result.name, result.granted);
  }

  const summary = new Alert();
  summary.title = "Permission Check Summary";
  summary.message = results.map((r) => `${r.granted ? "✅" : "❌"} ${r.name}`).join("\n");
  summary.addAction("Done");
  await summary.presentAlert();
}

// Shows what the widget is actually displaying right now and offers to silence it.
async function presentDismissMenu() {
  const settings = getCurrentSettings();
  const weather = await fetchWeather(settings);
  const model = await buildWidgetModel(settings, weather, false);
  const key = model.priority;
  const label = PRIORITY_LABELS[key] ?? key;

  if (UNDISMISSABLE.has(key)) {
    const why = new Alert();
    why.title = key === "severe-weather" ? "Severe weather can't be hidden" : "Nothing to hide";
    why.message = key === "severe-weather"
      ? "The widget is showing an active National Weather Service warning. It shrinks to a small note after a few minutes. If you don't want these, turn them off in Edit Settings → What shows → Severe weather."
      : "The widget is only showing the greeting and weather right now.";
    why.addAction("OK");
    await why.present();
    return;
  }

  const alert = new Alert();
  alert.title = `Hide "${label}"?`;
  alert.message = "It comes back on its own. The next card takes its place until then.";
  alert.addAction("For the next 2 hours");
  alert.addAction("For the next 4 hours");
  alert.addAction("For the rest of today");
  alert.addCancelAction("Cancel");

  const choice = await alert.present();
  if (choice === -1) return;

  const hours = [2, 4, null][choice];
  const until = dismissCard(key, hours);

  const done = new Alert();
  done.title = `"${label}" hidden`;
  done.message = hours == null ? "Back tomorrow morning." : `Back at ${formatClockTime(new Date(until), settings)}.`;
  done.addAction("OK");
  await done.present();
}

async function presentPreviewSizeMenu() {
  const sizes = [
    { key: "small", label: "Small" },
    { key: "medium", label: "Medium" },
    { key: "large", label: "Large" },
    { key: "accessoryInline", label: "Lock Screen: Above the Time" },
    { key: "accessoryCircular", label: "Lock Screen: Circle" },
    { key: "accessoryRectangular", label: "Lock Screen: Rectangle" },
  ];
  if (Device.isPad()) sizes.splice(3, 0, { key: "extraLarge", label: "Extra Large" });
  // iPhone Duo's portrait extra large (Scriptable 1.8, iOS 27) where the device has one.
  if (typeof new ListWidget().presentExtraLargePortrait === "function") sizes.splice(3, 0, { key: "extraLargePortrait", label: "Extra Large (iPhone Duo)" });
  return presentActionSheet("Preview Size", null, sizes);
}

const SETTINGS_SECTIONS = [
  {
    title: "Appearance",
    description: "Icons, background image, and text color.",
    fields: [
      {
        label: "🧱 Layout",
        description: "Minimal is just the date and weather, plus one thing when it needs you. Glance shows what's next on the left and the weather on the right. Classic gives each kind of news its own card.",
        get: (s) => ({ glance: "Glance", minimal: "Minimal" })[s.behavior.layout] ?? "Classic",
        apply: (s, value) => { s.behavior.layout = value.toLowerCase(); },
        choices: ["Minimal", "Glance", "Classic"],
      },
      {
        label: "👋 Greeting Hours",
        description: "Glance layout only. The hours the greeting is the headline, like 5-10 for 5 AM to 10 AM. After that, the headline is whatever is next. Set both numbers the same to turn the greeting off.",
        get: (s) => `${s.behavior.greetingStartHour}-${s.behavior.greetingEndHour}`,
        apply: (s, value) => {
          const match = String(value).match(/^\s*(\d{1,2})\s*[-\u2013]\s*(\d{1,2})\s*$/);
          if (!match) return;
          s.behavior.greetingStartHour = clamp(Number(match[1]), 0, 24);
          s.behavior.greetingEndHour = clamp(Number(match[2]), 0, 24);
        },
      },
      {
        label: "🖼️ Icon Style",
        description: "Use system icons or emoji in the widget.",
        get: (s) => (s.behavior.iconStyle === "emoji" ? "Emoji" : "Glyphs"),
        apply: (s, value) => { s.behavior.iconStyle = value === "Emoji" ? "emoji" : "glyph"; },
        choices: ["Glyphs", "Emoji"],
      },
      {
        label: "↔️ Text Alignment",
        description: "Lines up all the text left, center or right.",
        get: (s) => {
          const labels = { left: "Left", center: "Center", right: "Right" };
          return labels[s.behavior.textAlignment] ?? "Center";
        },
        apply: (s, value) => { s.behavior.textAlignment = value.toLowerCase(); },
        choices: ["Left", "Center", "Right"],
      },
      {
        label: "🪟 See-Through Background",
        description: "Shows your real wallpaper behind the widget. Needs Scriptable 1.8 and iOS 27.2 or later. Turn it off to use a background image instead. Older versions of iOS always use the image.",
        get: (s) => (s.behavior.transparentBackground !== false ? "On" : "Off"),
        apply: (s, value) => { s.behavior.transparentBackground = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🫥 Hide Glass Edge",
        description: "iOS draws a shiny rim around see-through widgets. This hides most of it on the medium widget. Pick how bright your wallpaper is behind the widget, or Dark at Night if it changes. Dark at Night follows the Dark Hours below. It was made on an iPhone Duo, so turn it off if it looks wrong on yours.",
        get: (s) => ({ dark: "Dark Wallpaper", medium: "Medium Wallpaper", light: "Light Wallpaper", night: "Dark at Night" })[s.behavior.glassEdge] ?? "Off",
        apply: (s, value) => { s.behavior.glassEdge = { "Dark Wallpaper": "dark", "Medium Wallpaper": "medium", "Light Wallpaper": "light", "Dark at Night": "night" }[value] ?? "off"; },
        choices: ["Off", "Dark Wallpaper", "Medium Wallpaper", "Light Wallpaper", "Dark at Night"],
      },
      {
        label: "🎨 Background Image",
        description: "A picture to use behind the widget. Make one with More → Create Background or pick one here. Skip this if your Home Screen icons are set to Clear, since iOS already makes the widget see-through.",
        get: (s) => (s.behavior.backgroundImageEnabled ? "Set" : "Not set"),
        apply: (s, value) => { s.behavior.backgroundImageEnabled = value; },
        isBackgroundImagePicker: true,
        backgroundImageVariant: "light",
      },
      {
        label: "🌑 Dark Background Image",
        description: "A second picture for Dark Mode. Make one with More → Create Background using a Dark Mode screenshot, or pick one here. It shows during the Dark Hours below. If you only set one picture, that one always shows.",
        get: (s) => (s.behavior.darkBackgroundImageEnabled ? "Set" : "Not set"),
        apply: (s, value) => { s.behavior.darkBackgroundImageEnabled = value; },
        isBackgroundImagePicker: true,
        backgroundImageVariant: "dark",
      },
      {
        label: "🕥 Dark Hours Start",
        description: "The hour the dark picture starts showing, from 0 to 23. 20 is 8 PM. Ignored when Use Actual Sunset/Sunrise is on.",
        get: (s) => String(s.behavior.darkBackgroundStartHour),
        apply: (s, value) => {
          const hour = Number(value);
          if (Number.isFinite(hour)) s.behavior.darkBackgroundStartHour = clamp(Math.round(hour), 0, 23);
        },
      },
      {
        label: "🕖 Dark Hours End",
        description: "The hour the dark picture stops showing, from 0 to 23. 7 is 7 AM. Ignored when Use Actual Sunset/Sunrise is on.",
        get: (s) => String(s.behavior.darkBackgroundEndHour),
        apply: (s, value) => {
          const hour = Number(value);
          if (Number.isFinite(hour)) s.behavior.darkBackgroundEndHour = clamp(Math.round(hour), 0, 23);
        },
      },
      {
        label: "🌇 Use Actual Sunset/Sunrise",
        description: "Shows the dark picture from sunset to sunrise instead of the hours above. Widgets can't tell if your phone is in Dark Mode, so this is the closest match.",
        get: (s) => (s.behavior.darkBackgroundUseSunset ? "On" : "Off"),
        apply: (s, value) => { s.behavior.darkBackgroundUseSunset = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌓 Background Text Color",
        description: "The text color over your wallpaper or picture. White works for most. Pick Dark for a bright wallpaper, or Auto to switch with light and dark mode.",
        get: (s) => ({ dark: "Dark", auto: "Auto" })[s.behavior.backgroundImageTextColor] ?? "White",
        apply: (s, value) => { s.behavior.backgroundImageTextColor = value.toLowerCase(); },
        choices: ["White", "Dark", "Auto"],
      },
      {
        label: "🔅 Background Dimming",
        description: "Darkens your background picture a little so the text is easier to read. Leave it off if you want the picture to match your wallpaper exactly.",
        get: (s) => {
          const labels = { off: "Off", subtle: "Subtle", standard: "Standard" };
          return labels[s.behavior.backgroundDimming] ?? "Off";
        },
        apply: (s, value) => {
          const internal = { Off: "off", Subtle: "subtle", Standard: "standard" };
          const newDimming = internal[value] ?? "off";
          if (newDimming !== s.behavior.backgroundDimming) {
            clearScrimmedBackground("light");
            clearScrimmedBackground("dark");
          }
          s.behavior.backgroundDimming = newDimming;
        },
        choices: ["Off", "Subtle", "Standard"],
      },
      {
        label: "🩶 Pill Text Color",
        description: "The text color inside the colored badges. Only matters with a background picture. If your icons are set to Clear and the badges look blank, change Pill Style instead.",
        get: (s) => (s.behavior.backgroundImagePillTextColor === "dark" ? "Dark" : "White"),
        apply: (s, value) => { s.behavior.backgroundImagePillTextColor = value === "Dark" ? "dark" : "white"; },
        choices: ["White", "Dark"],
      },
      {
        label: "🖤 Text Shadow",
        description: "Adds a soft shadow behind the text so you can read it over any picture. Only matters with a background picture.",
        get: (s) => (s.behavior.backgroundImageTextShadowEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.backgroundImageTextShadowEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "💊 Pill Style",
        description: "How the date, temperature and battery badges look. If your icons are set to Clear and the badges look blank, use Outlined or Plain Text.",
        get: (s) => {
          const labels = { filled: "Filled", outlined: "Outlined", text: "Plain Text" };
          return labels[s.behavior.pillStyle] ?? "Filled";
        },
        apply: (s, value) => {
          const internal = { Filled: "filled", Outlined: "outlined", "Plain Text": "text" };
          s.behavior.pillStyle = internal[value] ?? "filled";
        },
        choices: ["Filled", "Outlined", "Plain Text"],
      },
      {
        label: "👆 Tap to Open",
        description: "Tapping the widget opens the app that matches what it's showing. Calendar for an event, Maps for a place, Weather for weather and Stocks for the recap.",
        get: (s) => (s.behavior.tapToOpenEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.tapToOpenEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "✅ Tap Actions",
        description: "Glance layout, Scriptable 1.8 or later. Tap a reminder to mark it done, or tap the weather to refresh it.",
        get: (s) => (s.behavior.widgetActionsEnabled !== false ? "On" : "Off"),
        apply: (s, value) => { s.behavior.widgetActionsEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "📊 Progress Bars",
        description: "Glance layout, Scriptable 1.8 or later. Adds a thin bar for things like time until you leave, chance of rain or battery.",
        get: (s) => (s.behavior.progressBarsEnabled !== false ? "On" : "Off"),
        apply: (s, value) => { s.behavior.progressBarsEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
    ],
  },
  {
    title: "Priorities",
    description: "Which info wins when several apply at once.",
    fields: [
      {
        label: "🔢 Priority Order",
        description: "The highest card on this list that has something to say gets the widget. Move the ones you care about up. Severe weather always stays on top.",
        get: (s) => (s.behavior.priorityOrder ? "Customized" : "Default"),
        apply: (s, value) => {
          s.behavior.priorityOrder =
            JSON.stringify(value) === JSON.stringify(DEFAULT_PRIORITY_ORDER) ? null : value;
        },
        isPriorityOrderPicker: true,
      },
      {
        label: "🃏 Secondary Cards",
        description: "Shows what else is going on in small chips under the main card. One on medium and up to two on large. Small widgets don't have room.",
        get: (s) => (s.behavior.multiCardEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.multiCardEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🎂 All-Day Card Cutoff",
        description: "Birthdays and holidays lead until this hour, then other cards get a turn. 24 keeps them up all day and 0 turns them off.",
        get: (s) => String(s.behavior.allDayCardEndHour),
        apply: (s, value) => {
          const hour = Number(value);
          if (Number.isFinite(hour)) s.behavior.allDayCardEndHour = clamp(Math.round(hour), 0, 24);
        },
        suffix: ":00",
      },
      {
        label: "♻️ Card Rotation",
        description: "Keeps one card from holding the widget all day. After the Hold Time it takes a break for the Rest Time and the next card gets a turn. Rain, arrivals, low battery, the commute, Shortcuts messages and events within the hour never get rotated out.",
        get: (s) => (s.behavior.cardRotationEnabled ? "On" : "Off"),
        apply: (s, value) => {
          const enabled = value === "On";
          if (!enabled && s.behavior.cardRotationEnabled) clearCacheEntry(CARD_ROTATION_KEY);
          s.behavior.cardRotationEnabled = enabled;
        },
        choices: ["On", "Off"],
      },
      {
        label: "⏱ Card Hold Time",
        description: "How long one card can lead in a day before it takes a break.",
        get: (s) => String(s.behavior.cardRotationHoldMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.cardRotationHoldMinutes = Math.max(Math.round(minutes), MIN_REFRESH_MINUTES);
        },
        suffix: "min",
      },
      {
        label: "😴 Card Rest Time",
        description: "How long a card waits before it can lead again. 0 lets it come back as soon as something else has had a turn.",
        get: (s) => String(s.behavior.cardRotationRestMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.cardRotationRestMinutes = Math.max(Math.round(minutes), 0);
        },
        suffix: "min",
      },
      {
        label: "🌤️ Lock Screen Shows Weather",
        description: "Turn this on if your Lock Screen already has Apple's weather. The Live Context widgets there will show something else instead. Severe weather still comes through.",
        get: (s) => (s.behavior.lockScreenShowsWeather ? "On" : "Off"),
        apply: (s, value) => { s.behavior.lockScreenShowsWeather = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🧠 Smart Priorities",
        description: "Learns what time of day you get steps, sleep, activity, stocks and music, then puts those five in a better order. Nothing else moves. What it learns stays on your device, and turning this off deletes it.",
        get: (s) => (s.behavior.smartPrioritiesEnabled ? "On" : "Off"),
        apply: (s, value) => {
          const enabled = value === "On";
          if (!enabled && s.behavior.smartPrioritiesEnabled) clearCacheEntry(ROUTINE_STATS_KEY);
          s.behavior.smartPrioritiesEnabled = enabled;
        },
        choices: ["On", "Off"],
      },
    ],
  },
  {
    title: "Weather",
    description: "Weather setup: API key, units, and display.",
    fields: [
      {
        label: "🔑 API Key",
        description: "Optional. Weather works without one. Add a free key from openweathermap.org if you'd rather use OpenWeatherMap.",
        get: (s) => s.weather.apiKey,
        apply: (s, value) => { s.weather.apiKey = value; },
        mask: true,
      },
      {
        label: "🏙️ City ID",
        description: "Needs an OpenWeatherMap key. Sets one city for the weather. Leave it blank to use your location.",
        get: (s) => s.weather.cityId ?? "",
        apply: (s, value) => { s.weather.cityId = value || null; },
        allowBlank: true,
        emptyLabel: "Current location",
      },
      {
        label: "🌡️ Temperature Units",
        description: "Fahrenheit or Celsius, everywhere in the widget.",
        get: (s) => {
          const labels = { imperial: "Fahrenheit", metric: "Celsius" };
          return labels[s.weather.units] ?? "Fahrenheit";
        },
        apply: (s, value) => {
          const internal = { Fahrenheit: "imperial", Celsius: "metric" };
          const newUnits = internal[value] ?? "imperial";
          if (newUnits !== s.weather.units) {
            clearCacheEntry(WEATHER_CACHE_KEY);
            clearCacheEntry(FORECAST_CACHE_KEY);
          }
          s.weather.units = newUnits;
        },
        choices: ["Fahrenheit", "Celsius"],
      },
      {
        label: "🌦️ Forecast Data",
        description: "Free forecast from Open-Meteo, no key needed. Morning High, Rain Nowcast, Temp Swing and UV alerts all need this on.",
        get: (s) => (s.weather.forecastEnabled ? "On" : "Off"),
        apply: (s, value) => { s.weather.forecastEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🥵 Feels-Like Temps",
        description: "Shows \"Feels 97°F\" when it feels a lot different than the real temperature.",
        get: (s) => (s.behavior.feelsLikeEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.feelsLikeEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌅 Morning High",
        description: "Adds today's high to the temperature in the morning, like \"86°F ↑96°\".",
        get: (s) => (s.behavior.morningBriefingEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.morningBriefingEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
    ],
  },
  {
    title: "Weather Alerts",
    description: "Conditions that temporarily take over the widget.",
    fields: [
      {
        label: "🌧️ Active Precipitation",
        description: "Rain or snow takes over the widget while it's falling.",
        get: (s) => (s.behavior.weatherAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.weatherAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "☔️ Rain Nowcast",
        description: "Counts down to rain that's about to start, like \"Rain starting in 10 mins\". This shows ahead of your next event.",
        get: (s) => (s.behavior.rainNowcastEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.rainNowcastEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⏳ Rain Alert Window",
        description: "How soon the rain has to be before the countdown shows.",
        get: (s) => String(s.behavior.rainNowcastLookaheadMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.rainNowcastLookaheadMinutes = minutes;
        },
        suffix: "min",
      },
      {
        label: "🌇 Sunset Countdown",
        description: "Counts down the last bit of daylight, like \"Sunset in 40 min\".",
        get: (s) => (s.behavior.sunsetAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.sunsetAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⏳ Sunset Lead Time",
        description: "How long before sunset the countdown starts. The last 60 minutes are called golden hour.",
        get: (s) => String(s.behavior.sunsetLeadMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.sunsetLeadMinutes = clamp(Math.round(minutes), 5, 240);
        },
        suffix: "min",
      },
      {
        label: "🌂 Weather at Events",
        description: "Warns you when rain is likely or it'll be 95°F (35°C) or hotter at an event today, like \"Rain likely for Soccer · 70% at 5:00 PM\". Only works for events with a location. Uses the same rain chance as Rain Later Today.",
        get: (s) => (s.behavior.eventWeatherEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.eventWeatherEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "☂️ Rain Later Today",
        description: "Tells you in the morning if rain is likely later in the day.",
        get: (s) => (s.behavior.rainLaterEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.rainLaterEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "💧 Rain Later Threshold",
        description: "The chance of rain needed before the morning warning shows.",
        get: (s) => String(s.behavior.rainLaterThresholdPercent),
        apply: (s, value) => {
          const percent = Number(value);
          if (Number.isFinite(percent)) s.behavior.rainLaterThresholdPercent = clamp(Math.round(percent), 1, 100);
        },
        suffix: "%",
      },
      {
        label: "🚨 Severe Weather Alerts",
        description: "A Severe or Extreme alert from the National Weather Service takes over the widget. US only.",
        get: (s) => (s.weather.severeAlertsEnabled ? "On" : "Off"),
        apply: (s, value) => { s.weather.severeAlertsEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⏱️ Alert Prominent Window",
        description: "How many minutes a new severe alert fills the widget. After that it's a small note under the main card.",
        get: (s) => String(s.weather.severeAlertProminentMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.weather.severeAlertProminentMinutes = Math.max(minutes, 1);
        },
        suffix: "min",
      },
      {
        label: "🌡️ Temp Swing Alert",
        description: "Tells you in the evening if tomorrow will be a lot hotter or colder, like \"Colder Tomorrow\".",
        get: (s) => (s.behavior.tempSwingAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.tempSwingAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "↕️ Swing Threshold",
        description: "How many degrees tomorrow's high has to change to show the Temp Swing alert.",
        get: (s) => String(s.behavior.tempSwingThresholdDegrees),
        apply: (s, value) => {
          const degrees = Number(value);
          if (Number.isFinite(degrees)) s.behavior.tempSwingThresholdDegrees = Math.max(degrees, 1);
        },
        suffix: "°",
      },
      {
        label: "☀️ UV Alerts",
        description: "Shows a warning during the day when the UV index is high.",
        get: (s) => (s.behavior.uvAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.uvAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🔆 UV Threshold",
        description: "The UV index that shows the warning. 8 is very high and 11 is extreme.",
        get: (s) => String(s.behavior.uvAlertThreshold),
        apply: (s, value) => {
          const uv = Number(value);
          if (Number.isFinite(uv)) s.behavior.uvAlertThreshold = Math.max(uv, 1);
        },
      },
      {
        label: "😮‍💨 Air Quality Alerts",
        description: "Shows a warning when the air is unhealthy. Uses the US AQI scale.",
        get: (s) => (s.behavior.aqiAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.aqiAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🫁 AQI Threshold",
        description: "The AQI that shows the warning. 101 is unhealthy for sensitive groups and 151 is unhealthy for everyone.",
        get: (s) => String(s.behavior.aqiAlertThreshold),
        apply: (s, value) => {
          const aqi = Number(value);
          if (Number.isFinite(aqi)) s.behavior.aqiAlertThreshold = Math.max(aqi, 1);
        },
      },
    ],
  },
  {
    title: "Stocks",
    description: "A ticker recap on the widget after the market closes.",
    fields: [
      {
        label: "📈 Market Recap",
        description: "Shows your stocks for a while after the US market closes at 4 PM Eastern on weekdays.",
        get: (s) => (s.stocks.enabled ? "On" : "Off"),
        apply: (s, value) => { s.stocks.enabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "💹 Tickers",
        description: "Up to 4 stock symbols with commas between them, like AAPL, TSLA, MSFT, VOO. Leave it blank to turn the recap off.",
        get: (s) => s.stocks.tickers.join(", "),
        apply: (s, value) => {
          s.stocks.tickers = value
            .split(",")
            .map((ticker) => ticker.trim().toUpperCase())
            .filter(Boolean)
            .slice(0, MAX_STOCK_TICKERS);
        },
        allowBlank: true,
        emptyLabel: "None",
      },
      {
        label: "⏱️ Display Window",
        description: "How many minutes the recap stays up after the market closes.",
        get: (s) => String(s.stocks.displayMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.stocks.displayMinutes = Math.max(minutes, 1);
        },
        suffix: "min",
      },
    ],
  },
  {
    title: "Profile",
    description: "Your name, locale, birthday, and date display.",
    fields: [
      {
        label: "👤 Your Name",
        description: "Used in the greeting, like \"Good morning, Alex\".",
        get: (s) => s.user.name,
        apply: (s, value) => { s.user.name = value; },
      },
      {
        label: "🌐 Locale",
        description: "How the date is written, like en-US or en-GB.",
        get: (s) => s.user.locale,
        apply: (s, value) => { s.user.locale = value; },
      },
      {
        label: "🎂 Birthday",
        description: "Your birthday as MM-DD, like 03-15. You'll get a birthday message that day. Leave it blank to turn it off.",
        get: (s) => s.user.birthday ?? "",
        apply: (s, value) => {
          if (value === "") { s.user.birthday = null; return; }
          if (/^\d{1,2}-\d{1,2}$/.test(value)) s.user.birthday = value;
        },
        allowBlank: true,
        emptyLabel: "Not set",
      },
      {
        label: "🗓️ Show Date",
        description: "Shows the date. It's off on iPad to start, since the status bar already has it.",
        get: (s) => (s.behavior.showDate ? "On" : "Off"),
        apply: (s, value) => { s.behavior.showDate = value === "On"; },
        choices: ["On", "Off"],
      },
    ],
  },
  {
    title: "Calendar & Events",
    description: "Which calendars to check, and how events get featured.",
    fields: [
      {
        label: "🗂️ Calendars",
        description: "The calendars to check for events. If you don't pick any, it checks all of them.",
        get: (s) => {
          const ids = s.behavior.calendarIds ?? [];
          return ids.length === 0 ? "All calendars" : `${ids.length} selected`;
        },
        apply: (s, value) => { s.behavior.calendarIds = value; },
        isCalendarPicker: true,
      },
      {
        label: "🧑‍💼 Work Schedule Calendar",
        description: "The calendar your work shifts are on. When it's set, the morning commute only shows on days you have a shift. If that calendar goes missing, the commute stays hidden until you pick it again. Leave it as None to use Work Days.",
        get: (s) => (s.location.workScheduleCalendarId ? s.location.workScheduleCalendarTitle || "Set" : "Not set"),
        // `value` is the picked Calendar, or null for None.
        apply: (s, value) => {
          s.location.workScheduleCalendarId = value?.identifier ?? "";
          s.location.workScheduleCalendarTitle = value?.title ?? "";
        },
        isSingleCalendarPicker: true,
      },
      {
        label: "📅 Event Lookahead",
        description: "How many hours ahead to look for your next event.",
        get: (s) => String(s.behavior.eventLookaheadHours),
        apply: (s, value) => {
          const hours = Number(value);
          if (Number.isFinite(hours)) s.behavior.eventLookaheadHours = hours;
        },
        suffix: "hr",
      },
      {
        label: "🔔 Event Alerts",
        description: "Your next event takes over the widget with a countdown.",
        get: (s) => (s.behavior.eventAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.eventAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⭐️ High-Value Alerts",
        description: "Events with one of the keywords below go to the top of the widget, even above rain.",
        get: (s) => (s.behavior.highValueEventAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.highValueEventAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⚠️ Double-Booked Alerts",
        description: "Tells you when two events today overlap, like \"Double-booked 2:00 PM\". Skips anything over three hours, like a work shift, and overlaps under five minutes.",
        get: (s) => (s.behavior.conflictAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.conflictAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "📆 Today's Events Only",
        description: "Keeps tomorrow's events off today's widget, including the Coming up list and the Wind Down preview. Turn it off if you want to see tomorrow morning's events today.",
        get: (s) => (s.behavior.sameDayEventsOnly ? "On" : "Off"),
        apply: (s, value) => { s.behavior.sameDayEventsOnly = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🏃 Leave-By Alerts",
        description: "Works out when to leave for your next event, like \"Leave in 6 min\". It uses the driving time plus the buffer below. Needs Location, and stays hidden if it can't get a real route. Tap it for directions.",
        get: (s) => (s.behavior.leaveByAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.leaveByAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🅿️ Leave-By Buffer",
        description: "Extra minutes for parking and walking in.",
        get: (s) => String(s.behavior.leaveByBufferMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.leaveByBufferMinutes = Math.max(Math.round(minutes), 0);
        },
        suffix: "min",
      },
      {
        label: "⏰ Leave-By Lead Time",
        description: "How long before you need to leave the alert starts showing. It stays up if you're running late.",
        get: (s) => String(s.behavior.leaveByLeadMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.behavior.leaveByLeadMinutes = Math.max(Math.round(minutes), 1);
        },
        suffix: "min",
      },
      {
        label: "📣 High-Value Display Window",
        description: "How close a keyword event has to be before it takes over the widget. This keeps a flight three days away from sitting there the whole time.",
        get: (s) => String(s.behavior.highValueDisplayHours),
        apply: (s, value) => {
          const hours = Number(value);
          if (Number.isFinite(hours)) s.behavior.highValueDisplayHours = Math.max(hours, 0);
        },
        suffix: "hr",
      },
      {
        label: "🏷️ High-Value Keywords",
        description: "Words to look for in event titles, with commas between them. Regex works too. Leave it blank to clear the list.",
        get: (s) => s.behavior.highValueKeywords.join(", "),
        apply: (s, value) => {
          s.behavior.highValueKeywords = value
            .split(",")
            .map((keyword) => keyword.trim())
            .filter(Boolean);
        },
        allowBlank: true,
      },
      {
        label: "🚗 Time-to-Leave Estimate",
        description: "Shows the driving time next to your event, like \"~12 min away\". It doesn't know about traffic. If the route can't be found, it guesses from the distance and the speed below.",
        get: (s) => (s.behavior.travelEstimateEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.travelEstimateEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "✨ Little Moments",
        description: "Minimal layout only. A small surprise now and then, like a full moon, Friday afternoon or the longest day of the year.",
        get: (s) => (s.behavior.littleMomentsEnabled !== false ? "On" : "Off"),
        apply: (s, value) => { s.behavior.littleMomentsEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🎉 Holiday Greetings",
        description: "US holidays like Christmas, Thanksgiving and July 4th get their own greeting.",
        get: (s) => (s.behavior.holidayAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.holidayAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🎂 Contacts' Birthdays",
        description: "Shows when someone in your Contacts has a birthday today. Uses your Birthdays calendar, so it only needs Calendar access.",
        get: (s) => (s.behavior.contactBirthdaysEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.contactBirthdaysEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "✅ Reminders Due",
        description: "Shows a reminder around the time it's due. The two settings below control how early it shows and how long it stays.",
        get: (s) => (s.behavior.reminderAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.reminderAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⏳ Reminder Lead Time",
        description: "How long before it's due a reminder shows up. 0 waits until it's due. Reminders without a time show on the day they're due.",
        get: (s) => String(s.behavior.reminderLeadHours),
        apply: (s, value) => {
          const hours = Number(value);
          if (Number.isFinite(hours)) s.behavior.reminderLeadHours = Math.max(hours, 0);
        },
        suffix: "hr",
      },
      {
        label: "⌛️ Reminder Overdue Window",
        description: "How long a reminder stays up after it's due.",
        get: (s) => String(s.behavior.reminderOverdueHours),
        apply: (s, value) => {
          const hours = Number(value);
          if (Number.isFinite(hours)) s.behavior.reminderOverdueHours = Math.max(hours, 0);
        },
        suffix: "hr",
      },
      {
        label: "🗒 Agenda on Large Widget",
        description: "Adds a Coming up list of your next few events to the large widget. It hides during severe weather.",
        get: (s) => (s.behavior.largeAgendaEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.largeAgendaEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "☑️ Reminder Checklist",
        description: "Large and iPhone Duo widgets in the Glance layout. Lists today's reminders and any you missed. Tap one to mark it done. Needs Scriptable 1.8 and Reminders access. If it never shows, run Check Permissions from the menu.",
        get: (s) => (s.behavior.reminderChecklistEnabled !== false ? "On" : "Off"),
        apply: (s, value) => { s.behavior.reminderChecklistEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
    ],
  },
  {
    title: "Battery",
    description: "Low battery threshold and alerts.",
    fields: [
      {
        label: "🔋 Low Battery Threshold",
        description: "The battery percent that counts as low, from 0 to 100.",
        get: (s) => String(Math.round(s.behavior.lowBatteryThreshold * 100)),
        apply: (s, value) => {
          const percent = Number(value);
          if (Number.isFinite(percent)) s.behavior.lowBatteryThreshold = percent / 100;
        },
        suffix: "%",
      },
      {
        label: "🔌 Battery Alerts",
        description: "Shows a warning when your battery is low and not charging.",
        get: (s) => (s.behavior.batteryAlertEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.batteryAlertEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⚡️ Battery Shortcut",
        description: "A Shortcut to run when you tap the low battery warning, like one that turns on Low Power Mode. Type its name exactly. Leave it blank for nothing.",
        get: (s) => s.behavior.batteryShortcutName,
        apply: (s, value) => { s.behavior.batteryShortcutName = value; },
        allowBlank: true,
        emptyLabel: "None",
      },
    ],
  },
  {
    title: "Wind Down",
    description: "A nightly dark reminder screen.",
    fields: [
      {
        label: "🌙 Wind Down Mode",
        description: "Switches to a simple dark screen at night, during the hours below.",
        get: (s) => (s.behavior.windDownEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.windDownEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🕥 Start Hour",
        description: "The hour Wind Down starts, from 0 to 23. 22 is 10 PM.",
        get: (s) => String(s.behavior.windDownStartHour),
        apply: (s, value) => {
          const hour = Number(value);
          if (Number.isFinite(hour)) s.behavior.windDownStartHour = clamp(Math.round(hour), 0, 23);
        },
      },
      {
        label: "🕔 End Hour",
        description: "The hour Wind Down ends, from 0 to 23. 5 is 5 AM.",
        get: (s) => String(s.behavior.windDownEndHour),
        apply: (s, value) => {
          const hour = Number(value);
          if (Number.isFinite(hour)) s.behavior.windDownEndHour = clamp(Math.round(hour), 0, 23);
        },
      },
      {
        label: "🌇 Use Actual Sunset",
        description: "Starts Wind Down at sunset instead of the Start Hour above.",
        get: (s) => (s.behavior.windDownUseSunset ? "On" : "Off"),
        apply: (s, value) => { s.behavior.windDownUseSunset = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "💬 Message",
        description: "What Wind Down says when there's nothing else to show.",
        get: (s) => s.behavior.windDownMessage,
        apply: (s, value) => { s.behavior.windDownMessage = value; },
      },
      {
        label: "🔋 Charge Reminder",
        description: "Reminds you at night to charge if your battery is low and not plugged in.",
        get: (s) => (s.behavior.windDownChargeReminderEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.windDownChargeReminderEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🪫 Charge Threshold",
        description: "The battery percent that shows the charge reminder. It's higher than the daytime one so your phone lasts the night.",
        get: (s) => String(s.behavior.windDownChargeThresholdPercent),
        apply: (s, value) => {
          const percent = Number(value);
          if (Number.isFinite(percent)) s.behavior.windDownChargeThresholdPercent = clamp(Math.round(percent), 0, 100);
        },
        suffix: "%",
      },
      {
        label: "📅 Tomorrow Preview",
        description: "Shows your first event tomorrow, like \"First up: Standup at 9:00 AM\".",
        get: (s) => (s.behavior.windDownTomorrowEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.windDownTomorrowEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌘 Moon Phase Icon",
        description: "Shows tonight's real moon phase on clear nights.",
        get: (s) => (s.behavior.windDownMoonPhaseEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.windDownMoonPhaseEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌙 Wind Down Shortcut",
        description: "A Shortcut to run when you tap the widget during Wind Down, like a bedtime routine. Type its name exactly. Leave it blank to open Weather.",
        get: (s) => s.behavior.windDownShortcutName,
        apply: (s, value) => { s.behavior.windDownShortcutName = value; },
        allowBlank: true,
        emptyLabel: "None",
      },
    ],
  },
  {
    title: "Places",
    description: "Geofence alerts for saved addresses.",
    fields: [
      {
        label: "🧭 Geofence Alert",
        description: "Lets the widget know when you're near one of the addresses below. Needs Location.",
        get: (s) => (s.location.geofenceEnabled ? "On" : "Off"),
        apply: (s, value) => { s.location.geofenceEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "📏 Radius",
        description: "How close you have to be to an address, in meters.",
        get: (s) => String(s.location.radiusMeters),
        apply: (s, value) => {
          const radius = Number(value);
          if (Number.isFinite(radius)) s.location.radiusMeters = Math.max(radius, 0);
        },
        suffix: "m",
      },
      {
        label: "🪧 Place Card",
        description: "What happens when you're at Home, Work or the Gym. Context Only doesn't show the place, but Smart Priorities can learn from it. Show Card adds a card like \"At Home · since 9:02\".",
        get: (s) => (s.location.placeCardMode === "show" ? "Show Card" : "Context Only"),
        apply: (s, value) => { s.location.placeCardMode = value === "Show Card" ? "show" : "context"; },
        choices: ["Context Only", "Show Card"],
      },
      {
        label: "⏳ Place Card Duration",
        description: "How many minutes the place card stays up after you arrive. 0 keeps it up the whole time. Only matters when Place Card is set to Show Card.",
        get: (s) => String(s.location.geofenceLingerMinutes),
        apply: (s, value) => {
          const minutes = Number(value);
          if (Number.isFinite(minutes)) s.location.geofenceLingerMinutes = Math.max(minutes, 0);
        },
        suffix: "min",
      },
      {
        label: "🏠 Home Address",
        description: "Your home address, like \"123 Main St, Springfield\". Leave it blank to skip. If it can't be found, long-press the spot in Maps and paste the two numbers instead, like \"40.7128, -74.0060\".",
        get: (s) => s.location.homeAddress,
        apply: (s, value) => { s.location.homeAddress = value; },
        allowBlank: true,
        emptyLabel: "Not set",
      },
      {
        label: "🏢 Work Address",
        description: "Your work address, also used for the Morning Commute. Leave it blank to skip. If it can't be found, long-press the spot in Maps and paste the two numbers instead, like \"40.7128, -74.0060\".",
        get: (s) => s.location.workAddress,
        apply: (s, value) => { s.location.workAddress = value; },
        allowBlank: true,
        emptyLabel: "Not set",
      },
      {
        label: "🚗 Morning Commute",
        description: "Shows the driving time to work on work mornings. It doesn't know about traffic, and it goes away once you're there. Pick the days in Work Days below.",
        get: (s) => (s.behavior.commuteEstimateEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.commuteEstimateEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🏠 Commute Home",
        description: "Shows the driving time home from 3 to 7 PM while you're at work. Needs Morning Commute, a Home address and Geofence Alert turned on.",
        get: (s) => (s.behavior.eveningCommuteEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.eveningCommuteEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "📅 Work Days",
        description: "The days the Morning Commute can show. If your schedule changes every week, set a Work Schedule Calendar under Calendar & Events instead.",
        get: (s) => {
          const days = s.location.workDays;
          if (!Array.isArray(days) || days.length === 0) return "Mon to Fri";
          if (days.length === 7) return "Every day";
          return days.map((day) => WEEKDAY_NAMES[day]).join(", ");
        },
        isWorkDayPicker: true,
        apply: (s, value) => { s.location.workDays = value; },
      },
      {
        label: "🏋️ Gym Address",
        description: "Your gym's address. Leave it blank to skip. If it can't be found, long-press the spot in Maps and paste the two numbers instead, like \"40.7128, -74.0060\".",
        get: (s) => s.location.gymAddress,
        apply: (s, value) => { s.location.gymAddress = value; },
        allowBlank: true,
        emptyLabel: "Not set",
      },
    ],
  },
  {
    title: "Shortcuts",
    description: "Data fed in from Shortcuts automations, if you've set any up.",
    fields: [
      {
        label: "🚶 Instant Arrival",
        description: "Lets a Shortcuts Arrive automation tell the widget you're there right away.",
        get: (s) => (s.behavior.shortcutArrivalEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutArrivalEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "👟 Step Count",
        description: "Shows today's steps when nothing else is going on. Needs a Shortcut, since Scriptable can't read Health.",
        get: (s) => (s.behavior.shortcutStepsEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutStepsEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌦️ Shortcuts Weather",
        description: "Uses weather from a Shortcut, like Apple's own, instead of the usual source. Severe alerts, the forecast and air quality don't work while it's in use.",
        get: (s) => (s.behavior.shortcutWeatherEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutWeatherEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "😴 Sleep",
        description: "Shows last night's sleep when nothing else is going on. Needs a Shortcut, since Scriptable can't read Health.",
        get: (s) => (s.behavior.shortcutSleepEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutSleepEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🏃 Activity Rings",
        description: "Shows your Activity rings when nothing else is going on. Needs a Shortcut, since Scriptable can't read Health. You can send just the rings you want.",
        get: (s) => (s.behavior.shortcutActivityEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutActivityEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🔥 Move Goal",
        description: "Your Move goal in calories. Exercise uses 30 minutes and Stand uses 12 hours. A Shortcut can send its own goals as moveGoal, exerciseGoal and standGoal.",
        get: (s) => String(s.behavior.activityMoveGoal ?? 500),
        apply: (s, value) => { s.behavior.activityMoveGoal = parseInt(value, 10) || 500; },
        choices: ["300", "400", "500", "600", "700", "800", "900", "1000"],
      },
      {
        label: "🎵 Now Playing",
        description: "Shows the song or podcast that's playing, but only when there's nothing else to show. Needs a Shortcut.",
        get: (s) => (s.behavior.shortcutNowPlayingEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutNowPlayingEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "📣 Custom Message",
        description: "Lets any Shortcut put a message on the widget, like \"Package delivered\".",
        get: (s) => (s.behavior.shortcutMessageEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutMessageEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "🌙 Focus Awareness",
        description: "Lets the widget know which Focus is on. Sleep, Bedtime or Wind Down switches it to Wind Down mode. You need two Shortcuts automations, one for when the Focus turns on and one for when it turns off.",
        get: (s) => (s.behavior.shortcutFocusEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutFocusEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
      {
        label: "⏰ Next Alarm",
        description: "Shows your next alarm during Wind Down. Needs a Shortcut.",
        get: (s) => (s.behavior.shortcutAlarmEnabled ? "On" : "Off"),
        apply: (s, value) => { s.behavior.shortcutAlarmEnabled = value === "On"; },
        choices: ["On", "Off"],
      },
    ],
  },
];

function maskSecret(value) {
  if (!value || value === DEFAULT_SETTINGS.weather.apiKey) return "Not set";
  return value.length <= 4 ? "••••" : `••••${value.slice(-4)}`;
}

function fieldDisplayValue(fieldDef, settings) {
  const raw = fieldDef.get(settings);
  if (fieldDef.mask) return maskSecret(raw);
  if (!raw && fieldDef.emptyLabel) return fieldDef.emptyLabel;
  return fieldDef.suffix ? `${raw} ${fieldDef.suffix}` : raw;
}

// A multi-select list of every calendar available for events.
async function presentCalendarPicker(selectedIds) {
  const calendars = await getEventCalendars();
  const selected = new Set(selectedIds ?? []);
  let saved = false;

  const table = new UITable();
  table.showSeparators = true;

  function render() {
    table.removeAllRows();

    const header = new UITableRow();
    header.isHeader = true;
    header.height = 54;
    const headerCell = header.addText("Select Calendars", "Tap to toggle. None selected = all calendars.");
    headerCell.titleFont = Font.boldSystemFont(19);
    headerCell.subtitleFont = Font.systemFont(15);
    headerCell.subtitleColor = SECONDARY_COLOR;
    table.addRow(header);

    for (const calendar of calendars) {
      const row = new UITableRow();
      row.dismissOnSelect = false;
      row.height = 50;
      const isSelected = selected.has(calendar.identifier);
      const cell = row.addText(`${isSelected ? "✅" : "⬜️"} ${calendar.title}`);
      cell.titleFont = Font.semiboldSystemFont(16);
      cell.titleColor = PRIMARY_COLOR;
      row.onSelect = () => {
        if (isSelected) selected.delete(calendar.identifier);
        else selected.add(calendar.identifier);
        render();
      };
      table.addRow(row);
    }

    const saveRow = new UITableRow();
    saveRow.dismissOnSelect = true;
    saveRow.height = 50;
    const saveCell = saveRow.addText("Save & Close");
    saveCell.titleFont = Font.semiboldSystemFont(18);
    saveCell.titleColor = Color.blue();
    saveCell.centerAligned();
    saveRow.onSelect = () => { saved = true; };
    table.addRow(saveRow);

    const cancelRow = new UITableRow();
    cancelRow.dismissOnSelect = true;
    cancelRow.height = 50;
    const cancelCell = cancelRow.addText("Cancel");
    cancelCell.titleFont = Font.semiboldSystemFont(18);
    cancelCell.titleColor = Color.red();
    cancelCell.centerAligned();
    cancelRow.onSelect = () => { saved = false; };
    table.addRow(cancelRow);

    table.reload();
  }

  render();
  await table.present(true);
  if (!saved) return null;

  const currentIds = new Set(calendars.map((c) => c.identifier));
  return Array.from(selected).filter((id) => currentIds.has(id));
}

async function presentSingleCalendarPicker(currentId, title, subtitle) {
  const calendars = await getEventCalendars();
  let result;

  const table = new UITable();
  table.showSeparators = true;

  const header = new UITableRow();
  header.isHeader = true;
  header.height = 54;
  const headerCell = header.addText(title, subtitle);
  headerCell.titleFont = Font.boldSystemFont(19);
  headerCell.subtitleFont = Font.systemFont(15);
  headerCell.subtitleColor = SECONDARY_COLOR;
  table.addRow(header);

  const noneRow = new UITableRow();
  noneRow.dismissOnSelect = true;
  noneRow.height = 50;
  const noneCell = noneRow.addText(`${!currentId ? "✅" : "⬜️"} None`);
  noneCell.titleFont = Font.semiboldSystemFont(16);
  noneCell.titleColor = PRIMARY_COLOR;
  noneRow.onSelect = () => { result = null; };
  table.addRow(noneRow);

  for (const calendar of calendars) {
    const row = new UITableRow();
    row.dismissOnSelect = true;
    row.height = 50;
    const isSelected = calendar.identifier === currentId;
    const cell = row.addText(`${isSelected ? "✅" : "⬜️"} ${calendar.title}`);
    cell.titleFont = Font.semiboldSystemFont(16);
    cell.titleColor = PRIMARY_COLOR;
    row.onSelect = () => { result = calendar; };
    table.addRow(row);
  }

  await table.present(true);
  return result;
}

// Tap days to toggle them.
async function presentWorkDayPicker(storedDays) {
  const chosen = new Set(
    Array.isArray(storedDays) && storedDays.length > 0 ? storedDays : DEFAULT_SETTINGS.location.workDays
  );
  let saved = false;

  const table = new UITable();
  table.showSeparators = true;

  function render() {
    table.removeAllRows();

    const header = new UITableRow();
    header.isHeader = true;
    header.height = 76;
    const headerCell = header.addText(
      "Work Days",
      "The mornings the commute estimate is allowed to show. For a rotating shift pattern, use a Work Schedule Calendar instead."
    );
    headerCell.titleFont = Font.boldSystemFont(19);
    headerCell.subtitleFont = Font.systemFont(13);
    headerCell.subtitleColor = SECONDARY_COLOR;
    table.addRow(header);

    for (const day of [1, 2, 3, 4, 5, 6, 0]) {
      const row = new UITableRow();
      row.dismissOnSelect = false;
      row.height = 44;
      const on = chosen.has(day);
      const cell = row.addText(`${on ? "✓  " : "    "}${WEEKDAY_NAMES[day]}`);
      cell.titleFont = on ? Font.semiboldSystemFont(16) : Font.systemFont(16);
      cell.titleColor = on ? PRIMARY_COLOR : SECONDARY_COLOR;
      row.onSelect = () => {
        if (chosen.has(day)) chosen.delete(day);
        else chosen.add(day);
        render();
      };
      table.addRow(row);
    }

    if (chosen.size === 0) {
      const warning = new UITableRow();
      warning.height = 44;
      const cell = warning.addText("No days picked, so the commute will never show.");
      cell.titleFont = Font.systemFont(13);
      cell.titleColor = Color.orange();
      table.addRow(warning);
    }

    const saveRow = new UITableRow();
    saveRow.dismissOnSelect = true;
    saveRow.height = 50;
    const saveCell = saveRow.addText("Save");
    saveCell.titleFont = Font.semiboldSystemFont(18);
    saveCell.titleColor = Color.blue();
    saveCell.centerAligned();
    saveRow.onSelect = () => { saved = true; };
    table.addRow(saveRow);

    const cancelRow = new UITableRow();
    cancelRow.dismissOnSelect = true;
    cancelRow.height = 50;
    const cancelCell = cancelRow.addText("Cancel");
    cancelCell.titleFont = Font.semiboldSystemFont(18);
    cancelCell.titleColor = Color.red();
    cancelCell.centerAligned();
    cancelRow.onSelect = () => { saved = false; };
    table.addRow(cancelRow);

    table.reload();
  }

  render();
  await table.present(true);
  return saved ? [...chosen].sort() : null;
}

async function presentBackgroundImagePicker(currentlyEnabled, variant) {
  const label = variant === "dark" ? "Dark Background Image" : "Background Image";
  const alert = new Alert();
  alert.title = label;
  alert.message = currentlyEnabled
    ? `A ${variant === "dark" ? "dark " : ""}background image is currently set. Pick a new one to replace it, or clear it to go back to the default background.`
    : "Pick a background image from Photos or Files. To make one from a Home Screen screenshot, use More → Create Background instead.";
  alert.addAction("Pick From Photos");
  alert.addAction("Pick From Files");
  if (currentlyEnabled) alert.addAction("Clear");
  alert.addCancelAction("Cancel");

  const choice = await alert.presentAlert();
  if (choice === -1) return null;

  if (choice === 0 || choice === 1) {
    const source = choice === 0 ? "photos" : "files";
    const success = await pickBackgroundImage(source, variant);
    if (!success) {
      const failureAlert = new Alert();
      failureAlert.title = "Couldn't Import Image";
      failureAlert.message = "Make sure you picked a valid image, then try again.";
      failureAlert.addAction("OK");
      await failureAlert.presentAlert();
      return null;
    }
    return true;
  }

  clearBackgroundImage(variant);
  return false;
}

function isToggleField(fieldDef) {
  return Array.isArray(fieldDef.choices) && fieldDef.choices.length === 2
    && fieldDef.choices.includes("On") && fieldDef.choices.includes("Off");
}

const NATIVE_PICKER_KEYS = ["isCalendarPicker", "isSingleCalendarPicker", "isBackgroundImagePicker", "isPriorityOrderPicker", "isWorkDayPicker"];

function needsNativePicker(fieldDef) {
  return NATIVE_PICKER_KEYS.some((key) => fieldDef[key]);
}

function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
}

// Per card: its on/off switch first (when it has one), then its options.
const CARD_SETTINGS = {
  "leave-by": ["🏃 Leave-By Alerts", "🅿️ Leave-By Buffer", "⏰ Leave-By Lead Time"],
  "high-value-event": ["⭐️ High-Value Alerts", "🏷️ High-Value Keywords", "📣 High-Value Display Window"],
  "rain-incoming": ["☔️ Rain Nowcast", "⏳ Rain Alert Window"],
  "event-arrival": [],
  conflict: ["⚠️ Double-Booked Alerts"],
  "event-weather": ["🌂 Weather at Events"],
  event: ["🔔 Event Alerts", "📅 Event Lookahead", "📆 Today's Events Only", "🚗 Time-to-Leave Estimate"],
  "custom-message": ["📣 Custom Message"],
  commute: ["🚗 Morning Commute", "📅 Work Days"],
  "commute-home": ["🏠 Commute Home"],
  geofence: ["🧭 Geofence Alert", "📏 Radius", "🪧 Place Card", "⏳ Place Card Duration"],
  battery: ["🔌 Battery Alerts", "🔋 Low Battery Threshold", "⚡️ Battery Shortcut"],
  weather: ["🌧️ Active Precipitation"],
  "rain-later": ["☂️ Rain Later Today", "💧 Rain Later Threshold"],
  "air-quality": ["😮‍💨 Air Quality Alerts", "🫁 AQI Threshold"],
  uv: ["☀️ UV Alerts", "🔆 UV Threshold"],
  sunset: ["🌇 Sunset Countdown", "⏳ Sunset Lead Time"],
  holiday: ["🎉 Holiday Greetings"],
  birthdays: ["🎂 Contacts' Birthdays"],
  reminders: ["✅ Reminders Due", "⏳ Reminder Lead Time", "⌛️ Reminder Overdue Window"],
  steps: ["👟 Step Count"],
  sleep: ["😴 Sleep"],
  activity: ["🏃 Activity Rings", "🔥 Move Goal"],
  stocks: ["📈 Market Recap", "💹 Tickers", "⏱️ Display Window"],
  "temp-swing": ["🌡️ Temp Swing Alert", "↕️ Swing Threshold"],
  "now-playing": ["🎵 Now Playing"],
};

const SETTINGS_PAGES = [
  { id: "lock", title: "Lock Screen", icon: "lock", color: "#5e5ce6", groups: [
    { fields: ["🌤️ Lock Screen Shows Weather"],
      footer: "The line above the time shows the top story and each circle the next one about something else. For a second or third circle, set that widget's Parameter to 2 or 3." },
  ] },
  { id: "night", title: "Night", icon: "moon", color: "#30307a", groups: [
    { fields: ["🌙 Wind Down Mode", "🕥 Start Hour", "🕔 End Hour", "🌇 Use Actual Sunset"] },
    { header: "What it shows", fields: ["💬 Message", "🔋 Charge Reminder", "🪫 Charge Threshold", "📅 Tomorrow Preview", "🌘 Moon Phase Icon", "🌙 Wind Down Shortcut"] },
  ] },
  { id: "layout", title: "Layout", icon: "layout", color: "#8e8e93", groups: [
    { fields: ["🧱 Layout", "✨ Little Moments", "👋 Greeting Hours", "🖼️ Icon Style", "🥵 Feels-Like Temps", "🌅 Morning High", "📊 Progress Bars"] },
    { header: "Large widget", fields: ["🗒 Agenda on Large Widget", "☑️ Reminder Checklist"] },
    { header: "Classic layout", classic: true, fields: ["💊 Pill Style", "🩶 Pill Text Color", "🗓️ Show Date", "↔️ Text Alignment"],
      footer: "These only apply to the Classic layout." },
  ] },
  { id: "background", title: "Background", icon: "photo", color: "#30b0c7", groups: [
    { fields: ["🪟 See-Through Background", "🫥 Hide Glass Edge"] },
    { header: "Images", fields: ["🎨 Background Image", "🌑 Dark Background Image", "🕥 Dark Hours Start", "🕖 Dark Hours End", "🌇 Use Actual Sunset/Sunrise"] },
    { header: "Text", fields: ["🌓 Background Text Color", "🔅 Background Dimming", "🖤 Text Shadow"] },
  ] },
  { id: "taps", title: "Taps", icon: "hand", color: "#ff9f0a", groups: [
    { fields: ["👆 Tap to Open", "✅ Tap Actions"],
      footer: "Tap to Open opens the app a card is about. Tap Actions do something right on the widget: tick off a reminder or birthday, refresh the weather." },
  ] },
  { id: "you", title: "You & Places", icon: "person", color: "#34c759", groups: [
    { fields: ["👤 Your Name", "🎂 Birthday"] },
    { header: "Places", fields: ["🏠 Home Address", "🏢 Work Address", "🏋️ Gym Address"] },
    { header: "Units", fields: ["🌡️ Temperature Units", "🌐 Locale"] },
  ] },
  { id: "calendars", title: "Calendars", icon: "calendar", color: "#ff3b30", groups: [
    { fields: ["🗂️ Calendars", "🧑‍💼 Work Schedule Calendar"] },
  ] },
  { id: "connections", title: "Connections", icon: "link", color: "#636366", groups: [
    { header: "Weather", fields: ["🔑 API Key", "🏙️ City ID", "🌦️ Forecast Data", "🌦️ Shortcuts Weather"] },
    { header: "Shortcuts", fields: ["🚶 Instant Arrival", "🌙 Focus Awareness", "⏰ Next Alarm"] },
  ] },
];
const CARD_TURN_SETTINGS = ["🃏 Secondary Cards", "♻️ Card Rotation", "⏱ Card Hold Time", "😴 Card Rest Time", "🎂 All-Day Card Cutoff", "🧠 Smart Priorities"];
// Clearer words for a few rows on the page (keyed by the label without its emoji).
const SETTINGS_PAGE_WORDS = {
  "Secondary Cards": "Extra Lines Under the Headline",
  "Card Rotation": "Rest Long-Running Cards",
  "Card Hold Time": "Time a Card Can Lead",
  "Card Rest Time": "Rest Time",
  "All-Day Card Cutoff": "All-Day Cards Lead Until",
  "Lock Screen Shows Weather": "Apple Weather Is on My Lock Screen",
};
const SETTINGS_PAGE_ICONS = {
  cards: '<rect x="4" y="9" width="16" height="11" rx="2.5"/><path d="M7 6h10M9 3h6"/>',
  lock: '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
  layout: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="M12 5v14M3 12h9"/>',
  photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><path d="m3 16 5-5 4 4 3-3 6 6"/><circle cx="16" cy="9" r="1.5"/>',
  hand: '<path d="M9 11V5a1.5 1.5 0 0 1 3 0v5M12 10V4a1.5 1.5 0 0 1 3 0v6M15 10V6a1.5 1.5 0 0 1 3 0v8a6 6 0 0 1-6 6h-1a6 6 0 0 1-5-3l-2-4a1.5 1.5 0 0 1 2.5-1.5L9 13"/>',
  person: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
  calendar: '<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  link: '<path d="M10 14a4 4 0 0 0 6 0l3-3a4 4 0 0 0-6-6l-1 1M14 10a4 4 0 0 0-6 0l-3 3a4 4 0 0 0 6 6l1-1"/>',
  more: '<circle cx="6" cy="12" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="18" cy="12" r="1.5"/>',
};

// The card list is the priority order, so it has no row of its own.
const SETTINGS_REPLACED_ON_PAGE = ["🔢 Priority Order"];
const SEVERE_SETTINGS = ["🚨 Severe Weather Alerts", "⏱️ Alert Prominent Window"];

function plainSettingLabel(label) {
  const plain = String(label).replace(/^[^\p{L}\p{N}]+/u, "").trim() || String(label);
  return SETTINGS_PAGE_WORDS[plain] ?? plain;
}

function settingsFieldsByLabel() {
  const byLabel = new Map();
  SETTINGS_SECTIONS.forEach((section, si) => section.fields.forEach((fieldDef, fi) => {
    byLabel.set(fieldDef.label, { fieldDef, id: `${si}.${fi}` });
  }));
  return byLabel;
}

function placedSettingLabels() {
  return new Set([
    ...Object.values(CARD_SETTINGS).flat(),
    ...SETTINGS_PAGES.flatMap((page) => page.groups.flatMap((group) => group.fields)),
    ...CARD_TURN_SETTINGS,
    ...SEVERE_SETTINGS,
    ...SETTINGS_REPLACED_ON_PAGE,
  ]);
}

// One setting as a row: label (its explanation behind a small ⓘ), then its control on the right.
function settingRowHTML({ fieldDef, id }, settings, labelText = plainSettingLabel(fieldDef.label), extra = "") {
  let control;
  if (isToggleField(fieldDef)) {
    control = `<input type="checkbox" class="switch" data-id="${id}"${fieldDef.get(settings) === "On" ? " checked" : ""}${extra}>`;
  } else if (needsNativePicker(fieldDef)) {
    control = `<button class="pick" data-id="${id}" data-open>${escapeHTML(fieldDisplayValue(fieldDef, settings) || "Set")} <span class="chev">›</span></button>`;
  } else if (fieldDef.choices) {
    const current = fieldDef.get(settings);
    control = `<select data-id="${id}"${extra}>${fieldDef.choices.map((choice) =>
      `<option${choice === current ? " selected" : ""}>${escapeHTML(choice)}</option>`).join("")}</select>`;
  } else {
    const kind = fieldDef.mask ? "password" : "text";
    const mode = fieldDef.suffix ? ' inputmode="decimal"' : "";
    const placeholder = ` placeholder="${escapeHTML(fieldDef.emptyLabel ?? "Not set")}"`;
    control = `<span class="field"><input type="${kind}"${mode}${placeholder} data-id="${id}" value="${escapeHTML(fieldDef.get(settings))}">${fieldDef.suffix ? `<span class="suffix">${escapeHTML(fieldDef.suffix)}</span>` : ""}</span>`;
  }
  const info = fieldDef.description ? `<span class="info" data-info>i</span>` : "";
  const cut = labelText.lastIndexOf(" ");
  const nameHTML = info && cut > 0
    ? `${escapeHTML(labelText.slice(0, cut + 1))}<span class="nw">${escapeHTML(labelText.slice(cut + 1))}${info}</span>`
    : `${escapeHTML(labelText)}${info}`;
  const note = fieldDef.description ? `<div class="note">${escapeHTML(fieldDef.description)}</div>` : "";
  const search = `${labelText} ${fieldDef.label} ${fieldDef.description ?? ""}`.toLowerCase();
  return `<div class="row set" data-search="${escapeHTML(search)}"><div class="lab"><div class="name">${nameHTML}</div>${note}</div>${control}</div>`;
}

function settingsIconHTML(icon, color, big = false) {
  return `<span class="ic${big ? " big" : ""}" style="background:${color}"><svg viewBox="0 0 24 24">${SETTINGS_PAGE_ICONS[icon] ?? SETTINGS_PAGE_ICONS.more}</svg></span>`;
}

function settingsNavRowHTML(target, title, value, icon, color, valueKey = "") {
  return `<div class="row nav" data-nav="${escapeHTML(target)}">${settingsIconHTML(icon, color)}<div class="lab"><div class="name">${escapeHTML(title)}</div></div><span class="val"${valueKey ? ` data-val="${valueKey}"` : ""}>${escapeHTML(value)}</span><span class="chev">›</span></div>`;
}

function settingsPageShell(id, title, back, body, right = "") {
  return `<section class="page" id="p-${escapeHTML(id)}" data-title="${escapeHTML(title)}" hidden>
<div class="bar"><button class="back" data-back>‹ ${escapeHTML(back)}</button><span class="t">${escapeHTML(title)}</span>${right || "<span></span>"}</div>
<div class="notice-slot"></div>${body}</section>`;
}

function settingsGroupHTML(rows, { header = "", footer = "", cls = "" } = {}) {
  if (!rows) return "";
  return `<div class="grp${cls ? ` ${cls}` : ""}">${header ? `<p class="hdr">${escapeHTML(header)}</p>` : ""}<div class="box">${rows}</div>${footer ? `<p class="foot">${escapeHTML(footer)}</p>` : ""}</div>`;
}

// A card's own page: what it does, its switch, then only its options.
function cardPageHTML(key, label, entries, settings, fixed = false) {
  const [first, ...rest] = entries;
  const toggle = first && isToggleField(first.fieldDef) ? first : null;
  const options = toggle ? rest : entries;
  const emoji = toggle ? toggle.fieldDef.label.split(" ")[0] : fixed ? "🚨" : "📍";
  const about = toggle?.fieldDef.description ?? (key === "event-arrival" ? "Shown when you arrive at an event's location." : "");
  const head = `<div class="box hero"><div class="emoji">${escapeHTML(emoji)}</div><b>${escapeHTML(label)}</b>${about ? `<span>${escapeHTML(about)}</span>` : ""}</div>`;
  const main = toggle ? settingRowHTML(toggle, settings, "Show This Card", ` data-card="${escapeHTML(key)}"`) : "";
  const rows = main + options.map((o) => settingRowHTML(o, settings)).join("");
  const note = fixed ? "Severe weather always comes first when there's an alert." : toggle ? "" : "This card is always on.";
  return settingsPageShell(`card-${key}`, "", "Cards", `<div class="grp">${head}</div>${settingsGroupHTML(rows, { footer: note })}`);
}

function cardListRowHTML(key, label, on, fixed = false, extraSearch = "") {
  const tint = (typeof LEAD_TINTS !== "undefined" && LEAD_TINTS[key]) || (fixed ? "#ff453a" : "#8e8e93");
  const search = `${label} ${key} ${extraSearch}`.toLowerCase();
  return `<div class="row card${on ? "" : " off"}" data-key="${escapeHTML(key)}" data-nav="card-${escapeHTML(key)}" data-search="${escapeHTML(search)}">
<span class="dot" style="background:${tint}"></span><div class="lab"><div class="name">${escapeHTML(label)}</div><div class="offtag">Off</div></div>${
  fixed ? `<span class="val">Pinned</span>` : `<span class="moves"><button data-move="-1" aria-label="Move up">↑</button><button data-move="1" aria-label="Move down">↓</button></span>`}<span class="chev">›</span></div>`;
}

function settingsClock(hour) {
  const h = Number(hour) % 24;
  return `${h % 12 || 12} ${h < 12 ? "AM" : "PM"}`;
}

function settingsPageHTML(settings, notice = "", startPage = "main") {
  const byLabel = settingsFieldsByLabel();
  const pick = (labels) => labels.map((label) => byLabel.get(label)).filter(Boolean);
  const rows = (labels) => pick(labels).map((e) => settingRowHTML(e, settings)).join("");
  const value = (label) => { const e = byLabel.get(label); return e ? e.fieldDef.get(settings) : ""; };
  const isOn = (key) => {
    const first = pick(CARD_SETTINGS[key] ?? [])[0];
    return !first || !isToggleField(first.fieldDef) || first.fieldDef.get(settings) === "On";
  };

  const order = normalizePriorityOrder(settings.behavior.priorityOrder);
  const onCount = order.filter(isOn).length;
  const leftovers = [...byLabel.keys()].filter((label) => !placedSettingLabels().has(label));

  // Main-page values: what each page is set to, at a glance.
  const b = settings.behavior;
  const values = {
    cards: `${onCount} on`,
    lock: "Line + circle",
    night: b.windDownEnabled ? `${settingsClock(b.windDownStartHour)} to ${settingsClock(b.windDownEndHour)}` : "Off",
    layout: value("🧱 Layout") || "",
    background: b.transparentBackground !== false && supportsTransparentBackground() ? "See-through" : b.backgroundImageEnabled ? "Image" : "None",
    taps: b.tapToOpenEnabled || b.widgetActionsEnabled !== false ? "On" : "Off",
    you: settings.user.name && settings.user.name !== "there" ? settings.user.name : "Not set",
    calendars: settings.location.workScheduleCalendarId ? "Work calendar set" : "All",
    connections: value("🔑 API Key") ? "Weather, Shortcuts" : "Add a weather key",
  };

  const nav = (id) => {
    if (id === "cards") return settingsNavRowHTML("cards", "Cards", values.cards, "cards", "#0a84ff", "cards");
    const page = SETTINGS_PAGES.find((p) => p.id === id);
    return settingsNavRowHTML(id, page.title, values[id] ?? "", page.icon, page.color, id === "layout" ? "layout" : "");
  };
  const main = `<section class="page" id="p-main" data-title="Settings" hidden>
<h1>Live Context</h1><p class="lede">${escapeHTML([values.layout, values.background].filter(Boolean).join(" · "))}</p>
<div class="notice-slot"></div>
<input type="search" id="q" placeholder="Search settings" autocomplete="off">
<div id="results" hidden></div>
<div id="home">
${settingsGroupHTML(["cards", "lock", "night"].map(nav).join(""))}
${settingsGroupHTML(["layout", "background", "taps"].map(nav).join(""))}
${settingsGroupHTML(["you", "calendars", "connections"].map(nav).join(""))}
${leftovers.length ? settingsGroupHTML(settingsNavRowHTML("more", "More", `${leftovers.length}`, "more", "#8e8e93")) : ""}
<p class="foot">Changes save as you make them. Swipe down when you're done.</p></div></section>`;

  const cards = settingsPageShell("cards", "Cards", "Settings",
    settingsGroupHTML(cardListRowHTML("severe-weather", "Severe weather", true, true), { header: "Always first" })
    + settingsGroupHTML(`<div class="cards">${order.map((key) => cardListRowHTML(key, PRIORITY_LABELS[key] ?? key, isOn(key), false, pick(CARD_SETTINGS[key] ?? []).map((e) => `${plainSettingLabel(e.fieldDef.label)} ${e.fieldDef.description ?? ""}`).join(" "))).join("")}</div>`,
      { header: "In order · higher wins", footer: "Off cards never show. Tap a card for its options, or Reorder to move it." })
    + settingsGroupHTML(rows(CARD_TURN_SETTINGS), { header: "Taking turns" }),
    `<button class="act" data-reorder>Reorder</button>`);

  const pages = SETTINGS_PAGES.map((page) => settingsPageShell(page.id, page.title, "Settings",
    page.groups.map((group) => settingsGroupHTML(rows(group.fields), {
      header: group.header, footer: group.footer,
      cls: group.classic ? `classic-only${values.layout === "Classic" ? "" : " gone"}` : "",
    })).join(""))).join("");

  const cardPages = cardPageHTML("severe-weather", "Severe weather", pick(SEVERE_SETTINGS), settings, true)
    + order.map((key) => cardPageHTML(key, PRIORITY_LABELS[key] ?? key, pick(CARD_SETTINGS[key] ?? []), settings)).join("");

  const more = leftovers.length ? settingsPageShell("more", "More", "Settings", settingsGroupHTML(rows(leftovers))) : "";

  return `<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1">
<style>${SETTINGS_PAGE_CSS}</style></head><body>
${main}${cards}${pages}${cardPages}${more}
<script>window.__start = ${JSON.stringify(String(startPage || "main")).replace(/</g, "\\u003c")}; window.__notice = ${JSON.stringify(String(notice || "")).replace(/</g, "\\u003c")};
${SETTINGS_PAGE_SCRIPT}</script></body></html>`;
}

const SETTINGS_PAGE_CSS = `
:root{color-scheme:light dark;--bg:#f2f2f7;--card:#fff;--text:#000;--muted:#8a8a8e;--line:#c6c6c8;--accent:#0a84ff;--field:#e3e3e8;--track:#e9e9eb}
@media(prefers-color-scheme:dark){:root{--bg:#000;--card:#1c1c1e;--text:#fff;--muted:#8e8e93;--line:#38383a;--field:#1c1c1e;--track:#39393d}}
*{box-sizing:border-box;-webkit-tap-highlight-color:transparent}
body{margin:0;background:var(--bg);color:var(--text);font:17px -apple-system,system-ui;-webkit-text-size-adjust:100%}
.page{padding:8px 0 48px;min-height:100vh}.page.in{animation:in .22s ease-out}.page.out{animation:out .22s ease-out}
@keyframes in{from{transform:translateX(30%);opacity:.3}to{transform:none;opacity:1}}
@keyframes out{from{transform:translateX(-20%);opacity:.3}to{transform:none;opacity:1}}
h1{font-size:34px;font-weight:700;margin:14px 20px 2px}.lede{color:var(--muted);font-size:15px;margin:0 20px 14px}
#q{display:block;width:calc(100% - 32px);margin:0 16px 22px;padding:9px 12px;border:0;border-radius:11px;background:var(--field);color:var(--text);font-size:17px;-webkit-appearance:none}
.bar{position:sticky;top:0;z-index:2;display:flex;align-items:center;justify-content:space-between;padding:10px 8px 10px;background:var(--bg)}
.bar .t{font-weight:600;font-size:17px}.bar button{font:inherit;font-size:17px;color:var(--accent);background:none;border:0;padding:4px 8px;min-width:80px;text-align:left}
.bar .act{text-align:right}
.grp{margin:0 16px 24px}.hdr{color:var(--muted);font-size:13px;text-transform:uppercase;letter-spacing:.2px;margin:0 16px 7px}
.foot{color:var(--muted);font-size:13px;line-height:1.35;margin:8px 16px 0}
.box{background:var(--card);border-radius:14px;overflow:hidden}
.row{display:flex;align-items:center;gap:12px;min-height:46px;padding:7px 16px;position:relative}
.row + .row::before,.cards .row + .row::before{content:"";position:absolute;top:0;left:16px;right:0;height:.5px;background:var(--line)}
.row.nav + .row.nav::before{left:58px}.cards .row::before{left:38px}
.lab{flex:1;min-width:0}.name{font-size:17px}.val{color:var(--muted);font-size:17px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:48%}
.chev{color:#c4c4c7;font-size:21px;line-height:1;margin-left:2px}
.ic{width:30px;height:30px;border-radius:8px;display:grid;place-items:center;flex:none}
.ic svg{width:19px;height:19px;fill:none;stroke:#fff;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}
.info{display:inline-grid;place-items:center;width:17px;height:17px;border-radius:50%;border:1.3px solid var(--muted);color:var(--muted);font:600 11px Georgia,serif;margin-left:7px;vertical-align:2px}
.note{display:none;color:var(--muted);font-size:13px;line-height:1.35;margin-top:4px}.row.open .note{display:block}
select{font:inherit;font-size:17px;color:var(--muted);background:none;border:0;text-align:right;text-align-last:right;max-width:52%;-webkit-appearance:none;padding-right:2px}
.pick{font:inherit;font-size:17px;color:var(--muted);background:none;border:0;text-align:right;max-width:55%;padding:0}
.field{display:flex;align-items:center;gap:4px;flex:0 1 42%;min-width:0}.field input{font:inherit;font-size:17px;color:var(--muted);background:none;border:0;text-align:right;width:100%;min-width:3em}.nw{white-space:nowrap}
.suffix{color:var(--muted)}
.switch{appearance:none;-webkit-appearance:none;margin:0;width:51px;height:31px;border-radius:16px;background:var(--track);position:relative;flex:none;transition:background .2s}
.switch:checked{background:#34c759}.switch::after{content:"";position:absolute;top:2px;left:2px;width:27px;height:27px;border-radius:50%;background:#fff;transition:transform .2s;box-shadow:0 2px 4px #0003}
.switch:checked::after{transform:translateX(20px)}
.dot{width:10px;height:10px;border-radius:50%;flex:none}
.card .offtag{display:none;color:var(--muted);font-size:13px}.card.off .offtag{display:block}.card.off .name,.card.off .dot{opacity:.45}
.moves{display:none}.reordering .moves{display:flex}.reordering .cards .chev{display:none}
.moves button{font-size:18px;color:var(--accent);background:none;border:0;padding:4px 9px}
.hero{display:flex;flex-direction:column;align-items:center;gap:6px;padding:20px 22px 18px;text-align:center}
.hero .emoji{font-size:44px;line-height:1.1}.hero b{font-size:22px}.hero span{color:var(--muted);font-size:14px;line-height:1.35}
.notice-slot:not(:empty){margin:0 16px 16px;background:var(--card);border-radius:12px;padding:10px 14px;font-size:15px}
.gone,[hidden]{display:none!important}
#results .grp{margin-bottom:18px}`;

// The page's own script (plain JS in the WebView).
const SETTINGS_PAGE_SCRIPT = `
window.__queue = []; window.__all = []; window.__waiter = null;
function send(msg) {
  __queue.push(msg); __all.push(msg);
  if (__waiter) { var w = __waiter; __waiter = null; w(JSON.stringify(__queue.splice(0))); }
}
function $(sel, root) { return (root || document).querySelector(sel); }
function $$(sel, root) { return Array.prototype.slice.call((root || document).querySelectorAll(sel)); }

var stack = ["main"];
function page(id) { return document.getElementById("p-" + id); }
function show(id, dir) {
  if (!page(id)) id = "main";
  $$(".page").forEach(function (p) { p.hidden = true; p.classList.remove("in", "out"); });
  var p = page(id); p.hidden = false;
  if (dir) p.classList.add(dir);
  window.scrollTo(0, 0);
  send({ id: "nav", value: id });
}
function push(id) { if (!page(id)) return; stack.push(id); show(id, "in"); }
function back() { if (stack.length > 1) stack.pop(); show(stack[stack.length - 1], "out"); }

(function start() {
  var s = window.__start || "main";
  if (s.indexOf("card-") === 0 && page(s)) stack = ["main", "cards", s];
  else if (s !== "main" && page(s)) stack = ["main", s];
  show(stack[stack.length - 1]);
  if (window.__notice) { var slot = $(".notice-slot", page(stack[stack.length - 1])); if (slot) slot.textContent = window.__notice; }
})();

function renumber() {
  var order = [];
  $$("#p-cards .cards > .card").forEach(function (c) { order.push(c.dataset.key); });
  return order;
}
function updateCardCount() {
  var on = $$("#p-cards .cards > .card:not(.off)").length;
  $$('[data-val="cards"]').forEach(function (v) { v.textContent = on + " on"; });
}

document.addEventListener("change", function (e) {
  var el = e.target, id = el.dataset && el.dataset.id;
  if (!id) return;
  var value = el.type === "checkbox" ? (el.checked ? "On" : "Off") : el.value;
  send({ id: id, value: value });
  $$('[data-id="' + id + '"]').forEach(function (o) {
    if (o === el) return;
    if (o.type === "checkbox") o.checked = el.checked; else if ("value" in o && o.tagName !== "BUTTON") o.value = el.value;
  });
  if (el.dataset.card) {
    $$('.card[data-key="' + el.dataset.card + '"]').forEach(function (c) { c.classList.toggle("off", !el.checked); });
    updateCardCount();
  }
  if (el.tagName === "SELECT" && ["Minimal", "Glance", "Classic"].includes(value) && el.closest("#p-layout, #results")) {
    $$(".classic-only").forEach(function (g) { g.classList.toggle("gone", value !== "Classic"); });
    $$('[data-val="layout"]').forEach(function (v) { v.textContent = value; });
  }
});

document.addEventListener("click", function (e) {
  var t = e.target;
  if (t.closest("[data-back]")) { back(); return; }
  var info = t.closest("[data-info]");
  if (info) { info.closest(".row").classList.toggle("open"); return; }
  var b = t.closest("button[data-open]");
  if (b) { send({ id: b.dataset.id, open: true }); b.textContent = "Opens after you close ›"; return; }
  var rb = t.closest("[data-reorder]");
  if (rb) {
    var on = page("cards").classList.toggle("reordering");
    rb.textContent = on ? "Done" : "Reorder";
    return;
  }
  var mv = t.closest("[data-move]");
  if (mv) {
    var card = mv.closest(".card"), list = card.parentNode, up = mv.dataset.move === "-1";
    var sib = up ? card.previousElementSibling : card.nextElementSibling;
    if (sib) { list.insertBefore(up ? card : sib, up ? sib : card); send({ id: "order", value: JSON.stringify(renumber()) }); }
    return;
  }
  if (t.closest("input, select, button")) return;
  var nav = t.closest("[data-nav]");
  if (nav) {
    if (nav.closest(".reordering")) return;
    $("#q").value = ""; search("");
    push(nav.dataset.nav);
  }
});

// Search: matching rows from every page, under that page's name. Copies of a row
// carry its data-id, so a change in the results reaches the original too.
function search(q) {
  q = q.trim().toLowerCase();
  var results = $("#results"), home = $("#home");
  results.innerHTML = "";
  results.hidden = !q; home.hidden = !!q;
  if (!q) return;
  var any = false;
  $$(".page").forEach(function (p) {
    if (p.id === "p-main") return;
    var hits = $$(".row.set, .row.card", p).filter(function (r) { return (r.dataset.search || "").indexOf(q) >= 0; });
    if (p.id.indexOf("p-card-") === 0) hits = hits.slice(0, 0);
    if (!hits.length) return;
    any = true;
    var grp = document.createElement("div"); grp.className = "grp";
    grp.innerHTML = '<p class="hdr"></p><div class="box"></div>';
    grp.firstChild.textContent = p.dataset.title || "";
    hits.forEach(function (r) { var c = r.cloneNode(true); c.classList.remove("open"); grp.lastChild.appendChild(c); });
    results.appendChild(grp);
  });
  if (!any) results.innerHTML = '<p class="foot">No settings match.</p>';
}
$("#q").addEventListener("input", function (e) { search(e.target.value); });
`;

// Applies one message from the page.
function applySettingsPageMessage(settings, msg) {
  // Reordering the card list sends the whole new order.
  if (msg?.id === "order") {
    let order;
    try { order = JSON.parse(msg.value); } catch { return null; }
    if (!Array.isArray(order)) return null;
    SETTINGS_SECTIONS.flatMap((section) => section.fields).find((f) => f.isPriorityOrderPicker)
      ?.apply(settings, normalizePriorityOrder(order));
    return null;
  }
  const [si, fi] = String(msg?.id ?? "").split(".").map(Number);
  const fieldDef = SETTINGS_SECTIONS[si]?.fields?.[fi];
  if (!fieldDef) return null;
  if (msg.open) return needsNativePicker(fieldDef) ? fieldDef : null;
  if (fieldDef.choices) {
    if (fieldDef.choices.includes(msg.value)) fieldDef.apply(settings, msg.value);
  } else if (!needsNativePicker(fieldDef)) {
    const text = String(msg.value ?? "").trim();
    if (text || fieldDef.allowBlank) fieldDef.apply(settings, text);
  }
  return null;
}

const SETTINGS_PAGE_NEXT_JS =
  "if (window.__queue.length) completion(JSON.stringify(window.__queue.splice(0))); else window.__waiter = completion;";
const SETTINGS_PAGE_READBACK_JS = "JSON.stringify(window.__all)";

async function presentSettingsPage() {
  const settings = getCurrentSettings();
  let notice = "";
  let lastPage = "main";  // the page that was open, so a native picker brings you back to it
  for (;;) {
    const view = new WebView();
    await view.loadHTML(settingsPageHTML(settings, notice, lastPage));
    let open = true;
    const closed = view.present(true).then(() => { open = false; });
    const pickers = [];
    const take = (json) => {
      let messages;
      try { messages = JSON.parse(json); } catch { return; }
      if (!Array.isArray(messages)) return;
      for (const msg of messages) {
        if (msg?.id === "nav") { lastPage = String(msg.value ?? "main"); continue; }
        const picker = applySettingsPageMessage(settings, msg);
        if (picker && !pickers.includes(picker)) pickers.push(picker);
      }
      saveStoredSettings(settings);
    };

    while (open) {
      const batch = await Promise.race([
        view.evaluateJavaScript(SETTINGS_PAGE_NEXT_JS, true).catch(() => null),
        closed.then(() => null),
      ]);
      if (batch == null) break;
      take(batch);
    }
    await closed;

    try {
      take(await view.evaluateJavaScript(SETTINGS_PAGE_READBACK_JS));
    } catch (e) {
      console.warn(`Couldn't read the settings page back (${e}).`);
    }

    if (pickers.length === 0) return;
    for (const fieldDef of pickers) await editFieldNatively(fieldDef, settings);
    saveStoredSettings(settings);
    notice = `Updated ${pickers.map((f) => plainSettingLabel(f.label)).join(", ")}.`;
  }
}

// The settings page's native pickers, opened after the page is swiped away.
async function editFieldNatively(fieldDef, settings) {
  if (fieldDef.isCalendarPicker) {
    const value = await presentCalendarPicker(settings.behavior.calendarIds);
    if (value != null) fieldDef.apply(settings, value);
  } else if (fieldDef.isSingleCalendarPicker) {
    const value = await presentSingleCalendarPicker(
      settings.location.workScheduleCalendarId,
      "Work Schedule Calendar",
      "Tap the calendar your shifts appear on, or None to turn this off."
    );
    if (value !== undefined) fieldDef.apply(settings, value);
  } else if (fieldDef.isBackgroundImagePicker) {
    const variant = fieldDef.backgroundImageVariant ?? "light";
    const currentlyEnabled = variant === "dark" ? settings.behavior.darkBackgroundImageEnabled : settings.behavior.backgroundImageEnabled;
    const value = await presentBackgroundImagePicker(currentlyEnabled, variant);
    if (value != null) fieldDef.apply(settings, value);
  } else if (fieldDef.isWorkDayPicker) {
    const value = await presentWorkDayPicker(settings.location.workDays);
    if (value != null) fieldDef.apply(settings, value);
  }
}

// MARK: - Execution

// MARK: - Siri

function spokenDuration(date) {
  const minutes = Math.max(Math.round((date.getTime() - Date.now()) / 60000), 0);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"}`;
  const hours = Math.floor(minutes / 60), rest = minutes % 60;
  const h = `${hours} hour${hours === 1 ? "" : "s"}`;
  return rest ? `${h} and ${rest} minute${rest === 1 ? "" : "s"}` : h;
}

function spokenSummary(model, settings) {
  const parts = [];
  if (model.ambientAlert) parts.push(`${model.ambientAlert}.`);
  const weather = model.weather
    ? `It's ${Math.round(model.weather.main.temp)} degrees and ${describeWeather(model.weather).toLowerCase()}.`
    : null;

  if (model.priority === "default") {
    const name = settings.user.name && settings.user.name !== "there" ? `, ${settings.user.name}` : "";
    parts.push(`${getGreeting()}${name}.`);
    if (weather) parts.push(weather);
    const next = model.events?.[0];
    parts.push(next ? `Next up, ${next.title} at ${formatClockTime(next.startDate, settings)}.` : "Nothing else on today.");
    return parts.join(" ");
  }

  const lines = accessoryLines(model, settings);
  if (lines.until) parts.push(`${lines.title} in ${spokenDuration(lines.until)}.`);
  else parts.push(lines.subtitle ? `${lines.title}. ${lines.subtitle}.` : `${lines.title}.`);
  if (weather) parts.push(weather);
  return parts.join(" ");
}

function completeScript() {
  flushCache();
  Script.complete();
}

async function run() {
  await prepareStorage();

  if (config.runsInWidget) {
    if (args.widgetAction) await handleWidgetAction(args.widgetAction, getCurrentSettings());
    const widget = await createWidget(getCurrentSettings(), config.widgetFamily);
    if (!renderFailed) setCacheEntry(LAST_GOOD_RENDER_KEY, Date.now());
    Script.setWidget(widget);
    completeScript();
    return;
  }

  if (args.shortcutParameter != null && applyShortcutInput(args.shortcutParameter)) {
    completeScript();
    return;
  }

  if (config.runsWithSiri) {
    const settings = getCurrentSettings();
    const model = await buildWidgetModel(settings, await fetchWeather(settings), false);
    const text = spokenSummary(model, settings);
    Speech.speak(text);
    Script.setShortcutOutput(text);
    completeScript();
    return;
  }

  if (config.runsInNotification || config.runsInActionExtension) {
    completeScript();
    return;
  }

  let choice = await (isFirstRun() ? firstRunSetup() : presentMainMenu());
  if (choice === "setup") choice = await firstRunSetup();

  if (choice === "settings") {
    await presentSettingsPage();
    completeScript();
    return;
  }

  if (choice === "diagnostics") {
    await runDiagnostics();
    completeScript();
    return;
  }

  if (choice === "permissions") {
    await runPermissionCheck();
    completeScript();
    return;
  }

  if (choice === "background") {
    await createBackground();
    completeScript();
    return;
  }

  if (choice === "dismiss") {
    await presentDismissMenu();
    completeScript();
    return;
  }

  if (choice === "restore") {
    const names = Object.keys(activeDismissals()).map((key) => PRIORITY_LABELS[key] ?? key).join(", ");
    restoreAllCards();
    const done = new Alert();
    done.title = "Everything is back";
    done.message = names ? `${names} can show again.` : "Nothing was hidden.";
    done.addAction("OK");
    await done.present();
    completeScript();
    return;
  }

  if (choice === "skip-commute" || choice === "unskip-commute") {
    const skipping = choice === "skip-commute";
    setCommuteSkippedToday(skipping);
    const confirmation = new Alert();
    confirmation.title = skipping ? "Commute hidden for today" : "Commute restored";
    confirmation.message = skipping
      ? "The commute is hidden for the rest of today and comes back tomorrow.\n\nIf you're off on this day every week, change it in Edit Settings → Morning Commute → Work Days."
      : "The commute can show again today, on your normal schedule.";
    confirmation.addAction("OK");
    await confirmation.present();
    completeScript();
    return;
  }

  if (choice !== "preview" && choice !== "preview-medium") {
    completeScript();
    return;
  }

  const family = (choice === "preview-medium" ? "medium" : await presentPreviewSizeMenu());
  if (!family) {
    completeScript();
    return;
  }

  const widget = await createWidget(getCurrentSettings(), family);
  await widget[`present${family[0].toUpperCase()}${family.slice(1)}`]();

  completeScript();
}

await run();
