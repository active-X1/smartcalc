let saved = [];

function loadSavedSolutions() {
  try {
    saved = JSON.parse(localStorage.getItem("solutions")) || [];
  } catch (error) {
    saved = [];
  }
}

function saveSolution() {
  const result = evaluateExpression(inputStr);
  if (!inputStr.trim() || result === null) {
    return;
  }

  const entry = `${inputStr} = ${result}`;
  saved.push(entry);

  try {
    localStorage.setItem("solutions", JSON.stringify(saved));
  } catch (error) {
    console.warn("Unable to save locally:", error);
  }
}

function exportSolutions() {
  if (!saved.length) {
    return;
  }

  const blob = new Blob([saved.join("\n")], { type: "text/plain" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = "solutions.txt";
  a.click();
}

loadSavedSolutions();