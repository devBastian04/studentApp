
const display = document.getElementById("calculator-display");
const expressionDisplay = document.getElementById("calculator-expression");
const angleDisplay = document.getElementById("angle-mode");
const memoryIndicator = document.getElementById("memory-indicator");

let expression = "";
let memory = 0;
let lastAnswer = 0;
let angleMode = "DEG";
let secondMode = false;
let justCalculated = false;

const superscripts = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³",
  "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷",
  "8": "⁸", "9": "⁹", "-": "⁻", "+": "⁺",
  "(": "⁽", ")": "⁾", ".": "·"
};

function toSuperscript(value) {
  return String(value).split("").map(char => superscripts[char] || char).join("");
}

// Wandelt die interne Rechnung in eine lesbare mathematische Anzeige um.
function formatExpression(input) {
  let result = input;

  result = result.replace(/nthRoot\(\((.*?)\),\s*([^)]+)\)/g, (_, radicand, degree) => {
    const d = degree.trim();
    const rootSymbol = d === "2" ? "√" : d === "3" ? "∛" : `${toSuperscript(d)}√`;
    return `${rootSymbol}(${radicand})`;
  });

  result = result.replace(/sqrt\((.*?)\)/g, "√($1)");
  result = result.replace(/cbrt\((.*?)\)/g, "∛($1)");

  result = result.replace(/\^(-?\d+(?:\.\d+)?)/g, (_, power) => toSuperscript(power));
  result = result.replace(/\^\(([^()]*)\)/g, (_, power) => toSuperscript(`(${power})`));

  result = result
    .replace(/\*/g, "×")
    .replace(/\//g, "÷")
    .replace(/pi/g, "π")
    .replace(/Ans/g, "Ans")
    .replace(/,/g, ",");

  return result;
}

function showResult(value) {
  if (typeof value !== "number" || !Number.isFinite(value)) {
    return "Fehler";
  }

  if (Math.abs(value) < 1e-12) value = 0;

  return Number(value.toPrecision(12)).toString().replace(".", ",");
}

function toRadians(value) {
  return angleMode === "DEG" ? value * Math.PI / 180 : value;
}

function fromRadians(value) {
  return angleMode === "DEG" ? value * 180 / Math.PI : value;
}

function nthRoot(value, degree) {
  if (degree === 0) throw new Error("Wurzelgrad darf nicht 0 sein");

  if (value < 0) {
    if (!Number.isInteger(degree) || Math.abs(degree % 2) !== 1) {
      throw new Error("Keine reelle Lösung");
    }

    return -Math.pow(-value, 1 / degree);
  }

  return Math.pow(value, 1 / degree);
}

function createScope() {
  return {
    Ans: lastAnswer,

    sin: value => Math.sin(toRadians(value)),
    cos: value => Math.cos(toRadians(value)),
    tan: value => Math.tan(toRadians(value)),

    asin: value => fromRadians(Math.asin(value)),
    acos: value => fromRadians(Math.acos(value)),
    atan: value => fromRadians(Math.atan(value)),

    sinh: value => Math.sinh(value),
    cosh: value => Math.cosh(value),
    tanh: value => Math.tanh(value),

    asinh: value => Math.asinh(value),
    acosh: value => Math.acosh(value),
    atanh: value => Math.atanh(value),

    ln: value => Math.log(value),
    log: value => Math.log10(value),
    sqrt: value => Math.sqrt(value),
    cbrt: value => Math.cbrt(value),
    nthRoot: nthRoot,

    exp: value => Math.exp(value),
    factorial: value => math.factorial(value)
  };
}

function closeParentheses(input) {
  let open = 0;
  let close = 0;

  for (const char of input) {
    if (char === "(") open++;
    if (char === ")") close++;
  }

  if (close > open) return input;

  return input + ")".repeat(open - close);
}

function evaluateExpression(input) {
  const completed = closeParentheses(input);
  return math.evaluate(completed, createScope());
}

function updateDisplay() {
  angleDisplay.textContent = angleMode;
  memoryIndicator.textContent = memory !== 0 ? "M" : "";

  expressionDisplay.textContent = formatExpression(expression);

  if (!expression) {
    display.textContent = "0";
    return;
  }

  try {
    const result = evaluateExpression(expression);
    display.textContent = showResult(Number(result));
  } catch {
    display.textContent = "…";
  }
}

function insert(value) {
  if (justCalculated && /[0-9.(]/.test(value)) {
    expression = "";
  }

  justCalculated = false;
  expression += value;
  updateDisplay();
}

function currentValue() {
  if (!expression) return lastAnswer;

  try {
    return Number(evaluateExpression(expression));
  } catch {
    return lastAnswer;
  }
}

function calculate() {
  if (!expression) return;

  try {
    const result = Number(evaluateExpression(expression));

    if (!Number.isFinite(result)) {
      throw new Error("Ungültiges Ergebnis");
    }

    const oldExpression = expression;
    lastAnswer = result;
    expression = String(Number(result.toPrecision(12)));
    justCalculated = true;

    expressionDisplay.textContent = formatExpression(oldExpression);
    display.textContent = showResult(result);
  } catch {
    display.textContent = "Fehler";
  }
}

function applyUnaryFunction(name) {
  if (!expression) expression = "Ans";

  expression = `${name}(${expression})`;
  justCalculated = false;
  updateDisplay();
}

function applyPower(power) {
  if (!expression) expression = "Ans";

  expression = `(${expression})^${power}`;
  justCalculated = false;
  updateDisplay();
}

function toggleSign() {
  if (!expression) {
    expression = "-";
  } else {
    expression = `-(${expression})`;
  }

  justCalculated = false;
  updateDisplay();
}

function updateSecondFunctions() {
  const labels = {
    sin: ["sin", "sin⁻¹"],
    cos: ["cos", "cos⁻¹"],
    tan: ["tan", "tan⁻¹"],
    sinh: ["sinh", "sinh⁻¹"],
    cosh: ["cosh", "cosh⁻¹"],
    tanh: ["tanh", "tanh⁻¹"],
    exp: ["eˣ", "ln"],
    "ten-power": ["10ˣ", "log"],
    ln: ["ln", "eˣ"],
    log: ["log₁₀", "10ˣ"],
    sqrt: ["²√x", "x²"]
  };

  for (const [action, names] of Object.entries(labels)) {
    const button = document.querySelector(`[data-action="${action}"]`);
    if (button) button.textContent = names[secondMode ? 1 : 0];
  }
}

function handleAction(action) {
  switch (action) {
    case "clear":
      expression = "";
      justCalculated = false;
      updateDisplay();
      break;

    case "equals":
      calculate();
      break;

    case "decimal":
      insert(".");
      break;

    case "sign":
      toggleSign();
      break;

    case "percent":
      if (expression) expression = `(${expression})/100`;
      updateDisplay();
      break;

    case "parenthesis":
      break;

    case "second":
      secondMode = !secondMode;
      document.querySelector('[data-action="second"]')
        .classList.toggle("second-active", secondMode);
      updateSecondFunctions();
      break;

    case "square":
      applyPower("2");
      break;

    case "cube":
      applyPower("3");
      break;

    case "power":
      if (!expression) expression = "Ans";
      expression += "^(";
      justCalculated = false;
      updateDisplay();
      break;

    case "exp":
      applyUnaryFunction(secondMode ? "ln" : "exp");
      break;

    case "ten-power":
      if (secondMode) {
        applyUnaryFunction("log");
      } else {
        if (!expression) expression = "Ans";
        expression = `10^(${expression})`;
        updateDisplay();
      }
      break;

    case "reciprocal":
      if (!expression) expression = "Ans";
      expression = `1/(${expression})`;
      updateDisplay();
      break;

    case "sqrt":
      if (secondMode) {
        applyPower("2");
      } else {
        applyUnaryFunction("sqrt");
      }
      break;

    case "cbrt":
      if (!expression) expression = "Ans";
      expression = `cbrt(${expression})`;
      updateDisplay();
      break;

    case "yroot": {
      if (!expression) {
        alert("Gib zuerst eine Zahl ein.");
        break;
      }

      const degree = Number(prompt("Wurzelgrad eingeben (z. B. 4):", "4"));

      if (!Number.isFinite(degree) || degree === 0) break;

      expression = `nthRoot((${expression}),${degree})`;
      updateDisplay();
      break;
    }

    case "ln":
      applyUnaryFunction(secondMode ? "exp" : "ln");
      break;

    case "log":
      if (secondMode) {
        if (!expression) expression = "Ans";
        expression = `10^(${expression})`;
        updateDisplay();
      } else {
        applyUnaryFunction("log");
      }
      break;

    case "factorial":
      if (!expression) expression = "Ans";
      expression = `factorial(${expression})`;
      updateDisplay();
      break;

    case "sin":
      applyUnaryFunction(secondMode ? "asin" : "sin");
      break;

    case "cos":
      applyUnaryFunction(secondMode ? "acos" : "cos");
      break;

    case "tan":
      applyUnaryFunction(secondMode ? "atan" : "tan");
      break;

    case "sinh":
      applyUnaryFunction(secondMode ? "asinh" : "sinh");
      break;

    case "cosh":
      applyUnaryFunction(secondMode ? "acosh" : "cosh");
      break;

    case "tanh":
      applyUnaryFunction(secondMode ? "atanh" : "tanh");
      break;

    case "constant-e":
      insert("e");
      break;

    case "constant-pi":
      insert("pi");
      break;

    case "ee":
      if (!expression) expression = "1";
      expression += "*10^(";
      updateDisplay();
      break;

    case "angle":
      angleMode = angleMode === "DEG" ? "RAD" : "DEG";
      updateDisplay();
      break;

    case "ans":
      insert("Ans");
      break;

    case "memory-clear":
      memory = 0;
      updateDisplay();
      break;

    case "memory-add":
      memory += currentValue();
      updateDisplay();
      break;

    case "memory-subtract":
      memory -= currentValue();
      updateDisplay();
      break;

    case "memory-recall":
      insert(String(memory));
      break;
  }
}

// Tasten bedienen
document.querySelectorAll(".key").forEach(button => {
  button.addEventListener("click", () => {
    const action = button.dataset.action;
    const value = button.dataset.value;

    if (action === "parenthesis") {
      insert(value);
      return;
    }

    if (action) {
      handleAction(action);
      return;
    }

    if (value) {
      const operators = {
        "×": "*",
        "÷": "/",
        "−": "-"
      };

      insert(operators[value] || value);
    }
  });
});

// Tastatur bedienen
document.addEventListener("keydown", event => {
  const key = event.key;

  if (/^[0-9.]$/.test(key)) {
    insert(key);
  } else if (["+", "-", "*", "/", "(", ")"].includes(key)) {
    event.preventDefault();
    insert(key);
  } else if (key === "Enter" || key === "=") {
    event.preventDefault();
    calculate();
  } else if (key === "Backspace") {
    expression = expression.slice(0, -1);
    justCalculated = false;
    updateDisplay();
  } else if (key === "Escape") {
    expression = "";
    justCalculated = false;
    updateDisplay();
  }
});

updateDisplay();
