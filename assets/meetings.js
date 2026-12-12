/* IEC meeting dates.
   To publish the schedule, add one line per meeting below, in date order, as
     { date: '2027-01-16', note: '' },
   using the format YYYY-MM-DD. The last date to submit is worked out
   automatically: IEC_CUTOFF_DAYS days before the meeting (SOP 09 Section 3.1).
   Use note for anything special, such as 'Thesis-review meeting' or a changed venue. */
window.IEC_MEETINGS = [
];
window.IEC_CUTOFF_DAYS = 21;

(function () {
  var box = document.getElementById('meeting-list');
  if (!box) return;
  var list = (window.IEC_MEETINGS || []).slice().sort(function (a, b) { return a.date < b.date ? -1 : 1; });
  if (!list.length) {
    box.innerHTML = '<div class="note"><p>The meeting schedule for the coming year has not been published here yet. The IEC announces it each January (SOP 12 Section 1.1). Until then, ask the IEC office for the next meeting date.</p></div>';
    return;
  }
  var months = ['January','February','March','April','May','June','July','August','September','October','November','December'];
  var days = ['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
  function parse(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function fmt(d) { return days[d.getDay()] + ', ' + d.getDate() + ' ' + months[d.getMonth()] + ' ' + d.getFullYear(); }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  var today = new Date(); today.setHours(0, 0, 0, 0);
  var cut = window.IEC_CUTOFF_DAYS || 21;
  var nextDone = false;
  var rows = list.map(function (m) {
    var d = parse(m.date);
    var c = new Date(d.getTime()); c.setDate(c.getDate() - cut);
    var cls = '';
    if (d < today) cls = 'past';
    else if (!nextDone && c >= today) { cls = 'next'; nextDone = true; }
    return '<tr' + (cls ? ' class="' + cls + '"' : '') + '><td>' + fmt(d) + '</td><td>' + fmt(c) + '</td><td>' + esc(m.note || '') + '</td></tr>';
  }).join('');
  box.innerHTML = '<div class="table-wrap"><table class="meetings"><thead><tr><th scope="col">Meeting</th><th scope="col">Last date to submit</th><th scope="col">Note</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
    (nextDone ? '<p class="small">The highlighted row is the next meeting you can still submit for.</p>' : '');
})();
