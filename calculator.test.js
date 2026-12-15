const test = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");

function createCalculator() {
  const handlers = {};
  const display = { textContent: "" };
  const keypad = { addEventListener: (type, callback) => { handlers[`keypad:${type}`] = callback; } };
  const document = {
    querySelector: (selector) => selector === "#display" ? display : keypad,
    addEventListener: (type, callback) => { handlers[`document:${type}`] = callback; },
  };
  vm.runInNewContext(fs.readFileSync("calculator.js", "utf8"), { document });
  const click = (value, action) => handlers["keypad:click"]({
    target: { closest: () => ({ dataset: { value, action } }) },
  });
  const key = (key) => {
    let prevented = false;
    handlers["document:keydown"]({ key, preventDefault: () => { prevented = true; } });
    return prevented;
  };
  return { display, click, key };
}

test("calculates with decimals and keyboard input", () => {
  const calc = createCalculator();
  calc.key("1"); calc.key("."); calc.key("5"); calc.key("+"); calc.key("2"); calc.key("Enter");
  assert.equal(calc.display.textContent, "3.5");
});

test("shows an error for division by zero and clears", () => {
  const calc = createCalculator();
  calc.click("8"); calc.click("/"); calc.click("0"); calc.click(null, "equals");
  assert.equal(calc.display.textContent, "Error");
  calc.key("Escape");
  assert.equal(calc.display.textContent, "0");
});

test("backspace removes the last digit", () => {
  const calc = createCalculator();
  calc.click("4"); calc.click("2"); calc.click(null, "backspace");
  assert.equal(calc.display.textContent, "4");
});
