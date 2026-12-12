/* Review route finder. Follows Figure 11.1 of SOP 11 (GMCH-32 IEC SOP Manual v2.0). Plain JavaScript, no libraries. */
(function () {
  'use strict';
  var root = document.getElementById('wizard');
  if (!root) return;

  var A = {};          // answers by step id
  var path = [];       // ids of the steps answered, in order

  var VULN = '<details><summary>Who counts as vulnerable (SOP 15 &sect;2)</summary><ul class="small">' +
    '<li>Members of hierarchical groups: staff and students of medical, nursing and pharmacy institutions, prisoners, armed forces personnel</li>' +
    '<li>Minors and others who cannot personally give consent; fetuses and neonates</li>' +
    '<li>Pregnant and lactating women</li>' +
    '<li>Persons with mental illness, cognitive impairment or disabilities; elderly persons with diminished capacity; persons in institutions</li>' +
    '<li>Patients with incurable diseases or terminal illness; patients in emergency situations</li>' +
    '<li>Unemployed, impoverished, economically and socially disadvantaged persons; tribal and marginalised communities; ethnic minority groups, homeless persons, nomads, refugees</li>' +
    '<li>Persons with stigmatising conditions (for example HIV, sex workers, LGBTQIA+ persons)</li>' +
    '<li>Persons in disasters and humanitarian emergencies</li></ul></details>';

  var RISK = '<details><summary>Risk categories (ICMR 2017, Table 2.1)</summary><ul class="small">' +
    '<li><b>Less than minimal risk:</b> harm is nil or not expected. For example research on anonymous or non-identified data or samples, or data in the public domain.</li>' +
    '<li><b>Minimal risk:</b> harm not greater than that met in routine daily life or routine tests. For example routine questioning or history taking, observation, physical examination, chest X-ray, non-invasive samples such as hair, saliva or urine.</li>' +
    '<li><b>Minor increase over minimal risk (low risk):</b> only a little more than minimal risk. For example routine research on children and adolescents, research on persons who cannot consent, delaying or withholding a proven intervention in a control group, minimally invasive procedures such as drawing a small blood sample.</li>' +
    '<li><b>More than minimal risk (high risk):</b> for example interventional studies of a drug or device, or invasive procedures such as lumbar puncture, lung or liver biopsy, endoscopy, or intravenous sedation for diagnostic procedures.</li></ul></details>';

  var STEPS = {
    who: {
      q: 'Whose project is it?',
      opts: [
        ['faculty', 'A faculty member\'s project', 'Including projects funded by ICMR, DBT, DST, CSIR, industry or others.'],
        ['thesis', 'A postgraduate or super-specialty thesis', 'MD, MS, DM, MCh or a similar thesis or dissertation, submitted through the guide.'],
        ['student', 'Another student project that is not a thesis', 'For example an undergraduate, nursing or short-term studentship project.'],
        ['other', 'Someone else', 'For example a resident\'s project that is not a thesis, a staff member, or an investigator from outside GMCH-32 (who needs a GMCH-32 co-investigator and the Director-Principal\'s administrative approval).']
      ],
      next: function () { return 'sci'; }
    },
    sci: {
      q: 'Has the science of your proposal been reviewed?',
      hint: 'Scientific review comes before ethics review (SOP 10). The Scientific Review Certificate (F-20) is the only format the IEC accepts.',
      opts: function () {
        var o = [['f20', 'Yes, or it will be: I have a Scientific Review Certificate (F-20)',
          A.who === 'thesis' ? 'From your Thesis Review Committee.' : 'From the institutional Research Committee.']];
        if (A.who !== 'thesis') {
          o.push(['agency', 'GMCH-32 is a participating site, another institution is the nodal site, and a funding agency reviewed the science', 'For example ICMR, DBT, DST or CSIR. The sanction letter and the nodal site\'s IEC approval replace F-20.']);
          o.push(['outside', 'GMCH-32 is a participating site in a multicentre study led from outside, with no funding agency review', 'No F-20 is needed: the IEC assesses the science itself. The nodal site\'s IEC approval is still required.']);
        }
        o.push(['none', 'Not yet', 'You can still see the likely route, but get scientific review before you submit.']);
        return o;
      },
      next: function () { return 'cat'; }
    },
    cat: {
      q: 'Q1. What is the regulatory category of your study?',
      hint: 'See SOP 08. The IEC confirms the category at screening, using F-15 for every interventional study.',
      opts: [
        ['A', 'Category A: regulatory clinical trial', 'A new drug or investigational new drug, a BA/BE study, a clinical investigation of a medical device, or any trial whose results are meant for a regulatory submission or for promotion. Needs CDSCO (CLA) permission.'],
        ['B', 'Category B: academic clinical trial (Rule 28)', 'An approved drug used for a new indication, new route, new dose or new dosage form, for academic purposes only. A thesis can be Category B.'],
        ['C', 'Category C: other interventional research', 'Procedures, care strategies, nutritional or behavioural interventions, or approved drugs used within their approved indication, dose, route and dosage form.'],
        ['D', 'Category D: non-interventional research', 'Observational, epidemiological, diagnostic accuracy, record review, qualitative, survey, biobank or genetic studies.'],
        ['help', 'I am not sure', 'Answer three short questions instead.']
      ],
      next: function (v) { return v === 'help' ? 'c1' : afterCat(v); }
    },
    c1: {
      q: 'Does your study give participants a drug, vaccine or other biological product, or test a medical device?',
      opts: [['yes', 'Yes', ''], ['no', 'No', '']],
      next: function (v) { return v === 'yes' ? 'c2' : 'c4'; }
    },
    c2: {
      q: 'Is any of these true?',
      hint: '<ul><li>It is a new drug or an investigational new drug.</li><li>It is a bioavailability or bioequivalence (BA/BE) study.</li><li>It is a clinical investigation of a medical device.</li><li>The results are meant for submission to any regulatory authority, or for promotion.</li></ul>',
      opts: [['yes', 'Yes, at least one', 'Category A'], ['no', 'No, none of these', '']],
      next: function (v) { if (v === 'yes') { A.catFound = 'A'; return afterCat('A'); } return 'c3'; }
    },
    c3: {
      q: 'Is an approved drug used for a new indication, a new route of administration, a new dose or a new dosage form?',
      opts: [['yes', 'Yes', 'Category B, if the trial is for academic purposes only and meets all four conditions of Rule 28(1).'],
             ['no', 'No: every drug is used within its approved indication, dose, route and dosage form', 'Category C']],
      next: function (v) { var c = v === 'yes' ? 'B' : 'C'; A.catFound = c; return afterCat(c); }
    },
    c4: {
      q: 'Do you assign participants to an intervention?',
      hint: 'For example a procedure, a care strategy, or a nutritional or behavioural intervention.',
      opts: [['yes', 'Yes', 'Category C'], ['no', 'No: I only observe, survey, test or review records', 'Category D']],
      next: function (v) { var c = v === 'yes' ? 'C' : 'D'; A.catFound = c; return afterCat(c); }
    },
    exempt: {
      q: 'Q2. Does your study meet ALL of these exemption criteria?',
      hint: '<ul><li>Less than minimal risk.</li><li>No contact with, or intervention on, participants.</li><li>Only anonymised or publicly available data, records or samples, with no linked identifiers.</li></ul><p class="small">Anonymised records of vulnerable groups may be exempted. Any linked identifiers, any contact with participants or any sensitive information rules out exemption (SOP 11 &sect;2).</p>',
      opts: [['yes', 'Yes, all three', ''], ['no', 'No', '']],
      next: function (v) { return v === 'yes' ? '=ex' : 'risk'; }
    },
    risk: {
      q: 'Q3. Is the risk to participants more than minimal?',
      hint: 'This includes a "minor increase over minimal risk".' + RISK,
      opts: [['no', 'No: minimal risk at most', ''], ['yes', 'Yes: minor increase over minimal risk, or higher', ''], ['unsure', 'I am not sure', 'When in doubt, the proposal goes to the full committee.']],
      next: function (v) { return v === 'no' ? 'vuln' : '=fc'; }
    },
    vuln: {
      q: 'Q4. Does your study involve any of the following?',
      hint: '<ul><li>Vulnerable participants, even if the risk is minimal (except through anonymised records)</li><li>A sensitive or stigmatising topic</li><li>Genetic research with identifiable results</li></ul>' + VULN,
      opts: [['yes', 'Yes', ''], ['no', 'No', '']],
      next: function (v) {
        if (v === 'yes') return '=fc';
        if (A.who === 'thesis') return '=ts';
        if (A.who === 'faculty') return '=xp';
        return '=fc';
      }
    }
  };

  function cat() { return A.catFound || (A.cat && A.cat !== 'help' ? A.cat : ''); }
  function afterCat(c) {
    if (c === 'A' || c === 'B') return '=fc';
    if (c === 'C') return 'risk'; // an intervention rules out exemption (SOP 11 §2)
    return 'exempt';
  }
  function opts(step) { return typeof step.opts === 'function' ? step.opts() : step.opts; }

  function renderStep(id) {
    var s = STEPS[id];
    var n = path.length + 1;
    var h = '<div class="progress">Question ' + n + '</div><h2 tabindex="-1">' + s.q + '</h2>';
    if (s.hint) h += '<div class="hint">' + s.hint + '</div>';
    h += '<form id="wz-form"><fieldset><legend class="small">Choose one</legend>';
    opts(s).forEach(function (o, i) {
      var checked = A[id] === o[0] ? ' checked' : '';
      h += '<label class="opt"><input type="radio" name="a" value="' + o[0] + '"' + checked + (i === 0 ? ' required' : '') + '><span>' + o[1] + (o[2] ? '<small class="small">' + o[2] + '</small>' : '') + '</span></label>';
    });
    h += '</fieldset><div class="btn-row wizard-controls">';
    if (path.length) h += '<button type="button" class="btn secondary" id="wz-back">Back</button>';
    h += '<button type="submit" class="btn">Next</button></div></form>';
    root.innerHTML = h;
    root.querySelector('h2').focus();
    root.querySelector('#wz-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var c = root.querySelector('input[name="a"]:checked');
      if (!c) return;
      A[id] = c.value;
      path.push(id);
      go(s.next(c.value));
    });
    var b = root.querySelector('#wz-back');
    if (b) b.addEventListener('click', back);
  }

  function back() {
    var id = path.pop();
    if (id === 'c2' || id === 'c3' || id === 'c4') delete A.catFound;
    renderStep(id);
  }

  function go(next) { if (next.charAt(0) === '=') renderResult(next.slice(1)); else renderStep(next); }

  function labelOf(id) {
    var o = opts(STEPS[id]);
    for (var i = 0; i < o.length; i++) if (o[i][0] === A[id]) return o[i][1];
    return A[id];
  }

  var ROUTES = {
    ex: ['Exemption from review', 'route-ex'],
    ts: ['Thesis Protocol Review Sub-committee', 'route-ts'],
    xp: ['Expedited review', 'route-xp'],
    fc: ['Full committee review', 'route-fc']
  };

  function renderResult(r) {
    var c = cat();
    var why = '';
    if (r === 'fc') {
      if (c === 'A' || c === 'B') why = 'Every clinical trial (Category A or B) goes to the full committee. Decisions on clinical trials are taken only in formal meetings, never by circulation (SOP 11 &sect;3.4).';
      else if (A.risk === 'yes') why = 'Research with a minor increase over minimal risk, or more, goes to the full committee (SOP 11 &sect;2).';
      else if (A.risk === 'unsure') why = 'When in doubt, the proposal goes to the full committee (Figure 11.1). The Member Secretary will decide the route with the Chairperson.';
      else if (A.vuln === 'yes') why = 'Research involving vulnerable participants (even at minimal risk), a sensitive or stigmatising topic, or genetic research with identifiable results goes to the full committee (SOP 11 &sect;2; SOP 15 &sect;3.2).';
      else if (A.who === 'student') why = 'Students are never given expedited review. Student projects that are not theses go to the full committee (SOP 11 &sect;3.3).';
      else why = 'Expedited review is only for faculty projects (SOP 11 &sect;3.3), so this proposal goes to the full committee.';
    }
    var h = '<div class="route-result ' + ROUTES[r][1] + '"><div class="small">Likely route</div><h2 tabindex="-1">' + ROUTES[r][0] + '</h2>';
    if (why) h += '<p>' + why + '</p>';
    h += routeDetail(r) + '</div>';

    if (A.sci === 'none') h += '<div class="warn"><p><strong>Get scientific review first.</strong> ' + (A.who === 'thesis' ? 'Your Thesis Review Committee' : 'The institutional Research Committee') + ' reviews the science, and its Convener issues the Scientific Review Certificate (F-20). A package without it is returned to you and is not placed on the agenda (SOP 09 &sect;5; SOP 10).</p></div>';
    if (A.sci === 'agency') h += '<div class="note"><p>Attach the funding agency\'s sanction letter and the nodal site\'s IEC approval instead of F-20 (SOP 10 &sect;2.1). Use the multicentre items in the checklist builder.</p></div>';
    if (A.sci === 'outside') h += '<div class="note"><p>No F-20 is needed: the IEC assesses the science as part of its own review. Attach the nodal site\'s IEC approval (SOP 10 &sect;2.3; SOP 24).</p></div>';

    h += '<h3>What this means for your study</h3><ul>' + catNotes(c, r) + '</ul>';

    h += '<h3>Your answers</h3><ol class="trail">';
    path.forEach(function (id) { h += '<li>' + STEPS[id].q.replace(/^Q\d\. /, '') + ' <b>' + labelOf(id) + '</b></li>'; });
    if (c === 'C' && path.indexOf('exempt') < 0) h += '<li>Exemption was not offered: a study with an intervention cannot be exempted (SOP 11 &sect;2).</li>';
    h += '</ol>';
    h += '<p class="small">This is a guide only. The Member Secretary decides the route with the Chairperson and records it on F-18. Your request on F-21 is not binding, and any reviewer may refer a proposal to the full committee.</p>';

    var q = 'who=' + encodeURIComponent(A.who) + (c ? '&cat=' + c : '') + (A.sci === 'agency' ? '&mc=site&agency=1' : '') + (A.sci === 'outside' ? '&mc=site' : '') + ((r === 'ex' || r === 'xp' || r === 'ts') ? '&request=1' : '') + (r === 'ex' ? '&noconsent=1' : '') + (A.risk === 'yes' ? '&morerisk=1' : '');
    h += '<div class="btn-row wizard-controls"><a class="btn" href="checklist.html?' + q + '">Build my checklist</a><button type="button" class="btn secondary" id="wz-back">Back</button><button type="button" class="btn secondary" id="wz-restart">Start again</button><button type="button" class="btn secondary" onclick="window.print()">Print</button></div>';
    root.innerHTML = h;
    root.querySelector('h2').focus();
    root.querySelector('#wz-back').addEventListener('click', back);
    root.querySelector('#wz-restart').addEventListener('click', function () { A = {}; path = []; renderStep('who'); });
  }

  function routeDetail(r) {
    var thesis = A.who === 'thesis';
    if (r === 'ex') return '<ul><li>Ask for exemption on <b>F-21</b>, with your justification.</li><li>' + (thesis ? 'The Thesis Protocol Review Sub-committee confirms' : 'The Member Secretary and one member confirm') + ' eligibility on F-21. An exemption letter is issued, and the decision is reported at the next full meeting (SOP 11 &sect;3.2).</li><li>You still submit the package with F-18. A participant information sheet and consent form are not needed for an exempt study.</li></ul>';
    if (r === 'ts') return '<ul><li>Ask for Thesis Sub-committee review on <b>F-21</b>, with your justification.</li><li>The Thesis Protocol Review Sub-committee (at least 7 members, more than half of them non-affiliated) reviews the protocol like any other proposal, using F-22 (SOP 10 &sect;4).</li><li>You receive the decision in writing within 10 working days. It is ratified at the next full IEC meeting.</li></ul>';
    if (r === 'xp') return '<ul><li>Ask for expedited review on <b>F-21</b>, with your justification.</li><li>The Member Secretary (or Alternate) and at least two members, one of them non-affiliated, review within <b>15 working days</b>, using F-22. Any of them may refer the proposal to the full committee (SOP 11 &sect;3.3).</li><li>The decision is communicated, then ratified and minuted at the next full meeting.</li></ul>';
    return '<ul><li>The proposal is reviewed at a quorate IEC meeting; the IEC meets monthly. ' + (thesis ? 'Theses are reviewed by the full IEC, in a dedicated thesis-review meeting where needed. ' : '') + 'Submit at least three weeks before the meeting: see <a href="calendar.html">meeting dates</a>.</li><li>You may be invited to present and answer questions. You then leave before the discussion and decision (SOP 12 &sect;4.3).</li><li>You receive the decision in writing within 10 working days of the meeting (SOP 16).</li></ul>';
  }

  function catNotes(c, r) {
    var n = [];
    var mm = A.risk === 'yes' || A.risk === 'unsure';
    if (c === 'A') {
      n.push('The study cannot start before CDSCO (CLA) permission and CTRI registration (SOP 08 &sect;3.3).');
      n.push('Submit the insurance policy, the indemnity and the sponsor\'s undertaking to provide compensation. The IEC does not approve without them (SOP 22 &sect;3.1).');
      n.push('Complete the Investigator\'s Undertaking (NDCT Rules Third Schedule Table 4) at the end of F-17 Part H.');
      n.push('Serious adverse events: F-38 Part A within 24 hours of occurrence and Part B within 14 days, filed on CDSCO SUGAM and copied to the IEC the same day (SOP 21 &sect;3.1).');
      n.push('Progress reports at least every six months, at the frequency stated in the approval letter (SOP 18).');
    } else if (c === 'B') {
      n.push('All four conditions of Rule 28(1) must be met: academic purpose only; IEC approval; results not submitted to the CLA; not used for promotion. If the IEC has any doubt about the category, it writes to the CLA (F-16), and the trial cannot start until the CLA replies or 30 working days pass (SOP 08 &sect;3.4).');
      n.push('The IEC informs the CLA of every Category B trial it approves (SOP 08 &sect;3.5).');
      n.push('Register with CTRI before the first participant is enrolled (SOP 08 &sect;3.7).');
      n.push('State in F-17 Part E how free medical management and compensation will be provided (SOP 22 &sect;3.2).');
      n.push('Serious adverse events: report to the IEC on F-38 within 24 hours of occurrence, and the analysis within 14 days. SUGAM is not used for Category B (SOP 21 &sect;3.2).');
      n.push('Progress reports at least every six months, at the frequency stated in the approval letter (SOP 18).');
    } else if (c === 'C') {
      n.push('Complete the Regulatory Classification Checklist (F-15), as for every interventional study (SOP 08 &sect;3.1).');
      n.push('Register with CTRI before the first participant is enrolled (SOP 08 &sect;3.7).');
      if (mm) n.push('Above minimal risk: state in F-17 Part E how free medical management and compensation will be provided (SOP 22 &sect;3.2).');
      n.push('Serious adverse events: report to the IEC on F-38 within 24 hours of knowing about the event, and the analysis within 14 days (SOP 21 &sect;3.3).');
      n.push('Progress reports at least once a year' + (mm ? '; every six months for studies above minimal risk' : '') + ' (SOP 18).');
    } else if (c === 'D') {
      if (r !== 'ex') n.push('Serious adverse events, if any: report to the IEC on F-38 within 24 hours of knowing about the event, and the analysis within 14 days (SOP 21 &sect;3.3).');
      if (r !== 'ex') n.push('Progress reports at least once a year' + (mm ? '; every six months for studies above minimal risk' : '') + ' (SOP 18).');
      if (r === 'ex') n.push('Keep the exemption letter with your study records.');
    }
    if (r !== 'ex') n.push('Never start enrolment or data collection before approval: the IEC gives no retrospective approval (SOP 09 &sect;6).');
    return n.map(function (t) { return '<li>' + t + '</li>'; }).join('');
  }

  renderStep('who');
})();
