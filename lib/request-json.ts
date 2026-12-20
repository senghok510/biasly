/** No body becomes {}. Invalid JSON becomes null, which fails validation. */
export function parseJson(text: string): unknown {
  if (!text.trim()) return {};
  try {
    return JSON.parse(text);
  } catch {
    return null;
  }
}
