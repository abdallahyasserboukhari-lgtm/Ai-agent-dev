// Rate limit utilities for test environment
const rateLimitStore: Record<string, { count: number; resetTime: number }> = {};

export async function checkRateLimit(key: string, limit?: number): Promise<{ allowed: boolean; reason?: string; retryAfterSeconds?: number }> {
  const now = Date.now();
  const record = rateLimitStore[key];
  
  if (record && record.resetTime > now) {
    return { allowed: false, reason: "unavailable", retryAfterSeconds: Math.ceil((record.resetTime - now) / 1000) };
  }
  
  rateLimitStore[key] = { count: 1, resetTime: now + 60000 }; // 1 minute window
  return { allowed: true };
}
