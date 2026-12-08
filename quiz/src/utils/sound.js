let audioCtx;

function initAudio() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume();
  }
}

// Hàm tạo âm thanh cơ bản
function playTone(frequency, type, duration, startTime = 0, volume = 0.1) {
  if (!audioCtx) return;
  const osc = audioCtx.createOscillator();
  const gain = audioCtx.createGain();

  osc.type = type;
  osc.frequency.setValueAtTime(frequency, audioCtx.currentTime + startTime);

  gain.gain.setValueAtTime(0, audioCtx.currentTime + startTime);
  // Làm mượt âm thanh (Attack và Decay) để không bị "bụp"
  gain.gain.linearRampToValueAtTime(
    volume,
    audioCtx.currentTime + startTime + 0.02,
  );
  gain.gain.exponentialRampToValueAtTime(
    0.001,
    audioCtx.currentTime + startTime + duration,
  );

  osc.connect(gain);
  gain.connect(audioCtx.destination);

  osc.start(audioCtx.currentTime + startTime);
  osc.stop(audioCtx.currentTime + startTime + duration);
}

// Kiểm tra xem người dùng có bật âm thanh không
function isSoundOn() {
  return localStorage.getItem("app_sound") !== "off";
}

// Âm thanh khi làm ĐÚNG (Hai nốt C5 và E5 ngân nhẹ)
export function playCorrectSound() {
  if (!isSoundOn()) return;
  initAudio();
  playTone(523.25, "sine", 0.3, 0, 0.1); // C5
  playTone(659.25, "sine", 0.4, 0.1, 0.1); // E5
}

// Âm thanh khi làm SAI (Nốt trầm ngắn, không chói tai)
export function playWrongSound() {
  if (!isSoundOn()) return;
  initAudio();
  playTone(174.61, "triangle", 0.3, 0, 0.15); // F3
  playTone(146.83, "triangle", 0.4, 0.1, 0.15); // D3
}

// Âm thanh khi hoàn thành (Chuỗi 3 nốt đi lên)
export function playCompleteSound() {
  if (!isSoundOn()) return;
  initAudio();
  playTone(523.25, "sine", 0.4, 0, 0.1); // C5
  playTone(659.25, "sine", 0.4, 0.15, 0.1); // E5
  playTone(783.99, "sine", 0.6, 0.3, 0.1); // G5
}
