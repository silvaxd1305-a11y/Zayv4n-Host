"use strict";

const logsElement = document.getElementById("logs");
const fileInput = document.getElementById("logFile");
const filterInput = document.getElementById("logFilter");
const countElement = document.getElementById("logCount");
const sourceElement = document.getElementById("logSource");

let entries = [];

function normalizeLevel(value) {
  const level = String(value || "INFO").toUpperCase();

  if (level.includes("ERROR") || level.includes("FATAL")) return "ERROR";
  if (level.includes("WARN")) return "WARN";

  return "INFO";
}

function addEntry(level, message, timestamp, source) {
  entries.push({
    level: normalizeLevel(level),
    message: String(message ?? ""),
    timestamp: timestamp || new Date().toISOString(),
    source: source || "LOCAL"
  });

  renderLogs();
}

function parseTextLine(line) {
  const match = line.match(
    /^\[?(\d{4}-\d{2}-\d{2}[ T][^\]]+)\]?\s*\[?(INFO|WARN|WARNING|ERROR|FATAL)\]?\s*[:\-]?\s*(.*)$/i
  );

  if (match) {
    return {
      timestamp: match[1],
      level: match[2],
      message: match[3]
    };
  }

  const levelMatch = line.match(/\b(INFO|WARN|WARNING|ERROR|FATAL)\b/i);

  return {
    timestamp: new Date().toISOString(),
    level: levelMatch ? levelMatch[1] : "INFO",
    message: line
  };
}

function importJSON(data) {
  let records = [];

  if (Array.isArray(data)) {
    records = data;
  } else if (data && typeof data === "object") {
    records = data.logs || data.events || data.entries || [data];
  }

  if (!Array.isArray(records)) {
    throw new Error("Formato JSON de registros inválido.");
  }

  let imported = 0;

  for (const item of records) {
    if (typeof item === "string") {
      const parsed = parseTextLine(item);
      addEntry(parsed.level, parsed.message, parsed.timestamp, "IMPORTED");
      imported++;
      continue;
    }

    if (!item || typeof item !== "object") continue;

    const message =
      item.message ?? item.msg ?? item.text ?? item.event;

    if (message === undefined) continue;

    addEntry(
      item.level ?? item.severity ?? item.type,
      message,
      item.timestamp ?? item.time ?? item.date,
      "IMPORTED"
    );

    imported++;
  }

  return imported;
}

function importText(text) {
  let imported = 0;

  for (const line of text.split(/\r?\n/)) {
    if (!line.trim()) continue;

    const parsed = parseTextLine(line);

    addEntry(
      parsed.level,
      parsed.message,
      parsed.timestamp,
      "IMPORTED"
    );

    imported++;
  }

  return imported;
}

function renderLogs() {
  const filter = filterInput.value;

  const visible = entries.filter(entry =>
    filter === "ALL" || entry.level === filter
  );

  logsElement.replaceChildren();

  if (visible.length === 0) {
    const empty = document.createElement("div");
    empty.className = "log-empty";
    empty.textContent = "No matching log events.";
    logsElement.appendChild(empty);
  }

  for (const entry of visible) {
    const line = document.createElement("div");
    line.className = "log-line";

    const time = document.createElement("span");
    time.className = "log-time";
    time.textContent = `[${entry.timestamp}] `;

    const level = document.createElement("span");
    level.className = `log-${entry.level.toLowerCase()}`;
    level.textContent = `[${entry.level}] `;

    const message = document.createElement("span");
    message.textContent = entry.message;

    line.append(time, level, message);
    logsElement.appendChild(line);
  }

  countElement.textContent = `${entries.length} EVENTS`;
  logsElement.scrollTop = logsElement.scrollHeight;
}

document.getElementById("importLogs").addEventListener("click", () => {
  fileInput.click();
});

fileInput.addEventListener("change", async () => {
  const file = fileInput.files[0];
  if (!file) return;

  try {
    const content = await file.text();
    let imported;

    if (file.name.toLowerCase().endsWith(".json")) {
      imported = importJSON(JSON.parse(content));
    } else {
      imported = importText(content);
    }

    sourceElement.textContent = file.name.toUpperCase();
    console.info(`Imported ${imported} log events.`);
  } catch (error) {
    console.error("Log import failed:", error);
    alert("Could not import this file. Check its format.");
  }

  fileInput.value = "";
  renderLogs();
});

filterInput.addEventListener("change", renderLogs);

document.getElementById("exportLogs").addEventListener("click", () => {
  const filter = filterInput.value;

  const output = entries.filter(entry =>
    filter === "ALL" || entry.level === filter
  );

  if (!output.length) {
    alert("There are no events to export.");
    return;
  }

  const content = output.map(entry =>
    `[${entry.timestamp}] [${entry.level}] ${entry.message}`
  ).join("\n");

  const blob = new Blob([content], {
    type: "text/plain;charset=utf-8"
  });

  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");

  link.href = url;
  link.download = "zayv4n-host-logs.txt";
  link.click();

  URL.revokeObjectURL(url);
});

document.getElementById("clearLogs").addEventListener("click", () => {
  entries = [];
  sourceElement.textContent = "WAITING FOR FILE";
  renderLogs();
});

renderLogs();
console.info("Zayv4n Host log viewer initialized.");
