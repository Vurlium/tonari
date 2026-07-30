/** Tagged debug logging for OpenRouter and API routes. */
export function debugLog(
  tag: string,
  message: string,
  data?: Record<string, unknown>,
): void {
  if (process.env.DEBUG_OPENROUTER !== "true") return;
  const payload = data ? ` ${JSON.stringify(data)}` : "";
  console.log(`[tonari:${tag}] ${message}${payload}`);
}
