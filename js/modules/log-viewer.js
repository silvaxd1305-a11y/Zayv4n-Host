export function renderLogs(entries, filterInput, logsElement, countElement) {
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

