(function () {
  const display = document.querySelector("#display");
  const keypad = document.querySelector("#keypad");
  let current = "0";
  let stored = null;
  let operator = null;
  let replaceCurrent = false;

  function format(value) {
    if (!Number.isFinite(value)) return "Error";
    return String(Number(value.toPrecision(12)));
  }

  function calculate(left, right, operation) {
    if (operation === "+") return left + right;
    if (operation === "-") return left - right;
    if (operation === "*") return left * right;
    if (operation === "/") return right === 0 ? NaN : left / right;
    return right;
  }

  function render() {
    display.textContent = current;
  }

  function inputDigit(digit) {
    if (current === "Error" || replaceCurrent) {
      current = digit;
      replaceCurrent = false;
    } else if (current === "0") {
      current = digit;
    } else if (current.replace("-", "").length < 12) {
      current += digit;
    }
  }

  function inputDecimal() {
    if (current === "Error" || replaceCurrent) {
      current = "0.";
      replaceCurrent = false;
    } else if (!current.includes(".")) {
      current += ".";
    }
  }

  function chooseOperator(nextOperator) {
    if (current === "Error") return;
    if (operator && !replaceCurrent) {
      current = format(calculate(stored, Number(current), operator));
      render();
    }
    stored = Number(current);
    operator = nextOperator;
    replaceCurrent = true;
  }

  function equals() {
    if (!operator || stored === null || current === "Error") return;
    current = format(calculate(stored, Number(current), operator));
    stored = null;
    operator = null;
    replaceCurrent = true;
  }

  function clear() {
    current = "0";
    stored = null;
    operator = null;
    replaceCurrent = false;
  }

  function backspace() {
    if (current === "Error" || replaceCurrent) {
      current = "0";
      replaceCurrent = false;
    } else {
      current = current.length > 1 ? current.slice(0, -1) : "0";
      if (current === "-") current = "0";
    }
  }

  function press(value, action) {
    if (/^\d$/.test(value || "")) inputDigit(value);
    else if (value && ["+", "-", "*", "/"].includes(value)) chooseOperator(value);
    else if (action === "decimal") inputDecimal();
    else if (action === "equals") equals();
    else if (action === "clear") clear();
    else if (action === "backspace") backspace();
    render();
  }

  keypad.addEventListener("click", (event) => {
    const button = event.target.closest("button");
    if (button) press(button.dataset.value, button.dataset.action);
  });

  document.addEventListener("keydown", (event) => {
    if (/^\d$/.test(event.key)) press(event.key);
    else if (["+", "-", "*", "/"].includes(event.key)) press(event.key);
    else if (event.key === ".") press(null, "decimal");
    else if (event.key === "Enter" || event.key === "=") press(null, "equals");
    else if (event.key === "Backspace") press(null, "backspace");
    else if (event.key === "Escape") press(null, "clear");
    else return;
    event.preventDefault();
  });

  render();
})();
