'use strict';

// ==========================================
// 2. localStorage Seguro (nunca quebra o app)
// ==========================================
var KEYS = {
  done: 'treino_offline_done_v3',
  loads: 'treino_offline_loads_v3',
  counts: 'treino_offline_counts_v1',
  images: 'treino_offline_images_v3',
  tab: 'treino_offline_tab_v3',
  theme: 'treino_offline_theme_v3',
  data: 'treino_offline_data_v1',       // fichas, exercícios e histórico
  library: 'treino_offline_library_v1'  // imagens enviadas
};

function safeReadJson(key) {
  try {
    var raw = window.localStorage.getItem(key);
    return raw ? JSON.parse(raw) : null;
  } catch (err) {
    return null;
  }
}

function isPlainObject(value) {
  return !!value && typeof value === 'object' && !Array.isArray(value);
}

function safeReadObject(key) {
  var parsed = safeReadJson(key);
  return isPlainObject(parsed) ? parsed : {};
}

function safeWriteObject(key, obj) {
  try {
    window.localStorage.setItem(key, JSON.stringify(obj));
    return true;
  } catch (err) {
    return false;
  }
}

function safeReadString(key, fallback) {
  try {
    var val = window.localStorage.getItem(key);
    return (val !== null && val !== '') ? val : fallback;
  } catch (err) {
    return fallback;
  }
}

function safeWriteString(key, val) {
  try {
    window.localStorage.setItem(key, String(val));
    return true;
  } catch (err) {
    return false;
  }
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

// Estado das chaves originais
var doneState = safeReadObject(KEYS.done);
var loadsState = safeReadObject(KEYS.loads);
var countsState = safeReadObject(KEYS.counts); // séries feitas por exercício
var imagesState = safeReadObject(KEYS.images); // só leitura: imagens trocadas na versão anterior

// ==========================================
// Fichas, exercícios e histórico
// ==========================================
var SHORT_NAMES = { A: 'A - Costas/Bíc.', B: 'B - Peito/Tríc.', C: 'C - Inferiores' };

function text(value) {
  return typeof value === 'string' ? value : '';
}

// Carga inicial: js/data.js, mantendo os ids
function initialData() {
  var data = { fichas: [], exercicios: [], historico: [] };
  Object.keys(WORKOUTS).forEach(function (key) {
    data.fichas.push({ id: key, nome: WORKOUTS[key].title, curto: SHORT_NAMES[key] || key });
    WORKOUTS[key].exercises.forEach(function (ex) {
      data.exercicios.push({
        id: ex.id, ficha: key, nome: ex.name, como: ex.description, dicas: '', video: '',
        imagemId: typeof imagesState[ex.id] === 'string' ? 'v3-' + ex.id : ex.id
      });
    });
  });
  return data;
}

// Descarta o que estiver fora do formato (dados corrompidos ou editados à mão)
function loadData() {
  var saved = safeReadJson(KEYS.data);
  if (!isPlainObject(saved) || !Array.isArray(saved.fichas) || !Array.isArray(saved.exercicios)) return initialData();

  var data = { fichas: [], exercicios: [], historico: [] };
  saved.fichas.forEach(function (f) {
    if (!isPlainObject(f) || !text(f.id)) return;
    data.fichas.push({ id: f.id, nome: text(f.nome) || 'Treino ' + f.id, curto: text(f.curto) || 'Treino ' + f.id });
  });
  if (!data.fichas.length) return initialData();

  saved.exercicios.forEach(function (ex) {
    if (!isPlainObject(ex) || !text(ex.id) || !text(ex.ficha)) return;
    data.exercicios.push({
      id: ex.id, ficha: ex.ficha, nome: text(ex.nome), como: text(ex.como),
      dicas: text(ex.dicas), video: text(ex.video), imagemId: text(ex.imagemId)
    });
  });
  (Array.isArray(saved.historico) ? saved.historico : []).forEach(function (h) {
    if (isPlainObject(h) && /^\d{4}-\d{2}-\d{2}$/.test(text(h.data)) && text(h.ficha)) {
      data.historico.push({ data: h.data, ficha: h.ficha });
    }
  });
  return data;
}

function loadUploads() {
  var saved = safeReadJson(KEYS.library);
  return (Array.isArray(saved) ? saved : []).filter(function (img) {
    return isPlainObject(img) && !!text(img.id) && text(img.origem).indexOf('data:image/') === 0;
  });
}

var appData = loadData();
var uploadedImages = loadUploads();

function saveData() {
  return safeWriteObject(KEYS.data, appData);
}

function getFicha(id) {
  return appData.fichas.filter(function (f) { return f.id === id; })[0] || null;
}

function getExercise(id) {
  return appData.exercicios.filter(function (ex) { return ex.id === id; })[0] || null;
}

function exercisesOf(fichaId) {
  return appData.exercicios.filter(function (ex) { return ex.ficha === fichaId; });
}

// ==========================================
// Biblioteca de imagens
// ==========================================

// Imagens de img/ (não ocupam o localStorage) + trocadas antes + enviadas
function allImages() {
  var list = [];
  Object.keys(WORKOUTS).forEach(function (key) {
    WORKOUTS[key].exercises.forEach(function (ex) {
      list.push({ id: ex.id, origem: 'img/' + ex.imgFile });
    });
  });
  Object.keys(imagesState).forEach(function (id) {
    if (text(imagesState[id]).indexOf('data:image/') === 0) {
      list.push({ id: 'v3-' + id, origem: imagesState[id] });
    }
  });
  return list.concat(uploadedImages);
}

function imageSrc(imageId) {
  var found = allImages().filter(function (img) { return img.id === imageId; })[0];
  return found ? found.origem : '';
}

var activeTab = safeReadString(KEYS.tab, 'A');
if (!getFicha(activeTab)) activeTab = appData.fichas[0].id;
