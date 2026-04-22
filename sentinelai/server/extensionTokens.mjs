/** @type {Map<string, { userId: string, planId: string, exp: number }>} */
export const extensionTokens = new Map();

setInterval(() => {
  const now = Date.now();
  for (const [k, v] of extensionTokens.entries()) {
    if (v.exp <= now) extensionTokens.delete(k);
  }
}, 60_000).unref?.();
