'use strict';

let totalSeconds = 0;
let remaining = 0;
let timerId = null;
let isRunning = false;

const display = document.getElementById("display");
const minutesInput = document.getElementById("minutes");
const secondsInput = document.getElementById("seconds");
const startBtn = document.getElementById("startBtn");
const pauseBtn = document.getElementById("pauseBtn");
const resetBtn = document.getElementById("resetBtn");
const message = document.getElementById("message");

function format(sec) {
  const m = Math.floor(sec / 60).toString().padStart(2, "0");
  const s = (sec % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

function render() {
  display.textContent = format(remaining);
}

function start() {
  if (isRunning) return;

  if (remaining === 0) {
    const mins = parseInt(minutesInput.value, 10) || 0;
    const secs = parseInt(secondsInput.value, 10) || 0;

    if (mins < 0 || secs < 0 || secs > 59) {
      message.textContent = "Введите корректное время";
      return;
    }

    const total = mins * 60 + secs;
    if (total < 1) {
      message.textContent = "Введите время (хотя бы 1 секунду)";
      return;
    }

    totalSeconds = total;
    remaining = totalSeconds;
    message.textContent = "";
    render();
  }

  isRunning = true;
  startBtn.disabled = true;
  pauseBtn.disabled = false;
  timerId = setInterval(() => {
    remaining--;
    render();
    if (remaining <= 0) {
      clearInterval(timerId);
      isRunning = false;
      startBtn.disabled = false;
      pauseBtn.disabled = true;
      message.textContent = "⏰ Время вышло!";
      beep();
    }
  }, 1000);
}

function pause() {
  if (!isRunning) return;
  clearInterval(timerId);
  isRunning = false;
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  message.textContent = "⏸️ Пауза";
}

function reset() {
  clearInterval(timerId);
  isRunning = false;
  remaining = 0;
  totalSeconds = 0;
  render();
  startBtn.disabled = false;
  pauseBtn.disabled = true;
  message.textContent = "";
}

function beep() {
  try {
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.frequency.value = 880;
    osc.type = "sine";
    gain.gain.setValueAtTime(0.3, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 1);
    osc.start();
    osc.stop(ctx.currentTime + 1);
  } catch (e) {
    // Если браузер не поддерживает AudioContext — просто игнорируем
  }
}

startBtn.addEventListener("click", start);
pauseBtn.addEventListener("click", pause);
resetBtn.addEventListener("click", reset);

pauseBtn.disabled = true;
render();
