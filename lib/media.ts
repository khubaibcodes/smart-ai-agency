/** Only one thing talks at a time: starting a film or a call pauses the rest. */
export function pauseOtherMedia(current: HTMLMediaElement) {
  document.querySelectorAll<HTMLMediaElement>("audio, video").forEach((media) => {
    if (media !== current) media.pause();
  });
}
