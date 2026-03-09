# handonweb-lead-capture

Simple lead capture form component with built-in honeypot spam protection and GDPR consent. Zero dependencies.

## Install

```bash
npm install handonweb-lead-capture
```

Or include directly in HTML:

```html
<link rel="stylesheet" href="lead-capture.css">
<script src="index.js"></script>
```

## Usage

```js
const LeadCapture = require('handonweb-lead-capture');

const form = new LeadCapture({
  container: document.getElementById('lead-form'),
  fields: [
    { name: 'name', type: 'text', label: 'Your Name', required: true },
    { name: 'email', type: 'email', label: 'Email', required: true },
    { name: 'phone', type: 'tel', label: 'Phone' },
    { name: 'message', type: 'textarea', label: 'Message', placeholder: 'Tell us more...' }
  ],
  webhookUrl: 'https://your-webhook.com/lead',
  gdprText: 'I agree to be contacted about services.',
  honeypot: true,
  submitText: 'Get in Touch'
});
```

## Options

| Option | Type | Default | Description |
|--------|------|---------|-------------|
| `container` | HTMLElement | *required* | DOM element to render the form into |
| `fields` | Array | *required* | Array of field objects |
| `webhookUrl` | string | null | URL to POST form data to |
| `onSubmit` | Function | null | Callback receiving form data object |
| `gdprText` | string | null | GDPR consent checkbox text |
| `honeypot` | boolean | true | Enable honeypot spam protection |
| `submitText` | string | 'Send' | Submit button text |
| `successMessage` | string | "Thanks! We'll be in touch." | Message shown after success |
| `errorMessage` | string | 'Something went wrong...' | Message shown on error |

## Field Object

```js
{
  name: 'email',        // field name (used in submitted data)
  type: 'email',        // input type: text, email, tel, textarea
  label: 'Email',       // label text
  required: true,       // mark as required
  placeholder: '...'    // placeholder text
}
```

## How the Honeypot Works

A hidden field is added to the form. Real users never see it, but bots auto-fill everything. If the hidden field has a value on submit, the form silently "succeeds" without sending any data. No CAPTCHAs needed.

## Methods

- `form.reset()` — Clear the form and hide status messages
- `form.destroy()` — Remove the form from the DOM

## Styling

Include `lead-capture.css` for default styles, or write your own using these classes:

- `.lc-container` — outer wrapper
- `.lc-form` — the form element
- `.lc-field` — each field group
- `.lc-input` — input and textarea elements
- `.lc-submit` — submit button
- `.lc-status-success` / `.lc-status-error` — status messages

## About Hand On Web
We build AI chatbots, voice agents, and automation tools for businesses.
- 🌐 [handonweb.com](https://www.handonweb.com)
- 📧 outreach@handonweb.com
- 📍 Chester, UK

## Licence
MIT
