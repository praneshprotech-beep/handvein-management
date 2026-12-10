import sanitizeHtml from 'sanitize-html'

export default function sanitizeOutput(text) {
  return sanitizeHtml(String(text), {
    allowedTags: [],
    allowedAttributes: {},
  }).trim().slice(0, 4000)
}
