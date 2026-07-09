function offlineSolve(input) {
  const cleaned = (input || "").trim();
  if (!cleaned) return "Please ask a math question or type an expression.";

  const expression = cleaned
    .replace(/what is|calculate|solve|please|the value of|can you|for me/gi, "")
    .replace(/\?/g, "")
    .trim();

  const result = evaluateExpression(expression);
  if (result !== null) {
    return `Direct answer: ${result}\nExplanation: I evaluated your expression step by step using the calculator engine.`;
  }

  return `I can help with math questions. Try an expression like 2+2 or sin(30).`;
}