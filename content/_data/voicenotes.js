// Voice notes for bundle issues.
// An issue has a voice note when public/audio/{fileSlug}.mp3 exists.
// Provides { [fileSlug]: { src, duration, seconds } } to templates as
// voicenotes[page.fileSlug]. Restart the dev server after adding a file.
import { loadVoiceNotes } from "../_config/voicenotes.js";

export default function () {
  return loadVoiceNotes("./public/audio");
}
