const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

test('compact header ignores small reversals and preserves its reserved height', () => {
  const events = {};
  const classes = new Set();
  const spacer = { style: {}, setAttribute() {} };
  const header = {
    classList: {
      add: name => classes.add(name), remove: name => classes.delete(name),
      contains: name => classes.has(name),
      toggle(name, active) { if (active) classes.add(name); else classes.delete(name); }
    },
    before() {}, getBoundingClientRect: () => ({ height: classes.has('header--compact') ? 58 : 140 })
  };
  const panel = { dataset: { view: 'games' }, hidden: false };
  const media = { matches: true, addEventListener() {} };
  const window = {
    scrollY: 0, innerHeight: 844, location: { hash: '#games' },
    matchMedia: () => media, addEventListener(name, fn) { events[name] = fn; }
  };
  vm.runInNewContext(fs.readFileSync(require('node:path').join(__dirname, '../navigation.js'), 'utf8'), {
    window, document: {
      querySelector: () => header,
      querySelectorAll: selector => selector === '[data-view]' ? [panel] : [],
      getElementById() {}, createElement: () => spacer,
      documentElement: { scrollHeight: 2000 }, body: { classList: { add() {} } }
    }
  });
  const scroll = y => { window.scrollY = y; events.scroll(); };
  assert.equal(spacer.style.height, '140px');
  scroll(100);
  assert.ok(classes.has('header--compact'));
  scroll(98); scroll(100); scroll(98);
  assert.ok(classes.has('header--compact'));
  scroll(70);
  assert.ok(!classes.has('header--compact'));
  scroll(100); events.resize();
  assert.equal(spacer.style.height, '140px');
  assert.ok(classes.has('header--compact'));
  scroll(0);
  assert.ok(!classes.has('header--compact'));
  media.matches = false; scroll(100);
  assert.ok(!classes.has('header--compact'));
});
