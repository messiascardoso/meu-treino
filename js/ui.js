'use strict';

// ==========================================
// 3. Toast
// ==========================================
var toastTimer = null;
function showToast(msg) {
  var el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('show');
  if (toastTimer) clearTimeout(toastTimer);
  toastTimer = setTimeout(function () {
    el.classList.remove('show');
  }, 2300);
}

// Modal de confirmação (reset e restauração)
var confirmAction = null;

function askConfirm(title, message, okLabel, onConfirm) {
  document.getElementById('confirmTitle').textContent = title;
  document.getElementById('confirmText').textContent = message;
  document.getElementById('confirmOkBtn').textContent = okLabel;
  confirmAction = onConfirm;
  document.getElementById('confirmModal').classList.add('open');
}

function closeConfirm() {
  confirmAction = null;
  document.getElementById('confirmModal').classList.remove('open');
}

document.getElementById('confirmCancelBtn').addEventListener('click', closeConfirm);
document.getElementById('confirmModal').addEventListener('click', function (e) {
  if (e.target === e.currentTarget) closeConfirm();
});
document.getElementById('confirmOkBtn').addEventListener('click', function () {
  var action = confirmAction;
  closeConfirm();
  if (action) action();
});
