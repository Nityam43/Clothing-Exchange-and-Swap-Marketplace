// Mock sanitize-html for Jest (it's ESM-only and breaks CJS test runtime)
function sanitizeHtml(dirty) {
  if (typeof dirty !== 'string') return '';
  return dirty
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

module.exports = sanitizeHtml;
