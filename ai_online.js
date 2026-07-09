let aiMode = "offline";
let chatHistory = [];

function setAiMode(mode) {
  aiMode = mode === "online" ? "online" : "offline";
  document.querySelectorAll(".mode-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.aiMode === aiMode);
  });
}

window.setAiMode = setAiMode;

function loadChatHistory() {
  try {
    chatHistory = JSON.parse(localStorage.getItem("smartcalc-chat-history")) || [];
  } catch {
    chatHistory = [];
  }
  renderChatHistory();
}

function saveChatHistory() {
  localStorage.setItem("smartcalc-chat-history", JSON.stringify(chatHistory));
}

function renderChatHistory() {
  const historyContainer = document.getElementById("chatHistoryList");
  if (!historyContainer) return;

  if (!chatHistory.length) {
    historyContainer.innerHTML = "No saved chats yet.";
    return;
  }

  historyContainer.innerHTML = chatHistory.map((entry) => {
    return `<div class="chat-history-item" data-id="${entry.id}"><strong>${entry.mode.toUpperCase()}</strong>: ${entry.question}</div>`;
  }).join("");

  historyContainer.querySelectorAll(".chat-history-item").forEach((item) => {
    item.addEventListener("click", () => {
      const entry = chatHistory.find((entry) => entry.id.toString() === item.dataset.id);
      if (!entry) return;
      const chatMessages = document.getElementById("chatMessages");
      if (!chatMessages) return;
      chatMessages.innerHTML = "";
      appendChatBubble(entry.question, true);
      appendChatBubble(entry.answer, false);
      showView("ai");
    });
  });
}

function addChatHistoryEntry(question, answer, mode) {
  chatHistory.unshift({
    id: Date.now(),
    question,
    answer,
    mode,
    createdAt: new Date().toISOString()
  });
  if (chatHistory.length > 20) chatHistory.pop();
  saveChatHistory();
  renderChatHistory();
}

function clearChatHistory() {
  chatHistory = [];
  saveChatHistory();
  renderChatHistory();
  newChat();
}

function appendChatBubble(text, isUser = false) {
  const chat = document.getElementById("chatMessages");
  if (!chat) return;
  const bubble = document.createElement("div");
  bubble.className = `chat-bubble${isUser ? " user" : ""}`;
  bubble.textContent = text;
  chat.appendChild(bubble);
  chat.scrollTop = chat.scrollHeight;
}

async function onlineSolve(input) {
  try {
    const response = await fetch("/api/openai", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        input: `You are a math tutor. Answer with a direct result first, then explain the steps briefly. User asks: ${input}`
      })
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    const textBlock = data?.output?.flatMap((item) => item.content || []).find((content) => content?.text)?.text;
    return textBlock || null;
  } catch (error) {
    console.warn("Online AI request failed:", error);
    return null;
  }
}

async function sendAiPrompt() {
  const promptInput = document.getElementById("aiPrompt");
  if (!promptInput) return;

  const message = promptInput.value.trim();
  if (!message) return;

  appendChatBubble(message, true);
  promptInput.value = "";
  appendChatBubble("Thinking...", false);

  let reply = null;
  if (aiMode === "online") {
    reply = await onlineSolve(message);
  }

  if (!reply) {
    reply = offlineSolve(message);
  }

  const lastBubble = document.querySelector(".chat-messages .chat-bubble:last-child");
  if (lastBubble) {
    lastBubble.textContent = `${aiMode === "online" ? "Online AI" : "Offline AI"}\n${reply}`;
  }

  addChatHistoryEntry(message, reply, aiMode);
}

function newChat() {
  const chatMessages = document.getElementById("chatMessages");
  if (chatMessages) {
    chatMessages.innerHTML = "";
  }
}

document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".mode-btn").forEach((button) => {
    button.addEventListener("click", () => {
      setAiMode(button.dataset.aiMode);
    });
  });

  document.getElementById("sendAiBtn").addEventListener("click", sendAiPrompt);
  document.getElementById("newChatBtn").addEventListener("click", newChat);
  document.getElementById("clearChatHistoryBtn").addEventListener("click", clearChatHistory);
  document.getElementById("aiPrompt").addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      sendAiPrompt();
    }
  });

  loadChatHistory();
});