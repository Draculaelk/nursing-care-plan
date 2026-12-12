/* engine.js
   The rules engine.
   It reads the assessment form, works out the derived values a nurse would use,
   runs every clinical rule, and returns the diagnoses sorted by priority.

   A rule is a plain object added with NCP.rule({...}):
     id           short name used in the code
     code         NANDA-I code, or '' when the label is used without a code
     label        NANDA-I diagnosis label
     type         'Actual' | 'Risk' | 'Health promotion'
     tier         1 = airway / breathing / circulation / fluid, 2 = active problem,
                  3 = comfort, teaching, risk reduction
     weight       tie-breaker inside a tier (higher = higher priority)
     test(f, c)   true when the rule fires for these findings
     evidence()   the entered findings that made it fire (shown to the user)
     pes()        { problem, related, evidenced[], riskFactors[] }
     goal, outcomes[], interventions[{a, r}], evaluation
*/
window.NCP = window.NCP || {};
(function (NCP) {
  'use strict';

  NCP.RULES = [];
  NCP.rule = function (r) { NCP.RULES.push(r); };

  /* ---------- small helpers used by the rules ---------- */
  NCP.num = function (v) {
    var x = parseFloat(v);
    return isFinite(x) ? x : null;
  };
  NCP.yes = function (v) { return v === 'yes' || v === true; };
  NCP.filled = function (v) { return v !== '' && v !== null && v !== undefined; };
  NCP.text = function (v) { return (v === null || v === undefined) ? '' : String(v).trim(); };
  NCP.join = function (parts) {
    return parts.map(NCP.text).filter(function (p) { return p !== ''; }).join(', ');
  };
  /* "a", "a and b", "a, b and c" */
  NCP.pair = function (list) {
    var a = list.map(NCP.text).filter(function (x) { return x !== ''; });
    if (a.length <= 1) return a.join('');
    return a.slice(0, -1).join(', ') + ' and ' + a[a.length - 1];
  };
  NCP.sentence = function (s) {
    s = NCP.text(s);
    if (!s) return '';
    return s.charAt(0).toUpperCase() + s.slice(1);
  };

  /* ---------- derived values ---------- */
  NCP.context = function (f) {
    var c = {};
    c.age = NCP.num(f.ptAge) || 0;
    c.stoolFreq = NCP.num(f.stoolFreq) || 0;
    c.vomitFreq = NCP.num(f.vomitFreq) || 0;
    c.temp = NCP.num(f.temp);
    c.pulse = NCP.num(f.pulse);
    c.rr = NCP.num(f.rr);
    c.sbp = NCP.num(f.sbp);
    c.dbp = NCP.num(f.dbp);
    c.spo2 = NCP.num(f.spo2);
    c.urineOut = NCP.num(f.urineOut);
    c.pain = Math.max(NCP.num(f.painScore) || 0, NCP.num(f.abdPainScore) || 0);
    c.weight = NCP.num(f.weight);
    c.height = NCP.num(f.height);
    c.bmi = (c.weight && c.height) ? Math.round((c.weight / Math.pow(c.height / 100, 2)) * 10) / 10 : null;
    c.weightLoss = NCP.num(f.weightLoss);
    c.daysNoBM = NCP.num(f.daysNoBM);
    c.fluidIntake = NCP.num(f.fluidIntake);
    c.sleepHours = NCP.num(f.sleepHours);
    c.potassium = NCP.num(f.potassium);
    c.sodium = NCP.num(f.sodium);

    /* signs of dehydration found at the bedside */
    var signs = [];
    if (f.mm === 'dry') signs.push('dry mucous membranes');
    if (f.skinTurgor === 'decreased') signs.push('decreased skin turgor');
    if (c.urineOut !== null && c.urineOut < 30) signs.push('urine output ' + c.urineOut + ' mL/hour');
    if (NCP.yes(f.dizziness)) signs.push('dizziness on standing');
    if (c.pulse !== null && c.pulse > 100) signs.push('pulse ' + c.pulse + ' beats/minute');
    if (c.sbp !== null && c.sbp < 90) signs.push('systolic BP ' + c.sbp + ' mmHg');
    if (NCP.yes(f.thirst)) signs.push('reported thirst');
    c.dehydrationSigns = signs;

    /* is there a real gastrointestinal loss? (bleeding from the gut counts) */
    c.giLoss = (NCP.yes(f.diarrhea) && c.stoolFreq >= 3) ||
               (NCP.yes(f.vomiting) && c.vomitFreq >= 2) ||
               NCP.yes(f.hematemesis) || NCP.yes(f.melena);
    c.giLossSource = NCP.join([
      (NCP.yes(f.diarrhea) && c.stoolFreq) ? 'diarrhoea ' + c.stoolFreq + ' stools/day' : '',
      (NCP.yes(f.vomiting) && c.vomitFreq) ? 'vomiting ' + c.vomitFreq + ' times/day' : '',
      NCP.yes(f.hematemesis) ? 'haematemesis' : '',
      NCP.yes(f.melena) ? 'melaena' : ''
    ]);

    /* bleeding from the gut, anywhere along it */
    c.giBleeding = NCP.yes(f.melena) || NCP.yes(f.hematemesis) || NCP.yes(f.rectalBleeding);

    /* is the patient up and about? */
    c.bedbound = f.activity === 'bedbound';
    c.assisted = f.activity === 'assisted';
    c.immobile = c.bedbound || c.assisted;

    c.meds = Array.isArray(f.meds) ? f.meds : [];
    c.hasMed = function (name) { return c.meds.indexOf(name) !== -1; };

    c.needs = Array.isArray(f.knowledgeNeeds) ? f.knowledgeNeeds : [];
    return c;
  };

  /* ---------- priority ---------- */
  var TIER_NOTE = {
    1: 'Ranked first: airway, breathing, circulation or fluid volume can deteriorate fast.',
    2: 'Ranked next: an active problem causing harm now (pain, loss, nutrition, infection, skin).',
    3: 'Ranked after the problems above: comfort, teaching and risk reduction.'
  };

  NCP.build = function (f) {
    var c = NCP.context(f);
    var out = [];

    NCP.RULES.forEach(function (r) {
      var fires = false;
      try { fires = !!r.test(f, c); } catch (e) { fires = false; }
      if (!fires) return;

      var pes = {};
      try { pes = r.pes(f, c) || {}; } catch (e) { pes = {}; }
      var ev = [];
      try { ev = (r.evidence ? r.evidence(f, c) : []) || []; } catch (e) { ev = []; }

      out.push({
        id: r.id,
        code: r.code || '',
        label: r.label,
        type: r.type,
        tier: r.tier,
        weight: r.weight || 0,
        evidence: ev.map(NCP.text).filter(function (x) { return x !== ''; }),
        problem: pes.problem || r.label,
        related: NCP.text(pes.related),
        evidenced: (pes.evidenced || []).map(NCP.text).filter(function (x) { return x !== ''; }),
        riskFactors: (pes.riskFactors || []).map(NCP.text).filter(function (x) { return x !== ''; }),
        goal: typeof r.goal === 'function' ? r.goal(f, c) : r.goal,
        outcomes: typeof r.outcomes === 'function' ? r.outcomes(f, c) : (r.outcomes || []),
        interventions: r.interventions || [],
        evaluation: typeof r.evaluation === 'function' ? r.evaluation(f, c) : r.evaluation,
        safety: r.safety || ''
      });
    });

    out.sort(function (a, b) {
      if (a.tier !== b.tier) return a.tier - b.tier;
      if (a.type !== b.type) {
        var order = { 'Actual': 0, 'Risk': 1, 'Health promotion': 2 };
        return order[a.type] - order[b.type];
      }
      return b.weight - a.weight;
    });

    out.forEach(function (d, i) {
      d.rank = i + 1;
      d.tierNote = TIER_NOTE[d.tier];
    });
    return { diagnoses: out, ctx: c };
  };

  /* ---------- plain-text export ---------- */
  NCP.toText = function (patient, result) {
    var L = [];
    L.push('NURSING CARE PLAN');
    L.push('');
    L.push('Patient: ' + (patient.ptName || '____________________'));
    L.push('Age / sex: ' + (patient.ptAge || '___') + ' / ' + (patient.ptSex || '___'));
    L.push('Ward / bed: ' + (patient.ward || '___') + ' / ' + (patient.bed || '___'));
    L.push('Admitted: ' + (patient.admDate || '___') + '    Assessment date: ' + (patient.assDate || '___'));
    L.push('Medical diagnosis: ' + (patient.medDx || '___'));
    L.push('Chief complaint: ' + (patient.cc || '___'));
    L.push('');
    result.diagnoses.forEach(function (d) {
      L.push('------------------------------------------------------------');
      L.push(d.rank + '. ' + d.label + (d.code ? ' (' + d.code + ')' : '') + ' - ' + d.type);
      L.push('Problem: ' + d.problem);
      if (d.related) L.push('Related to: ' + d.related);
      if (d.evidenced.length) L.push('As evidenced by: ' + d.evidenced.join(', ') + '.');
      if (d.riskFactors.length) L.push('Risk factors: ' + d.riskFactors.join(', ') + '.');
      if (d.evidence.length) L.push('From your findings: ' + d.evidence.join('; ') + '.');
      L.push('');
      L.push('Goal: ' + d.goal);
      L.push('Expected outcomes:');
      d.outcomes.forEach(function (o, i) { L.push('  ' + (i + 1) + '. ' + o); });
      L.push('');
      L.push('Nursing interventions and rationale:');
      d.interventions.forEach(function (it, i) {
        L.push('  ' + (i + 1) + '. ' + it.a);
        L.push('     Rationale: ' + it.r);
      });
      L.push('');
      L.push('Evaluation: ' + d.evaluation);
      if (d.safety) L.push('Caution: ' + d.safety);
      L.push('');
    });
    return L.join('\n');
  };
})(window.NCP);
