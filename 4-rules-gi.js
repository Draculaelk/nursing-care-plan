/* rules-gi.js
   Gastrointestinal, fluid, nutrition and pain rules.
   Written for the adult medical-surgical patient Nour assesses in clinical.
*/
(function (NCP) {
  'use strict';
  var num = NCP.num, yes = NCP.yes, join = NCP.join, sentence = NCP.sentence;

  /* ------------------------------------------------------------------ */
  /* 1. Deficient fluid volume (actual)                                  */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'fluid-deficit',
    code: '00027',
    label: 'Deficient Fluid Volume',
    type: 'Actual',
    tier: 1,
    weight: 100,
    test: function (f, c) { return c.giLoss && c.dehydrationSigns.length >= 1; },
    evidence: function (f, c) {
      return [c.giLossSource].concat(c.dehydrationSigns.map(sentence));
    },
    pes: function (f, c) {
      return {
        problem: 'Deficient fluid volume',
        related: 'active gastrointestinal loss (' + c.giLossSource + ')',
        evidenced: c.dehydrationSigns
      };
    },
    goal: 'Patient will restore and maintain fluid balance within 24 hours.',
    outcomes: [
      'Moist mucous membranes and elastic skin turgor within 8 hours.',
      'Urine output of at least 30 mL/hour (0.5 mL/kg/hour) within 8 hours.',
      'Pulse 60-100 beats/minute and systolic blood pressure at least 90 mmHg within 12 hours.',
      'No dizziness on standing, and oral intake of at least 2,500 mL/day unless restricted, by 24 hours.'
    ],
    interventions: [
      { a: 'Measure and record fluid intake and urine output every shift, and report output below 30 mL/hour.',
        r: 'Output is the most direct bedside measure of whether replacement is keeping up with the loss.' },
      { a: 'Monitor pulse, blood pressure, respiration and temperature every 4 hours.',
        r: 'Tachycardia, falling blood pressure and tachypnoea are the first signs of worsening hypovolaemia.' },
      { a: 'Assess mucous membranes, skin turgor, thirst and capillary refill every 8 hours.',
        r: 'These are the earliest signs of dehydration and can be checked without equipment.' },
      { a: 'Offer oral rehydration solution in small volumes, 30-60 mL every 15-30 minutes, as tolerated.',
        r: 'Frequent small volumes are absorbed better than a large drink and replace both water and electrolytes lost in stool and vomit.' },
      { a: 'Give prescribed intravenous fluids at the ordered rate and inspect the cannula site every shift.',
        r: 'Intravenous fluid restores circulating volume when oral intake alone cannot keep up.' },
      { a: 'Weigh the patient daily, at the same time, on the same scale, with the same clothing.',
        r: 'A loss of 1 kg of body weight is roughly 1 litre of fluid, so daily weight tracks the deficit.' },
      { a: 'Send and follow up serum sodium and potassium as ordered.',
        r: 'Gastrointestinal loss causes hypokalaemia and hyponatraemia, which change the fluid plan.' },
      { a: 'Teach the patient and family to report thirst, dark urine, dizziness and reduced urine.',
        r: 'Early reporting prevents a second episode of dehydration after discharge.' }
    ],
    evaluation: 'Fluid balance restored within 24 hours: moist mucous membranes, urine output at least 30 mL/hour, pulse 60-100 beats/minute, no dizziness on standing.'
  });

  /* ------------------------------------------------------------------ */
  /* 2. Risk for deficient fluid volume                                  */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-fluid-deficit',
    code: '00028',
    label: 'Risk for Deficient Fluid Volume',
    type: 'Risk',
    tier: 1,
    weight: 70,
    test: function (f, c) {
      var atRisk = c.giLoss || (c.temp !== null && c.temp >= 38.3) || f.dietType === 'npo';
      return atRisk && c.dehydrationSigns.length === 0;
    },
    evidence: function (f, c) {
      var out = [];
      if (c.giLossSource) out.push(c.giLossSource);
      if (c.temp !== null && c.temp >= 38.3) out.push('Temperature ' + c.temp + ' °C');
      if (f.dietType === 'npo') out.push('Nil by mouth');
      if (NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500) out.push('Oral intake ' + f.fluidIntake + ' mL/day');
      return out;
    },
    pes: function (f, c) {
      var rf = [];
      if (c.giLossSource) rf.push('gastrointestinal loss (' + c.giLossSource + ')');
      if (c.temp !== null && c.temp >= 38.3) rf.push('fever with increased insensible loss');
      if (f.dietType === 'npo') rf.push('nil by mouth');
      if (NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500) rf.push('oral intake below 1,500 mL/day');
      if (c.age >= 65) rf.push('age ' + c.age + ' years');
      return { problem: 'Risk for deficient fluid volume', riskFactors: rf };
    },
    goal: 'Patient will stay free of signs of dehydration throughout the shift.',
    outcomes: [
      'Urine output at least 30 mL/hour at every check.',
      'Moist mucous membranes and elastic skin turgor at every assessment.',
      'Pulse 60-100 beats/minute and no dizziness on standing.',
      'Oral intake of at least 2,500 mL/day, or the ordered intravenous volume given on time.'
    ],
    interventions: [
      { a: 'Record intake and output every shift.',
        r: 'Detects a negative balance before clinical signs appear.' },
      { a: 'Assess mucous membranes, skin turgor and thirst every 8 hours.',
        r: 'Cheap, repeatable checks that catch dehydration early.' },
      { a: 'Offer fluids at set intervals rather than waiting for the patient to ask.',
        r: 'Thirst is a late sign and is blunted in older patients.' },
      { a: 'Give prescribed intravenous fluids on time and check the site each shift.',
        r: 'Maintains the prescribed replacement when oral intake is limited.' },
      { a: 'Replace continuing losses, including each loose stool and each vomit, in the intake record.',
        r: 'Ongoing loss has to be counted or the balance reads falsely positive.' },
      { a: 'Teach the patient to drink at least 8-10 cups a day and to report dark urine or dizziness.',
        r: 'Involves the patient in preventing the deficit from coming back.' }
    ],
    evaluation: 'No sign of dehydration developed: urine output maintained, mucous membranes moist, pulse and blood pressure stable.'
  });

  /* ------------------------------------------------------------------ */
  /* 3. Diarrhea                                                         */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'diarrhea',
    code: '00013',
    label: 'Diarrhea',
    type: 'Actual',
    tier: 2,
    weight: 90,
    test: function (f, c) {
      return yes(f.diarrhea) && (c.stoolFreq >= 3 || f.stoolChar === 'watery' || f.stoolChar === 'loose');
    },
    evidence: function (f, c) {
      return [
        'Diarrhoea' + (c.stoolFreq ? ' ' + c.stoolFreq + ' times/day' : ''),
        f.stoolChar ? 'Stool ' + f.stoolChar : '',
        yes(f.urgency) ? 'Urgency' : '',
        yes(f.incontinence) ? 'Faecal incontinence' : '',
        f.bowelSounds === 'hyperactive' ? 'Bowel sounds hyperactive' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (c.hasMed('antibiotic')) causes.push('recent antibiotic therapy');
      if (c.hasMed('laxative')) causes.push('laxative use');
      if (yes(f.tubeFeeding)) causes.push('tube feeding');
      if (yes(f.infectionSuspected)) causes.push('suspected gastrointestinal infection');
      var aeb = [];
      if (c.stoolFreq) aeb.push('passage of ' + c.stoolFreq + ' loose stools per day');
      if (f.stoolChar) aeb.push(f.stoolChar + ' stool');
      if (yes(f.urgency)) aeb.push('urgency');
      if (yes(f.abdPain)) aeb.push('abdominal cramping');
      if (f.bowelSounds === 'hyperactive') aeb.push('hyperactive bowel sounds');
      return {
        problem: 'Diarrhea',
        related: causes.length ? NCP.pair(causes) : 'increased bowel motility (cause still to be confirmed)',
        evidenced: aeb
      };
    },
    goal: 'Patient will return to a formed stool and his usual bowel pattern within 72 hours.',
    outcomes: [
      'Stool frequency falls to no more than 2 soft stools a day within 72 hours.',
      'Perianal skin stays intact, with no redness or excoriation.',
      'Serum potassium and sodium stay within the normal range.',
      'Patient names three foods or drinks to avoid and three to take.'
    ],
    interventions: [
      { a: 'Assess and record the number, colour, consistency and volume of every stool each shift.',
        r: 'The pattern shows whether the diarrhoea is settling and flags blood or melaena.' },
      { a: 'Clean the perianal area with warm water and a pH-neutral cleanser after every stool, then apply a barrier cream.',
        r: 'Enzymes in liquid stool break down skin within hours; a barrier prevents excoriation.' },
      { a: 'Encourage oral fluids and oral rehydration solution between stools.',
        r: 'Each loose stool carries water and electrolytes that have to be replaced.' },
      { a: 'Offer small, bland, low-residue meals and avoid fatty, spicy and very sweet food and caffeine.',
        r: 'Reduces stimulation of an already overactive gut.' },
      { a: 'Wash hands before and after contact and use the isolation precautions ordered.',
        r: 'Infective diarrhoea spreads by contact; hand hygiene breaks the chain.' },
      { a: 'Give the prescribed antidiarrhoeal and record the response.',
        r: 'Slows transit and reduces loss, but is held when infection or bleeding is suspected.' },
      { a: 'Collect a stool specimen for culture when ordered and send it without delay.',
        r: 'Identifies an organism that needs specific treatment and guides isolation.' },
      { a: 'Monitor potassium and sodium as ordered and report values outside the normal range.',
        r: 'Liquid stool is rich in potassium; hypokalaemia causes weakness and arrhythmia.' }
    ],
    safety: 'Do not give an antidiarrhoeal when there is bloody diarrhoea, high fever or a suspected Clostridioides difficile infection; report to the physician first.',
    evaluation: 'Diarrhoea settled within 72 hours: fewer than 3 soft stools a day, perianal skin intact, electrolytes within normal limits.'
  });

  /* ------------------------------------------------------------------ */
  /* 4. Constipation                                                     */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'constipation',
    code: '00011',
    label: 'Constipation',
    type: 'Actual',
    tier: 2,
    weight: 80,
    test: function (f, c) {
      if (yes(f.constipation)) return true;
      if (c.daysNoBM !== null && c.daysNoBM >= 3) return true;
      return yes(f.straining) && (f.stoolChar === 'hard' || (c.daysNoBM !== null && c.daysNoBM >= 2));
    },
    evidence: function (f, c) {
      return [
        c.daysNoBM !== null ? c.daysNoBM + ' days since last bowel movement' : '',
        f.lastBM ? 'Last bowel movement: ' + f.lastBM : '',
        f.stoolChar === 'hard' ? 'Hard stool' : '',
        yes(f.straining) ? 'Straining at stool' : '',
        yes(f.distension) ? 'Abdominal distension' : '',
        f.bowelSounds === 'hypoactive' ? 'Bowel sounds hypoactive' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (c.hasMed('opioid')) causes.push('opioid analgesia');
      if (c.hasMed('laxative')) causes.push('inadequate laxative use');
      if (c.immobile) causes.push(c.bedbound ? 'bed rest' : 'reduced mobility');
      if (NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500) causes.push('low fluid intake');
      if (yes(f.abdSurgery)) causes.push('recent abdominal surgery');
      var aeb = [];
      if (c.daysNoBM !== null) aeb.push('no bowel movement for ' + c.daysNoBM + ' days');
      if (f.stoolChar === 'hard') aeb.push('hard stool');
      if (yes(f.straining)) aeb.push('straining at stool');
      if (yes(f.distension)) aeb.push('abdominal distension');
      if (f.bowelSounds === 'hypoactive') aeb.push('hypoactive bowel sounds');
      return {
        problem: 'Constipation',
        related: causes.length ? causes.join(', ') : 'decreased bowel motility (cause still to be confirmed)',
        evidenced: aeb
      };
    },
    goal: 'Patient will pass a soft, formed stool within 48 hours and return to his usual bowel pattern.',
    outcomes: [
      'Passes a soft, formed stool without straining within 48 hours.',
      'Reports relief of abdominal discomfort and distension.',
      'States a plan of at least 25 g of fibre and 2,000 mL of fluid a day.',
      'Bowel sounds stay normal and the abdomen stays soft.'
    ],
    interventions: [
      { a: 'Keep a bowel chart: date, frequency, consistency and any straining.',
        r: 'Establishes the real pattern and shows whether treatment is working.' },
      { a: 'Increase dietary fibre gradually to 25-30 g a day with fruit, vegetables and wholegrain.',
        r: 'Fibre holds water in the stool and increases its bulk, which drives peristalsis.' },
      { a: 'Encourage 2,000-3,000 mL of fluid a day unless the patient is on a fluid restriction.',
        r: 'Fibre without fluid makes stool harder, so the two go together.' },
      { a: 'Encourage walking and an upright posture on the toilet.',
        r: 'Movement and gravity both speed colonic transit.' },
      { a: 'Give unhurried toilet time and privacy, ideally 20-30 minutes after breakfast.',
        r: 'Uses the gastrocolic reflex, which is strongest after a meal.' },
      { a: 'Teach and perform clockwise abdominal massage for 5-10 minutes.',
        r: 'Follows the direction of the colon and stimulates movement.' },
      { a: 'Give the prescribed laxative and record the result and the time.',
        r: 'Lets the next dose be judged on the response rather than given blindly.' },
      { a: 'Assess the abdomen for distension, tenderness and bowel sounds each shift, and report absent sounds with vomiting.',
        r: 'Absent bowel sounds with distension and vomiting suggest obstruction or ileus, not simple constipation.' }
    ],
    safety: 'Teach the patient not to strain or hold his breath while pushing (Valsalva); in a patient with cardiac disease this can drop blood pressure and trigger an arrhythmia.',
    evaluation: 'Soft formed stool passed within 48 hours, abdomen soft and non-tender, patient able to state his fibre and fluid plan.'
  });

  /* ------------------------------------------------------------------ */
  /* 5. Risk for constipation                                            */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-constipation',
    code: '00015',
    label: 'Risk for Constipation',
    type: 'Risk',
    tier: 2,
    weight: 55,
    test: function (f, c) {
      var actual = yes(f.constipation) || (c.daysNoBM !== null && c.daysNoBM >= 3);
      if (actual) return false;
      /* loose stools mean the bowel is moving: constipation is not the risk here */
      if (yes(f.diarrhea) && c.stoolFreq >= 3) return false;
      if (f.stoolChar === 'watery' || f.stoolChar === 'loose') return false;
      var factors = 0;
      if (c.hasMed('opioid')) factors++;
      if (c.immobile) factors++;
      if (NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500) factors++;
      if (f.dietType === 'npo') factors++;
      if (yes(f.abdSurgery)) factors++;
      return factors >= 2;
    },
    evidence: function (f, c) {
      return [
        c.hasMed('opioid') ? 'Opioid analgesia' : '',
        c.bedbound ? 'Bed rest' : (c.assisted ? 'Needs assistance to walk' : ''),
        NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500 ? 'Fluid intake ' + f.fluidIntake + ' mL/day' : '',
        f.dietType === 'npo' ? 'Nil by mouth' : '',
        yes(f.abdSurgery) ? 'Recent abdominal surgery' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (c.hasMed('opioid')) rf.push('opioid analgesia');
      if (c.immobile) rf.push('reduced physical activity');
      if (NCP.num(f.fluidIntake) !== null && NCP.num(f.fluidIntake) < 1500) rf.push('low fluid intake');
      if (f.dietType === 'npo') rf.push('nil by mouth');
      if (yes(f.abdSurgery)) rf.push('recent abdominal surgery');
      return { problem: 'Risk for constipation', riskFactors: rf };
    },
    goal: 'Patient will keep his usual bowel pattern, a stool at least every 2-3 days, throughout the admission.',
    outcomes: [
      'Passes a stool at least every 3 days.',
      'Reports no straining or hard stool.',
      'Abdomen stays soft with normal bowel sounds.',
      'States the link between his medicines, his fluid intake and constipation.'
    ],
    interventions: [
      { a: 'Record bowel movements on the chart from admission.',
        r: 'Gives a baseline so a change is noticed on day 2, not day 5.' },
      { a: 'Offer fibre with each meal and fluids with each round.',
        r: 'Prevention is easier than clearing an established impaction.' },
      { a: 'Ask the physician for a prophylactic laxative when opioids are started.',
        r: 'Opioid-induced constipation is expected, not incidental, and is easier prevented.' },
      { a: 'Encourage early mobilisation as tolerated.',
        r: 'Movement is the strongest non-drug stimulus to peristalsis.' },
      { a: 'Teach the patient to go when he feels the urge and not to postpone it.',
        r: 'Repeatedly ignoring the urge reduces the rectal reflex over time.' }
    ],
    evaluation: 'Bowel pattern maintained: a stool every 1-2 days, no straining, abdomen soft.'
  });

  /* ------------------------------------------------------------------ */
  /* 6. Nausea                                                           */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'nausea',
    code: '00134',
    label: 'Nausea',
    type: 'Actual',
    tier: 2,
    weight: 75,
    test: function (f) { return yes(f.nausea); },
    evidence: function (f, c) {
      return [
        'Reported nausea',
        yes(f.vomiting) ? 'Vomiting' + (c.vomitFreq ? ' ' + c.vomitFreq + ' times/day' : '') : '',
        f.vomitChar ? 'Vomitus: ' + f.vomitChar : '',
        f.appetite === 'decreased' ? 'Appetite decreased' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.abdPain)) causes.push('abdominal discomfort');
      if (c.hasMed('opioid')) causes.push('opioid analgesia');
      if (yes(f.infectionSuspected) || (c.temp !== null && c.temp >= 38)) causes.push('infection');
      var aeb = ['reported nausea', 'aversion to food'];
      if (c.vomitFreq) aeb.push('vomiting ' + c.vomitFreq + ' times/day');
      if (f.appetite === 'decreased') aeb.push('reduced appetite');
      return {
        problem: 'Nausea',
        related: causes.length ? NCP.pair(causes) : 'gastrointestinal irritation (cause still to be confirmed)',
        evidenced: aeb
      };
    },
    goal: 'Patient will report nausea at 3/10 or less within 1 hour of the intervention and tolerate oral intake.',
    outcomes: [
      'Nausea score 3/10 or less within 1 hour of the antiemetic.',
      'No vomiting for 8 hours.',
      'Takes at least half of the next meal.',
      'States two measures that relieve his nausea.'
    ],
    interventions: [
      { a: 'Ask the patient to score nausea from 0 to 10 every 4 hours and 30-60 minutes after an antiemetic.',
        r: 'A score makes the response measurable instead of a vague "better".' },
      { a: 'Give the prescribed antiemetic 30-60 minutes before meals.',
        r: 'Peak effect then covers the meal, which is when nausea is worst.' },
      { a: 'Offer small, frequent, bland meals and dry food such as toast or crackers.',
        r: 'An empty stomach and large volumes both worsen nausea.' },
      { a: 'Remove strong odours, fried food and heavy perfumes from the bedside.',
        r: 'Smell is a powerful trigger through the vomiting centre.' },
      { a: 'Give oral care before and after meals.',
        r: 'A clean mouth reduces the taste that sets off retching.' },
      { a: 'Raise the head of the bed 30 degrees and turn the patient onto his side if he vomits.',
        r: 'Protects the airway and prevents aspiration of vomitus.' },
      { a: 'Measure the volume, colour and character of any vomitus and report coffee-ground or blood-stained material at once.',
        r: 'Coffee-ground or fresh blood means upper gastrointestinal bleeding, which changes the plan immediately.' },
      { a: 'Monitor intake, urine output and potassium while vomiting continues.',
        r: 'Vomiting loses water, hydrogen and potassium; prolonged vomiting causes hypokalaemia and metabolic alkalosis.' }
    ],
    evaluation: 'Nausea reduced to 3/10 or less within 1 hour, no further vomiting, next meal at least half eaten.'
  });

  /* ------------------------------------------------------------------ */
  /* 7. Acute pain                                                       */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'acute-pain',
    code: '00132',
    label: 'Acute Pain',
    type: 'Actual',
    tier: 2,
    weight: 85,
    test: function (f, c) {
      if (c.pain >= 4) return true;
      return yes(f.abdPain) && (f.tenderness === 'moderate' || f.tenderness === 'severe');
    },
    evidence: function (f, c) {
      return [
        c.pain ? 'Pain ' + c.pain + '/10' : '',
        yes(f.abdPain) && f.abdPainSite ? 'Site: ' + f.abdPainSite : '',
        f.abdPainChar ? f.abdPainChar + ' pain' : '',
        f.tenderness && f.tenderness !== 'none' ? 'Tenderness ' + f.tenderness : '',
        yes(f.rigidity) ? 'Guarding / rigidity' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.diarrhea) || f.bowelSounds === 'hyperactive') causes.push('increased bowel motility');
      if (yes(f.distension)) causes.push('abdominal distension');
      if (yes(f.abdSurgery)) causes.push('recent abdominal surgery');
      if (yes(f.infectionSuspected) || (c.temp !== null && c.temp >= 38)) causes.push('inflammation');
      var aeb = [];
      if (c.pain) aeb.push('self-reported pain ' + c.pain + '/10');
      if (f.abdPainChar) aeb.push(f.abdPainChar + ' pain');
      if (yes(f.rigidity)) aeb.push('guarding of the abdomen');
      if (f.tenderness && f.tenderness !== 'none') aeb.push(f.tenderness + ' tenderness on palpation');
      return {
        problem: 'Acute pain',
        related: causes.length ? NCP.pair(causes) : 'the underlying abdominal condition',
        evidenced: aeb
      };
    },
    goal: 'Patient will report pain at 3/10 or less within 1 hour of the intervention.',
    outcomes: [
      'Pain score 3/10 or less within 1 hour of analgesia.',
      'No guarding or grimacing during the abdominal assessment within 4 hours.',
      'Sleeps at least 6 uninterrupted hours at night.',
      'Turns, breathes deeply and walks without pain limiting him within 24 hours.'
    ],
    interventions: [
      { a: 'Assess pain every 4 hours and 30-60 minutes after each analgesic: score, site, character, what makes it worse and better.',
        r: 'Pain is what the patient says it is; the description also points to the cause.' },
      { a: 'Give the prescribed analgesic on time and record the effect.',
        r: 'Keeping ahead of the pain needs less drug than chasing it after it peaks.' },
      { a: 'Position for comfort with the knees flexed and support the abdomen when he coughs or moves.',
        r: 'Relaxes the abdominal wall, which lowers the pain of movement and coughing.' },
      { a: 'Teach slow diaphragmatic breathing and distraction.',
        r: 'Reduces muscle tension and the anxiety that amplifies pain.' },
      { a: 'Keep the environment quiet and dim and group nursing care together.',
        r: 'Rest and undisturbed sleep lower the pain experience.' },
      { a: 'Palpate the abdomen gently and once, not repeatedly.',
        r: 'Repeated deep palpation increases pain and can mask the true findings.' }
    ],
    safety: 'Do not apply heat to an acute abdomen with suspected appendicitis, perforation or bleeding, and do not give analgesia before the surgical assessment when the team has asked to wait.',
    evaluation: 'Pain reduced to 3/10 or less within 1 hour, patient moving and breathing more freely, sleeps through the night.'
  });

  /* ------------------------------------------------------------------ */
  /* 8. Imbalanced nutrition: less than body requirements                */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'nutrition-deficit',
    code: '00002',
    label: 'Imbalanced Nutrition: Less Than Body Requirements',
    type: 'Actual',
    tier: 2,
    weight: 70,
    test: function (f, c) {
      if (f.appetite !== 'decreased') return false;
      return (c.weightLoss !== null && c.weightLoss >= 2) || c.vomitFreq >= 2 ||
             (NCP.num(f.diarrheaDays) !== null && NCP.num(f.diarrheaDays) >= 2) ||
             (c.bmi !== null && c.bmi < 18.5);
    },
    evidence: function (f, c) {
      return [
        'Appetite decreased',
        c.weightLoss ? 'Weight loss ' + c.weightLoss + ' kg' + (f.weightLossPeriod ? ' in ' + f.weightLossPeriod : '') : '',
        c.bmi ? 'BMI ' + c.bmi : '',
        c.vomitFreq ? 'Vomiting ' + c.vomitFreq + ' times/day' : '',
        f.dietTolerance === 'poor' ? 'Poor tolerance of meals' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.nausea) || c.vomitFreq) causes.push('nausea and vomiting');
      if (yes(f.diarrhea)) causes.push('reduced absorption from diarrhoea');
      if (yes(f.dysphagia)) causes.push('difficulty swallowing');
      var aeb = [];
      if (c.weightLoss) aeb.push('weight loss of ' + c.weightLoss + ' kg' + (f.weightLossPeriod ? ' in ' + f.weightLossPeriod : ''));
      if (c.bmi !== null && c.bmi < 18.5) aeb.push('BMI ' + c.bmi + ' kg/m2');
      aeb.push('reported anorexia');
      if (f.dietTolerance === 'poor') aeb.push('less than half of meals eaten');
      return {
        problem: 'Imbalanced nutrition: less than body requirements',
        related: causes.length ? NCP.pair(causes) : 'reduced oral intake',
        evidenced: aeb
      };
    },
    goal: 'Patient will keep his weight and eat at least half of each meal within 72 hours.',
    outcomes: [
      'Eats at least 50% of each meal within 72 hours.',
      'Weight loss no more than 0.5 kg during the admission.',
      'Serum albumin and haemoglobin stay within normal limits or move towards them.',
      'Names three high-protein, high-calorie foods he will eat.'
    ],
    interventions: [
      { a: 'Weigh daily on the same scale and record the trend.',
        r: 'A trend over days is more reliable than one reading.' },
      { a: 'Ask the dietitian for a review and a calculated requirement.',
        r: 'Gives an energy and protein target instead of guessing.' },
      { a: 'Offer six small high-protein, high-calorie meals instead of three large ones.',
        r: 'A small portion is easier to finish when appetite is poor.' },
      { a: 'Give oral care before meals and clear the bed table and any unpleasant items.',
        r: 'A clean mouth and a calm tray improve intake.' },
      { a: 'Give the antiemetic 30 minutes before meals and offer the largest meal at the time of day he feels best.',
        r: 'Times intake to the moment nausea is lowest.' },
      { a: 'Record the percentage of each meal eaten and any supplement taken.',
        r: 'Shows whether the plan is working before weight changes.' },
      { a: 'Offer high-energy supplements between meals, not with them.',
        r: 'Between meals they add energy without replacing food.' },
      { a: 'Ask the family to bring food he likes within his diet order.',
        r: 'Familiar food is eaten better than hospital food in a patient with anorexia.' }
    ],
    evaluation: 'Intake improved: at least half of each meal eaten within 72 hours, weight stable, patient able to name suitable high-energy foods.'
  });

  /* ------------------------------------------------------------------ */
  /* 9. Risk for electrolyte imbalance                                   */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-electrolyte',
    code: '00195',
    label: 'Risk for Electrolyte Imbalance',
    type: 'Risk',
    tier: 2,
    weight: 65,
    test: function (f, c) {
      var loss = c.giLoss || c.hasMed('diuretic');
      if (!loss) return false;
      return c.hasMed('diuretic') || (c.potassium !== null && (c.potassium < 3.5 || c.potassium > 5.0)) ||
             (c.sodium !== null && (c.sodium < 135 || c.sodium > 145)) || c.age >= 65;
    },
    evidence: function (f, c) {
      return [
        c.giLossSource,
        c.hasMed('diuretic') ? 'Diuretic therapy' : '',
        c.potassium !== null ? 'Potassium ' + c.potassium + ' mEq/L' : '',
        c.sodium !== null ? 'Sodium ' + c.sodium + ' mEq/L' : '',
        c.age >= 65 ? 'Age ' + c.age + ' years' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (c.giLossSource) rf.push('gastrointestinal loss (' + c.giLossSource + ')');
      if (c.hasMed('diuretic')) rf.push('diuretic therapy');
      if (c.potassium !== null && (c.potassium < 3.5 || c.potassium > 5.0)) rf.push('abnormal serum potassium');
      if (c.sodium !== null && (c.sodium < 135 || c.sodium > 145)) rf.push('abnormal serum sodium');
      if (c.age >= 65) rf.push('age-related reduction in renal reserve');
      return { problem: 'Risk for electrolyte imbalance', riskFactors: rf };
    },
    goal: 'Patient will keep serum potassium and sodium within the normal range throughout the shift.',
    outcomes: [
      'Serum potassium 3.5-5.0 mEq/L and sodium 135-145 mEq/L on the next sample.',
      'No muscle weakness, cramp, palpitations or confusion.',
      'Normal sinus rhythm on the monitor, if monitored.',
      'Intake and output balance recorded every shift.'
    ],
    interventions: [
      { a: 'Send the ordered electrolytes and follow up the result the same shift.',
        r: 'Gastrointestinal loss changes potassium and sodium faster than clinical signs appear.' },
      { a: 'Record intake and output, including every stool and vomit, every shift.',
        r: 'Quantifies the loss driving the imbalance.' },
      { a: 'Watch for muscle weakness, cramp, palpitations, ileus and confusion.',
        r: 'These are the bedside signs of hypokalaemia and hyponatraemia.' },
      { a: 'Give oral rehydration solution and potassium-rich food such as banana and orange if allowed.',
        r: 'Replaces potassium by the safest route when the patient tolerates oral intake.' },
      { a: 'Give prescribed intravenous potassium diluted and at the ordered rate, never as a bolus.',
        r: 'Undiluted or rapid potassium causes arrhythmia and phlebitis.' },
      { a: 'Report a potassium below 3.0 or above 5.5 mEq/L to the physician at once.',
        r: 'These values carry a risk of arrhythmia and need urgent review.' }
    ],
    evaluation: 'Electrolytes within normal range on the next sample, no weakness or palpitations, intake and output balanced.'
  });

  /* ------------------------------------------------------------------ */
  /* 10. Risk for bleeding                                               */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-bleeding',
    code: '00206',
    label: 'Risk for Bleeding',
    type: 'Risk',
    tier: 1,
    weight: 95,
    test: function (f, c) {
      return c.giBleeding || (c.hasMed('anticoagulant') && (yes(f.diarrhea) || yes(f.vomiting)));
    },
    evidence: function (f, c) {
      return [
        yes(f.melena) ? 'Black tarry stool (melaena)' : '',
        yes(f.hematemesis) ? 'Haematemesis' : '',
        yes(f.rectalBleeding) ? 'Fresh rectal bleeding' : '',
        c.hasMed('anticoagulant') ? 'On anticoagulant therapy' : '',
        c.sbp !== null && c.sbp < 90 ? 'Systolic BP ' + c.sbp + ' mmHg' : '',
        c.pulse !== null && c.pulse > 100 ? 'Pulse ' + c.pulse + ' beats/minute' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (yes(f.melena)) rf.push('melaena');
      if (yes(f.hematemesis)) rf.push('haematemesis');
      if (yes(f.rectalBleeding)) rf.push('rectal bleeding');
      if (c.hasMed('anticoagulant')) rf.push('anticoagulant therapy');
      if (yes(f.ulcerHistory)) rf.push('history of peptic ulcer');
      return { problem: 'Risk for bleeding', riskFactors: rf };
    },
    goal: 'Patient will show no further bleeding and remain haemodynamically stable.',
    outcomes: [
      'Pulse and blood pressure stay within the normal range at every check.',
      'No fresh blood in vomit or stool after the intervention.',
      'Haemoglobin stays stable on the repeat sample.',
      'Patient and family report any new bleeding immediately.'
    ],
    interventions: [
      { a: 'Monitor pulse, blood pressure and capillary refill every 1-2 hours while bleeding is suspected.',
        r: 'A rising pulse with falling blood pressure is the first sign of significant blood loss.' },
      { a: 'Inspect every vomit and every stool and record colour, amount and any clot.',
        r: 'The only reliable way to know whether bleeding continues.' },
      { a: 'Keep the patient nil by mouth and prepare for intravenous access and cross-match as ordered.',
        r: 'An endoscopy and possible transfusion need an empty stomach and ready access.' },
      { a: 'Lay the patient flat with the legs raised if blood pressure falls, and call for help.',
        r: 'Improves venous return to the heart while help arrives.' },
      { a: 'Withhold anticoagulants and antiplatelets and tell the physician.',
        r: 'They worsen bleeding and need an urgent decision, not a routine dose.' },
      { a: 'Check haemoglobin, haematocrit and coagulation as ordered.',
        r: 'Shows how much blood has been lost and whether clotting is impaired.' },
      { a: 'Teach the patient to report dizziness, black stool, vomiting blood or coffee-ground material at once.',
        r: 'Recurrent bleeding is caught early by the patient himself.' }
    ],
    safety: 'Bleeding from the gut with a falling blood pressure is an emergency: escalate immediately rather than waiting for the next round.',
    evaluation: 'No further bleeding, pulse and blood pressure stable, haemoglobin unchanged on the repeat sample.'
  });

  /* ------------------------------------------------------------------ */
  /* 11. Hyperthermia                                                    */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'hyperthermia',
    code: '00007',
    label: 'Hyperthermia',
    type: 'Actual',
    tier: 2,
    weight: 80,
    test: function (f, c) { return c.temp !== null && c.temp >= 38.3; },
    evidence: function (f, c) {
      return [
        'Temperature ' + c.temp + ' °C',
        c.pulse !== null && c.pulse > 100 ? 'Pulse ' + c.pulse + ' beats/minute' : '',
        yes(f.chills) ? 'Chills' : '',
        yes(f.infectionSuspected) ? 'Suspected infection' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.infectionSuspected)) causes.push('infection');
      if (yes(f.diarrhea)) causes.push('gastrointestinal infection');
      var aeb = ['temperature ' + c.temp + ' °C', 'warm flushed skin'];
      if (c.pulse !== null && c.pulse > 100) aeb.push('tachycardia ' + c.pulse + ' beats/minute');
      if (yes(f.chills)) aeb.push('chills');
      return {
        problem: 'Hyperthermia',
        related: causes.length ? NCP.pair(causes) : 'an infective or inflammatory process (source to be identified)',
        evidenced: aeb
      };
    },
    goal: 'Patient will return to a normal temperature within 4 hours and stay afebrile.',
    outcomes: [
      'Temperature 37.5 °C or below within 4 hours.',
      'Pulse falls to 60-100 beats/minute.',
      'No chills or shivering, and the patient reports comfort.',
      'Fluid intake maintained at 2,500 mL/day or the ordered volume.'
    ],
    interventions: [
      { a: 'Measure temperature every 4 hours, and every 30-60 minutes after an antipyretic.',
        r: 'Shows whether the fever is responding and catches a rapid rise.' },
      { a: 'Give the prescribed antipyretic and record the response.',
        r: 'Lowers the set point and the discomfort of fever.' },
      { a: 'Apply tepid sponging to the axillae, groin and neck, and stop if the patient shivers.',
        r: 'Shivering raises heat production and defeats the cooling.' },
      { a: 'Increase oral fluids and record intake and output.',
        r: 'Each degree of fever increases insensible loss and the risk of dehydration.' },
      { a: 'Remove excess blankets and change damp clothing and linen.',
        r: 'Trapped heat and wet linen keep the temperature up and the skin at risk.' },
      { a: 'Look for the source: mouth, chest, urine, wounds, intravenous site, stool.',
        r: 'Fever is a sign; treating it without finding the source does not treat the cause.' },
      { a: 'Send cultures and full blood count as ordered before the first antibiotic dose.',
        r: 'Cultures taken after antibiotics are far less likely to grow the organism.' }
    ],
    evaluation: 'Temperature down to 37.5 °C or below within 4 hours, pulse normal, patient comfortable and taking fluids.'
  });

  /* ------------------------------------------------------------------ */
  /* 12. Risk for infection                                              */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-infection',
    code: '00004',
    label: 'Risk for Infection',
    type: 'Risk',
    tier: 2,
    weight: 60,
    test: function (f, c) {
      return (c.temp !== null && c.temp >= 38) || yes(f.ivAccess) || yes(f.infectionSuspected) ||
             yes(f.diarrhea) || f.skinIntegrity === 'broken' || f.skinIntegrity === 'pressure-injury';
    },
    evidence: function (f, c) {
      return [
        c.temp !== null && c.temp >= 38 ? 'Temperature ' + c.temp + ' °C' : '',
        yes(f.ivAccess) ? 'Peripheral cannula in place' : '',
        yes(f.diarrhea) ? 'Liquid stool (skin and hand contamination)' : '',
        f.skinIntegrity === 'broken' ? 'Broken skin' : '',
        f.skinIntegrity === 'pressure-injury' ? 'Pressure injury' : '',
        yes(f.diabetes) ? 'Diabetes mellitus' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (c.temp !== null && c.temp >= 38) rf.push('fever');
      if (yes(f.ivAccess)) rf.push('invasive device (peripheral cannula)');
      if (yes(f.diarrhea)) rf.push('liquid stool and faecal contamination');
      if (f.skinIntegrity === 'broken' || f.skinIntegrity === 'pressure-injury') rf.push('break in the skin barrier');
      if (yes(f.diabetes)) rf.push('diabetes mellitus');
      if (c.age >= 65) rf.push('age ' + c.age + ' years');
      return { problem: 'Risk for infection', riskFactors: rf };
    },
    goal: 'Patient will stay free of new signs of infection during the admission.',
    outcomes: [
      'Temperature below 38 °C at every check.',
      'Cannula site clean, dry and non-tender at every shift check.',
      'No new redness, swelling or discharge at any site.',
      'White cell count within the normal range on the next sample.'
    ],
    interventions: [
      { a: 'Wash hands before and after every contact and follow standard precautions.',
        r: 'Hands are the commonest route of hospital-acquired infection.' },
      { a: 'Inspect the cannula site every shift for redness, swelling, pain or discharge and remove it when no longer needed.',
        r: 'Most hospital bacteraemias start at an intravenous site.' },
      { a: 'Keep the perianal area clean and dry after each stool.',
        r: 'Liquid stool macerates skin and lets gut organisms in.' },
      { a: 'Measure temperature every 4 hours and report a new fever.',
        r: 'Fever is often the first and only early sign.' },
      { a: 'Keep the patient’s own linen, water and utensils separate where precautions are needed.',
        r: 'Prevents cross-contamination with infective diarrhoea.' },
      { a: 'Encourage protein intake, fluids and early mobilisation.',
        r: 'Nutrition and activity support the immune response and healing.' }
    ],
    evaluation: 'No new signs of infection: temperature below 38 °C, cannula site clean, no discharge from any site.'
  });

  /* ------------------------------------------------------------------ */
  /* 13. Impaired skin integrity                                         */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'skin-impaired',
    code: '00046',
    label: 'Impaired Skin Integrity',
    type: 'Actual',
    tier: 2,
    weight: 70,
    test: function (f) {
      return f.perianalSkin === 'excoriated' || f.skinIntegrity === 'broken' || f.skinIntegrity === 'pressure-injury';
    },
    evidence: function (f) {
      return [
        f.perianalSkin === 'excoriated' ? 'Perianal skin excoriated' : '',
        f.skinIntegrity === 'broken' ? 'Broken skin' : '',
        f.skinIntegrity === 'pressure-injury' ? 'Pressure injury present' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.diarrhea)) causes.push('repeated liquid stool');
      if (c.immobile) causes.push('reduced mobility with pressure over bony points');
      if (yes(f.edema)) causes.push('oedema');
      var aeb = [];
      if (f.perianalSkin === 'excoriated') aeb.push('red, excoriated perianal skin');
      if (f.skinIntegrity === 'broken') aeb.push('break in the skin');
      if (f.skinIntegrity === 'pressure-injury') aeb.push('pressure injury over a bony prominence');
      return {
        problem: 'Impaired skin integrity',
        related: causes.length ? NCP.pair(causes) : 'the underlying condition',
        evidenced: aeb
      };
    },
    goal: 'The patient’s skin will heal and stay intact, with no new breakdown, within 72 hours.',
    outcomes: [
      'No increase in the size or redness of the affected area within 48 hours.',
      'Perianal skin clean, dry and intact within 72 hours.',
      'Patient reports no pain or stinging at the site.',
      'Repositioning and hygiene carried out as planned every shift.'
    ],
    interventions: [
      { a: 'Assess the area every shift and describe it: size, colour, edge, moisture, pain.',
        r: 'A written description shows healing or spread objectively.' },
      { a: 'Clean with warm water and a pH-neutral cleanser, pat dry, and apply a barrier cream after each stool.',
        r: 'Removes irritant enzymes and forms a protective layer.' },
      { a: 'Change the pad or linen as soon as it is soiled.',
        r: 'Prolonged moisture macerates skin and deepens the damage.' },
      { a: 'Reposition every 2 hours if the patient cannot move himself, and keep the heels off the mattress.',
        r: 'Pressure over a bony point blocks capillary flow within about 2 hours.' },
      { a: 'Keep the skin folds clean and dry and use a breathable dressing on any broken area.',
        r: 'Moisture in the folds is a common and preventable cause of breakdown.' },
      { a: 'Improve protein and fluid intake.',
        r: 'Skin repair needs protein, vitamin C and zinc.' }
    ],
    evaluation: 'Skin intact and healed: no spread of redness, perianal area clean and dry, no new breakdown.'
  });

  /* ------------------------------------------------------------------ */
  /* 14. Risk for impaired skin integrity / pressure injury              */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-skin',
    code: '00047',
    label: 'Risk for Impaired Skin Integrity',
    type: 'Risk',
    tier: 2,
    weight: 50,
    test: function (f, c) {
      if (f.perianalSkin === 'excoriated' || f.skinIntegrity === 'broken' || f.skinIntegrity === 'pressure-injury') return false;
      return yes(f.diarrhea) || yes(f.incontinence) || c.immobile || yes(f.edema);
    },
    evidence: function (f, c) {
      return [
        yes(f.diarrhea) ? 'Frequent liquid stool' : '',
        yes(f.incontinence) ? 'Faecal incontinence' : '',
        c.bedbound ? 'Bed bound' : (c.assisted ? 'Needs help to move' : ''),
        yes(f.edema) ? 'Oedema' : '',
        f.skinTurgor === 'decreased' ? 'Decreased skin turgor' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (yes(f.diarrhea) || yes(f.incontinence)) rf.push('exposure to stool and moisture');
      if (c.immobile) rf.push('reduced mobility');
      if (yes(f.edema)) rf.push('oedema');
      if (f.skinTurgor === 'decreased') rf.push('dehydration');
      return { problem: 'Risk for impaired skin integrity', riskFactors: rf };
    },
    goal: 'The patient’s skin will stay intact throughout the admission.',
    outcomes: [
      'No redness or breakdown over the sacrum, heels, hips or perianal area.',
      'Skin clean and dry at every check.',
      'Repositioned at least every 2 hours while in bed.',
      'Patient or family can state the hygiene plan.'
    ],
    interventions: [
      { a: 'Inspect the skin at every shift, especially the sacrum, heels, hips, elbows and perianal area.',
        r: 'Early redness is reversible; an open ulcer is not.' },
      { a: 'Reposition every 2 hours and encourage movement he can do himself.',
        r: 'Relieves pressure before capillary flow is cut off.' },
      { a: 'Clean and dry the perianal area after each stool and apply a barrier cream.',
        r: 'Stool enzymes and moisture are the main local risk here.' },
      { a: 'Keep the sheets dry, smooth and free of crumbs and creases.',
        r: 'Shear and friction from a wrinkled sheet damage skin over bony points.' },
      { a: 'Maintain fluids and protein intake.',
        r: 'Hydrated, well-nourished skin tolerates pressure better.' }
    ],
    evaluation: 'Skin intact at every check, no redness over bony points, hygiene carried out after each stool.'
  });

  /* ------------------------------------------------------------------ */
  /* 15. Risk for pressure injury (deep tissue risk)                     */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-pressure-injury',
    code: '00249',
    label: 'Risk for Pressure Injury',
    type: 'Risk',
    tier: 2,
    weight: 58,
    test: function (f, c) {
      if (f.skinIntegrity === 'pressure-injury') return false;
      return c.bedbound && (yes(f.edema) || (c.bmi !== null && c.bmi < 18.5) || c.age >= 65 || yes(f.diabetes));
    },
    evidence: function (f, c) {
      return [
        'Bed bound',
        c.age >= 65 ? 'Age ' + c.age + ' years' : '',
        c.bmi !== null && c.bmi < 18.5 ? 'BMI ' + c.bmi : '',
        yes(f.diabetes) ? 'Diabetes mellitus' : '',
        yes(f.edema) ? 'Oedema' : ''
      ];
    },
    pes: function (f, c) {
      var rf = ['bed rest with pressure over bony prominences'];
      if (c.age >= 65) rf.push('age ' + c.age + ' years');
      if (c.bmi !== null && c.bmi < 18.5) rf.push('low body mass index');
      if (yes(f.diabetes)) rf.push('diabetes mellitus');
      if (yes(f.edema)) rf.push('oedema');
      return { problem: 'Risk for pressure injury', riskFactors: rf };
    },
    goal: 'Patient will stay free of pressure injury for the whole admission.',
    outcomes: [
      'Skin over the sacrum, heels and hips intact at every shift check.',
      'Repositioned every 2 hours, with the schedule recorded.',
      'Pressure-redistributing mattress in use.',
      'Patient or family can state why he must be turned.'
    ],
    interventions: [
      { a: 'Use a pressure-redistributing mattress and keep the head of the bed at 30 degrees or less.',
        r: 'Spreads pressure and reduces shear on the sacrum.' },
      { a: 'Turn and reposition every 2 hours, day and night, and record it.',
        r: 'Pressure must be relieved before it causes ischaemia.' },
      { a: 'Float the heels with a pillow under the calves.',
        r: 'The heel has very little tissue over bone and breaks down first.' },
      { a: 'Keep the skin clean, dry and moisturised, and do not rub reddened areas.',
        r: 'Massage over a red area damages tissue that is already ischaemic.' },
      { a: 'Check nutrition and ask for a dietitian review.',
        r: 'Malnutrition is one of the strongest predictors of pressure injury.' }
    ],
    evaluation: 'No pressure injury developed; turning schedule kept and skin intact at every check.'
  });

  /* ------------------------------------------------------------------ */
  /* 16. Impaired oral mucous membrane integrity                         */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'oral-mucosa',
    code: '',
    label: 'Impaired Oral Mucous Membrane Integrity',
    type: 'Actual',
    tier: 3,
    weight: 45,
    test: function (f, c) {
      return f.mm === 'dry' || f.dietType === 'npo' || yes(f.mouthSores);
    },
    evidence: function (f, c) {
      return [
        f.mm === 'dry' ? 'Dry oral mucous membranes' : '',
        f.dietType === 'npo' ? 'Nil by mouth' : '',
        yes(f.mouthSores) ? 'Sores or coating in the mouth' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (f.dietType === 'npo') causes.push('nil by mouth');
      if (c.dehydrationSigns.length) causes.push('dehydration');
      if (yes(f.vomiting)) causes.push('repeated vomiting');
      var aeb = [];
      if (f.mm === 'dry') aeb.push('dry, coated oral mucosa');
      if (yes(f.mouthSores)) aeb.push('visible sores');
      if (yes(f.thirst)) aeb.push('reported thirst');
      return {
        problem: 'Impaired oral mucous membrane integrity',
        related: causes.length ? NCP.pair(causes) : 'reduced oral intake',
        evidenced: aeb
      };
    },
    goal: 'Patient will have a clean, moist mouth and no new sores within 24 hours.',
    outcomes: [
      'Mucous membranes moist and pink at every check.',
      'No new sores or bleeding gums.',
      'Mouth care done at least four times a day and after vomiting.',
      'Patient reports a comfortable mouth.'
    ],
    interventions: [
      { a: 'Inspect the mouth every shift: lips, tongue, gums, mucosa, any coating or sore.',
        r: 'Oral problems start quietly and are easy to miss.' },
      { a: 'Give mouth care at least four times a day and after each vomit, with a soft brush and water or saline.',
        r: 'Removes debris and acid and keeps the mucosa intact.' },
      { a: 'Apply a lip balm and keep the lips moist.',
        r: 'Cracked lips are the first sign of a dry mouth and a way in for infection.' },
      { a: 'Offer sips of water or ice chips if allowed, or moist swabs if nil by mouth.',
        r: 'Moisture relieves thirst without breaking a nil-by-mouth order.' },
      { a: 'Avoid alcohol-based mouthwash and lemon-glycerine swabs.',
        r: 'Both dry and irritate the mucosa further.' }
    ],
    evaluation: 'Mouth clean and moist, no new sores, patient comfortable.'
  });
})(window.NCP);
