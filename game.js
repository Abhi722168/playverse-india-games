
let audioContext = null;

function playSound(type) {
  try {
    const Audio = window.AudioContext || window.webkitAudioContext;

    if (!Audio) return;

    if (!audioContext) {
      audioContext = new Audio();
    }

    if (audioContext.state === "suspended") {
      audioContext.resume();
    }

    const oscillator = audioContext.createOscillator();
    const gain = audioContext.createGain();

    oscillator.connect(gain);
    gain.connect(audioContext.destination);

    const sounds = {
      jump: [400, 750],
      coin: [700, 1100],
      gameover: [450, 100]
    };

    const [start, end] = sounds[type];
    const now = audioContext.currentTime;

    oscillator.type = "sine";
    oscillator.frequency.setValueAtTime(start, now);
    oscillator.frequency.exponentialRampToValueAtTime(
      end, now + 0.18
    );

    gain.gain.setValueAtTime(0.2, now);
    gain.gain.exponentialRampToValueAtTime(
      0.001, now + 0.25
    );

    oscillator.start(now);
    oscillator.stop(now + 0.25);

  } catch (error) {
    console.log("Audio error:", error);
  }
}
