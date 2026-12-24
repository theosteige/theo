import assert from "node:assert/strict";
import test from "node:test";

import { createProblem } from "../public/mental-math-problems.js";

const evaluate = {
  "+": (left, right) => left + right,
  "−": (left, right) => left - right,
  "×": (left, right) => left * right,
  "÷": (left, right) => left / right,
};

test("every problem has the answer it shows, even when ranges include zero", () => {
  for (const max of [0, 1, 12]) {
    const range = { min: 0, max };
    for (const operation of [
      "addition",
      "subtraction",
      "multiplication",
      "division",
    ]) {
      for (let step = 0; step < 100; step += 1) {
        const draws = [0, step / 100, ((step * 37) % 100) / 100];
        const { left, operator, right, answer } = createProblem(
          () => draws.shift(),
          {
            operations: [operation],
            additionLeft: range,
            additionRight: range,
            multiplicationLeft: range,
            multiplicationRight: range,
          },
        );
        assert.equal(
          evaluate[operator](left, right),
          answer,
          `${left} ${operator} ${right} = ${answer}`,
        );
      }
    }
  }
});
