window.SCENARIO = {
  prompt: 'What’s the call on the water…',
  decision: 'Should we reef before the front hits?',
  factors: [
    { label: 'Barometer falling',    weight: 0.90, score:  0.80, note: 'Nine millibars in four hours. The glass doesn’t lie.' },
    { label: 'Cloud build',          weight: 0.70, score:  0.60, note: 'Anvil tops to the west, closing fast.' },
    { label: 'Distance to shelter',  weight: 0.65, score:  0.40, note: 'The nearest lee is three hard hours off.' },
    { label: 'Crew is green',        weight: 0.60, score:  0.70, note: 'They’ve never felt thirty knots.' },
    { label: 'The race line',        weight: 0.50, score: -0.60, note: 'The committee expects us at the start. The committee isn’t aboard.' }
  ],
  seedLog: [
    { kind: 'note', text: 'Front bearing down from the west. Co-captain consulted.' }
  ]
};

var CO_ORDERS = [
  { text: 'Reef at 25 knots sustained — canvas comes down before dusk, not during.',
    key: 'Barometer', test: function (s) { return s > 0.5; } },
  { text: 'Green crew aboard? Reef at twenty, not twenty-five.',
    key: 'Crew', test: function (s) { return s > 0.3; } },
  { text: 'Never outrun weather you can see.',
    key: 'Cloud', test: function (s) { return s > 0.3; } }
];

window.SKIN_CONFIG = {
  domain: 'cocapn.ai',
  tagline: 'Your co-captain.',
  forSaleUrl: '#',
  scenario: window.SCENARIO,
  renderExtra: function (root, api) {
    root.innerHTML =
      '<div class="sk-co">' +
        '<div class="le-label">Standing orders <span class="le-hint">checked against every decision</span></div>' +
        '<div class="sk-co-head"><div class="sk-rose"></div>' +
          '<div class="sk-co-sub">The co-captain holds the standing orders; you hold the helm.</div></div>' +
        '<ul class="sk-co-orders">' +
          CO_ORDERS.map(function (o) {
            return '<li data-testid="co-order"><span class="sk-co-mark"></span>' +
              '<span class="sk-co-text">' + o.text + '</span>' +
              '<span class="sk-co-status"></span></li>';
          }).join('') +
        '</ul>' +
        '<div class="sk-co-callout" data-testid="co-callout"></div>' +
      '</div>';

    function findFactor(key) {
      var found = null;
      api.factors.forEach(function (f) {
        if (f.label.indexOf(key) === 0) found = f;
      });
      return found;
    }

    function update() {
      var held = 0;
      var lis = root.querySelectorAll('[data-testid="co-order"]');
      CO_ORDERS.forEach(function (o, i) {
        var f = findFactor(o.key);
        var ok = f ? o.test(f.score) : false;
        if (ok) held++;
        lis[i].className = ok ? 'sk-co-held' : 'sk-co-watch';
        lis[i].querySelector('.sk-co-status').textContent = ok ? 'held' : 'watch';
      });
      var callout = root.querySelector('[data-testid="co-callout"]');
      if (held === CO_ORDERS.length) {
        callout.textContent = 'All standing orders held. The co-captain concurs: reef before the front.';
      } else if (held === 0) {
        callout.textContent = 'No standing orders triggered. Easy water — for now.';
      } else {
        callout.textContent = held + ' of ' + CO_ORDERS.length +
          ' standing orders held. Mind the glass.';
      }
    }

    api.el.addEventListener('input', update);
    update();
  }
};
