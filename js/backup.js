'use strict';

// ==========================================
// 12. Meus Dados: espaço usado, backup e restauração
// ==========================================
var BACKUP_APP = 'meu-treino';
var STORAGE_LIMIT = 5 * 1024 * 1024; // aproximado: varia por navegador

// O limite vale para o domínio inteiro, por isso soma todas as chaves
function usedStorage() {
  var total = 0;
  try {
    for (var i = 0; i < window.localStorage.length; i++) {
      var key = window.localStorage.key(i);
      total += key.length + window.localStorage.getItem(key).length;
    }
  } catch (err) {}
  return total;
}

function renderDataScreen() {
  var used = usedStorage();
  document.getElementById('usedText').textContent = (used / (1024 * 1024)).toFixed(1).replace('.', ',') + ' de ~5 MB';
  document.getElementById('usedFill').style.width = Math.min(100, (used / STORAGE_LIMIT) * 100) + '%';
  document.getElementById('totalExercises').textContent = appData.exercicios.length;
  document.getElementById('totalImages').textContent = allImages().length;
  document.getElementById('totalHistory').textContent = appData.historico.length;
}

function buildBackup() {
  var chaves = {};
  Object.keys(KEYS).forEach(function (name) {
    var value = safeReadString(KEYS[name], null);
    if (value !== null) chaves[KEYS[name]] = value;
  });
  // Garante os dados atuais mesmo que nada tenha sido alterado ainda
  chaves[KEYS.data] = JSON.stringify(appData);
  return { app: BACKUP_APP, versao: 1, exportadoEm: new Date().toISOString(), chaves: chaves };
}

document.getElementById('downloadBtn').addEventListener('click', function () {
  var blob = new Blob([JSON.stringify(buildBackup())], { type: 'application/json' });
  var url = URL.createObjectURL(blob);
  var link = document.createElement('a');
  link.href = url;
  link.download = 'meu-treino-backup-' + dayKey(new Date()) + '.json';
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
});

// Devolve só as chaves conhecidas, ou null se o arquivo não for um backup válido
function parseBackup(content) {
  var backup;
  try {
    backup = JSON.parse(content);
  } catch (err) {
    return null;
  }
  if (!isPlainObject(backup) || backup.app !== BACKUP_APP || !isPlainObject(backup.chaves)) return null;

  var entries = {};
  var valid = Object.keys(KEYS).every(function (name) {
    var value = backup.chaves[KEYS[name]];
    if (value === undefined) return true;
    if (typeof value !== 'string') return false;
    entries[KEYS[name]] = value;
    if (name === 'tab' || name === 'theme') return true;
    try {
      var parsed = JSON.parse(value);
      if (name === 'library') return Array.isArray(parsed);
      if (name === 'data') return isPlainObject(parsed) && Array.isArray(parsed.fichas) && Array.isArray(parsed.exercicios);
      return isPlainObject(parsed);
    } catch (err) {
      return false;
    }
  });
  return valid && Object.keys(entries).length ? entries : null;
}

// Substitui tudo; se não couber, volta ao que estava
function applyBackup(entries) {
  var previous = {};
  var allKeys = Object.keys(KEYS).map(function (name) { return KEYS[name]; });
  function replaceWith(values) {
    allKeys.forEach(function (key) { window.localStorage.removeItem(key); });
    Object.keys(values).forEach(function (key) { window.localStorage.setItem(key, values[key]); });
  }
  try {
    allKeys.forEach(function (key) {
      var value = window.localStorage.getItem(key);
      if (value !== null) previous[key] = value;
    });
    replaceWith(entries);
    return true;
  } catch (err) {
    try { replaceWith(previous); } catch (restoreErr) {}
    return false;
  }
}

document.getElementById('restoreInput').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;

  var reader = new FileReader();
  reader.onerror = function () { showToast('Não foi possível ler o arquivo.'); };
  reader.onload = function () {
    var entries = parseBackup(reader.result);
    if (!entries) {
      showToast('Arquivo de backup inválido.');
      return;
    }
    askConfirm(
      'Restaurar backup?',
      'Os dados atuais deste navegador serão substituídos pelos do arquivo "' + file.name + '".',
      'Sim, substituir',
      function () {
        if (applyBackup(entries)) window.location.reload();
        else showToast('Não foi possível restaurar: armazenamento cheio.');
      }
    );
  };
  reader.readAsText(file);
});
