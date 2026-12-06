/*
 * Worksheet addition for the AR prototypes.
 *
 * A worksheet QR code opens a prototype with a question in the address, e.g.
 *   moon-phases-eclipses-ar.html?q=Which+phase+...&answer=Full+Moon
 * Optional parameters:
 *   answer  the expected answer (used by Check)
 *   tol     tolerance for numeric answers (default 0)
 *   unit    shown after the answer box, e.g. °C
 *
 * With no q parameter nothing is added, so the prototypes behave as before.
 */
(function () {
  var params = new URLSearchParams(window.location.search);
  var question = params.get('q');
  if (!question) return;

  var expected = params.get('answer');
  var tol = parseFloat(params.get('tol') || '0') || 0;
  var unit = params.get('unit') || '';
  var prediction = null;

  function isNumeric(s) { return s.trim() !== '' && !isNaN(Number(s)); }
  function norm(s) { return s.trim().toLowerCase().replace(/\s+/g, ' '); }

  function isCorrect(given) {
    if (expected === null) return null;
    if (isNumeric(given) && isNumeric(expected)) {
      return Math.abs(Number(given) - Number(expected)) <= tol;
    }
    return norm(given) === norm(expected);
  }

  var css = [
    '.ws-question { position: fixed; top: 12px; left: 12px; right: 150px; z-index: 25;',
    '  background: rgba(20,20,30,0.78); color: #fff; padding: 10px 14px; border-radius: 12px;',
    '  font: 600 16px/1.3 system-ui, sans-serif; pointer-events: none; }',
    '.ws-panel { position: fixed; top: 64px; left: 12px; z-index: 25; width: min(300px, 46vw);',
    '  background: rgba(255,255,255,0.94); color: #111; padding: 10px 12px; border-radius: 12px;',
    '  font: 15px/1.3 system-ui, sans-serif; pointer-events: auto; box-shadow: 0 2px 8px rgba(0,0,0,0.25); }',
    '.ws-panel input { width: 100%; box-sizing: border-box; font: 16px system-ui, sans-serif;',
    '  padding: 8px; border: 1px solid #888; border-radius: 8px; margin: 6px 0; }',
    '.ws-panel .ws-row { display: flex; gap: 8px; flex-wrap: wrap; }',
    '.ws-panel button { font: 600 14px system-ui, sans-serif; padding: 8px 12px; border: 0;',
    '  border-radius: 8px; background: #2d6cdf; color: #fff; }',
    '.ws-panel .ws-note { margin-top: 6px; font-size: 14px; }',
    '.ws-result { position: fixed; top: 64px; right: 12px; z-index: 25; max-width: 40vw;',
    '  background: rgba(20,20,30,0.85); color: #fff; padding: 8px 12px; border-radius: 10px;',
    '  font: 600 15px/1.3 system-ui, sans-serif; pointer-events: none; }',
    '.ws-result.ok { background: rgba(30,120,60,0.9); }',
    '.ws-result.no { background: rgba(160,60,30,0.9); }'
  ].join('\n');

  var style = document.createElement('style');
  style.textContent = css;
  document.head.appendChild(style);

  // Build the question banner (text hidden by the Hide text button)
  var banner = document.createElement('div');
  banner.className = 'ws-question ui-text';
  banner.textContent = 'Question: ' + question;

  // Build the answer panel (always visible so students can still answer)
  var panel = document.createElement('div');
  panel.className = 'ws-panel';

  var label = document.createElement('div');
  label.textContent = 'Your prediction' + (unit ? ' (' + unit + ')' : '') + ':';

  var input = document.createElement('input');
  input.type = 'text';
  input.autocomplete = 'off';
  input.setAttribute('aria-label', 'Your prediction');
  if (expected !== null && isNumeric(expected)) input.inputMode = 'decimal';

  var row = document.createElement('div');
  row.className = 'ws-row';

  var lockBtn = document.createElement('button');
  lockBtn.type = 'button';
  lockBtn.textContent = 'Lock prediction';

  var checkBtn = document.createElement('button');
  checkBtn.type = 'button';
  checkBtn.textContent = 'Check';

  row.appendChild(lockBtn);
  row.appendChild(checkBtn);

  var note = document.createElement('div');
  note.className = 'ws-note';

  panel.appendChild(label);
  panel.appendChild(input);
  panel.appendChild(row);
  panel.appendChild(note);

  // Result message (text hidden by the Hide text button)
  var result = document.createElement('div');
  result.className = 'ws-result ui-text';
  result.style.display = 'none';

  function showResult(ok, text) {
    result.textContent = text;
    result.className = 'ws-result ui-text ' + (ok ? 'ok' : 'no');
    result.style.display = 'block';
  }

  lockBtn.addEventListener('click', function () {
    var given = input.value.trim();
    if (given === '') {
      note.textContent = 'Type a prediction first.';
      return;
    }
    prediction = given;
    note.textContent = 'Locked: ' + given + (unit ? ' ' + unit : '') + '. Now explore the model.';
  });

  checkBtn.addEventListener('click', function () {
    if (expected === null) {
      note.textContent = 'This question has no answer key yet.';
      return;
    }
    var given = prediction !== null ? prediction : input.value.trim();
    if (given === '') {
      note.textContent = 'Lock a prediction before you check it.';
      return;
    }
    if (isCorrect(given)) {
      showResult(true, 'Correct. Well done.');
    } else {
      showResult(false, 'Not yet. Look again and try once more.');
    }
  });

  function mount() {
    var root = document.getElementById('ar-overlay') || document.getElementById('overlay');
    if (!root) root = document.body;
    root.appendChild(banner);
    root.appendChild(panel);
    root.appendChild(result);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mount);
  } else {
    mount();
  }
})();
