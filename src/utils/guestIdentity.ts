import { GuestUsageStatus } from '@verifeye/shared-contracts';

const GUEST_STORAGE_KEY = 'vf_guest_id';

let memoryGuestId: string | null = null;

/**
 * Generates a cryptographically random guest identifier with the established 'gst_' prefix.
 */
export function generateGuestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `gst_${crypto.randomUUID()}`;
  }
  if (typeof crypto !== 'undefined' && typeof crypto.getRandomValues === 'function') {
    const bytes = new Uint8Array(16);
    crypto.getRandomValues(bytes);
    const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, '0')).join('');
    return `gst_${hex}`;
  }
  return `gst_${Date.now()}_${Math.random().toString(36).substring(2, 10)}`;
}

/**
 * Returns existing persistent guest identifier from localStorage, or creates, stores, and returns a new one.
 * Guarantees that the same identifier is reused across scans and React renders.
 */
export function getOrCreateGuestId(): string {
  if (typeof window === 'undefined') {
    return memoryGuestId || (memoryGuestId = generateGuestId());
  }

  try {
    const stored = localStorage.getItem(GUEST_STORAGE_KEY);
    if (stored && /^(guest|gst)_[a-zA-Z0-9_-]{4,64}$/.test(stored.trim())) {
      memoryGuestId = stored.trim();
      return memoryGuestId;
    }
  } catch {
    // LocalStorage unavailable (private mode or sandbox)
  }

  if (memoryGuestId && /^(guest|gst)_[a-zA-Z0-9_-]{4,64}$/.test(memoryGuestId)) {
    return memoryGuestId;
  }

  const newId = generateGuestId();
  memoryGuestId = newId;

  try {
    localStorage.setItem(GUEST_STORAGE_KEY, newId);
  } catch {
    // Storage write failed
  }

  return newId;
}

/**
 * Fetches the current guest free scan allowance and status from the API.
 */
export async function fetchGuestUsage(guestId: string): Promise<GuestUsageStatus | null> {
  try {
    const res = await fetch(`/api/v1/scans/guest/status?guestId=${encodeURIComponent(guestId)}`, {
      headers: {
        'X-Guest-Id': guestId,
      },
    });
    if (res.ok) {
      return (await res.json()) as GuestUsageStatus;
    }
    return null;
  } catch {
    return null;
  }
}
