/* Shared behaviour: collapse the menu on small screens. The menu stays open if JavaScript is off. */
(function () {
  var d = document.querySelector('.site-nav details');
  if (!d) return;
  var mq = window.matchMedia('(max-width: 760px)');
  function apply() { if (mq.matches) d.removeAttribute('open'); else d.setAttribute('open', ''); }
  apply();
  if (mq.addEventListener) mq.addEventListener('change', apply); else if (mq.addListener) mq.addListener(apply);
})();

// Open every FAQ answer when the page is printed.
window.addEventListener('beforeprint', function () {
  var items = document.querySelectorAll('details.faq');
  for (var i = 0; i < items.length; i++) items[i].open = true;
});
