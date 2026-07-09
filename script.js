let inputStr = "";
const displayEl = document.getElementById("display");
let currentView = "welcome";
let activeUnitCategory = "length";
window.setAiMode = () => {};

const unitCategories = {
  length: { m: 1, km: 1000, cm: 0.01, ft: 0.3048, mi: 1609.344 },
  data: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 },
  currency: { USD: 1, EUR: 1.09, GBP: 1.27, NGN: 0.00063, JPY: 0.0067 },
  temperature: { C: 1, F: 1.8, K: 1 },
  weight: { kg: 1, g: 0.001, lb: 0.453592, oz: 0.0283495 }
};

function press(value) {
  const punctuation = [".", "(", ")", "+", "-", "*", "/", "^", "%"];
  if (!inputStr || inputStr === "0") {
    if (punctuation.includes(value)) {
      inputStr = value;
    } else {
      inputStr = value;
    }
  } else {
    inputStr += value;
  }
  display();
}

function display() {
  if (!displayEl) return;
  displayEl.value = inputStr || "0";
  displayEl.focus();
  displayEl.setSelectionRange(displayEl.value.length, displayEl.value.length);
}

function clearDisplay() {
  inputStr = "";
  display();
}

function backspace() {
  inputStr = inputStr.slice(0, -1);
  display();
}

function evaluateExpression(expression) {
  const normalized = (expression || "").trim();
  if (!normalized) return null;

  const safeExpression = normalized
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/\^/g, "**")
    .replace(/π/g, "Math.PI")
    .replace(/%/g, "/100");

  const allowedPattern = /^[0-9+\-*/().,\sA-Za-z]+$/;
  if (!allowedPattern.test(safeExpression)) return null;

  try {
    const value = Function(`"use strict"; return (${safeExpression});`)();
    if (typeof value === "number" && Number.isFinite(value)) {
      return Number(value.toFixed(10));
    }
  } catch (error) {
    console.warn("Calculation failed:", error);
  }

  return null;
}

function calculate() {
  const result = evaluateExpression(inputStr);
  if (result === null) {
    inputStr = "";
    display();
    return;
  }
  inputStr = result.toString();
  display();
}

function showView(viewName) {
  currentView = viewName;
  document.querySelectorAll(".view").forEach((view) => view.classList.toggle("active", view.id === `${viewName}View`));
  const pageTitle = viewName === "welcome"
    ? "Welcome to Smart Calc Pro"
    : viewName === "calculator"
      ? "Scientific Calculator"
      : viewName === "ai"
        ? "AI Help Desk"
        : viewName === "dob"
          ? "DOB Calculator"
          : "Unit Conversion";
  document.getElementById("pageTitle").textContent = pageTitle;
}

function parseQueryParams() {
  return new URLSearchParams(window.location.search);
}

function openAiWindow(mode) {
  const url = `${window.location.pathname}?view=ai&mode=${mode}`;
  window.open(url, "_blank");
}

function sanitizeDisplayInput(value) {
  return (value || "").replace(/[^0-9+\-*/().^%π×÷ ]/g, "");
}

function handleDisplayInput() {
  if (!displayEl) return;
  const sanitized = sanitizeDisplayInput(displayEl.value);
  inputStr = sanitized;
  if (displayEl.value !== sanitized) {
    displayEl.value = sanitized;
  }
}

function calculateDob() {
  const dobInput = document.getElementById("dobInput");
  const targetInput = document.getElementById("targetDateInput");
  const resultEl = document.getElementById("dobResult");
  if (!dobInput || !targetInput || !resultEl) return;

  const dob = new Date(dobInput.value);
  const target = targetInput.value ? new Date(targetInput.value) : new Date();

  if (isNaN(dob) || isNaN(target) || dob > target) {
    resultEl.textContent = "Enter a valid DOB and comparison date.";
    return;
  }

  let years = target.getFullYear() - dob.getFullYear();
  let months = target.getMonth() - dob.getMonth();
  let days = target.getDate() - dob.getDate();

  if (days < 0) {
    months -= 1;
    const monthBefore = new Date(target.getFullYear(), target.getMonth(), 0);
    days += monthBefore.getDate();
  }

  if (months < 0) {
    years -= 1;
    months += 12;
  }

  resultEl.textContent = `Age on ${target.toLocaleDateString()}: ${years} years, ${months} months, ${days} days.`;
}

function setInitialViewFromUrl() {
  const params = parseQueryParams();
  const view = params.get("view");
  const mode = params.get("mode");
  if (view === "ai") {
    showView("ai");
  } else if (view === "unit") {
    showView("unit");
  } else if (view === "dob") {
    showView("dob");
  }
  if (mode && window.setAiMode) {
    window.setAiMode(mode === "online" ? "online" : "offline");
  }
}

function toggleTheme() {
  const root = document.body;
  const isLight = root.classList.toggle("theme-light");
  document.getElementById("themeToggle").textContent = isLight ? "☀️ Light" : "🌙 Dark";
  localStorage.setItem("smartcalc-theme", isLight ? "light" : "dark");
}

function handleKeydown(event) {
  if (currentView !== "calculator") return;
  if (document.activeElement === displayEl) return;

  const key = event.key;
  if (/^[0-9.]$/.test(key)) {
    event.preventDefault();
    press(key);
    return;
  }
  if (["+", "-", "*", "/", "(", ")", "^", "%"].includes(key)) {
    event.preventDefault();
    press(key);
    return;
  }
  if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
    return;
  }
  if (key === "Backspace") {
    event.preventDefault();
    backspace();
    return;
  }
  if (key === "Escape") {
    event.preventDefault();
    clearDisplay();
  }
}

function populateUnitOptions() {
  const units = Object.keys(unitCategories[activeUnitCategory]);
  const fromSelect = document.getElementById("unitFrom");
  const toSelect = document.getElementById("unitTo");
  if (!fromSelect || !toSelect) return;
  fromSelect.innerHTML = units.map((unit) => `<option value="${unit}">${unit}</option>`).join("");
  toSelect.innerHTML = units.map((unit) => `<option value="${unit}">${unit}</option>`).join("");
  fromSelect.value = units[0];
  toSelect.value = units[1] || units[0];
}

function convertUnits() {
  const value = parseFloat(document.getElementById("unitValue").value);
  const from = document.getElementById("unitFrom").value;
  const to = document.getElementById("unitTo").value;
  const resultEl = document.getElementById("unitResult");
  if (!Number.isFinite(value)) {
    resultEl.textContent = "Enter a valid number.";
    return;
  }

  const category = unitCategories[activeUnitCategory];
  const fromBase = category[from];
  const toBase = category[to];
  if (fromBase === undefined || toBase === undefined) {
    resultEl.textContent = "Unsupported conversion.";
    return;
  }

  if (activeUnitCategory === "temperature") {
    let converted;
    if (from === "C" && to === "F") converted = (value * 9) / 5 + 32;
    else if (from === "F" && to === "C") converted = ((value - 32) * 5) / 9;
    else if (from === "C" && to === "K") converted = value + 273.15;
    else if (from === "K" && to === "C") converted = value - 273.15;
    else if (from === "F" && to === "K") converted = ((value - 32) * 5) / 9 + 273.15;
    else if (from === "K" && to === "F") converted = ((value - 273.15) * 9) / 5 + 32;
    else converted = value;
    resultEl.textContent = `${value} ${from} = ${converted.toFixed(2)} ${to}`;
    return;
  }

  const converted = (value * fromBase) / toBase;
  resultEl.textContent = `${value} ${from} = ${converted.toFixed(4)} ${to}`;
}

function setUnitCategory(category) {
  activeUnitCategory = category;
  document.querySelectorAll(".unit-btn").forEach((button) => {
    button.classList.toggle("active", button.dataset.unitCategory === category);
  });
  populateUnitOptions();
  convertUnits();
}

document.addEventListener("DOMContentLoaded", () => {
  const savedTheme = localStorage.getItem("smartcalc-theme");
  if (savedTheme === "light") {
    document.body.classList.add("theme-light");
    document.getElementById("themeToggle").textContent = "☀️ Light";
  }

  document.querySelectorAll("[data-value]").forEach((button) => {
    button.addEventListener("click", () => {
      press(button.dataset.value);
    });
  });

  document.querySelectorAll("[data-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.action === "equals") calculate();
    });
  });

  document.getElementById("backspaceBtn").addEventListener("click", backspace);
  document.getElementById("clearBtn").addEventListener("click", clearDisplay);
  document.getElementById("openCalculatorBtn").addEventListener("click", () => showView("calculator"));
  document.getElementById("openOfflineAiBtn").addEventListener("click", () => openAiWindow("offline"));
  document.getElementById("openOnlineAiBtn").addEventListener("click", () => openAiWindow("online"));
  document.getElementById("welcomeUnitBtn").addEventListener("click", () => showView("unit"));
  document.getElementById("openDobBtn").addEventListener("click", () => showView("dob"));
  document.getElementById("openCalcFromAiBtn").addEventListener("click", () => showView("calculator"));
  document.getElementById("openCalcFromUnitBtn").addEventListener("click", () => showView("calculator"));
  document.getElementById("homeBtn").addEventListener("click", () => showView("welcome"));
  document.getElementById("homeFromAiBtn").addEventListener("click", () => showView("welcome"));
  document.getElementById("homeFromUnitBtn").addEventListener("click", () => showView("welcome"));
  document.getElementById("homeFromDobBtn").addEventListener("click", () => showView("welcome"));
  document.getElementById("themeToggle").addEventListener("click", toggleTheme);
  document.getElementById("saveCalcBtn").addEventListener("click", saveSolution);
  document.getElementById("unitValue").addEventListener("input", convertUnits);
  document.getElementById("unitFrom").addEventListener("change", convertUnits);
  document.getElementById("unitTo").addEventListener("change", convertUnits);
  document.getElementById("dobInput").addEventListener("change", calculateDob);
  document.getElementById("targetDateInput").addEventListener("change", calculateDob);
  document.getElementById("calculateDobBtn").addEventListener("click", calculateDob);
  if (displayEl) {
    displayEl.addEventListener("input", handleDisplayInput);
  }

  document.querySelectorAll(".unit-btn").forEach((button) => {
    button.addEventListener("click", () => setUnitCategory(button.dataset.unitCategory));
  });

  document.addEventListener("keydown", handleKeydown);
  populateUnitOptions();
  convertUnits();
  display();
  setInitialViewFromUrl();
});