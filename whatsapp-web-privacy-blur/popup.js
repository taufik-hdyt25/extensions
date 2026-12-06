const SETTINGS = [
  "enabled",
  "revealOnHover",
  "chatNames",
  "chatPreviews",
  "profileName",
  "messageText",
  "avatars",
  "media",
  "status",
];

async function getActiveTab() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true });
  return tabs[0];
}

async function load() {
  const tab = await getActiveTab();
  if (!tab?.url?.startsWith("https://web.whatsapp.com/")) {
    enabled.disabled = true;
    return;
  }
  try {
    const state = await chrome.tabs.sendMessage(tab.id, { type: "getSettings" });
    const settings = state?.settings || {};
    for (const key of SETTINGS) {
      const input = document.getElementById(key);
      if (input) input.checked = settings[key] !== false;
    }
  } catch {
    for (const key of SETTINGS) {
      const input = document.getElementById(key);
      if (input) input.checked = true;
    }
  }
}

async function sendSettings() {
  const tab = await getActiveTab();
  if (!tab?.id) return;
  const settings = {};
  for (const key of SETTINGS) settings[key] = document.getElementById(key).checked;
  await chrome.tabs.sendMessage(tab.id, { type: "setSettings", settings }).catch(() => {});
}

document.getElementById("save").addEventListener("click", async () => {
  await sendSettings();
  window.close();
});

document.getElementById("reset").addEventListener("click", async () => {
  for (const key of SETTINGS) document.getElementById(key).checked = true;
  await sendSettings();
});

load();
