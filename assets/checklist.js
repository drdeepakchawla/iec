/* Checklist builder. Items and numbering follow F-18 (Submission Checklist) and SOP 09 Section 3.2 of the GMCH-32 IEC SOP Manual v2.0. */
(function () {
  'use strict';
  var form = document.getElementById('cl-form');
  var out = document.getElementById('cl-out');
  if (!form || !out) return;

  var FILES = {
    'T-01': 'T-01_Covering_letter_forwarded_by_HOD.docx',
    'T-02': 'T-02_Ethical_justification_statement.docx',
    'T-03': 'T-03_Investigator_CV.docx',
    'T-04': 'T-04_PIS_thesis_version.docx',
    'T-05': 'T-05_ICF_parent_or_LAR_version.docx',
    'T-06': 'T-06_Assent_form_ages_7_to_11.docx',
    'T-07': 'T-07_Assent_form_ages_12_to_17.docx',
    'T-08': 'T-08_Translation_certificate.docx',
    'T-11': 'T-11_Investigator_team_list_and_signatures.docx',
    'F-15': 'F-15_Regulatory_classification_checklist.docx',
    'F-17': 'F-17_Application_for_initial_review.docx',
    'F-18': 'F-18_Submission_checklist.docx',
    'F-20': 'F-20_Scientific_review_certificate.docx',
    'F-21': 'F-21_Request_for_exemption_expedited_or_thesis_subcommittee_review.docx',
    'F-28': 'F-28_Participant_information_sheet.docx',
    'F-29': 'F-29_Informed_consent_form.docx'
  };
  function f(code) { return FILES[code] ? '<a href="downloads/' + FILES[code] + '">' + code + '</a>' : code; }
  function fs(list) { return list.map(f).join(', '); }

  // Prefill from the address (links from the route finder)
  var qs = {};
  location.search.replace(/^\?/, '').split('&').forEach(function (p) { if (p) { var kv = p.split('='); qs[decodeURIComponent(kv[0])] = decodeURIComponent(kv[1] || ''); } });
  Array.prototype.forEach.call(form.elements, function (el) {
    if (!el.name || !(el.name in qs)) return;
    if (el.type === 'radio') el.checked = el.value === qs[el.name];
    else if (el.type === 'checkbox') el.checked = qs[el.name] === '1';
  });

  function val() {
    var v = {};
    Array.prototype.forEach.call(form.elements, function (el) {
      if (!el.name) return;
      if (el.type === 'radio') { if (el.checked) v[el.name] = el.value; }
      else if (el.type === 'checkbox') v[el.name] = el.checked;
    });
    return v;
  }

  function build() {
    var v = val();
    var mcMore = document.getElementById('mc-more');
    mcMore.style.display = (v.mc === 'site' || v.mc === 'lead') ? '' : 'none';
    var agencyBox = form.elements.agency.parentNode;
    agencyBox.style.display = v.mc === 'site' ? '' : 'none';
    if (!v.who || !v.cat) { out.innerHTML = '<p class="small">Choose the project type and category to see your checklist.</p>'; return; }

    var thesis = v.who === 'thesis';
    var trial = v.cat === 'A' || v.cat === 'B';
    var interventional = v.cat !== 'D';
    var site = v.mc === 'site';
    var multi = v.mc === 'site' || v.mc === 'lead';
    var consent = !v.noconsent;
    var rows = [];   // [F-18 item, document, form or template, who needs it (SOP 09 Section 3.2; kept for maintainers)]
    var notes = [];

    rows.push(['&ndash;', '<b>Submission Checklist</b>, ticked and signed by the PI, on top of the package', f('F-18'), 'SOP 09 &sect;3.2']);
    rows.push(['1', 'Covering letter forwarded by the Head of Department', f('T-01'), 'All']);
    rows.push(['2', 'Application for Initial Review, all parts completed (write "Not applicable" rather than leaving a field blank), signed by ' + (thesis ? 'the student, guide and co-guides' : 'the PI and all co-investigators'), f('F-17'), 'All']);
    rows.push(['2, 14', 'Investigator team list: every team member\'s role, training, conflict of interest and own signature, countersigned by the Head of the PI\'s department only', f('T-11'), 'All']);

    if (site && v.agency) rows.push(['3', 'The funding agency\'s sanction letter, which replaces F-20 because GMCH-32 is a participating site and another institution is the nodal site', 'Sanction letter', 'SOP 10 &sect;2.1']);
    else if (site) rows.push(['3', 'No Scientific Review Certificate is needed: the IEC assesses the science itself for a study led from outside GMCH-32 with no funding agency review. Include the full master protocol.', '&ndash;', 'SOP 10 &sect;2.3']);
    else rows.push(['3', 'Scientific Review Certificate from ' + (thesis ? 'your Thesis Review Committee' : 'the institutional Research Committee') + '. No other format is accepted.', f('F-20'), 'SOP 10']);

    rows.push(['4', 'Protocol with version number and date: objectives, rationale, eligibility, methods (dose, route and duration of drugs; invasive procedures), any plan to withdraw or withhold standard therapy with justification, sample size and statistical analysis plan, data management, storage and retention, and plan to publish results, positive or negative', '&ndash;', 'All']);
    rows.push(['5', 'Ethical justification: probable ethical issues and how you address them, risk category (ICMR 2017 Table 2.1), and plan to manage risk, injury or toxicity including overdose' + (thesis ? ' (on a separate page after the Methods)' : ''), f('T-02'), 'All']);

    if (consent) {
      var pis = thesis ? 'T-04' : 'F-28';
      var icf = ['F-29'];
      if (v.minors || v.lar) icf.push('T-05');
      rows.push(['6', 'Participant Information Sheet and Informed Consent Form in <b>English, Hindi and Punjabi</b> (and any other language your participants use)' + (v.minors || v.lar ? '; use T-05 for consent by a parent or legally acceptable representative' : '') + (trial ? '; record the participant\'s nominee on the consent form' : ''), fs([pis].concat(icf)), 'All except exempt or consent-waiver studies']);
      rows.push(['6', 'Translation certificate signed by the translator (who may be the PI or a bilingual team member)', f('T-08'), 'SOP 14 &sect;2.2']);
    }
    if (v.minors && consent) rows.push(['7', 'Assent form for participants aged 7 to below 18 years: T-06 for ages 7&ndash;11, T-07 for ages 12&ndash;17. Not needed below 7 years.', fs(['T-06', 'T-07']), 'SOP 14 &sect;3.4']);
    if (v.drug || trial) rows.push(['8', 'Investigator\'s Brochure or prescribing information, and a summary of relevant preclinical (animal and laboratory) and clinical safety data', '&ndash;', 'Drug, device or biological studies']);
    if (v.prospective) rows.push(['9', 'Recruitment procedures, and any advertisement, poster or script', '&ndash;', 'All prospective studies']);
    rows.push(['10', 'Case record form, questionnaires and data collection tools', '&ndash;', 'All']);
    rows.push(['11', 'Current signed CVs of ' + (thesis ? 'the student, guide and co-guides' : 'the PI and co-investigators') + ' (last 5 years\' publications)' + (trial ? ', with GCP training certificates' : ''), f('T-03'), 'All']);
    rows.push(['12', 'Budget and funding: sponsor or funding agency, sanction number and amount, and payments to participants, investigators and institution' + (v.funded ? ', with the sanction letter' : ' (write "no external funding" if none)'), 'F-17 Part E', 'All']);
    if (v.prospective) rows.push(['13', 'Compensation and reimbursement of incidental expenses to participants, with amount and mode of payment', 'F-17 Part E', 'All prospective studies']);
    rows.push(['14', 'Combined Investigator Undertaking, every applicable item ticked, signed by ' + (thesis ? 'the student, all co-investigators and the guide' : 'the PI and all co-investigators') + (trial ? '. For Category A and B trials, also the Investigator\'s Undertaking (NDCT Rules Third Schedule Table 4) at the end of Part H, signed by the PI' : ''), 'F-17 Part H', 'All']);
    rows.push(['15', 'Conflict of interest statement of each investigator', 'F-17 Part F', 'All']);
    if (interventional) rows.push(['16', 'Regulatory Classification Checklist' + (v.cat === 'A' ? ', and the CDSCO (CLA) permission' : ''), f('F-15'), 'Every interventional study']);
    if (v.foreign || v.special) rows.push(['17', (v.foreign ? 'HMSC clearance for foreign funding or international collaboration (or evidence that it is not needed); for samples sent outside India, the permissions and a Material Transfer Agreement' : '') + (v.foreign && v.special ? '. ' : '') + (v.special ? 'Specific approvals for stem cells, gene therapy, radiation or transfer of genetic material, as applicable' : ''), '&ndash;', 'SOP 08 &sect;3.9; SOP 24 &sect;1.5']);
    if (v.cat === 'A') rows.push(['18', 'Insurance policy for participants (conditions of coverage, insured amount, commencement and expiry, covering the whole trial including follow-up), indemnity for investigators and institution, and the sponsor\'s undertaking to provide compensation', '&ndash;', 'SOP 22 &sect;3.1']);
    else if (v.cat === 'B' || (v.cat === 'C' && v.morerisk)) rows.push(['18', 'How free medical management and compensation will be provided: the funding agency\'s provision, an insurance policy, or a written undertaking by the Head of Institution. Submit the insurance policy if the IEC requires it.', 'F-17 Part E', 'SOP 22 &sect;3.2']);
    if (v.sponsor || v.cat === 'A') rows.push(['19', 'Clinical trial agreement between sponsor, investigator and institution', '&ndash;', 'Sponsored studies']);
    if (multi || v.resub) rows.push(['20', 'Decisions of other ethics committees or regulators on this study, including negative ones' + (site ? ', and the IEC approval of the nodal site' : '') + (multi ? '; list the coordinating site and nodal EC' : ''), 'F-17 Part G', 'Multicentre or resubmitted']);
    if (v.ctri && v.cat !== 'D') rows.push(['21', 'CTRI registration number', '&ndash;', 'Categories A&ndash;C']);
    else if (v.ctri) rows.push(['21', 'CTRI registration number', '&ndash;', 'Where registered']);
    if (thesis) rows.push(['22', 'Plagiarism report', '&ndash;', 'Thesis']);
    if (v.request) rows.push(['&ndash;', 'Request for exemption, expedited review (faculty only) or Thesis Sub-committee review (theses only), with justification', f('F-21'), 'SOP 11 &sect;3.1']);
    if (v.external) rows.push(['&ndash;', 'Administrative approval of the Director-Principal, and the name of the GMCH-32 co-investigator', '&ndash;', 'SOP 09 &sect;2']);
    rows.push(['23', '<b>Four signed hard copies</b> to the IEC office, plus <b>one compiled PDF</b> of the whole package e-mailed to <a href="mailto:iec.gmch32@gmail.com">iec.gmch32@gmail.com</a>', '&ndash;', 'SOP 09 &sect;3.1']);

    // Points to note
    if (thesis) notes.push('Theses are never given expedited review. A thesis goes to the Thesis Protocol Review Sub-committee only if it is not a clinical trial, carries no more than minimal risk, involves no vulnerable participants (except through anonymised records), and involves no sensitive topic or genetic research with identifiable results. Every other thesis goes to the full IEC (SOP 10 &sect;4.1).');
    if (v.who === 'student') notes.push('Student projects that are not theses go to the full committee (SOP 11 &sect;3.3).');
    if (v.who === 'faculty' && !trial) notes.push('Expedited review is for faculty projects only, with no more than minimal risk and no vulnerable participants. The Member Secretary decides the route with the Chairperson (SOP 11).');
    if (trial) notes.push('Every clinical trial goes to the full committee. Decisions are taken only in formal meetings (SOP 11 &sect;3.4).');
    if (v.cat === 'A') notes.push('Category A: the study cannot start before CDSCO (CLA) permission and CTRI registration (SOP 08 &sect;3.3).');
    if (v.cat === 'B') notes.push('Category B: all four conditions of Rule 28(1) must be met. If the IEC has any doubt, it writes to the CLA (F-16) and the trial cannot start until the CLA replies or 30 working days pass. The IEC informs the CLA of every Category B trial it approves (SOP 08 &sect;3.4&ndash;3.5).');
    if (v.cat !== 'D') notes.push('Register with CTRI before the first participant is enrolled (SOP 08 &sect;3.7).');
    if (v.illiterate && consent) notes.push('Where a participant or representative cannot read or write, an impartial witness is present throughout the consent discussion and signs the consent form (SOP 14 &sect;3.3).');
    if (v.minors && consent) notes.push('Consent of one parent is enough for minimal-risk research; both parents, where reasonably available, for research above minimal risk (SOP 15 &sect;4.1).');
    if (trial) notes.push('Audio-video recording of consent is mandatory for vulnerable participants in trials of a new chemical or molecular entity, and audio only for anti-HIV and anti-leprosy drug trials. The IEC may require it in other studies. Keep the log on F-31 (SOP 14 &sect;4).');
    if (v.mc === 'site' && v.singleec) notes.push('Single ethics review is used only when the funder or sponsor requires it, and never for Category A or B trials. The Single EC\'s approval must name GMCH-32 as an approved site. Submit the site package listed in SOP 24 &sect;2.3: the Single EC approval and approved documents, full protocol, site budget and MoU or agreement, CVs, GCP certificates and workload of the site team, consent of the Head(s) of Department, local resources and burden on GMCH-32, PIS and ICF in Hindi and Punjabi, evidence of compensation or insurance cover, and COI declarations.');
    if (multi) notes.push('The IEC reviews the full protocol and the GMCH-32 site aspects (PI\'s competence, facilities, local-language consent documents, category and site budget), including for studies led from outside GMCH-32 (SOP 24 &sect;1.1).');
    if (v.sponsor || v.cat === 'A') notes.push('Industry-sponsored studies may be charged a review fee at rates notified by the Director-Principal. There is no fee for theses or unfunded academic research (SOP 27 &sect;3.1).');
    notes.push('Give every document a version number and date, and use the same numbers in F-17, the covering letter and the consent documents.');
    notes.push('Submit at least three weeks before the IEC meeting. See <a href="calendar.html">meeting dates</a>.');

    var label = { thesis: 'Thesis', faculty: 'Faculty project', student: 'Student project (not a thesis)', other: 'Other investigator' }[v.who] + ', Category ' + v.cat + (multi ? ', multicentre' : '');
    var h = '<h2>Your checklist</h2><p class="print-only"><b>GMCH-32 IEC submission checklist</b> (from the IEC website; SOP Manual v2.0). Check it against F-18 before you submit.</p>';
    h += '<p><b>' + label + '</b></p>';
    h += '<div class="table-wrap"><table class="cl-table"><thead><tr><th scope="col"><span class="small">Done</span></th><th scope="col">F-18 item</th><th scope="col">Document</th><th scope="col">Form or template</th></tr></thead><tbody>';
    rows.forEach(function (r) { h += '<tr><td class="tick">&#9744;</td><td class="item">' + r[0] + '</td><td>' + r[1] + '</td><td class="form">' + r[2] + '</td></tr>'; });
    h += '</tbody></table></div>';
    h += '<h3>Points to note</h3><ul>' + notes.map(function (t) { return '<li>' + t + '</li>'; }).join('') + '</ul>';
    h += '<div class="btn-row"><button type="button" class="btn" onclick="window.print()">Print this checklist</button><a class="btn secondary" href="forms.html">All forms</a></div>';
    out.innerHTML = h;
  }

  form.addEventListener('change', build);
  form.addEventListener('reset', function () { setTimeout(build, 0); });
  build();
})();
