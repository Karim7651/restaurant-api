import sanitizeHtml from 'sanitize-html';
//anti xss
//not allowing any html tag or attribute, we simply don't need it for our app
//if we were storing snippets of code we'd have to adjust our strategy
export function sanitize(value: unknown): unknown {
  if (typeof value === 'string')
    return sanitizeHtml(value, { allowedTags: [], allowedAttributes: {} });
  if (Array.isArray(value)) return value.map(sanitize);
  if (value !== null && typeof value === 'object')
    return Object.fromEntries(
      Object.entries(value).map(([k, v]) => [k, sanitize(v)]),
    );
  return value;
}
