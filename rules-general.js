/* rules-general.js
   Vital signs, breathing, mobility, sleep, emotional and teaching rules.
   These fire alongside the gastrointestinal rules so a whole picture comes out,
   not only the complaint the patient came in with.
*/
(function (NCP) {
  'use strict';
  var num = NCP.num, yes = NCP.yes, sentence = NCP.sentence;

  /* ------------------------------------------------------------------ */
  /* 1. Impaired gas exchange                                            */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'gas-exchange',
    code: '00030',
    label: 'Impaired Gas Exchange',
    type: 'Actual',
    tier: 1,
    weight: 99,
    test: function (f, c) { return c.spo2 !== null && c.spo2 < 92; },
    evidence: function (f, c) {
      return [
        'SpO2 ' + c.spo2 + '%',
        c.rr !== null ? 'Respiratory rate ' + c.rr + '/minute' : '',
        yes(f.dyspnea) ? 'Reported breathlessness' : '',
        f.consciousness === 'confused' ? 'Confusion' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.dyspnea)) causes.push('reduced alveolar ventilation');
      if (c.immobile) causes.push('reduced mobility with shallow breathing');
      var aeb = ['oxygen saturation ' + c.spo2 + '%'];
      if (c.rr !== null && c.rr > 24) aeb.push('tachypnoea ' + c.rr + '/minute');
      if (yes(f.dyspnea)) aeb.push('reported breathlessness');
      if (f.consciousness === 'confused') aeb.push('confusion');
      return {
        problem: 'Impaired gas exchange',
        related: causes.length ? NCP.pair(causes) : 'the underlying respiratory or circulatory problem',
        evidenced: aeb
      };
    },
    goal: 'Patient will keep oxygen saturation at 94% or above and breathe without distress.',
    outcomes: [
      'SpO2 94% or above on the ordered oxygen within 30 minutes.',
      'Respiratory rate 12-20 per minute.',
      'No cyanosis, and the patient speaks in full sentences.',
      'Patient states how to call for help and to report worsening breathlessness.'
    ],
    interventions: [
      { a: 'Measure SpO2 and respiratory rate every 1-2 hours until stable, then every 4 hours.',
        r: 'Desaturation comes before visible distress.' },
      { a: 'Give oxygen at the prescribed flow and keep the interface on the face.',
        r: 'The prescribed flow is the dose; a dislodged cannula is an untreated patient.' },
      { a: 'Raise the head of the bed to 30-45 degrees.',
        r: 'Improves diaphragmatic excursion and ventilation.' },
      { a: 'Teach pursed-lip breathing and deep breathing every hour while awake.',
        r: 'Prevents alveolar collapse, especially in a patient lying flat.' },
      { a: 'Reposition every 2 hours and encourage sitting out if tolerated.',
        r: 'Ventilation improves in the upper lobes when the patient is upright.' },
      { a: 'Recheck after any change and escalate a saturation below 90% at once.',
        r: 'A saturation below 90% on oxygen is a medical emergency.' }
    ],
    evaluation: 'Saturation 94% or above on the ordered oxygen, respiratory rate 12-20, no cyanosis, patient speaking comfortably.'
  });

  /* ------------------------------------------------------------------ */
  /* 2. Ineffective breathing pattern                                    */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'breathing-pattern',
    code: '00032',
    label: 'Ineffective Breathing Pattern',
    type: 'Actual',
    tier: 1,
    weight: 96,
    test: function (f, c) {
      if (c.spo2 !== null && c.spo2 < 92) return false; // gas exchange covers that
      return (c.rr !== null && (c.rr > 24 || c.rr < 12)) || yes(f.dyspnea);
    },
    evidence: function (f, c) {
      return [
        c.rr !== null ? 'Respiratory rate ' + c.rr + '/minute' : '',
        yes(f.dyspnea) ? 'Reported breathlessness' : '',
        yes(f.abdPain) ? 'Abdominal pain limiting deep breathing' : '',
        yes(f.distension) ? 'Abdominal distension limiting diaphragm movement' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.abdPain)) causes.push('pain on deep breathing');
      if (yes(f.distension)) causes.push('abdominal distension limiting diaphragmatic movement');
      if (c.immobile) causes.push('immobility');
      var aeb = [];
      if (c.rr !== null) aeb.push('respiratory rate ' + c.rr + '/minute');
      if (yes(f.dyspnea)) aeb.push('dyspnoea');
      if (yes(f.abdPain)) aeb.push('shallow breathing to avoid pain');
      return {
        problem: 'Ineffective breathing pattern',
        related: causes.length ? NCP.pair(causes) : 'the underlying condition',
        evidenced: aeb
      };
    },
    goal: 'Patient will breathe at 12-20 per minute with normal depth within 2 hours.',
    outcomes: [
      'Respiratory rate 12-20 per minute within 2 hours.',
      'Breaths deep enough to hear air entry at both bases.',
      'Patient splints the abdomen and can take a deep breath with pain 3/10 or less.',
      'No use of accessory muscles.'
    ],
    interventions: [
      { a: 'Count the respiratory rate for a full minute and note depth, rhythm and effort.',
        r: 'A rate counted for 15 seconds misses irregular patterns.' },
      { a: 'Give analgesia before breathing exercises when pain limits depth.',
        r: 'A patient in pain will not breathe deeply, which leads to atelectasis.' },
      { a: 'Teach splinting the abdomen with a pillow when coughing or deep breathing.',
        r: 'Reduces pain and makes the exercise possible.' },
      { a: 'Sit the patient upright and encourage deep breathing and coughing every hour.',
        r: 'Upright posture and deep breaths reopen collapsed alveoli.' },
      { a: 'Reassess the rate and depth after each intervention and record it.',
        r: 'Shows whether the pattern is improving or the patient is tiring.' }
    ],
    evaluation: 'Respiratory rate 12-20 per minute, good air entry at both bases, patient breathing without accessory muscle use.'
  });

  /* ------------------------------------------------------------------ */
  /* 3. Risk for aspiration                                              */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-aspiration',
    code: '00039',
    label: 'Risk for Aspiration',
    type: 'Risk',
    tier: 1,
    weight: 92,
    test: function (f, c) {
      return (yes(f.vomiting) && (f.consciousness === 'drowsy' || f.consciousness === 'confused')) ||
             yes(f.dysphagia) || yes(f.ngTube);
    },
    evidence: function (f, c) {
      return [
        yes(f.vomiting) && (f.consciousness === 'drowsy' || f.consciousness === 'confused') ? 'Vomiting with reduced consciousness (' + f.consciousness + ')' : '',
        yes(f.dysphagia) ? 'Difficulty swallowing' : '',
        yes(f.ngTube) ? 'Nasogastric tube in place' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (yes(f.vomiting)) rf.push('vomiting');
      if (f.consciousness === 'drowsy' || f.consciousness === 'confused') rf.push('reduced level of consciousness');
      if (yes(f.dysphagia)) rf.push('impaired swallowing');
      if (yes(f.ngTube)) rf.push('nasogastric tube');
      return { problem: 'Risk for aspiration', riskFactors: rf };
    },
    goal: 'Patient will take oral intake without coughing, choking or aspiration during the admission.',
    outcomes: [
      'No coughing, choking or wet voice during or after eating.',
      'Head of bed at 30-45 degrees during and for 30 minutes after intake.',
      'No new fever or chest signs suggesting aspiration.',
      'Patient and family state the feeding position and the signs to report.'
    ],
    interventions: [
      { a: 'Keep the head of the bed at 30-45 degrees during feeds and for 30 minutes afterwards.',
        r: 'Gravity keeps stomach contents below the pharynx.' },
      { a: 'Turn the patient onto his side if he vomits and clear the mouth.',
        r: 'Protects the airway when the gag reflex is reduced.' },
      { a: 'Check swallowing before the first mouthful: voice quality, cough, pocketing.',
        r: 'Silent aspiration is common and is only caught by observation.' },
      { a: 'Give small mouthfuls, allow time and stop if the voice sounds wet.',
        r: 'Smaller boluses are easier to clear from the airway.' },
      { a: 'Check nasogastric tube position before each feed or medicine.',
        r: 'A displaced tube delivers feed into the airway or oesophagus.' },
      { a: 'Suction and an emesis basin within reach for a drowsy patient.',
        r: 'Vomitus has to be cleared immediately, not looked for.' }
    ],
    safety: 'Do not give anything by mouth to a drowsy or confused patient who is vomiting until the team reassesses swallowing.',
    evaluation: 'No episode of aspiration: no coughing or choking with intake, chest clear, position maintained.'
  });

  /* ------------------------------------------------------------------ */
  /* 4. Impaired swallowing                                              */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'swallowing',
    code: '00103',
    label: 'Impaired Swallowing',
    type: 'Actual',
    tier: 1,
    weight: 90,
    test: function (f) { return yes(f.dysphagia); },
    evidence: function (f) { return ['Reported difficulty swallowing', yes(f.vomiting) ? 'Vomiting' : '']; },
    pes: function (f, c) {
      var aeb = ['reported difficulty in swallowing', 'avoids solid food'];
      if (yes(f.nausea)) aeb.push('nausea');
      return { problem: 'Impaired swallowing', related: 'an oesophageal or neurological cause (to be confirmed by the team)', evidenced: aeb };
    },
    goal: 'Patient will swallow safely and take adequate oral intake within 48 hours.',
    outcomes: [
      'Takes soft or semi-solid diet without coughing or choking.',
      'No drooling, pocketing or wet voice after eating.',
      'Intake of at least half of each meal.',
      'Weight stable.'
    ],
    interventions: [
      { a: 'Ask the speech therapist or the team for a swallowing assessment before the next meal.',
        r: 'A bedside assessment decides the safe texture and the safe position.' },
      { a: 'Sit upright at 90 degrees for every meal and stay upright 30 minutes after.',
        r: 'Gravity helps the bolus pass and reduces aspiration.' },
      { a: 'Offer soft, moist, semi-solid food and thickened fluids as advised.',
        r: 'Textures that hold together are easier to control in the mouth.' },
      { a: 'Give small mouthfuls, one at a time, with no talking while eating.',
        r: 'Talking opens the airway while the bolus is in the pharynx.' },
      { a: 'Check the mouth after the meal for pocketed food.',
        r: 'Pocketed food is aspirated later, when the patient lies back.' },
      { a: 'Record intake at every meal and weigh twice a week.',
        r: 'Poor intake with dysphagia leads to malnutrition quickly.' }
    ],
    evaluation: 'Swallowing safe on the advised texture, no coughing or pocketing, intake at least half of each meal.'
  });

  /* ------------------------------------------------------------------ */
  /* 5. Risk for falls                                                   */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-falls',
    code: '00155',
    label: 'Risk for Falls',
    type: 'Risk',
    tier: 2,
    weight: 66,
    test: function (f, c) {
      var factors = 0;
      if (yes(f.fallsHistory)) factors += 2;
      if (f.gait === 'unsteady') factors++;
      if (yes(f.dizziness)) factors++;
      if (c.age >= 65) factors++;
      if (yes(f.ivAccess)) factors++;
      if (yes(f.diarrhea) && yes(f.urgency)) factors++;
      if (c.hasMed('sedative')) factors++;
      return factors >= 2;
    },
    evidence: function (f, c) {
      return [
        yes(f.fallsHistory) ? 'Fell before this admission' : '',
        f.gait === 'unsteady' ? 'Unsteady gait' : '',
        yes(f.dizziness) ? 'Dizziness on standing' : '',
        c.age >= 65 ? 'Age ' + c.age + ' years' : '',
        yes(f.ivAccess) ? 'Cannula and drip stand' : '',
        yes(f.diarrhea) && yes(f.urgency) ? 'Urgency to defaecate' : '',
        c.hasMed('sedative') ? 'Sedative medication' : ''
      ];
    },
    pes: function (f, c) {
      var rf = [];
      if (yes(f.fallsHistory)) rf.push('previous fall');
      if (f.gait === 'unsteady') rf.push('unsteady gait');
      if (yes(f.dizziness)) rf.push('dizziness on standing');
      if (c.age >= 65) rf.push('age ' + c.age + ' years');
      if (yes(f.ivAccess)) rf.push('intravenous line and drip stand');
      if (yes(f.diarrhea) && yes(f.urgency)) rf.push('urgency to reach the toilet');
      return { problem: 'Risk for falls', riskFactors: rf };
    },
    goal: 'Patient will stay free of falls for the whole admission.',
    outcomes: [
      'No fall during the admission.',
      'Call bell within reach and the patient uses it every time.',
      'Bed at the lowest height, brakes on, side rails as ordered.',
      'Patient walks to the toilet with help, not alone.'
    ],
    interventions: [
      { a: 'Put the call bell, water and personal items within reach and show him how to use the bell.',
        r: 'Most falls happen when a patient reaches for something or tries to walk alone.' },
      { a: 'Keep the bed low with the brakes on and the area free of clutter and spills.',
        r: 'Removes the trip hazards he would meet on the way to the toilet.' },
      { a: 'Walk with him to the toilet, especially with diarrhoea and urgency.',
        r: 'Urgency removes the time to call for help.' },
      { a: 'Raise the head of the bed slowly and let him sit on the edge before standing.',
        r: 'Prevents the drop in blood pressure that causes dizziness.' },
      { a: 'Put a non-slip mat in the bathroom and keep the floor dry.',
        r: 'Bathrooms are the commonest place for an inpatient fall.' },
      { a: 'Tell the patient and family why he must call before getting up.',
        r: 'A patient who understands the reason cooperates.' }
    ],
    safety: 'Do not use side rails as a restraint, and never leave a patient with urgency alone on the toilet.',
    evaluation: 'No fall during the admission, call bell used every time, patient walking with assistance.'
  });

  /* ------------------------------------------------------------------ */
  /* 6. Activity intolerance                                             */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'activity-intolerance',
    code: '00092',
    label: 'Activity Intolerance',
    type: 'Actual',
    tier: 2,
    weight: 60,
    test: function (f, c) {
      if (c.bedbound) return true;
      return yes(f.weakness) && (yes(f.dizziness) || f.fatigue === 'moderate' || f.fatigue === 'severe' || c.assisted);
    },
    evidence: function (f, c) {
      return [
        c.bedbound ? 'Bed bound' : (c.assisted ? 'Needs help to walk' : ''),
        yes(f.weakness) ? 'Reports weakness' : '',
        f.fatigue ? 'Fatigue ' + f.fatigue : '',
        yes(f.dizziness) ? 'Dizziness on standing' : '',
        c.pulse !== null && c.pulse > 100 ? 'Pulse ' + c.pulse + ' beats/minute' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (c.giLoss) causes.push('ongoing gastrointestinal loss');
      if (yes(f.nausea) || f.appetite === 'decreased') causes.push('reduced intake');
      if (c.immobile) causes.push('bed rest');
      var aeb = [];
      if (yes(f.weakness)) aeb.push('reported weakness');
      if (f.fatigue) aeb.push('fatigue ' + f.fatigue);
      if (yes(f.dizziness)) aeb.push('dizziness on standing');
      if (c.pulse !== null && c.pulse > 100) aeb.push('tachycardia on minimal activity');
      return {
        problem: 'Activity intolerance',
        related: causes.length ? NCP.pair(causes) : 'the underlying condition',
        evidenced: aeb
      };
    },
    goal: 'Patient will walk to the toilet with one person assisting within 48 hours without distress.',
    outcomes: [
      'Sits on the edge of the bed and stands with help within 24 hours.',
      'Walks to the toilet with one assistant within 48 hours.',
      'Pulse rises by no more than 20 beats/minute with activity and settles within 3 minutes.',
      'No dizziness or breathlessness during the transfer.'
    ],
    interventions: [
      { a: 'Assess pulse, blood pressure and symptoms before, during and after activity.',
        r: 'Shows how much activity the heart tolerates and catches orthostatic change.' },
      { a: 'Plan activity in short sessions with rest in between.',
        r: 'Energy is limited; spacing the effort lets him do more in the day.' },
      { a: 'Raise the head of the bed gradually and dangle the legs before standing.',
        r: 'Allows the circulation to adjust and prevents a fall.' },
      { a: 'Help him sit out for meals, then walk a little further each day.',
        r: 'Graded activity prevents deconditioning from bed rest.' },
      { a: 'Keep the call bell in reach and answer it promptly.',
        r: 'A patient who waits for help will try to do it alone.' },
      { a: 'Correct dehydration and anaemia with the team.',
        r: 'Both limit oxygen delivery and make activity intolerable.' }
    ],
    evaluation: 'Patient sitting out and walking to the toilet with one assistant, pulse settling after activity, no dizziness.'
  });

  /* ------------------------------------------------------------------ */
  /* 7. Fatigue                                                          */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'fatigue',
    code: '00093',
    label: 'Fatigue',
    type: 'Actual',
    tier: 3,
    weight: 42,
    test: function (f) { return f.fatigue === 'moderate' || f.fatigue === 'severe'; },
    evidence: function (f) {
      return ['Fatigue ' + f.fatigue, yes(f.weakness) ? 'Weakness' : '', f.sleepDisturbed === 'yes' ? 'Sleep disturbed' : ''];
    },
    pes: function (f, c) {
      var aeb = ['reported fatigue rated ' + f.fatigue];
      if (yes(f.weakness)) aeb.push('generalised weakness');
      if (f.sleepDisturbed === 'yes') aeb.push('disturbed sleep');
      return { problem: 'Fatigue', related: 'the underlying illness and reduced intake', evidenced: aeb };
    },
    goal: 'Patient will report fatigue at mild or less within 48 hours.',
    outcomes: [
      'Rates fatigue mild or less within 48 hours.',
      'Sleeps at least 6 hours at night with one rest in the afternoon.',
      'Completes his own hygiene with rest breaks.',
      'Takes adequate fluid and food.'
    ],
    interventions: [
      { a: 'Ask him to rate fatigue 0-10 each shift and group care to allow rest.',
        r: 'Uninterrupted rest restores energy better than several short naps.' },
      { a: 'Plan the day with him: activity in the morning, rest before visitors.',
        r: 'Gives him control over his limited energy.' },
      { a: 'Correct dehydration, anaemia and poor intake with the team.',
        r: 'Fatigue often has a treatable physical cause.' },
      { a: 'Encourage a short walk and discourage long bed rest in the day.',
        r: 'Complete bed rest increases fatigue rather than relieving it.' }
    ],
    evaluation: 'Fatigue reported as mild, sleeping at night, managing hygiene with rest breaks.'
  });

  /* ------------------------------------------------------------------ */
  /* 8. Insomnia                                                         */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'insomnia',
    code: '00095',
    label: 'Insomnia',
    type: 'Actual',
    tier: 3,
    weight: 38,
    test: function (f, c) {
      if (f.sleepDisturbed === 'yes') return true;
      return c.sleepHours !== null && c.sleepHours < 5;
    },
    evidence: function (f, c) {
      return [
        c.sleepHours !== null ? 'Sleeps ' + c.sleepHours + ' hours/night' : '',
        f.sleepDisturbed === 'yes' ? 'Reports disturbed sleep' : '',
        yes(f.nausea) ? 'Nausea at night' : '',
        c.pain >= 4 ? 'Pain ' + c.pain + '/10' : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (c.pain >= 4) causes.push('pain');
      if (yes(f.nausea) || yes(f.diarrhea)) causes.push('night-time gastrointestinal symptoms');
      if (yes(f.anxiety) || f.anxiety === 'moderate' || f.anxiety === 'severe') causes.push('anxiety');
      var aeb = [];
      if (c.sleepHours !== null) aeb.push('sleeps about ' + c.sleepHours + ' hours a night');
      aeb.push('reported difficulty staying asleep');
      if (yes(f.fatigue)) aeb.push('daytime fatigue');
      return {
        problem: 'Insomnia',
        related: causes.length ? NCP.pair(causes) : 'the hospital environment',
        evidenced: aeb
      };
    },
    goal: 'Patient will sleep at least 6 uninterrupted hours at night within 48 hours.',
    outcomes: [
      'Sleeps at least 6 hours at night.',
      'Falls asleep within 30 minutes of settling.',
      'Reports feeling rested in the morning.',
      'Daytime fatigue reduces to mild.'
    ],
    interventions: [
      { a: 'Group night checks so he is disturbed as little as possible, and dim the lights.',
        r: 'Frequent interruption is the main cause of poor sleep in hospital.' },
      { a: 'Give analgesia and the evening medicines before he settles.',
        r: 'Pain and nausea that wake him are easier prevented than treated at 2 a.m.' },
      { a: 'Keep the room quiet, the bed comfortable and the call bell in reach.',
        r: 'A patient who is afraid of not being heard does not sleep deeply.' },
      { a: 'Avoid caffeine in the evening and encourage a light walk before bed.',
        r: 'Both improve sleep onset.' },
      { a: 'Talk through his worries before the night, and refer on if anxiety is severe.',
        r: 'Unspoken worry keeps patients awake more than noise does.' }
    ],
    evaluation: 'Sleeping at least 6 hours, waking rested, fewer night disturbances.'
  });

  /* ------------------------------------------------------------------ */
  /* 9. Anxiety                                                          */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'anxiety',
    code: '00146',
    label: 'Anxiety',
    type: 'Actual',
    tier: 3,
    weight: 50,
    test: function (f) {
      return f.anxiety === 'moderate' || f.anxiety === 'severe' || yes(f.worried);
    },
    evidence: function (f) {
      return [
        f.anxiety ? 'Anxiety ' + f.anxiety : '',
        yes(f.worried) ? 'Expressed worry about the illness or tests' : '',
        NCP.text(f.concerns) ? 'Stated concern: ' + f.concerns : ''
      ];
    },
    pes: function (f, c) {
      var causes = [];
      if (yes(f.worried)) causes.push('uncertainty about the diagnosis and the tests');
      if (c.pain >= 4) causes.push('unrelieved pain');
      var aeb = [];
      if (f.anxiety) aeb.push('anxiety rated ' + f.anxiety);
      if (NCP.text(f.concerns)) aeb.push('expressed concern about ' + f.concerns);
      return {
        problem: 'Anxiety',
        related: causes.length ? NCP.pair(causes) : 'the hospital admission',
        evidenced: aeb
      };
    },
    goal: 'Patient will report anxiety at mild or less within 24 hours.',
    outcomes: [
      'Rates anxiety mild or less within 24 hours.',
      'Asks questions about his care and states the plan in his own words.',
      'Pulse and respiratory rate settle within the normal range at rest.',
      'Sleeps at least 6 hours.'
    ],
    interventions: [
      { a: 'Sit with him, ask what worries him most and listen without interrupting.',
        r: 'Naming the fear is the first step to reducing it.' },
      { a: 'Explain every test and procedure before it happens, in simple language.',
        r: 'Unpredictability drives anxiety more than the procedure itself.' },
      { a: 'Keep him informed of results and the plan as soon as they are known.',
        r: 'Silence is filled with worst-case thinking.' },
      { a: 'Teach slow breathing, 4 seconds in and 6 out, for 5 minutes.',
        r: 'Slows the heart rate through the vagal response.' },
      { a: 'Involve the family he chooses and allow them to stay at set times.',
        r: 'Familiar support lowers anxiety.' },
      { a: 'Ask the physician about a social worker or psychologist referral if anxiety is severe.',
        r: 'Severe anxiety needs more than reassurance.' }
    ],
    evaluation: 'Anxiety mild or less, patient asking questions and stating the plan, sleeping better.'
  });

  /* ------------------------------------------------------------------ */
  /* 10. Deficient knowledge                                             */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'knowledge',
    code: '00126',
    label: 'Deficient Knowledge',
    type: 'Actual',
    tier: 3,
    weight: 35,
    test: function (f, c) { return c.needs.length > 0; },
    evidence: function (f, c) {
      var map = { diet: 'Wants to know about diet', medication: 'Wants to know about medicines', disease: 'Wants to know about the condition', followup: 'Wants to know about follow-up' };
      return c.needs.map(function (n) { return map[n] || n; });
    },
    pes: function (f, c) {
      var map = { diet: 'diet', medication: 'medicines', disease: 'the condition', followup: 'follow-up' };
      var topics = c.needs.map(function (n) { return map[n] || n; });
      return {
        problem: 'Deficient knowledge',
        related: 'no previous teaching about ' + topics.join(', '),
        evidenced: ['asks questions about ' + topics.join(' and '), 'has not yet stated a plan for home care']
      };
    },
    goal: 'Patient will explain his condition, medicines and diet in his own words before discharge.',
    outcomes: [
      'States his diagnosis and the plan in his own words.',
      'Names each medicine, its purpose, dose and one side effect.',
      'Describes the diet and fluid plan he will follow at home.',
      'States the warning signs that mean he must return.'
    ],
    interventions: [
      { a: 'Ask what he already knows before teaching, and build on it.',
        r: 'Teaching that repeats what he knows is ignored.' },
      { a: 'Teach in short sessions of 10-15 minutes, one topic at a time, with written notes.',
        r: 'Patients remember little of a long session, especially when unwell.' },
      { a: 'Use teach-back: ask him to explain the plan back to you.',
        r: 'Only teach-back shows whether the teaching worked.' },
      { a: 'Involve the family member who will help him at home.',
        r: 'Support at home decides whether the plan is followed.' },
      { a: 'Write down the warning signs: fever, blood in stool or vomit, no stool for 3 days, dizziness, unable to drink.',
        r: 'A written list is taken home; a spoken one is forgotten.' },
      { a: 'Arrange the follow-up appointment and give him the date in writing.',
        r: 'A clear follow-up reduces readmission.' }
    ],
    evaluation: 'Patient explains his condition, medicines and diet correctly on teach-back and has the warning signs in writing.'
  });

  /* ------------------------------------------------------------------ */
  /* 11. Impaired comfort                                                */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'comfort',
    code: '00214',
    label: 'Impaired Comfort',
    type: 'Actual',
    tier: 3,
    weight: 30,
    test: function (f, c) {
      var count = 0;
      if (c.pain >= 3) count++;
      if (yes(f.nausea)) count++;
      if (f.sleepDisturbed === 'yes') count++;
      if (yes(f.thirst)) count++;
      return count >= 3;
    },
    evidence: function (f, c) {
      return [
        c.pain >= 3 ? 'Pain ' + c.pain + '/10' : '',
        yes(f.nausea) ? 'Nausea' : '',
        f.sleepDisturbed === 'yes' ? 'Disturbed sleep' : '',
        yes(f.thirst) ? 'Thirst' : ''
      ];
    },
    pes: function (f, c) {
      var aeb = [];
      if (c.pain >= 3) aeb.push('pain ' + c.pain + '/10');
      if (yes(f.nausea)) aeb.push('nausea');
      if (f.sleepDisturbed === 'yes') aeb.push('disturbed sleep');
      if (yes(f.thirst)) aeb.push('thirst');
      return { problem: 'Impaired comfort', related: 'the combined symptoms of the current illness', evidenced: aeb };
    },
    goal: 'Patient will report comfort at 3/10 or better within 24 hours.',
    outcomes: [
      'Reports overall comfort 3/10 or better.',
      'Pain, nausea and thirst each controlled.',
      'Sleeps at least 6 hours.',
      'States two comfort measures he can use himself.'
    ],
    interventions: [
      { a: 'Ask which symptom bothers him most and treat that one first.',
        r: 'Comfort is subjective; the patient sets the order.' },
      { a: 'Time analgesia, antiemetic and mouth care so the relief overlaps.',
        r: 'Overlapping relief gives him a real rest period.' },
      { a: 'Keep the linen clean and dry, the room at a comfortable temperature and the noise low.',
        r: 'Physical environment is part of comfort and is within nursing control.' },
      { a: 'Offer a warm drink, oral care and a change of position.',
        r: 'Simple measures that need no order and work quickly.' }
    ],
    evaluation: 'Comfort improved: symptoms controlled, patient resting and able to name what helps.'
  });

  /* ------------------------------------------------------------------ */
  /* 12. Risk for unstable blood glucose                                 */
  /* ------------------------------------------------------------------ */
  NCP.rule({
    id: 'risk-glucose',
    code: '00179',
    label: 'Risk for Unstable Blood Glucose Level',
    type: 'Risk',
    tier: 2,
    weight: 68,
    test: function (f, c) {
      return yes(f.diabetes) && (c.giLoss || f.dietType === 'npo' || f.appetite === 'decreased');
    },
    evidence: function (f, c) {
      return [
        'Diabetes mellitus',
        c.giLossSource,
        f.dietType === 'npo' ? 'Nil by mouth' : '',
        f.appetite === 'decreased' ? 'Appetite decreased' : ''
      ];
    },
    pes: function (f, c) {
      var rf = ['diabetes mellitus'];
      if (c.giLossSource) rf.push('reduced and irregular food absorption (' + c.giLossSource + ')');
      if (f.dietType === 'npo') rf.push('nil by mouth');
      if (f.appetite === 'decreased') rf.push('reduced oral intake');
      return { problem: 'Risk for unstable blood glucose level', riskFactors: rf };
    },
    goal: 'Patient will keep his blood glucose within the range set by the team during the admission.',
    outcomes: [
      'Capillary glucose within the agreed range at every check.',
      'No hypoglycaemia below 70 mg/dL.',
      'Patient states the signs of hypoglycaemia and what to do.',
      'Insulin or oral therapy adjusted with the team when intake changes.'
    ],
    interventions: [
      { a: 'Check capillary glucose as ordered, and always before meals and when symptomatic.',
        r: 'Intake is irregular here, so the usual pattern cannot be assumed.' },
      { a: 'Tell the physician early when intake drops or the patient is nil by mouth.',
        r: 'The insulin or sulfonylurea dose may need to change the same day.' },
      { a: 'Treat hypoglycaemia with 15 g of fast-acting carbohydrate and recheck in 15 minutes.',
        r: 'The 15-15 rule corrects low glucose without overshooting.' },
      { a: 'Keep glucose gel or tablets at the bedside.',
        r: 'Hypoglycaemia is time-critical and the patient may not be able to ask.' },
      { a: 'Teach the signs: sweating, tremor, hunger, confusion, palpitations.',
        r: 'Early recognition prevents a severe episode.' }
    ],
    evaluation: 'Glucose within the agreed range at every check, no hypoglycaemia, patient able to state the warning signs.'
  });
})(window.NCP);
