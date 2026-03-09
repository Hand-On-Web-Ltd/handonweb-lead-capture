/**
 * handonweb-lead-capture
 * Simple lead capture form with honeypot spam protection and GDPR consent.
 * Zero dependencies.
 *
 * @example
 * const form = new LeadCapture({
 *   container: document.getElementById('lead-form'),
 *   fields: [
 *     { name: 'name', type: 'text', label: 'Your Name', required: true },
 *     { name: 'email', type: 'email', label: 'Email Address', required: true },
 *     { name: 'phone', type: 'tel', label: 'Phone Number', required: false }
 *   ],
 *   webhookUrl: 'https://hooks.example.com/lead',
 *   gdprText: 'I agree to be contacted about services.',
 *   honeypot: true
 * });
 */

class LeadCapture {
  /**
   * Create a new lead capture form.
   * @param {Object} options
   * @param {HTMLElement} options.container - DOM element to render the form into
   * @param {Array<Object>} options.fields - Form field definitions
   * @param {string} [options.fields[].name] - Field name attribute
   * @param {string} [options.fields[].type] - Input type (text, email, tel, textarea, etc.)
   * @param {string} [options.fields[].label] - Label text
   * @param {boolean} [options.fields[].required] - Whether field is required
   * @param {string} [options.fields[].placeholder] - Placeholder text
   * @param {string} [options.webhookUrl] - URL to POST form data to
   * @param {Function} [options.onSubmit] - Callback function receiving form data
   * @param {string} [options.gdprText] - GDPR consent checkbox text
   * @param {boolean} [options.honeypot=true] - Enable honeypot spam protection
   * @param {string} [options.submitText='Send'] - Submit button text
   * @param {string} [options.successMessage='Thanks! We\'ll be in touch.'] - Success message
   * @param {string} [options.errorMessage='Something went wrong. Please try again.'] - Error message
   */
  constructor(options = {}) {
    if (!options.container) {
      throw new Error('LeadCapture: container element is required');
    }
    if (!options.fields || !options.fields.length) {
      throw new Error('LeadCapture: at least one field is required');
    }

    this.container = options.container;
    this.fields = options.fields;
    this.webhookUrl = options.webhookUrl || null;
    this.onSubmit = options.onSubmit || null;
    this.gdprText = options.gdprText || null;
    this.honeypot = options.honeypot !== false;
    this.submitText = options.submitText || 'Send';
    this.successMessage = options.successMessage || "Thanks! We'll be in touch.";
    this.errorMessage = options.errorMessage || 'Something went wrong. Please try again.';
    this._submitting = false;

    this._render();
  }

  /**
   * Build and insert the form into the container.
   * @private
   */
  _render() {
    this.container.innerHTML = '';
    this.container.classList.add('lc-container');

    const form = document.createElement('form');
    form.classList.add('lc-form');
    form.setAttribute('novalidate', '');

    // Honeypot field — hidden from real users, bots fill it in
    if (this.honeypot) {
      const hpWrap = document.createElement('div');
      hpWrap.style.position = 'absolute';
      hpWrap.style.left = '-9999px';
      hpWrap.style.opacity = '0';
      hpWrap.style.height = '0';
      hpWrap.style.overflow = 'hidden';
      hpWrap.setAttribute('aria-hidden', 'true');
      const hpInput = document.createElement('input');
      hpInput.type = 'text';
      hpInput.name = '_hp_website';
      hpInput.tabIndex = -1;
      hpInput.autocomplete = 'off';
      hpWrap.appendChild(hpInput);
      form.appendChild(hpWrap);
    }

    // Form fields
    this.fields.forEach(field => {
      const group = document.createElement('div');
      group.classList.add('lc-field');

      const label = document.createElement('label');
      label.textContent = field.label || field.name;
      label.setAttribute('for', 'lc-' + field.name);
      if (field.required) {
        const star = document.createElement('span');
        star.classList.add('lc-required');
        star.textContent = ' *';
        label.appendChild(star);
      }
      group.appendChild(label);

      let input;
      if (field.type === 'textarea') {
        input = document.createElement('textarea');
        input.rows = 4;
      } else {
        input = document.createElement('input');
        input.type = field.type || 'text';
      }
      input.name = field.name;
      input.id = 'lc-' + field.name;
      if (field.placeholder) input.placeholder = field.placeholder;
      if (field.required) input.required = true;
      input.classList.add('lc-input');

      group.appendChild(input);
      form.appendChild(group);
    });

    // GDPR consent checkbox
    if (this.gdprText) {
      const gdprGroup = document.createElement('div');
      gdprGroup.classList.add('lc-field', 'lc-gdpr');

      const gdprLabel = document.createElement('label');
      gdprLabel.classList.add('lc-checkbox-label');

      const checkbox = document.createElement('input');
      checkbox.type = 'checkbox';
      checkbox.name = '_gdpr_consent';
      checkbox.required = true;
      checkbox.classList.add('lc-checkbox');

      const text = document.createElement('span');
      text.textContent = this.gdprText;

      gdprLabel.appendChild(checkbox);
      gdprLabel.appendChild(text);
      gdprGroup.appendChild(gdprLabel);
      form.appendChild(gdprGroup);
    }

    // Submit button
    const btnWrap = document.createElement('div');
    btnWrap.classList.add('lc-field', 'lc-submit-wrap');
    const btn = document.createElement('button');
    btn.type = 'submit';
    btn.textContent = this.submitText;
    btn.classList.add('lc-submit');
    btnWrap.appendChild(btn);
    form.appendChild(btnWrap);

    // Status message area
    const status = document.createElement('div');
    status.classList.add('lc-status');
    status.style.display = 'none';
    form.appendChild(status);

    form.addEventListener('submit', (e) => this._handleSubmit(e));

    this.form = form;
    this.container.appendChild(form);
  }

  /**
   * Handle form submission.
   * @param {Event} e
   * @private
   */
  async _handleSubmit(e) {
    e.preventDefault();

    if (this._submitting) return;

    const formData = new FormData(this.form);
    const data = {};
    formData.forEach((value, key) => { data[key] = value; });

    // Honeypot check — if the hidden field has a value, it's a bot
    if (this.honeypot && data._hp_website) {
      this._showStatus('success', this.successMessage);
      return;
    }
    delete data._hp_website;

    // GDPR check
    if (this.gdprText && !data._gdpr_consent) {
      this._showStatus('error', 'Please tick the consent checkbox.');
      return;
    }

    // Clean up internal fields
    const consent = !!data._gdpr_consent;
    delete data._gdpr_consent;
    data._gdpr_consent_given = consent;
    data._submitted_at = new Date().toISOString();

    this._submitting = true;
    const btn = this.form.querySelector('.lc-submit');
    btn.disabled = true;
    btn.textContent = 'Sending...';

    try {
      // Call onSubmit callback if provided
      if (typeof this.onSubmit === 'function') {
        await this.onSubmit(data);
      }

      // POST to webhook if provided
      if (this.webhookUrl) {
        const res = await fetch(this.webhookUrl, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(data)
        });
        if (!res.ok) throw new Error('Server responded with ' + res.status);
      }

      this._showStatus('success', this.successMessage);
      this.form.reset();
    } catch (err) {
      this._showStatus('error', this.errorMessage);
    } finally {
      this._submitting = false;
      btn.disabled = false;
      btn.textContent = this.submitText;
    }
  }

  /**
   * Show a status message below the form.
   * @param {string} type - 'success' or 'error'
   * @param {string} message - Text to display
   * @private
   */
  _showStatus(type, message) {
    const status = this.form.querySelector('.lc-status');
    status.textContent = message;
    status.className = 'lc-status lc-status-' + type;
    status.style.display = 'block';

    if (type === 'success') {
      setTimeout(() => { status.style.display = 'none'; }, 5000);
    }
  }

  /**
   * Reset the form and clear status messages.
   */
  reset() {
    this.form.reset();
    const status = this.form.querySelector('.lc-status');
    status.style.display = 'none';
  }

  /**
   * Remove the form from the DOM.
   */
  destroy() {
    this.container.innerHTML = '';
  }
}

// Export for Node.js / bundlers
if (typeof module !== 'undefined' && module.exports) {
  module.exports = LeadCapture;
}
