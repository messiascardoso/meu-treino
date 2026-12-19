'use strict';

// ==========================================
// 10. Concluir treino e Painel
// ==========================================
var WEEKLY_GOAL = 4;
var MONTH_NAMES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
var period = 'semana';

// AAAA-MM-DD no fuso do aparelho (toISOString usaria UTC)
function dayKey(date) {
  var m = date.getMonth() + 1;
  var d = date.getDate();
  return date.getFullYear() + '-' + (m < 10 ? '0' : '') + m + '-' + (d < 10 ? '0' : '') + d;
}

function recordOf(key) {
  return appData.historico.filter(function (h) { return h.data === key; })[0] || null;
}

function finishWorkout() {
  var today = dayKey(new Date());
  if (recordOf(today)) {
    showToast('Treino de hoje já registrado.');
    return;
  }
  appData.historico.push({ data: today, ficha: activeTab });
  if (!saveData()) {
    appData.historico.pop();
    showToast('Armazenamento cheio. Treino não registrado.');
    return;
  }
  showToast('Treino ' + activeTab + ' registrado no painel.');
}

function dayCell(label, date, today) {
  var key = dayKey(date);
  var cell = document.createElement('div');
  cell.className = 'day-cell' + (recordOf(key) ? ' trained' : '') + (key === dayKey(today) ? ' today' : '');
  cell.textContent = label;
  return cell;
}

function renderWeek(chart, today, monday) {
  var grid = document.createElement('div');
  grid.className = 'week-grid';
  ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'].forEach(function (name, i) {
    var date = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
    var record = recordOf(dayKey(date));
    var column = document.createElement('div');
    column.appendChild(dayCell(record ? record.ficha : '–', date, today));
    column.insertAdjacentHTML('beforeend', '<p class="timer-label">' + name + '</p>');
    grid.appendChild(column);
  });
  chart.appendChild(grid);
}

function renderMonth(chart, today) {
  var year = today.getFullYear();
  var month = today.getMonth();
  var grid = document.createElement('div');
  grid.className = 'month-grid';
  ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].forEach(function (name) {
    grid.insertAdjacentHTML('beforeend', '<span class="month-head">' + name + '</span>');
  });
  var offset = (new Date(year, month, 1).getDay() + 6) % 7; // semana começa na segunda
  for (var i = 0; i < offset; i++) grid.appendChild(document.createElement('span'));
  var days = new Date(year, month + 1, 0).getDate();
  for (var d = 1; d <= days; d++) grid.appendChild(dayCell(d, new Date(year, month, d), today));
  chart.appendChild(grid);
}

function renderYear(chart, records) {
  var counts = MONTH_NAMES.map(function (name, m) {
    return records.filter(function (h) { return Number(h.data.slice(5, 7)) === m + 1; }).length;
  });
  var max = Math.max.apply(null, counts.concat(1));
  var grid = document.createElement('div');
  grid.className = 'year-grid';
  counts.forEach(function (count, m) {
    grid.insertAdjacentHTML('beforeend',
      '<div title="' + MONTH_NAMES[m] + ': ' + count + '">' +
        '<div>' + count + '</div>' +
        '<div class="year-bar" style="height: ' + Math.round((count / max) * 80) + 'px"></div>' +
        '<div class="year-month">' + MONTH_NAMES[m].charAt(0) + '</div>' +
      '</div>');
  });
  chart.appendChild(grid);
}

function renderDashboard() {
  var today = new Date();
  var weekday = (today.getDay() + 6) % 7; // 0 = segunda
  var monday = new Date(today.getFullYear(), today.getMonth(), today.getDate() - weekday);
  var sunday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 6);
  var todayKey = dayKey(today);

  var from = dayKey(monday);
  var to = dayKey(sunday);
  if (period === 'mes') { from = todayKey.slice(0, 8) + '01'; to = todayKey.slice(0, 8) + '31'; }
  if (period === 'ano') { from = todayKey.slice(0, 5) + '01-01'; to = todayKey.slice(0, 5) + '12-31'; }
  var records = appData.historico.filter(function (h) { return h.data >= from && h.data <= to; });
  var total = records.length;

  document.querySelectorAll('[data-period]').forEach(function (btn) {
    btn.classList.toggle('active', btn.getAttribute('data-period') === period);
  });

  // Indicadores (médias e dias sem treino consideram só o tempo já decorrido)
  var activeDays = records.map(function (h) { return h.data; })
    .filter(function (key, i, all) { return all.indexOf(key) === i; }).length;
  var kpis;
  if (period === 'semana') {
    var past = records.filter(function (h) { return h.data <= todayKey; }).length;
    kpis = [[total, 'Treinos'], [total + '/' + WEEKLY_GOAL, 'Meta'], [Math.max(0, weekday + 1 - past), 'Sem treino']];
  } else if (period === 'mes') {
    var perWeek = total / Math.max(7, today.getDate()) * 7;
    kpis = [[total, 'Treinos'], [activeDays, 'Dias ativos'], [perWeek.toFixed(1).replace('.', ','), 'Por semana']];
  } else {
    var perMonth = total / (today.getMonth() + 1);
    kpis = [[total, 'Treinos'], [activeDays, 'Dias ativos'], [perMonth.toFixed(1).replace('.', ','), 'Por mês']];
  }
  document.getElementById('kpiGrid').innerHTML = kpis.map(function (kpi) {
    return '<div class="card panel kpi"><p class="timer-display">' + kpi[0] + '</p><p class="timer-label">' + kpi[1] + '</p></div>';
  }).join('');

  var chart = document.getElementById('chartArea');
  var title = document.getElementById('chartTitle');
  chart.innerHTML = '';
  if (period === 'semana') {
    var start = monday.getDate() + (monday.getMonth() === sunday.getMonth() ? '' : ' de ' + MONTH_NAMES[monday.getMonth()].toLowerCase());
    title.textContent = start + ' a ' + sunday.getDate() + ' de ' + MONTH_NAMES[sunday.getMonth()].toLowerCase();
    renderWeek(chart, today, monday);
  } else if (period === 'mes') {
    title.textContent = MONTH_NAMES[today.getMonth()] + ' de ' + today.getFullYear();
    renderMonth(chart, today);
  } else {
    title.textContent = 'Treinos por mês em ' + today.getFullYear();
    renderYear(chart, records);
  }

  // Distribuição por ficha
  var counts = appData.fichas.map(function (ficha) {
    return { id: ficha.id, n: records.filter(function (h) { return h.ficha === ficha.id; }).length };
  });
  var top = Math.max.apply(null, counts.map(function (c) { return c.n; }).concat(1));
  document.getElementById('distList').innerHTML = counts.map(function (c) {
    return '<div>' +
      '<div class="progress-meta"><span class="progress-title">Treino ' + escapeHtml(c.id) + '</span><span class="progress-text">' + c.n + '</span></div>' +
      '<div class="progress-track"><div class="progress-fill" style="width: ' + Math.round((c.n / top) * 100) + '%"></div></div>' +
    '</div>';
  }).join('');
}

document.querySelectorAll('[data-period]').forEach(function (btn) {
  btn.addEventListener('click', function () {
    period = btn.getAttribute('data-period');
    renderDashboard();
  });
});
