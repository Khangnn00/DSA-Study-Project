// DSA Match — Java (client)

let DATA = [];
let current = null;
let correct = 0, tries = 0;

const $ = id => document.getElementById(id);

function render(item) {
  current = item;
  $("codeDisplay").textContent = item?.snippet || "// (no snippet)";
  const select = $("choiceSelect");
  select.innerHTML = "";

  const placeholder = document.createElement("option");
  placeholder.textContent = "Choose...";
  placeholder.disabled = true;
  placeholder.selected = true;
  placeholder.value = "";
  select.appendChild(placeholder);

  (item?.options || []).forEach(opt => {
    const o = document.createElement("option");
    o.value = opt;
    o.textContent = opt;
    select.appendChild(o);
  });

  $("result").textContent = "";
}

function updateScore() {
  $("correctCount").textContent = String(correct);
  $("attemptCount").textContent = String(tries);
  $("accuracy").textContent = tries === 0 ? "0%" : Math.round((correct / tries) * 100) + "%";
}

function nextQuestion() {
  if (!DATA.length) return;
  const i = Math.floor(Math.random() * DATA.length);
  render(DATA[i]);
}

function checkAnswer() {
  if (!current) return;
  const guess = $("choiceSelect").value;
  if (!guess) {
    $("result").textContent = "Pick an answer first!";
    return;
  }

  tries++;
  if (guess === current.answer) {
    correct++;
    $("result").textContent = "✅ Correct! " + (current.explanation || "");
  } else {
    $("result").textContent = `❌ Wrong — correct: ${current.answer}`;
  }
  updateScore();
}

async function boot() {
  $("status").textContent = "Loading…";
  console.log("[boot] fetching /api/snippets");

  try {
    const res = await fetch("/api/snippets");
    if (!res.ok) {
      console.error("[boot] /api/snippets status", res.status);
      throw new Error(`/api/snippets ${res.status}`);
    }

    const data = await res.json();
    console.log("[boot] payload", data);

    if (!data || !data.ok || !Array.isArray(data.items) || data.items.length === 0) {
      throw new Error("No items in /api/snippets response");
    }

    DATA = data.items;
    $("status").textContent = "Ready ✅";
    nextQuestion();
  } catch (err) {
    console.error("[boot] error", err);
    $("status").textContent = "Error loading data ❌";
    $("codeDisplay").textContent = "// Failed to load data from /api/snippets";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  $("nextBtn").addEventListener("click", nextQuestion);
  $("checkBtn").addEventListener("click", checkAnswer);
  boot();
});