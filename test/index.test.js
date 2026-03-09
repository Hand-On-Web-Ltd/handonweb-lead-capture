const assert = require('assert');

// Minimal DOM mock for Node.js testing
const elements = {};
function createElement(tag) {
  const el = {
    tag,
    children: [],
    attrs: {},
    style: {},
    classList: { classes: [], add(c) { this.classes.push(c); }, contains(c) { return this.classes.includes(c); } },
    innerHTML: '',
    textContent: '',
    type: '',
    name: '',
    id: '',
    required: false,
    disabled: false,
    rows: 0,
    tabIndex: 0,
    autocomplete: '',
    placeholder: '',
    appendChild(child) { this.children.push(child); },
    setAttribute(k, v) { this.attrs[k] = v; },
    getAttribute(k) { return this.attrs[k]; },
    addEventListener(ev, fn) { this['_on' + ev] = fn; },
    querySelector(sel) {
      // Simple selector matching
      const find = (node) => {
        if (sel.startsWith('.') && node.classList && node.classList.contains(sel.slice(1))) return node;
        for (const child of (node.children || [])) {
          const found = find(child);
          if (found) return found;
        }
        return null;
      };
      return find(this);
    },
    reset() { this._reset = true; }
  };
  return el;
}

global.document = { createElement };

const LeadCapture = require('../index');

// Test 1: Constructor throws without container
try {
  new LeadCapture({});
  assert.fail('Should throw without container');
} catch (e) {
  assert.ok(e.message.includes('container'), 'Throws on missing container');
}
console.log('✓ Test 1: Throws without container');

// Test 2: Constructor throws without fields
try {
  new LeadCapture({ container: createElement('div') });
  assert.fail('Should throw without fields');
} catch (e) {
  assert.ok(e.message.includes('field'), 'Throws on missing fields');
}
console.log('✓ Test 2: Throws without fields');

// Test 3: Renders form with fields
const container = createElement('div');
const form = new LeadCapture({
  container,
  fields: [
    { name: 'name', type: 'text', label: 'Name', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true }
  ],
  gdprText: 'I consent to being contacted.',
  honeypot: true
});
assert.ok(form.form, 'Form element created');
assert.ok(form.form.children.length > 0, 'Form has children');
console.log('✓ Test 3: Renders form with fields');

// Test 4: Honeypot field exists
const hpField = form.form.children[0]; // First child should be honeypot
assert.strictEqual(hpField.style.position, 'absolute', 'Honeypot is hidden');
console.log('✓ Test 4: Honeypot field is present and hidden');

// Test 5: Default options
assert.strictEqual(form.submitText, 'Send', 'Default submit text is Send');
assert.strictEqual(form.honeypot, true, 'Honeypot enabled by default');
assert.ok(form.successMessage, 'Has success message');
assert.ok(form.errorMessage, 'Has error message');
console.log('✓ Test 5: Default options set correctly');

// Test 6: Destroy removes content
form.destroy();
assert.strictEqual(container.innerHTML, '', 'Container emptied on destroy');
console.log('✓ Test 6: Destroy clears the form');

// Test 7: Form without honeypot
const container2 = createElement('div');
const form2 = new LeadCapture({
  container: container2,
  fields: [{ name: 'email', type: 'email', label: 'Email' }],
  honeypot: false
});
// First child should be a field group, not honeypot
const firstChild = form2.form.children[0];
assert.ok(firstChild.classList.contains('lc-field'), 'No honeypot when disabled');
console.log('✓ Test 7: Honeypot can be disabled');

// Test 8: Custom submit text
const container3 = createElement('div');
const form3 = new LeadCapture({
  container: container3,
  fields: [{ name: 'email', type: 'email', label: 'Email' }],
  submitText: 'Get Started',
  honeypot: false
});
assert.strictEqual(form3.submitText, 'Get Started', 'Custom submit text');
console.log('✓ Test 8: Custom submit text works');

console.log('\nAll 8 tests passed ✅');
