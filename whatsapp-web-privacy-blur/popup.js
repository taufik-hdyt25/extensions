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
  "hiddenChats",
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
      if (!input) continue;
      if (key === "hiddenChats") input.value = (settings[key] || []).join("\n");
      else input.checked = settings[key] !== false;
    }
  } catch {
    for (const key of SETTINGS) {
      const input = document.getElementById(key);
      if (!input) continue;
      if (key === "hiddenChats") input.value = "";
      else input.checked = true;
    }
  }
}

async function sendSettings() {
  const tab = await getActiveTab();
  if (!tab?.id) return;
  const settings = {};
  for (const key of SETTINGS) {
    const input = document.getElementById(key);
    settings[key] = key === "hiddenChats"
      ? input.value.split(/\r?\n/).map((value) => value.trim()).filter(Boolean)
      : input.checked;
  }
  await chrome.tabs.sendMessage(tab.id, { type: "setSettings", settings }).catch(() => {});
}

document.getElementById("save").addEventListener("click", async () => {
  await sendSettings();
  window.close();
});

document.getElementById("reset").addEventListener("click", async () => {
  for (const key of SETTINGS) {
    const input = document.getElementById(key);
    if (key === "hiddenChats") input.value = "";
    else input.checked = true;
  }
  await sendSettings();
});

load();
