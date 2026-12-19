'use strict';

// ==========================================
// 4. Web Audio API Beep (100% offline)
// ==========================================
var audioCtx = null;

// Precisa ser chamado dentro de um toque: celulares só liberam áudio assim
function unlockAudio() {
  try {
    var AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    if (!audioCtx) audioCtx = new AudioCtx();
    if (audioCtx.state !== 'running') audioCtx.resume();
  } catch (err) {}
}

// 3 apitos agendados; param sozinhos
function playBeep() {
  try {
    unlockAudio();
    if (audioCtx) {
      [0, 1, 2].forEach(function (i) {
        var osc = audioCtx.createOscillator();
        var gain = audioCtx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 880;
        var start = audioCtx.currentTime + i * 0.45;
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.exponentialRampToValueAtTime(0.6, start + 0.02);
        gain.gain.setValueAtTime(0.6, start + 0.2);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.25);
        osc.connect(gain);
        gain.connect(audioCtx.destination);
        osc.start(start);
        osc.stop(start + 0.25);
      });
    }
  } catch (err) {
    // Navegador pode bloquear áudio sem interação prévia
  }
  try {
    if (navigator && typeof navigator.vibrate === 'function') {
      navigator.vibrate([250, 200, 250, 200, 250]);
    }
  } catch (err) {}
}


// Cronômetro
var selectedSeconds = 60;
var remainingSeconds = 60;
var timerInterval = null;
var isTimerRunning = false;

var timerDisplay = document.getElementById('timerDisplay');
var timerToggleBtn = document.getElementById('timerToggleBtn');
var timerResetBtn = document.getElementById('timerResetBtn');
var timerCard = document.getElementById('timerCard');
var presetBtns = document.querySelectorAll('.preset-btn');

function formatTime(sec) {
  var m = Math.floor(sec / 60);
  var s = sec % 60;
  return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
}

function updateTimerUI() {
  if (timerDisplay) timerDisplay.textContent = formatTime(remainingSeconds);
  if (timerToggleBtn) {
    timerToggleBtn.classList.toggle('running', isTimerRunning);
    timerToggleBtn.textContent = isTimerRunning ? 'Pausar' : (remainingSeconds === 0 ? 'Reiniciar' : 'Iniciar');
  }
}

var timerEndsAt = 0;
var wakeLock = null;
var timerModal = document.getElementById('timerModal');

// Mantém a tela acesa durante o descanso (quando o navegador suporta)
function requestWakeLock() {
  if (!navigator.wakeLock) return;
  navigator.wakeLock.request('screen').then(function (lock) {
    if (!isTimerRunning || wakeLock) lock.release();
    else {
      wakeLock = lock;
      lock.addEventListener('release', function () {
        if (wakeLock === lock) wakeLock = null;
      });
    }
  }).catch(function () {});
}

function releaseWakeLock() {
  if (!wakeLock) return;
  wakeLock.release().catch(function () {});
  wakeLock = null;
}

function stopTimer() {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
  }
  isTimerRunning = false;
  releaseWakeLock();
  updateTimerUI();
}

// Calcula pelo horário final: o navegador pode atrasar o setInterval
function tickTimer() {
  if (!isTimerRunning) return;
  remainingSeconds = Math.max(0, Math.ceil((timerEndsAt - Date.now()) / 1000));
  updateTimerUI();
  if (remainingSeconds === 0) {
    stopTimer();
    timerCard.classList.add('alert');
    timerModal.classList.add('open');
    playBeep();
    addSetToOpenExercise();
  }
}

function startTimer() {
  if (remainingSeconds <= 0) remainingSeconds = selectedSeconds;
  timerCard.classList.remove('alert');
  isTimerRunning = true;
  timerEndsAt = Date.now() + remainingSeconds * 1000;
  updateTimerUI();
  requestWakeLock();
  timerInterval = setInterval(tickTimer, 250);
}

timerToggleBtn.addEventListener('click', function () {
  unlockAudio();
  if (isTimerRunning) stopTimer();
  else startTimer();
});

document.getElementById('timerOkBtn').addEventListener('click', function () {
  timerModal.classList.remove('open');
  timerCard.classList.remove('alert');
});

// A tela perde o wake lock ao sair do app; ao voltar, atualiza e pede de novo
document.addEventListener('visibilitychange', function () {
  if (document.visibilityState !== 'visible' || !isTimerRunning) return;
  tickTimer();
  if (isTimerRunning) requestWakeLock();
});

timerResetBtn.addEventListener('click', function () {
  stopTimer();
  remainingSeconds = selectedSeconds;
  timerCard.classList.remove('alert');
  updateTimerUI();
});

presetBtns.forEach(function (btn) {
  btn.addEventListener('click', function () {
    selectedSeconds = parseInt(btn.getAttribute('data-seconds'), 10) || 60;
    stopTimer();
    remainingSeconds = selectedSeconds;
    timerCard.classList.remove('alert');
    presetBtns.forEach(function (b) { b.classList.remove('active'); });
    btn.classList.add('active');
    updateTimerUI();
  });
});
