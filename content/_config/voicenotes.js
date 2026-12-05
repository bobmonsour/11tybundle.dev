// Voice note helpers, used by content/_data/voicenotes.js.
// Kept out of _data because Eleventy uses a data module's whole namespace
// (not its default export) when the module also has named exports.
import fs from "node:fs/promises";
import path from "node:path";
import { parseFile } from "music-metadata";

export function formatDuration(seconds) {
  const total = Math.round(seconds);
  const minutes = Math.floor(total / 60);
  const secs = String(total % 60).padStart(2, "0");
  return `${minutes}:${secs}`;
}

export async function loadVoiceNotes(dir) {
  let files;
  try {
    files = await fs.readdir(dir);
  } catch {
    return {};
  }

  const notes = {};
  for (const file of files) {
    if (path.extname(file).toLowerCase() !== ".mp3") continue;
    const filePath = path.join(dir, file);
    const slug = path.basename(file, path.extname(file));
    try {
      const { format } = await parseFile(filePath, { duration: true });
      if (!format.duration) throw new Error("no duration found");
      const { mtimeMs } = await fs.stat(filePath);
      const version = Math.floor(mtimeMs / 1000).toString(36);
      notes[slug] = {
        src: `/audio/${file}?v=${version}`,
        duration: formatDuration(format.duration),
        seconds: format.duration,
      };
    } catch (err) {
      console.warn(`[voicenotes] Skipping ${filePath}: ${err.message}`);
    }
  }
  return notes;
}
