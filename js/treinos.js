'use strict';

// ==========================================
// 5. Compressão de Imagem (max 900px, JPEG 0.8)
// ==========================================
function compressImageFile(file) {
  return new Promise(function (resolve, reject) {
    var reader = new FileReader();
    reader.onerror = function () { reject(new Error('read_error')); };
    reader.onload = function (ev) {
      var img = new Image();
      img.onerror = function () { reject(new Error('invalid_image')); };
      img.onload = function () {
        try {
          var maxW = 900;
          var w = img.width;
          var h = img.height;
          if (w > maxW) {
            h = Math.round((h * maxW) / w);
            w = maxW;
          }
          var canvas = document.createElement('canvas');
          canvas.width = w;
          canvas.height = h;
          var ctx = canvas.getContext('2d');
          ctx.fillStyle = '#ffffff';
          ctx.fillRect(0, 0, w, h);
          ctx.drawImage(img, 0, 0, w, h);
          resolve(canvas.toDataURL('image/jpeg', 0.8));
        } catch (err) {
          reject(err);
        }
      };
      img.src = ev.target.result;
    };
    reader.readAsDataURL(file);
  });
}

// ==========================================
// 6. Atualização de Abas e Progresso
// ==========================================
function countDone(list) {
  return list.filter(function (ex) { return !!doneState[ex.id]; }).length;
}

function selectTab(fichaId) {
  activeTab = fichaId;
  safeWriteString(KEYS.tab, activeTab);
}

function renderTabs() {
  var nav = document.getElementById('treinoTabs');
  nav.innerHTML = '';
  appData.fichas.forEach(function (ficha) {
    var list = exercisesOf(ficha.id);
    var count = countDone(list);
    var btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'tab-btn' +
      (ficha.id === activeTab ? ' active' : '') +
      (list.length > 0 && count === list.length ? ' complete' : '');
    btn.innerHTML =
      '<span>' + escapeHtml(ficha.curto) + '</span>' +
      '<span class="tab-count">' + count + '/' + list.length + '</span>';
    btn.addEventListener('click', function () {
      if (ficha.id === activeTab) return;
      selectTab(ficha.id);
      updateHeaderAndTabs();
      renderWorkouts();
      try {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } catch (err) {
        window.scrollTo(0, 0);
      }
    });
    nav.appendChild(btn);
  });
}

function updateHeaderAndTabs() {
  var list = exercisesOf(activeTab);
  var doneCount = countDone(list);
  var total = list.length;
  var pct = total > 0 ? Math.round((doneCount / total) * 100) : 0;

  document.getElementById('progressTitle').textContent = getFicha(activeTab).nome;
  document.getElementById('progressText').textContent = doneCount + '/' + total + ' concluídos (' + pct + '%)';
  document.getElementById('progressFill').style.width = pct + '%';
  renderTabs();
}

// Contador de séries feitas
function getCount(id) {
  var n = parseInt(countsState[id], 10);
  return n > 0 ? n : 0;
}

function setCount(id, value) {
  var n = Math.max(0, Math.min(99, value));
  if (n) countsState[id] = n;
  else delete countsState[id];
  safeWriteObject(KEYS.counts, countsState);
  document.querySelectorAll('.card[data-id]').forEach(function (el) {
    if (el.getAttribute('data-id') === id) {
      el.querySelector('[data-count-value]').textContent = n;
    }
  });
}

// Fim do descanso: +1 série no exercício aberto
function addSetToOpenExercise() {
  var open = getOpenCardIds();
  if (!open.length) return;
  setCount(open[0], getCount(open[0]) + 1);
}

function getOpenCardIds() {
  var open = [];
  document.querySelectorAll('.card.open[data-id]').forEach(function (el) {
    open.push(el.getAttribute('data-id'));
  });
  return open;
}

// ==========================================
// 7. Renderização dos Exercícios
// ==========================================
var YOUTUBE_ICON =
  '<svg aria-hidden="true" width="24" height="18" viewBox="0 0 24 18">' +
    '<rect width="24" height="18" rx="5" fill="#ff0000"></rect>' +
    '<path d="M9.5 5l6.5 4-6.5 4z" fill="#ffffff"></path>' +
  '</svg>';

function renderWorkouts(openIds) {
  var container = document.getElementById('exerciseList');
  if (!container) return;
  container.innerHTML = '';

  var list = exercisesOf(activeTab);

  list.forEach(function (ex, index) {
    var isDone = !!doneState[ex.id];
    var savedLoad = (loadsState[ex.id] && typeof loadsState[ex.id] === 'object')
      ? loadsState[ex.id]
      : { kg: '', sets: '', reps: '' };
    var src = imageSrc(ex.imagemId);
    var isUploaded = src.indexOf('data:') === 0;
    var sourceText = !src ? 'Sem imagem' : (isUploaded ? 'Salva offline no aparelho' : src);
    var hasVideo = !!parseYoutubeUrl(ex.video);
    // Só um exercício aberto por vez
    var isOpen = Array.isArray(openIds) ? openIds[0] === ex.id : (index === 0);

    var card = document.createElement('article');
    card.className = 'card' + (isDone ? ' done' : '') + (isOpen ? ' open' : '');
    card.setAttribute('data-id', ex.id);

    card.innerHTML =
      '<div class="card-top">' +
        '<div class="card-header">' +
          '<button type="button" class="check-btn' + (isDone ? ' checked' : '') + '" data-check aria-label="Marcar ' + escapeHtml(ex.nome) + ' como concluído">' +
            '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3">' +
              '<path stroke-linecap="round" stroke-linejoin="round" d="M5 13l4 4L19 7"></path>' +
            '</svg>' +
          '</button>' +
          '<button type="button" class="accordion-trigger" aria-expanded="' + (isOpen ? 'true' : 'false') + '">' +
            '<div class="ex-title-wrap">' +
              '<span class="ex-num">' + (index + 1) + '.</span>' +
              '<h2 class="ex-name">' + escapeHtml(ex.nome) + '</h2>' +
            '</div>' +
            '<svg class="chevron" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2">' +
              '<path stroke-linecap="round" stroke-linejoin="round" d="M19 9l-7 7-7-7"></path>' +
            '</svg>' +
          '</button>' +
          '<div class="counter" role="group" aria-label="Séries feitas de ' + escapeHtml(ex.nome) + '">' +
            '<button type="button" class="counter-btn" data-count="-1" aria-label="Diminuir">&minus;</button>' +
            '<span class="counter-value" data-count-value aria-live="polite">' + getCount(ex.id) + '</span>' +
            '<button type="button" class="counter-btn" data-count="1" aria-label="Aumentar">+</button>' +
          '</div>' +
        '</div>' +

        '<div class="inputs-grid">' +
          '<label class="input-label">' +
            '<span>Carga (kg)</span>' +
            '<input class="input-field" type="text" inputmode="decimal" placeholder="0 kg" value="' + escapeHtml(savedLoad.kg) + '" data-field="kg">' +
          '</label>' +
          '<label class="input-label">' +
            '<span>Séries</span>' +
            '<input class="input-field" type="text" inputmode="numeric" placeholder="Ex: 4" value="' + escapeHtml(savedLoad.sets) + '" data-field="sets">' +
          '</label>' +
          '<label class="input-label">' +
            '<span>Repetições</span>' +
            '<input class="input-field" type="text" placeholder="Ex: 12" value="' + escapeHtml(savedLoad.reps) + '" data-field="reps">' +
          '</label>' +
        '</div>' +
      '</div>' +

      '<div class="card-body">' +
        '<div class="img-area">' +
          (src
            ? '<div class="img-frame" data-frame>' +
                '<img src="' + escapeHtml(src) + '" alt="' + escapeHtml(ex.nome) + '">' +
                '<span class="zoom-badge">Toque para ampliar</span>' +
              '</div>' +
              '<div class="img-placeholder hidden" data-placeholder>' +
                '<p class="img-placeholder-title">Imagem não encontrada</p>' +
                '<p class="img-placeholder-path">Escolha outra em Editar.</p>' +
              '</div>'
            : '') +
          '<div class="img-controls">' +
            '<span class="img-source-text">' + escapeHtml(sourceText) + '</span>' +
            '<div class="img-btn-group">' +
              (hasVideo ? '<button type="button" class="btn-sm btn-video" data-video aria-label="Ver vídeo no YouTube" title="Ver vídeo no YouTube">' + YOUTUBE_ICON + '</button>' : '') +
              '<button type="button" class="btn-sm" data-edit>Editar</button>' +
            '</div>' +
          '</div>' +
        '</div>' +
        (ex.como ? '<p class="desc-text"><strong>Como fazer: </strong>' + escapeHtml(ex.como) + '</p>' : '') +
        '<label class="input-label"><span>Dicas</span>' +
          '<textarea class="input-field" rows="2" placeholder="Anote suas dicas" data-tips>' + escapeHtml(ex.dicas) + '</textarea>' +
        '</label>' +
        (hasVideo ? '' : '<button type="button" class="btn-sm wide dashed" data-edit="video">+ Adicionar link do YouTube</button>') +
      '</div>';

    // Abrir / fechar accordion
    var trigger = card.querySelector('.accordion-trigger');
    trigger.addEventListener('click', function () {
      var nowOpen = !card.classList.contains('open');
      document.querySelectorAll('.card.open').forEach(function (el) {
        el.classList.remove('open');
        el.querySelector('.accordion-trigger').setAttribute('aria-expanded', 'false');
      });
      card.classList.toggle('open', nowOpen);
      trigger.setAttribute('aria-expanded', nowOpen ? 'true' : 'false');
    });

    // Contador manual
    card.querySelectorAll('[data-count]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        setCount(ex.id, getCount(ex.id) + parseInt(btn.getAttribute('data-count'), 10));
      });
    });

    // Checkbox concluído
    card.querySelector('[data-check]').addEventListener('click', function (e) {
      e.stopPropagation();
      var currentlyOpen = getOpenCardIds();
      doneState[ex.id] = !doneState[ex.id];
      safeWriteObject(KEYS.done, doneState);
      updateHeaderAndTabs();
      renderWorkouts(currentlyOpen);
      if (doneState[ex.id]) showToast('Exercício concluído!');
    });

    // Inputs auto-salvos
    card.querySelectorAll('input[data-field]').forEach(function (inp) {
      inp.addEventListener('input', function () {
        if (!loadsState[ex.id] || typeof loadsState[ex.id] !== 'object') {
          loadsState[ex.id] = { kg: '', sets: '', reps: '' };
        }
        loadsState[ex.id][inp.getAttribute('data-field')] = inp.value;
        safeWriteObject(KEYS.loads, loadsState);
      });
    });

    card.querySelector('[data-tips]').addEventListener('input', function (e) {
      ex.dicas = e.target.value;
      if (!saveData()) showToast('Armazenamento cheio. Dica não salva.');
    });

    // Imagem: zoom e aviso caso o arquivo não exista
    var frameEl = card.querySelector('[data-frame]');
    if (frameEl) {
      frameEl.querySelector('img').addEventListener('error', function () {
        frameEl.classList.add('hidden');
        card.querySelector('[data-placeholder]').classList.remove('hidden');
      });
      frameEl.addEventListener('click', function () {
        openLightbox(ex.nome, src);
      });
    }

    card.querySelectorAll('[data-edit]').forEach(function (btn) {
      btn.addEventListener('click', function () {
        openForm(ex.id, btn.getAttribute('data-edit'));
      });
    });

    var videoBtn = card.querySelector('[data-video]');
    if (videoBtn) {
      videoBtn.addEventListener('click', function () {
        openVideo(ex.nome, ex.video);
      });
    }

    container.appendChild(card);
  });

  if (!list.length) {
    var empty = document.createElement('p');
    empty.className = 'desc-text empty-text';
    empty.textContent = 'Nenhum exercício neste treino. Toque em + para cadastrar.';
    container.appendChild(empty);
    return;
  }

  var finish = document.createElement('button');
  finish.type = 'button';
  finish.className = 'btn-timer-main wide';
  finish.textContent = 'Concluir treino ' + activeTab + ' hoje';
  finish.addEventListener('click', finishWorkout);
  container.appendChild(finish);
}

// ==========================================
// 8. Vídeo do YouTube
// ==========================================

// Aceita só https em youtube.com ou youtu.be; id vazio = link sem vídeo (busca, canal)
function parseYoutubeUrl(value) {
  var url;
  try {
    url = new URL(String(value || '').trim());
  } catch (err) {
    return null;
  }
  var host = url.hostname.replace(/^(www|m)\./, '');
  if (url.protocol !== 'https:' || (host !== 'youtube.com' && host !== 'youtu.be')) return null;

  var parts = url.pathname.split('/');
  var id = '';
  if (host === 'youtu.be') id = parts[1];
  else if (parts[1] === 'watch') id = url.searchParams.get('v');
  else if (['shorts', 'embed', 'live'].indexOf(parts[1]) !== -1) id = parts[2];
  return { href: url.href, id: /^[\w-]{11}$/.test(id || '') ? id : '' };
}

var videoModal = document.getElementById('videoModal');
var videoFrame = document.getElementById('videoFrame');

function openVideo(title, link) {
  var video = parseYoutubeUrl(link);
  if (!video) return;
  document.getElementById('videoTitle').textContent = title;
  document.getElementById('videoLink').href = video.href;
  videoFrame.innerHTML = '';
  if (video.id) {
    var iframe = document.createElement('iframe');
    iframe.title = 'Vídeo: ' + title;
    iframe.allow = 'autoplay; encrypted-media; picture-in-picture; fullscreen';
    iframe.allowFullscreen = true;
    iframe.referrerPolicy = 'strict-origin-when-cross-origin';
    iframe.src = 'https://www.youtube-nocookie.com/embed/' + video.id + '?autoplay=1';
    videoFrame.appendChild(iframe);
  }
  videoFrame.classList.toggle('hidden', !video.id);
  videoModal.classList.add('open');
}

function closeVideo() {
  videoModal.classList.remove('open');
  videoFrame.innerHTML = ''; // para o áudio
}

document.getElementById('closeVideoBtn').addEventListener('click', closeVideo);
videoModal.addEventListener('click', function (e) {
  if (e.target === videoModal) closeVideo();
});

// ==========================================
// 9. Lightbox
// ==========================================
var lightbox = document.getElementById('lightbox');
var lightboxImg = document.getElementById('lightboxImg');
var lightboxTitle = document.getElementById('lightboxTitle');
var closeLightboxBtn = document.getElementById('closeLightboxBtn');

function openLightbox(title, src) {
  if (!lightbox || !lightboxImg) return;
  lightboxTitle.textContent = title;
  lightboxImg.src = src;
  lightbox.classList.add('open');
}

function closeLightbox() {
  if (!lightbox) return;
  lightbox.classList.remove('open');
  if (lightboxImg) lightboxImg.src = '';
}

if (closeLightboxBtn) closeLightboxBtn.addEventListener('click', closeLightbox);
if (lightbox) {
  lightbox.addEventListener('click', function (e) {
    if (e.target === lightbox) closeLightbox();
  });
}
