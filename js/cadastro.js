'use strict';

// ==========================================
// 11. Novo / Editar exercício e biblioteca de imagens
// ==========================================
var formDraft = { id: null, ficha: '', imagemId: '' };

var fName = document.getElementById('fName');
var fHow = document.getElementById('fHow');
var fTips = document.getElementById('fTips');
var fVideo = document.getElementById('fVideo');

// exerciseId vazio = novo; focus = 'video' leva direto ao campo do link
function openForm(exerciseId, focus) {
  var ex = exerciseId ? getExercise(exerciseId) : null;
  formDraft = {
    id: ex ? ex.id : null,
    ficha: ex ? ex.ficha : activeTab,
    imagemId: ex ? ex.imagemId : ''
  };
  fName.value = ex ? ex.nome : '';
  fHow.value = ex ? ex.como : '';
  fTips.value = ex ? ex.dicas : '';
  fVideo.value = ex ? ex.video : '';
  renderFormFichas();
  renderLibrary();
  showScreen('form');
  if (focus === 'video') fVideo.focus();
}

function renderFormFichas() {
  var nav = document.getElementById('formFichas');
  nav.innerHTML = '';
  appData.fichas.forEach(function (ficha) {
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn' + (ficha.id === formDraft.ficha ? ' active' : '');
    btn.setAttribute('aria-pressed', ficha.id === formDraft.ficha ? 'true' : 'false');
    btn.setAttribute('aria-label', ficha.nome);
    btn.textContent = ficha.id;
    btn.addEventListener('click', function () {
      formDraft.ficha = ficha.id;
      renderFormFichas();
    });
    nav.appendChild(btn);
  });
}

function createFicha() {
  var code = 65; // A
  while (code <= 90 && getFicha(String.fromCharCode(code))) code += 1;
  if (code > 90) {
    showToast('Limite de treinos atingido.');
    return;
  }
  var id = String.fromCharCode(code);
  appData.fichas.push({ id: id, nome: 'Treino ' + id, curto: 'Treino ' + id });
  if (!saveData()) {
    appData.fichas.pop();
    showToast('Armazenamento cheio. Treino não criado.');
    return;
  }
  formDraft.ficha = id;
  renderFormFichas();
  showToast('Treino ' + id + ' criado.');
}

function renderLibrary() {
  var grid = document.getElementById('library');
  grid.querySelectorAll('.library-item').forEach(function (el) { el.remove(); });
  var upload = document.getElementById('libraryUpload');

  allImages().forEach(function (img, index) {
    var uses = appData.exercicios.filter(function (ex) { return ex.imagemId === img.id; }).length;
    var selected = img.id === formDraft.imagemId;
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'img-frame library-item' + (selected ? ' selected' : '');
    btn.setAttribute('aria-pressed', selected ? 'true' : 'false');
    btn.setAttribute('aria-label', 'Imagem ' + (index + 1) + ', usada ' + uses + ' vez(es)');
    btn.innerHTML = '<img src="' + escapeHtml(img.origem) + '" alt="" loading="lazy"><span class="zoom-badge">' + uses + '×</span>';
    btn.addEventListener('click', function () {
      // tocar de novo desmarca (exercício sem imagem)
      formDraft.imagemId = selected ? '' : img.id;
      renderLibrary();
    });
    grid.insertBefore(btn, upload);
  });
}

// FNV-1a: identifica o mesmo arquivo mesmo que a compressão mude
function hashString(str) {
  var h = 0x811c9dc5;
  for (var i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  return str.length + '-' + (h >>> 0).toString(16);
}

function readAsDataUrl(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onerror = function () { reject(new Error('read_error')); };
    reader.onload = function () { resolve(reader.result); };
    reader.readAsDataURL(file);
  });
}

document.getElementById('fImage').addEventListener('change', function (e) {
  var file = e.target.files && e.target.files[0];
  e.target.value = '';
  if (!file) return;

  Promise.all([readAsDataUrl(file), compressImageFile(file)]).then(function (results) {
    var hash = hashString(results[0]);
    var dataUrl = results[1];
    var same = allImages().filter(function (img) { return img.hash === hash || img.origem === dataUrl; })[0];
    if (same) {
      formDraft.imagemId = same.id;
      renderLibrary();
      showToast('Imagem reaproveitada.');
      return;
    }
    var image = { id: 'img' + Date.now(), hash: hash, origem: dataUrl };
    uploadedImages.push(image);
    if (!safeWriteObject(KEYS.library, uploadedImages)) {
      uploadedImages.pop();
      showToast('Armazenamento cheio. Tente uma imagem menor.');
      return;
    }
    formDraft.imagemId = image.id;
    renderLibrary();
    showToast('Imagem adicionada.');
  }).catch(function () {
    showToast('Erro ao processar a imagem.');
  });
});

document.getElementById('newFichaBtn').addEventListener('click', createFicha);

document.getElementById('exerciseForm').addEventListener('submit', function (e) {
  e.preventDefault();
  var name = fName.value.trim();
  var link = fVideo.value.trim();
  if (!name) {
    showToast('Informe o nome do exercício.');
    fName.focus();
    return;
  }
  if (link && !parseYoutubeUrl(link)) {
    showToast('Use um link https do YouTube.');
    fVideo.focus();
    return;
  }

  var item = {
    id: formDraft.id || 'x' + Date.now(),
    ficha: formDraft.ficha,
    nome: name,
    como: fHow.value.trim(),
    dicas: fTips.value.trim(),
    video: link,
    imagemId: formDraft.imagemId
  };
  var previous = appData.exercicios.slice();
  var current = getExercise(item.id);
  if (current && current.ficha === item.ficha) {
    appData.exercicios[appData.exercicios.indexOf(current)] = item;
  } else {
    // novo ou mudou de ficha: vai para o fim da lista
    appData.exercicios = appData.exercicios.filter(function (ex) { return ex.id !== item.id; });
    appData.exercicios.push(item);
  }
  if (!saveData()) {
    appData.exercicios = previous;
    showToast('Armazenamento cheio. Exercício não salvo.');
    return;
  }

  selectTab(item.ficha);
  showScreen('treinos', [item.id]);
  var card = document.querySelector('.card.open');
  if (card) card.scrollIntoView({ block: 'center' });
  showToast('Exercício salvo.');
});
