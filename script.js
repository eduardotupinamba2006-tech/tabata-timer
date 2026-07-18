const body = document.getElementById('body');
const phaseEl = document.getElementById('phase');
const timeEl = document.getElementById('time');
const roundInfoEl = document.getElementById('round-info');
const startBtn = document.getElementById('start');
const resetBtn = document.getElementById('reset');

const prepareInput = document.getElementById('prepare');
const workInput = document.getElementById('work');
const restInput = document.getElementById('rest');
const roundsInput = document.getElementById('rounds');

let queue = [];
let currentIndex = 0;
let secondsLeft = 0;
let interval = null;
let running = false;

let audioCtx = null;
function beep(freq = 880, duration = 150) {
  if (!audioCtx) audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  const oscillator = audioCtx.createOscillator();
  const gain = audioCtx.createGain();
  oscillator.connect(gain);
  gain.connect(audioCtx.destination);
  oscillator.frequency.value = freq;
  gain.gain.setValueAtTime(0.2, audioCtx.currentTime);
  oscillator.start();
  gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + duration / 1000);
  oscillator.stop(audioCtx.currentTime + duration / 1000);
}

function pad(n) { return String(n).padStart(2, '0'); }

function formatTime(s) {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${pad(m)}:${pad(sec)}`;
}

function buildQueue() {
  const prepare = Number(prepareInput.value) || 0;
  const work = Number(workInput.value) || 20;
  const rest = Number(restInput.value) || 10;
  const rounds = Number(roundsInput.value) || 8;

  const q = [];
  if (prepare > 0) q.push({ phase: 'prepare', label: 'Preparação', duration: prepare });
  for (let i = 0; i < rounds; i++) {
    q.push({ phase: 'work', label: `Exercício (${i + 1}/${rounds})`, duration: work });
    if (i < rounds - 1) q.push({ phase: 'rest', label: `Descanso (${i + 1}/${rounds})`, duration: rest });
  }
  q.push({ phase: 'done', label: 'Concluído!', duration: 0 });
  return q;
}

function applyPhaseStyles(phase) {
  body.className = phase;
}

function showStep() {
  const step = queue[currentIndex];
  phaseEl.textContent = step.label;
  roundInfoEl.textContent = step.phase === 'done' ? 'Treino finalizado 💪' : '';
  timeEl.textContent = formatTime(secondsLeft);
  applyPhaseStyles(step.phase);
}

function nextStep() {
  currentIndex++;
  if (currentIndex >= queue.length) {
    finish();
    return;
  }
  secondsLeft = queue[currentIndex].duration;
  beep(queue[currentIndex].phase === 'work' ? 1046 : 660, 200);
  showStep();
  if (queue[currentIndex].phase === 'done') {
    clearInterval(interval);
    running = false;
    startBtn.textContent = 'Iniciar';
  }
}

function tick() {
  secondsLeft--;
  if (secondsLeft <= 0) {
    nextStep();
    return;
  }
  if (secondsLeft <= 3) beep(440, 100);
  timeEl.textContent = formatTime(secondsLeft);
}

function start() {
  if (running) {
    clearInterval(interval);
    running = false;
    startBtn.textContent = 'Continuar';
    return;
  }

  if (queue.length === 0 || currentIndex >= queue.length - 1 && queue[currentIndex]?.phase === 'done') {
    queue = buildQueue();
    currentIndex = 0;
    secondsLeft = queue[0].duration;
    showStep();
    [prepareInput, workInput, restInput, roundsInput].forEach(el => el.disabled = true);
  }

  running = true;
  startBtn.textContent = 'Pausar';
  interval = setInterval(tick, 1000);
}

function finish() {
  clearInterval(interval);
  running = false;
}

function reset() {
  clearInterval(interval);
  running = false;
  queue = [];
  currentIndex = 0;
  secondsLeft = 0;
  phaseEl.textContent = 'Pronto';
  timeEl.textContent = '00:00';
  roundInfoEl.textContent = '';
  startBtn.textContent = 'Iniciar';
  body.className = '';
  [prepareInput, workInput, restInput, roundsInput].forEach(el => el.disabled = false);
}

startBtn.addEventListener('click', start);
resetBtn.addEventListener('click', reset);
