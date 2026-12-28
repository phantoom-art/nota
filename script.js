const $ = (s, root = document) => root.querySelector(s);
const KEY = 'semester-calculator';

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY));
    if (!saved || typeof saved !== 'object') return {};
    return saved;
  } catch { return {}; }
}
const saved = load();
const state = {
  modules: Array.isArray(saved.modules)
    ? saved.modules.filter(module => module && typeof module === 'object').map(module => ({
      name: typeof module.name === 'string' ? module.name : '',
      coef: typeof module.coef === 'string' || typeof module.coef === 'number' ? String(module.coef) : '',
      td: typeof module.td === 'string' || typeof module.td === 'number' ? String(module.td) : '',
      tp: typeof module.tp === 'string' || typeof module.tp === 'number' ? String(module.tp) : '',
      exam: typeof module.exam === 'string' || typeof module.exam === 'number' ? String(module.exam) : '',
      hasTp: module.hasTp === true,
    }))
    : [],
  accent: ['black', 'charcoal', 'gray', 'silver'].includes(saved.accent) ? saved.accent : 'black',
  mode: saved.mode === 'light' ? 'light' : 'dark',
};
const receipt = $('#semester-receipt');
const receiptAction = $('#receipt-action');
const receiptPaper = $('.nota-receipt-paper', receipt);
const receiptDialog = $('#receipt-dialog');
const receiptDialogContent = $('#receipt-dialog-content');
let receiptPhase = 'idle';
let receiptTimer;

function save() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch {}
}

// Empty or out-of-range values are not counted
function mark(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const n = Number(value);
  return value !== '' && Number.isFinite(n) && n >= 0 && n <= 20 ? n : null;
}
const round = n => Math.round((n + Number.EPSILON) * 100) / 100;

function validCoef(value) {
  if (value === null || value === undefined) return null;
  if (typeof value === 'string' && value.trim() === '') return null;
  const n = Number(value);
  return value !== '' && Number.isFinite(n) && Number.isInteger(n) && n >= 1 && n <= 20 ? n : null;
}

function moduleGrade(m) {
  if (!m) return null;
  const td = mark(m.td), tp = mark(m.tp), exam = mark(m.exam);
  if (td === null || exam === null || (m.hasTp && tp === null)) return null;
  const cc = m.hasTp ? (td + tp) / 2 : td;
  return cc * 0.4 + exam * 0.6;
}

function update() {
  let total = 0, coefs = 0, counted = 0;
  document.querySelectorAll('.card').forEach((card, i) => {
    const m = state.modules[i];
    const grade = moduleGrade(m);
    const coef = validCoef(m.coef);
    const out = $('output', card);
    out.className = '';
    if (grade === null || !(coef > 0)) {
      out.textContent = 'Enter a whole coef (1 to 20) and all marks (0 to 20).';
      return;
    }
    const passed = round(grade) >= 10;
    out.textContent = `Module grade: ${round(grade).toFixed(2)} / 20 (${passed ? 'passed' : 'below 10'})`;
    out.className = passed ? 'good' : 'bad';
    total += grade * coef;
    coefs += coef;
    counted++;
  });

  const average = coefs ? round(total / coefs) : null;
  $('#average').textContent = average === null ? '--' : average.toFixed(2);
  $('#fill').style.width = `${(average || 0) * 5}%`;
  const status = $('#status');
  const incomplete = counted < state.modules.length;
  const receiptReady = state.modules.length > 0 && !incomplete;
  status.textContent = average === null ? 'Waiting for marks'
    : incomplete ? 'Provisional' : average >= 10 ? 'Semester passed' : 'Semester not passed';
  status.className = average === null || incomplete ? '' : average >= 10 ? 'good' : 'bad';
  $('#detail').textContent = `${counted} of ${state.modules.length} modules counted, total coef ${coefs}`;
  $('aside').classList.toggle('receipt-ready', receiptReady);
  $('#receipt-ready-hint').hidden = receiptReady;
  receiptAction.disabled = !receiptReady || receiptPhase === 'printing';

  if (!receiptReady && receiptPhase !== 'idle') {
    window.clearTimeout(receiptTimer);
    receiptPhase = 'idle';
    receipt.classList.remove('is-printing', 'is-printed', 'is-torn');
    receiptAction.textContent = 'Print receipt';
    receiptAction.removeAttribute('aria-disabled');
    receiptPaper.setAttribute('aria-disabled', 'true');
    $('#receipt-status').textContent = 'Complete marks';
    if (receiptDialog.open) receiptDialog.close();
  }

  $('#receipt-average').textContent = average === null ? '--' : average.toFixed(2);
  $('#receipt-coefs').textContent = String(coefs);
  $('#receipt-weighted').textContent = round(total).toFixed(2);
  $('#receipt-total').textContent = average === null ? '--' : average.toFixed(2);
  $('#receipt-result').textContent = status.textContent;

  const receiptList = $('#receipt-list');
  receiptList.replaceChildren();
  state.modules.forEach((m, i) => {
    const grade = moduleGrade(m);
    const coef = validCoef(m.coef);
    const line = document.createElement('p');
    line.className = 'nota-receipt-line';
    const name = document.createElement('span');
    name.className = 'nota-receipt-module';
    name.textContent = m.name.trim() || `Module ${i + 1}`;
    const value = document.createElement('span');
    value.textContent = grade === null || !(coef > 0)
      ? 'Incomplete'
      : `${round(grade).toFixed(2)} x ${coef}`;
    line.append(name, value);
    receiptList.append(line);
  });
  if (!state.modules.length) {
    const line = document.createElement('p');
    line.className = 'nota-receipt-line';
    line.textContent = 'No modules yet';
    receiptList.append(line);
  }
  $('#empty').hidden = state.modules.length > 0;
  save();
}

function render() {
  const list = $('#modules');
  list.replaceChildren();
  state.modules.forEach((m, i) => {
    const card = $('#tpl').content.firstElementChild.cloneNode(true);
    card.classList.toggle('has-tp', m.hasTp);
    card.querySelectorAll('[data-k]').forEach(input => {
      const key = input.dataset.k;
      const isBox = input.type === 'checkbox';
      if (isBox) input.checked = m[key]; else input.value = m[key];
      input.addEventListener('input', () => {
        m[key] = isBox ? input.checked : input.value;
        card.classList.toggle('has-tp', m.hasTp);
        update();
      });
    });
    $('.remove', card).addEventListener('click', () => {
      state.modules.splice(i, 1);
      render();
    });
    list.append(card);
  });
  update();
}

function applyTheme() {
  const root = document.documentElement;
  root.dataset.accent = state.accent;
  root.dataset.mode = state.mode;
  $('#mode').checked = state.mode === 'dark';
  $('#mode').setAttribute('aria-label', state.mode === 'dark' ? 'Switch to light mode' : 'Switch to dark mode');
  $('.nota-mode-label').textContent = state.mode === 'dark' ? '☾' : '☼';
  document.querySelectorAll('#themes button').forEach(b =>
    b.setAttribute('aria-pressed', b.dataset.accent === state.accent));
  save();
}

$('#add').addEventListener('click', () => {
  state.modules.push({ name: '', coef: '', td: '', tp: '', exam: '', hasTp: false });
  render();
  $('#modules').lastElementChild.querySelector('.name').focus();
});
$('#reset').addEventListener('click', () => {
  const button = $('#reset');
  if (button.dataset.sure) {
    state.modules = [];
    render();
    delete button.dataset.sure;
    button.textContent = 'Clear all';
  } else {
    button.dataset.sure = '1';
    button.textContent = 'Click again to clear';
    setTimeout(() => { delete button.dataset.sure; button.textContent = 'Clear all'; }, 3000);
  }
});
$('#themes').addEventListener('click', e => {
  if (!e.target.dataset.accent) return;
  state.accent = e.target.dataset.accent;
  applyTheme();
});
$('#mode').addEventListener('change', () => {
  state.mode = state.mode === 'dark' ? 'light' : 'dark';
  applyTheme();
});

function openReceipt() {
  if (receiptPhase !== 'printed' && receiptPhase !== 'torn') return;
  receiptDialogContent.replaceChildren($('.nota-receipt-sheet', receipt).cloneNode(true));
  receiptDialog.showModal();
}

receiptPaper.addEventListener('click', openReceipt);
receiptPaper.addEventListener('keydown', event => {
  if (event.key === 'Enter' || event.key === ' ') {
    event.preventDefault();
    openReceipt();
  }
});
$('#receipt-close').addEventListener('click', () => receiptDialog.close());
receiptDialog.addEventListener('click', event => {
  if (event.target === receiptDialog) receiptDialog.close();
});
receiptDialog.addEventListener('close', () => receiptPaper.focus());

receiptAction.addEventListener('click', () => {
  window.clearTimeout(receiptTimer);
  if (receiptPhase === 'idle') {
    receiptPhase = 'printing';
    receipt.classList.add('is-printing');
    receipt.classList.remove('is-printed', 'is-torn');
    receiptAction.textContent = 'Printing';
    $('#receipt-status').textContent = 'Printing';
    receiptAction.setAttribute('aria-disabled', 'true');
    receiptAction.disabled = true;
    receiptTimer = window.setTimeout(() => {
      receiptPhase = 'printed';
      receipt.classList.remove('is-printing');
      receipt.classList.add('is-printed');
      receiptAction.textContent = 'Tear off';
      receiptAction.removeAttribute('aria-disabled');
      receiptAction.disabled = false;
      receiptPaper.removeAttribute('aria-disabled');
      $('#receipt-status').textContent = 'Pull to tear';
    }, 900);
  } else if (receiptPhase === 'printed') {
    receiptPhase = 'torn';
    receipt.classList.remove('is-printed');
    receipt.classList.add('is-torn');
    receiptAction.textContent = 'New receipt';
    $('#receipt-status').textContent = 'Thank you';
  } else if (receiptPhase === 'torn') {
    receiptPhase = 'idle';
    receipt.classList.remove('is-torn');
    receiptAction.textContent = 'Print receipt';
    receiptAction.disabled = false;
    receiptPaper.setAttribute('aria-disabled', 'true');
    $('#receipt-status').textContent = 'Ready';
  }
});

applyTheme();
render();
