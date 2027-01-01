"use strict";

import { initIntegrationStatus } from "./modules/integration-status.js";

import { normalizeLevel, parseTextLine } from "./modules/log-parser.js";
import { renderLogs } from "./modules/log-viewer.js";

const logsElement = document.getElementById("logs");
const fileInput = document.getElementById("logFile");
const filterInput = document.getElementById("logFilter");
const countElement = document.getElementById("logCount");
const sourceElement = document.getElementById("logSource");

let entries = [];

function addEntry(level, message, timestamp, source) {
  entries.push({
    level: normalizeLevel(level),
    message: String(message ?? ""),
    timestamp: timestamp || new Date().toISOString(),
    source: source || "LOCAL"
  });

  renderLogs(entries, filterInput, logsElement, countElement);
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
  renderLogs(entries, filterInput, logsElement, countElement);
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
  renderLogs(entries, filterInput, logsElement, countElement);
});

renderLogs(entries, filterInput, logsElement, countElement);
console.info("Zayv4n Host log viewer initialized.");

initIntegrationStatus();
