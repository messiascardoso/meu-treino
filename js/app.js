'use strict';

// Navegação entre telas
var SCREENS = {
  treinos: { title: 'Meus Treinos' },
  painel: { title: 'Meu Progresso', button: 'navPainel' },
  form: { title: 'Novo Exercício', button: 'navNovo' },
  dados: { title: 'Meus Dados', button: 'navDados' }
};

function showScreen(name, openIds) {
  Object.keys(SCREENS).forEach(function (key) {
    document.getElementById('screen-' + key).classList.toggle('hidden', key !== name);
    var button = SCREENS[key].button && document.getElementById(SCREENS[key].button);
    if (!button) return;
    if (key === name) button.setAttribute('aria-current', 'page');
    else button.removeAttribute('aria-current');
  });

  var home = name === 'treinos';
  document.getElementById('screenTitle').textContent =
    (name === 'form' && formDraft.id) ? 'Editar Exercício' : SCREENS[name].title;
  document.getElementById('navBack').classList.toggle('hidden', home);
  document.getElementById('treinoHeader').classList.toggle('hidden', !home);
  document.getElementById('bottomBar').classList.toggle('hidden', !home);
  document.body.classList.toggle('no-bottom-bar', !home);

  if (home) {
    updateHeaderAndTabs();
    renderWorkouts(openIds);
  } else if (name === 'painel') {
    renderDashboard();
  } else if (name === 'dados') {
    renderDataScreen();
  }
  window.scrollTo(0, 0);
}

document.getElementById('navBack').addEventListener('click', function () { showScreen('treinos'); });
document.getElementById('navNovo').addEventListener('click', function () { openForm(null); });
document.getElementById('navPainel').addEventListener('click', function () { showScreen('painel'); });
document.getElementById('navDados').addEventListener('click', function () { showScreen('dados'); });

// Resetar checkboxes (com confirmação)
document.getElementById('resetTabBtn').addEventListener('click', function () {
  askConfirm(
    'Resetar checkboxes?',
    'Desmarcar todos os checkboxes de "' + getFicha(activeTab).nome + '"? Os contadores de séries serão zerados. Suas cargas, séries, repetições e imagens serão mantidas.',
    'Sim, resetar',
    function () {
      var openIds = getOpenCardIds();
      exercisesOf(activeTab).forEach(function (ex) {
        delete doneState[ex.id];
        delete countsState[ex.id];
      });
      safeWriteObject(KEYS.done, doneState);
      safeWriteObject(KEYS.counts, countsState);
      updateHeaderAndTabs();
      renderWorkouts(openIds);
      showToast('Checkboxes resetados!');
    }
  );
});

// Tema Claro / Escuro
var themeToggle = document.getElementById('themeToggle');

function applyTheme(theme) {
  document.documentElement.classList.toggle('dark', theme !== 'light');
}

applyTheme(safeReadString(KEYS.theme, 'dark'));
themeToggle.addEventListener('click', function () {
  var next = document.documentElement.classList.contains('dark') ? 'light' : 'dark';
  applyTheme(next);
  safeWriteString(KEYS.theme, next);
});

// Inicialização imediata
function init() {
  showScreen('treinos');
  updateTimerUI();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
