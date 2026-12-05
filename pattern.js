const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// `*` matches any run of characters inside the origin, but never crosses
// into the path/query/fragment, so `https://*.example.com` cannot match
// `https://evil.com/?.example.com`.
// A pattern without a scheme (e.g. `*.example.com`) matches any scheme.
// Ports are part of the origin: use `http://localhost:*` to match any port.
export const originPatternToRegex = (pattern) => {
  let p = (pattern || '').trim().replace(/\/+$/, '');
  if (!p) return null;
  if (!p.includes('://')) p = `*://${p}`;
  const body = p.split('*').map(escapeRegex).join('[^/?#]*');
  return `^${body}(?:[/?#]|$)`;
};

export const matchesOrigin = (pattern, url) => {
  const regex = originPatternToRegex(pattern);
  return regex !== null && new RegExp(regex, 'i').test(url);
};
