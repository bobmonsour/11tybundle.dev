import { test } from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  formatDuration,
  loadVoiceNotes,
} from "../content/_config/voicenotes.js";

test("formatDuration renders m:ss rounded to the nearest second", () => {
  assert.equal(formatDuration(0), "0:00");
  assert.equal(formatDuration(10.944), "0:11");
  assert.equal(formatDuration(65), "1:05");
  assert.equal(formatDuration(245.4), "4:05");
  assert.equal(formatDuration(600), "10:00");
});

// test/fixtures/sample.mp3 is 5 seconds of silence, so the test doesn't
// depend on whichever real recordings are in public/audio.
const FIXTURES = fileURLToPath(new URL("./fixtures", import.meta.url));

test("loadVoiceNotes reads an MP3's duration and builds its src", async () => {
  const notes = await loadVoiceNotes(FIXTURES);
  const note = notes["sample"];
  assert.ok(note, "expected an entry for sample");
  assert.equal(note.duration, "0:05");
  assert.match(note.src, /^\/audio\/sample\.mp3\?v=[0-9a-z]+$/);
});

test("loadVoiceNotes returns {} for a missing directory", async () => {
  const notes = await loadVoiceNotes("public/does-not-exist");
  assert.deepEqual(notes, {});
});

test("loadVoiceNotes ignores non-MP3s and skips unreadable MP3s", async () => {
  const dir = await fs.mkdtemp(path.join(os.tmpdir(), "voicenotes-"));
  try {
    await fs.writeFile(path.join(dir, ".DS_Store"), "x");
    await fs.writeFile(path.join(dir, "notes.m4a"), "x");
    await fs.writeFile(path.join(dir, "broken.mp3"), "");
    const notes = await loadVoiceNotes(dir);
    assert.deepEqual(notes, {});
  } finally {
    await fs.rm(dir, { recursive: true, force: true });
  }
});
