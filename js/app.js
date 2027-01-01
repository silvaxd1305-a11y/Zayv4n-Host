"use strict";

const logs = document.getElementById("logs");

function addLog(type, message) {
  const line = document.createElement("div");
  line.className = "log-line";

  const timestamp = document.createElement("span");
  timestamp.className = "log-time";
  timestamp.textContent = `[${new Date().toLocaleTimeString("pt-BR")}] `;

  const label = document.createElement("span");
  label.className = `log-${type.toLowerCase()}`;
  label.textContent = `[${type}] `;

  const content = document.createElement("span");
  content.textContent = message;

  line.append(timestamp, label, content);
  logs.appendChild(line);
  logs.scrollTop = logs.scrollHeight;
}

addLog("INFO", "Zayv4n Host v0.20 initialized.");
addLog("INFO", "WebKit interface loaded.");
addLog("INFO", "Execution console ready.");
addLog("WARN", "El Nino engine is not connected.");
addLog("INFO", "Waiting for a supported log source.");

document.getElementById("clearLogs").addEventListener("click", () => {
  logs.replaceChildren();
  addLog("INFO", "Console cleared.");
});
