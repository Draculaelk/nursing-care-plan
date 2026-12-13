/* app.js
   The screen: read the form, run the engine, draw the care plan, print it.
   No framework, no network calls, no login. Everything stays on the phone.
*/
(function () {
  'use strict';

  var form = document.getElementById('assess');
  var results = document.getElementById('results');
  var empty = document.getElementById('empty');
  var optSave = document.getElementById('opt-save');
  var STORE = 'ncp.v1';
  var OPTKEY = 'ncp.opt';

  /* ---------- form <-> object ---------- */
  function collect() {
    var f = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      var n = el.name;
      if (!n) return;
      if (el.type === 'checkbox') {
        if (el.checked) {
          if (!Array.isArray(f[n])) f[n] = [];
          f[n].push(el.value);
        }
      } else if (el.type === 'radio') {
        if (el.checked) f[n] = el.value;
      } else {
        f[n] = el.value;
      }
    });
    return f;
  }

  function restore(f) {
    Array.prototype.forEach.call(form.elements, function (el) {
      var n = el.name;
      if (!n || f[n] === undefined) return;
      if (el.type === 'checkbox') {
        el.checked = Array.isArray(f[n]) && f[n].indexOf(el.value) !== -1;
      } else if (el.type === 'radio') {
        el.checked = (f[n] === el.value);
      } else {
        el.value = f[n];
      }
    });
  }

  /* nothing is written unless the student ticks "save my draft" */
  function saveOn() { return !!(optSave && optSave.checked); }

  function save() {
    if (!saveOn()) return;
    try {
      localStorage.setItem(STORE, JSON.stringify(collect()));
      localStorage.setItem(OPTKEY, '1');
    } catch (e) { /* private mode */ }
  }

  function wipe() {
    try {
      localStorage.removeItem(STORE);
      localStorage.removeItem(OPTKEY);
    } catch (e) { /* ignore */ }
  }

  var saveTimer = null;
  form.addEventListener('input', function () {
    if (!saveOn()) return;
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 400);
  });

  optSave.addEventListener('change', function () {
    if (saveOn()) {
      save();
      flash('Draft saving is on for this phone.');
    } else {
      wipe();
      flash('Draft saving is off and anything stored was wiped.');
    }
  });

  /* ---------- drawing ---------- */
  function esc(s) {
    return String(s === null || s === undefined ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function vitalsLine(f) {
    var bits = [];
    if (f.temp) bits.push('T ' + f.temp + ' °C');
    if (f.pulse) bits.push('P ' + f.pulse + '/min');
    if (f.rr) bits.push('R ' + f.rr + '/min');
    if (f.sbp && f.dbp) bits.push('BP ' + f.sbp + '/' + f.dbp + ' mmHg');
    if (f.spo2) bits.push('SpO2 ' + f.spo2 + '%');
    if (f.painScore) bits.push('Pain ' + f.painScore + '/10');
    return bits.join('   ');
  }

  function bowelLine(f) {
    var bits = [];
    if (f.diarrhea === 'yes') bits.push('Diarrhoea' + (f.stoolFreq ? ' ' + f.stoolFreq + '/day' : ''));
    if (f.vomiting === 'yes') bits.push('Vomiting' + (f.vomitFreq ? ' ' + f.vomitFreq + '/day' : ''));
    if (f.constipation === 'yes') bits.push('Constipation');
    if (f.daysNoBM) bits.push('No stool ' + f.daysNoBM + ' days');
    if (f.lastBM) bits.push('Last BM ' + f.lastBM);
    if (f.stoolChar) bits.push('Stool ' + f.stoolChar);
    if (f.bowelSounds) bits.push('Bowel sounds ' + f.bowelSounds);
    if (f.tenderness && f.tenderness !== 'none') bits.push('Tenderness ' + f.tenderness);
    return bits.join('   ');
  }

  function diagnosisCard(d) {
    var h = [];
    h.push('<article class="dx" id="dx-' + esc(d.id) + '">');
    h.push('<div class="dx-head">');
    h.push('<span class="rank">' + d.rank + '</span>');
    h.push('<div class="dx-title"><h3>' + esc(d.label) + (d.code ? ' <span class="code">' + esc(d.code) + '</span>' : '') + '</h3>');
    h.push('<span class="type type-' + esc(d.type.toLowerCase().replace(/\s+/g, '-')) + '">' + esc(d.type) + '</span></div>');
    h.push('</div>');

    h.push('<dl class="pes">');
    h.push('<dt>Problem</dt><dd>' + esc(d.problem) + '</dd>');
    if (d.related) h.push('<dt>Related to</dt><dd>' + esc(d.related) + '</dd>');
    if (d.evidenced.length) h.push('<dt>As evidenced by</dt><dd>' + esc(d.evidenced.join(', ')) + '</dd>');
    if (d.riskFactors.length) h.push('<dt>Risk factors</dt><dd>' + esc(d.riskFactors.join(', ')) + '</dd>');
    h.push('</dl>');

    if (d.evidence.length) {
      h.push('<div class="evidence"><span class="ev-label">From your findings</span>');
      d.evidence.forEach(function (e) { h.push('<span class="chip">' + esc(e) + '</span>'); });
      h.push('</div>');
    }

    h.push('<p class="goal"><span class="lbl">Goal</span>' + esc(d.goal) + '</p>');
    h.push('<p class="lbl small">Expected outcomes</p><ol class="outcomes">');
    d.outcomes.forEach(function (o) { h.push('<li>' + esc(o) + '</li>'); });
    h.push('</ol>');

    h.push('<table class="iv"><thead><tr><th>Nursing intervention</th><th>Rationale</th></tr></thead><tbody>');
    d.interventions.forEach(function (it) {
      h.push('<tr><td>' + esc(it.a) + '</td><td class="why">' + esc(it.r) + '</td></tr>');
    });
    h.push('</tbody></table>');

    h.push('<p class="evaluation"><span class="lbl">Evaluation</span>' + esc(d.evaluation) + '</p>');
    if (d.safety) h.push('<p class="safety"><span class="lbl">Caution</span>' + esc(d.safety) + '</p>');
    h.push('</article>');
    return h.join('');
  }

  function render(f, built) {
    var dx = built.diagnoses;
    if (!dx.length) {
      results.hidden = true;
      empty.hidden = false;
      empty.textContent = 'No diagnosis was triggered yet. Fill in a few findings (stool pattern, pain, temperature, appetite, mobility) and tap the button again.';
      return;
    }
    empty.hidden = true;
    var h = [];

    /* printable header */
    h.push('<section class="plan-head">');
    h.push('<h2>Nursing Care Plan</h2>');
    h.push('<p class="plan-note">Student practice case &middot; fictional data only &middot; draft to check with your instructor</p>');
    h.push('<table class="pt"><tbody>');
    h.push('<tr><th>Case ID (fictional)</th><td>' + esc(f.caseId || '____________') + '</td><th>Age / sex</th><td>' + esc(f.ptAge || '___') + ' / ' + esc(f.ptSex || '___') + '</td></tr>');
    h.push('<tr><th>Admitted</th><td>' + esc(f.admDate || '___') + '</td><th>Assessment date</th><td>' + esc(f.assDate || '___') + '</td></tr>');
    h.push('<tr><th>Informant</th><td colspan="3">' + esc(f.informant || '___') + '</td></tr>');
    h.push('<tr><th>Medical diagnosis</th><td colspan="3">' + esc(f.medDx || '___') + '</td></tr>');
    h.push('<tr><th>Chief complaint</th><td colspan="3">' + esc(f.cc || '___') + (f.ccDuration ? ' &middot; ' + esc(f.ccDuration) : '') + '</td></tr>');
    if (vitalsLine(f)) h.push('<tr><th>Vital signs</th><td colspan="3">' + esc(vitalsLine(f)) + '</td></tr>');
    if (bowelLine(f)) h.push('<tr><th>Bowel</th><td colspan="3">' + esc(bowelLine(f)) + '</td></tr>');
    h.push('</tbody></table>');

    h.push('<p class="summary-label">Nursing diagnoses in priority order</p>');
    h.push('<table class="summary"><thead><tr><th>#</th><th>Nursing diagnosis</th><th>Type</th></tr></thead><tbody>');
    dx.forEach(function (d) {
      h.push('<tr><td>' + d.rank + '</td><td><a href="#dx-' + esc(d.id) + '">' + esc(d.label) + (d.code ? ' (' + esc(d.code) + ')' : '') + '</a></td><td>' + esc(d.type) + '</td></tr>');
    });
    h.push('</tbody></table>');
    h.push('<p class="note">Ranked by priority: ' + esc(dx[0].tierNote) + '</p>');
    h.push('</section>');

    h.push('<div class="toolbar no-print">');
    h.push('<button type="button" id="btn-print" class="primary">Print / Save as PDF</button>');
    h.push('<button type="button" id="btn-copy">Copy as text</button>');
    h.push('<button type="button" id="btn-txt">Download .txt</button>');
    h.push('</div>');

    h.push('<p class="disclaimer no-print">Student practice case. Every diagnosis shows the findings it came from, so check each line with your instructor before you use it.</p>');

    dx.forEach(function (d) { h.push(diagnosisCard(d)); });

    results.innerHTML = h.join('');
    results.hidden = false;
    document.getElementById('btn-print').addEventListener('click', function () { window.print(); });
    document.getElementById('btn-copy').addEventListener('click', function () { copyText(f, built); });
    document.getElementById('btn-txt').addEventListener('click', function () { downloadTxt(f, built); });
    results.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  /* ---------- export ---------- */
  function copyText(f, built) {
    var txt = window.NCP.toText(f, built);
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(function () {
        flash('Care plan copied.');
      }, function () { fallbackCopy(txt); });
    } else {
      fallbackCopy(txt);
    }
  }

  function fallbackCopy(txt) {
    var ta = document.createElement('textarea');
    ta.value = txt;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try { document.execCommand('copy'); flash('Care plan copied.'); } catch (e) { flash('Copy failed. Use Download .txt instead.'); }
    document.body.removeChild(ta);
  }

  function downloadTxt(f, built) {
    var txt = window.NCP.toText(f, built);
    var name = (f.caseId ? f.caseId.replace(/[^\w\u0600-\u06FF -]/g, '').trim().replace(/\s+/g, '_') : 'case');
    var blob = new Blob([txt], { type: 'text/plain;charset=utf-8' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = (name || 'case') + '_care_plan.txt';
    document.body.appendChild(a);
    a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 2000);
    flash('Text file saved.');
  }

  var flashTimer = null;
  function flash(msg) {
    var el = document.getElementById('flash');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(flashTimer);
    flashTimer = setTimeout(function () { el.hidden = true; }, 2600);
  }

  /* ---------- buttons ---------- */
  document.getElementById('btn-build').addEventListener('click', function () {
    var f = collect();
    var built = window.NCP.build(f);
    save();
    render(f, built);
  });

  document.getElementById('btn-sample').addEventListener('click', function () {
    restore(SAMPLE);
    save();
    document.getElementById('btn-build').click();
  });

  function resetAll() {
    if (!confirm('Clear the form and wipe anything saved on this phone?')) return;
    form.reset();
    wipe();
    if (optSave) optSave.checked = false;
    results.hidden = true;
    results.innerHTML = '';
    empty.hidden = true;
    document.getElementById('assess').scrollIntoView({ behavior: 'smooth' });
    flash('Cleared. Nothing is stored on this phone.');
  }

  document.getElementById('btn-clear').addEventListener('click', resetAll);
  document.getElementById('btn-wipe').addEventListener('click', resetAll);

  /* ---------- start-up ---------- */
  (function boot() {
    /* a draft is restored only if the student opted in last time */
    var raw = null, opted = null;
    try {
      opted = localStorage.getItem(OPTKEY);
      raw = opted === '1' ? localStorage.getItem(STORE) : null;
    } catch (e) { raw = null; }
    if (opted === '1' && optSave) optSave.checked = true;
    if (raw) {
      try { restore(JSON.parse(raw)); } catch (e) { /* ignore bad draft */ }
    } else {
      wipe();
    }
    var today = new Date();
    var iso = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    var d = form.elements['assDate'];
    if (d && !d.value) d.value = iso;
  })();

  /* a worked example: acute gastroenteritis with mild dehydration */
  var SAMPLE = {
    caseId: 'Case A-1 (fictional)', ptAge: '60', ptSex: 'Male',
    admDate: '2026-12-12', assDate: '', informant: 'Patient', marital: 'Married', occupation: 'Retired teacher',
    allergy: 'None known', medDx: 'Acute gastroenteritis',
    cc: 'Diarrhoea and vomiting for 3 days', ccDuration: '3 days',
    diarrhea: 'yes', stoolFreq: '6', diarrheaDays: '3', stoolChar: 'watery', urgency: 'yes', incontinence: 'no',
    infectionSuspected: 'yes',
    constipation: 'no', daysNoBM: '', straining: 'no', lastBM: 'today',
    flatus: 'normal',
    abdPain: 'yes', abdPainSite: 'Periumbilical / diffuse', abdPainScore: '6', abdPainChar: 'Colicky',
    nausea: 'yes', vomiting: 'yes', vomitFreq: '3', vomitChar: 'Food, no blood',
    appetite: 'decreased', weightLoss: '2', weightLossPeriod: '1 week', weight: '68', height: '170',
    dysphagia: 'no', jaundice: 'no', distension: 'no', ascites: 'no',
    bowelSounds: 'hyperactive', tenderness: 'mild', rigidity: 'no',
    perianalSkin: 'excoriated', rectalBleeding: 'no', melena: 'no', hematemesis: 'no',
    tubeFeeding: 'no', abdSurgery: 'no', ngTube: 'no',
    dietType: 'liquid', dietTolerance: 'poor', fluidIntake: '800',
    temp: '38.5', pulse: '108', rr: '22', sbp: '100', dbp: '65', spo2: '97', painScore: '6',
    mm: 'dry', skinTurgor: 'decreased', skinIntegrity: 'intact', edema: 'no', thirst: 'yes',
    urineOut: '20',
    activity: 'assisted', weakness: 'yes', dizziness: 'yes', gait: 'unsteady', fallsHistory: 'no',
    consciousness: 'alert',
    sleepHours: '4', sleepDisturbed: 'yes', fatigue: 'moderate',
    anxiety: 'mild', worried: 'yes', concerns: 'how long he will be off work',
    ivAccess: 'yes', diabetes: 'no',
    potassium: '3.2', sodium: '134',
    dyspnea: 'no', chills: 'yes', mouthSores: 'no', ulcerHistory: 'no',
    meds: ['antibiotic'],
    knowledgeNeeds: ['diet', 'medication', 'followup']
  };
})();
