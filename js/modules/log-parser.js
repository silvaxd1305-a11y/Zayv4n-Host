export function normalizeLevel(value) {
  const level = String(value || "INFO").toUpperCase();

  if (level.includes("ERROR") || level.includes("FATAL")) return "ERROR";
  if (level.includes("WARN")) return "WARN";

  return "INFO";
}

export function parseTextLine(line) {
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
