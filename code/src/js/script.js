
const expressionDisplay = document.getElementById("calculator-expression");
const resultDisplay = document.getElementById("calculator-result");
const messageDisplay = document.getElementById("calculator-message");
const angleModeDisplay = document.getElementById("angle-mode");
const memoryIndicator = document.getElementById("memory-indicator");

let expression = "";
let lastAnswer = 0;
let memory = 0;
let angleMode = "DEG";
let secondMode = false;

const keys = document.getElementById("calculator-keys");

function cleanExpression(value) {
  return value
    .replace(/×/g, "*")
    .replace(/÷/g, "/")
    .replace(/−/g, "-")
    .replace(/,/g, ".");
}

function createScope() {
  const toRadians = value =>
    angleMode === "DEG" ? value * Math.PI / 180 : value;

  const fromRadians = value =>
    angleMode === "DEG" ? value * 180 / Math.PI : value;

  return {
    Ans: lastAnswer,
    pi: Math.PI,
    e: Math.E,

    sin: value => Math.sin(toRadians(value)),
    cos: value => Math.cos(toRadians(value)),
    tan: value => Math.tan(toRadians(value)),

    asin: value => fromRadians(Math.asin(value)),
    acos: value => fromRadians(Math.acos(value)),
    atan: value => fromRadians(Math.atan(value)),

    sinh: value => Math.sinh(value),
    cosh: value => Math.cosh(value),
    tanh: value => Math.tanh(value),

    nthRoot: (value, root) => math.nthRoot(value, root)
  };
}

function calculate(value) {
  if (!value.trim()) return 0;

  if (typeof math === "undefined") {
    throw new Error("Mathematik-Bibliothek nicht geladen");
  }

  return math.evaluate(cleanExpression(value), createScope());
}

function formatNumber(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return String(value);
  }

  if (Math.abs(value) < 0.0000000001 && value !== 0) {
    return value.toExponential(6).replace(".", ",");
  }

  return Number(value.toPrecision(11)).toLocaleString("de-DE", {
    maximumFractionDigits: 10
  });
}

function updateDisplay() {
  expressionDisplay.textContent = expression
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/-/g, "−")
    .replace(/\./g, ",");

  angleModeDisplay.textContent = angleMode;
  memoryIndicator.textContent = memory !== 0 ? "M" : "";

  if (!expression) {
    resultDisplay.textContent = "0";
    messageDisplay.textContent = "Bereit";
    return;
  }

  try {
    const result = calculate(expression);

    if (typeof result === "number" && Number.isFinite(result)) {
      resultDisplay.textContent = formatNumber(result);
      messageDisplay.textContent = "Ergebnis";
    } else {
      resultDisplay.textContent = String(result);
      messageDisplay.textContent = "Ergebnis";
    }
  } catch {
    resultDisplay.textContent = "…";
    messageDisplay.textContent = "Rechnung eingeben";
  }
}

function insert(value) {
  expression += value;
  updateDisplay();
}

function clearAll() {
  expression = "";
  updateDisplay();
  messageDisplay.textContent = "Gelöscht";
}

function backspace() {
  expression = expression.slice(0, -1);
  updateDisplay();
}

function toggleSign() {
  if (!expression) {
    expression = "-";
  } else {
    expression = `-(${expression})`;
  }

  updateDisplay();
}

function calculateResult() {
  if (!expression.trim()) return;

  try {
    const result = calculate(expression);

    if (typeof result === "number" && !Number.isFinite(result)) {
      throw new Error("Ungültiges Ergebnis");
    }

    lastAnswer = result;
    expression = String(result);

    updateDisplay();
    expressionDisplay.textContent = "Ergebnis";
    messageDisplay.textContent = "Berechnet";
  } catch {
    resultDisplay.textContent = "Fehler";
    messageDisplay.textContent = "Bitte Eingabe prüfen";
  }
}

function toggleAngleMode() {
  angleMode = angleMode === "DEG" ? "RAD" : "DEG";
  updateDisplay();

  messageDisplay.textContent =
    angleMode === "DEG" ? "Grad-Modus" : "Bogenmaß-Modus";
}

function toggleSecondMode() {
  secondMode = !secondMode;

  document.querySelectorAll(
    '[data-action="sin"], [data-action="cos"], [data-action="tan"]'
  ).forEach(button => {
    const normal = button.dataset.action;

    const inverse = normal === "sin" ? "sin⁻¹"
      : normal === "cos" ? "cos⁻¹"
      : "tan⁻¹";

    button.textContent = secondMode ? inverse : normal;
  });

  messageDisplay.textContent = secondMode
    ? "Zweitfunktionen aktiviert"
    : "Zweitfunktionen deaktiviert";
}

function insertTrigFunction(name) {
  const functionName = secondMode
    ? { sin: "asin", cos: "acos", tan: "atan" }[name]
    : name;

  insert(functionName + "(");
}

function memoryAction(action) {
  if (action === "memory-clear") {
    memory = 0;
  }

  if (action === "memory-recall") {
    insert(String(memory));
    return;
  }

  if (action === "memory-add" || action === "memory-subtract") {
    const current = getCurrentValue();

    if (current === null || typeof current !== "number") {
      messageDisplay.textContent = "Keine gültige Zahl";
      return;
    }

    memory += action === "memory-add" ? current : -current;
  }

  updateDisplay();
  messageDisplay.textContent =
    memory === 0 ? "Speicher leer" : "Speicher aktualisiert";
}

function getCurrentValue() {
  try {
    return calculate(expression);
  } catch {
    return null;
  }
}

/* Bruch-Editor */

function openFractionEditor() {
  const modal = document.getElementById("fraction-modal");

  modal.hidden = false;

  document.getElementById("fraction-numerator").value = "";
  document.getElementById("fraction-denominator").value = "";

  document.getElementById("fraction-numerator").focus();
}

function closeFractionEditor() {
  document.getElementById("fraction-modal").hidden = true;
}

function insertFraction() {
  const numerator = document
    .getElementById("fraction-numerator")
    .value.trim();

  const denominator = document
    .getElementById("fraction-denominator")
    .value.trim();

  if (!numerator || !denominator) {
    messageDisplay.textContent = "Zähler und Nenner eingeben";
    return;
  }

  try {
    const top = calculate(numerator);
    const bottom = calculate(denominator);

    if (Number(bottom) === 0) {
      messageDisplay.textContent = "Nenner darf nicht 0 sein";
      return;
    }

    expression += `((${top})/(${bottom}))`;

    closeFractionEditor();
    updateDisplay();

    messageDisplay.textContent = "Bruch eingefügt";
  } catch {
    messageDisplay.textContent = "Bruch bitte prüfen";
  }
}

/* Klicks auf die Tasten */

keys.addEventListener("click", event => {
  const button = event.target.closest("button");

  if (!button) return;

  if (button.dataset.insert !== undefined) {
    insert(button.dataset.insert);
    return;
  }

  const action = button.dataset.action;

  switch (action) {
    case "clear":
      clearAll();
      break;

    case "backspace":
      backspace();
      break;

    case "sign":
      toggleSign();
      break;

    case "equals":
      calculateResult();
      break;

    case "angle":
      toggleAngleMode();
      break;

    case "second":
      toggleSecondMode();
      break;

    case "sin":
    case "cos":
    case "tan":
      insertTrigFunction(action);
      break;

    case "fraction":
      openFractionEditor();
      break;

    case "answer":
      insert("Ans");
      break;

    case "memory-clear":
    case "memory-recall":
    case "memory-add":
    case "memory-subtract":
      memoryAction(action);
      break;
  }
});

/* Bruch-Fenster */

document.getElementById("fraction-close")
  .addEventListener("click", closeFractionEditor);

document.getElementById("fraction-cancel")
  .addEventListener("click", closeFractionEditor);

document.getElementById("fraction-insert")
  .addEventListener("click", insertFraction);

document.getElementById("fraction-modal")
  .addEventListener("click", event => {
    if (event.target.id === "fraction-modal") {
      closeFractionEditor();
    }
  });

/* Tastatur-Unterstützung */

document.addEventListener("keydown", event => {
  if (
    event.target instanceof HTMLInputElement ||
    event.target instanceof HTMLTextAreaElement
  ) {
    return;
  }

  if (event.key === "Enter" || event.key === "=") {
    event.preventDefault();
    calculateResult();
    return;
  }

  if (event.key === "Escape") {
    clearAll();
    closeFractionEditor();
    return;
  }

  if (event.key === "Backspace") {
    event.preventDefault();
    backspace();
    return;
  }

  if (/^[0-9.]$/.test(event.key)) {
    insert(event.key);
    return;
  }

  const keyboardOperators = {
    "+": "+",
    "-": "−",
    "*": "×",
    "/": "÷",
    "(": "(",
    ")": ")"
  };

  if (keyboardOperators[event.key]) {
    insert(keyboardOperators[event.key]);
  }
});

updateDisplay();
