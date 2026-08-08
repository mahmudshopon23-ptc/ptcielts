// Web Audio API browser sound generator for the IELTS application
let audioCtx: AudioContext | null = null;

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  
  if (!audioCtx) {
    const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
    if (AudioContextClass) {
      audioCtx = new AudioContextClass();
    }
  }
  
  // Try to resume if it was suspended (browser security policy)
  if (audioCtx && audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  
  return audioCtx;
}

/**
 * Plays a tiny, extremely short, high-precision click sound.
 * Disabled to remove all audio/music effects from the application.
 */
export function playSwitchSound() {
  // No-op to remove all audio feedback
}

/**
 * Plays a pleasant, layered, warm success chime chord.
 * Disabled to remove all audio/music effects from the application.
 */
export function playSubmitSound() {
  // No-op to remove all audio feedback
}
