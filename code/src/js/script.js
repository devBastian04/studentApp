const display = document.getElementById("calculator_display");
const buttons = document.querySelectorAll(".calculator__button");

if (display && buttons.length > 0) {
  let expression = "";

  buttons.forEach((button) => {
    button.addEventListener("click", () => {
      const value = button.textContent.trim();

      // Zahlen
      if (!isNaN(value)) {
        expression += value;
        display.textContent = expression;
      }

      // Komma
      else if (value === ",") {
        expression += ".";
        display.textContent = expression.replace(/\./g, ",");
      }

      // Rechenzeichen
      else if (["+", "−", "×", "÷"].includes(value)) {
        // Verhindert zwei Rechenzeichen hintereinander
        if (
          expression.endsWith("+") ||
          expression.endsWith("−") ||
          expression.endsWith("×") ||
          expression.endsWith("÷")
        ) {
          return;
        }

        expression += value;
        display.textContent = expression;
      }

      // Gleich
      else if (value === "=") {
        if (expression === "") {
          return;
        }

        try {
          let calculation = expression
            .replace(/×/g, "*")
            .replace(/÷/g, "/")
            .replace(/−/g, "-");

          // Nur Zahlen und Rechenzeichen erlauben
          if (!/^[0-9+\-*/.]+$/.test(calculation)) {
            display.textContent = "Fehler";
            expression = "";
            return;
          }

          const result = Function("return " + calculation)();

          if (!Number.isFinite(result)) {
            display.textContent = "Fehler";
            expression = "";
            return;
          }

          display.textContent = result;
          expression = String(result);
        } catch {
          display.textContent = "Fehler";
          expression = "";
        }
      }

      // Löschen
      else if (value === "C") {
        expression = "";
        display.textContent = "0";
      }
    });
  });
}