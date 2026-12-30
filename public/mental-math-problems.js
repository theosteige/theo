function randomInteger(minimum, maximum, random) {
  return Math.floor(random() * (maximum - minimum + 1)) + minimum;
}

export function createProblem(random, problemSettings) {
  const operation =
    problemSettings.operations[
      randomInteger(0, problemSettings.operations.length - 1, random)
    ];

  if (operation === "addition") {
    const left = randomInteger(
      problemSettings.additionLeft.min,
      problemSettings.additionLeft.max,
      random,
    );
    const right = randomInteger(
      problemSettings.additionRight.min,
      problemSettings.additionRight.max,
      random,
    );
    return { left, operator: "+", right, answer: left + right };
  }

  if (operation === "subtraction") {
    const difference = randomInteger(
      problemSettings.additionLeft.min,
      problemSettings.additionLeft.max,
      random,
    );
    const subtrahend = randomInteger(
      problemSettings.additionRight.min,
      problemSettings.additionRight.max,
      random,
    );
    return {
      left: difference + subtrahend,
      operator: "−",
      right: difference,
      answer: subtrahend,
    };
  }

  if (operation === "multiplication") {
    const left = randomInteger(
      problemSettings.multiplicationLeft.min,
      problemSettings.multiplicationLeft.max,
      random,
    );
    const right = randomInteger(
      problemSettings.multiplicationRight.min,
      problemSettings.multiplicationRight.max,
      random,
    );
    return { left, operator: "×", right, answer: left * right };
  }

  const divisor = randomInteger(
    Math.max(1, problemSettings.multiplicationLeft.min),
    Math.max(1, problemSettings.multiplicationLeft.max),
    random,
  );
  const quotient = randomInteger(
    problemSettings.multiplicationRight.min,
    problemSettings.multiplicationRight.max,
    random,
  );
  return {
    left: divisor * quotient,
    operator: "÷",
    right: divisor,
    answer: quotient,
  };
}
