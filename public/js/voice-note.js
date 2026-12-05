// Voice notes: enhances the post-page control (.voice-note) and the
// headphones markers (.voice-note-marker) into play/pause buttons.
// Only one voice note plays at a time. Audio is not fetched until play.
{
  const PLAY_LABEL = "Play commentary from Bob";
  const PAUSE_LABEL = "Pause commentary from Bob";
  let current = null;

  const formatTime = (seconds) => {
    const total = Math.max(0, Math.round(seconds || 0));
    return `${Math.floor(total / 60)}:${String(total % 60).padStart(2, "0")}`;
  };

  // Keep a button's icon and accessible name in step with its audio.
  const bindState = (button, audio) => {
    const use = button.querySelector("use");
    const setPlaying = (playing) => {
      use.setAttribute("href", playing ? "#icon-pause" : "#icon-headphones");
      button.setAttribute("aria-label", playing ? PAUSE_LABEL : PLAY_LABEL);
    };
    audio.addEventListener("play", () => setPlaying(true));
    audio.addEventListener("pause", () => setPlaying(false));
    audio.addEventListener("ended", () => setPlaying(false));
    // A failed load leaves paused === false; pause() so the next click retries.
    audio.addEventListener("error", () => {
      audio.pause();
      setPlaying(false);
    });
  };

  // Show elapsed time while playing (kept while paused); cleared once
  // ended or on error. play() after "ended" restarts from 0, so no seek is
  // needed on ended (seeking would fire a timeupdate and refill the time).
  const bindElapsed = (audio, el) => {
    const reset = () => {
      el.textContent = "";
    };
    audio.addEventListener("timeupdate", () => {
      if (!audio.duration) return;
      el.textContent = formatTime(audio.currentTime);
    });
    audio.addEventListener("ended", reset);
    audio.addEventListener("error", reset);
  };

  const toggle = (audio) => {
    if (audio.paused) {
      if (current && current !== audio) current.pause();
      current = audio;
      // Rejects on load failure or when paused before playback starts.
      audio.play().catch(() => audio.pause());
    } else {
      audio.pause();
    }
  };

  // Post page: swap the native player for the custom button.
  document.querySelectorAll("[data-voice-note]").forEach((control) => {
    const button = control.querySelector(".voice-note__button");
    const audio = control.querySelector("audio");
    const elapsed = control.querySelector(".voice-note__elapsed");

    audio.removeAttribute("controls");
    audio.hidden = true;
    button.hidden = false;
    bindState(button, audio);
    bindElapsed(audio, elapsed);

    button.addEventListener("click", () => toggle(audio));
  });

  // Blog index and homepage: turn the link into a button that plays in place.
  document.querySelectorAll("a.voice-note-marker").forEach((link) => {
    const button = document.createElement("button");
    button.type = "button";
    button.className = link.className;
    button.setAttribute("aria-label", PLAY_LABEL);
    button.dataset.pagefindIgnore = "all";
    button.append(...link.childNodes);
    link.replaceWith(button);

    const elapsed = button.parentElement.querySelector(".voice-note__elapsed");
    let audio = null;
    button.addEventListener("click", () => {
      if (!audio) {
        audio = new Audio(link.dataset.voiceSrc);
        audio.preload = "none";
        bindState(button, audio);
        if (elapsed) bindElapsed(audio, elapsed);
      }
      toggle(audio);
    });
  });
}
