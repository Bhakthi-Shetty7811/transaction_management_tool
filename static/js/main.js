function showTab(tab, event) {
  // Hide all sections
  ["add", "search", "lang"].forEach(t => {
    const el = document.getElementById("tab-" + t);
    el.classList.add("hidden");
  });

  // Show the active tab
  const active = document.getElementById("tab-" + tab);
  active.classList.remove("hidden");

  // Highlight active button
  document.querySelectorAll(".tab-btn").forEach(btn => btn.classList.remove("active"));
  event.target.classList.add("active");

  // 🧹 Clear all inputs and outputs when switching tabs
  const inputs = document.querySelectorAll("input, textarea");
  const outputs = document.querySelectorAll(".output-box, .output, #result, #translationsContainer, #searchResult");

  inputs.forEach(input => input.value = "");
  outputs.forEach(output => output.innerHTML = "");
}

// ---- Translate Function ----
async function translate() {
  const key = document.getElementById("keyInput").value;
  const english = document.getElementById("englishInput").value;
  if (!key || !english) return alert("Please fill both fields.");

  const res = await fetch(window.location.origin + "/translate", {
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({key, english})
  });
  const data = await res.json();
  renderTranslations(data.key, data.translations);
}

// ---- Render Translations ----
const LANG_NAMES = {
  en: "ENGLISH",
}  

function renderTranslations(key, translations, containerId = "translationsContainer") {
  const div = document.getElementById(containerId);
  div.innerHTML = `<h3 class="text-lg font-bold mb-2">Translations for "${key}"</h3>`;
  Object.entries(translations).forEach(([lang, val]) => {
    div.innerHTML += `
      <label class="block mb-1">${LANG_NAMES[lang] || lang.toUpperCase()}</label>
      <input id="trans-${lang}" value="${val}" class="input-field mb-2"/>
    `;
  });
  div.innerHTML += `<button onclick="save('${key}')" class="btn-success mt-2">💾 Save</button>`;
}

// ---- Save Function ----
// ✅ main.js
async function save(key) {
  const inputs = document.querySelectorAll("#translationsContainer input");
  const translations = {};
  let hasEmpty = false;

  inputs.forEach(i => {
    const val = i.value.trim();
    if (!val) hasEmpty = true;
    translations[i.id.replace("trans-", "")] = val;
  });

  if (hasEmpty) return alert("Please fill all translations before saving!");

  const res = await fetch("/save", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ key, translations })
  });

  if (res.ok) {
    alert("✅ Saved successfully!");
  } else {
    const err = await res.json();
    alert("❌ Failed to save: " + (err.error || "Unknown error"));
  }
}


// ---- Search Function ----
async function searchKey() {
  const key = document.getElementById("searchKey").value;
  const res = await fetch(`/search/${key}`);
  const resultDiv = document.getElementById("searchResult");

  if (res.ok) {
    const data = await res.json();
    renderTranslations(data.key, data.translations, "searchResult");
  } else {
    resultDiv.innerHTML = `<p class="text-red-400 mt-2">❌ Key not found.</p>`;
  }
}

// ---- On Page Load ----
document.addEventListener("DOMContentLoaded", () => {
  document.getElementById("translate-btn").addEventListener("click", translate);
});

// ---- Clear Fields When Page Reloads ----
window.addEventListener("load", function() {
  const inputs = document.querySelectorAll("input, textarea");
  const outputs = document.querySelectorAll(".output-box, .output, #result");
  inputs.forEach(input => input.value = "");
  outputs.forEach(output => output.innerHTML = "");
});

async function viewAllKeys() {
  const res = await fetch("/keys");
  const data = await res.json();
  const div = document.getElementById("searchResult");
  div.innerHTML = data.map(k => 
    `<button onclick="searchKeyValue('${k.key}')" class="btn-warning m-1">${k.key}</button>`
  ).join('');
}
