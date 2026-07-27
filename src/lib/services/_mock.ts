import { DEV_FLAGS, MOCK_FAILURE_RATE } from "@/lib/config";

/** Simulates network + inference latency so loading states are exercised. */
export function delay(min = 700, max = 1500): Promise<void> {
  const ms = min + Math.random() * (max - min);
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** Returns delay bounds adjusted for dev slow-network flag. */
export function getDevDelay(min = 700, max = 1500): { min: number; max: number } {
  if (DEV_FLAGS.slowNetwork) {
    return { min: min * 3, max: max * 3 };
  }
  return { min, max };
}

/** Flip MOCK_FAILURE_RATE in config to exercise every error path in the UI. */
export function maybeFail(): void {
  if (Math.random() < MOCK_FAILURE_RATE) {
    throw new Error("Mock service failure");
  }
}

/** Convenience: delay with dev flag + optional failure injection. */
export async function mockRequest(min = 700, max = 1500): Promise<void> {
  maybeFail();
  const bounds = getDevDelay(min, max);
  await delay(bounds.min, bounds.max);
}
