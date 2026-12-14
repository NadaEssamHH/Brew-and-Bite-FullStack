const GUEST_CUSTOMER_ID_KEY = 'brew_bite_guest_customer_id';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

let inMemoryGuestCustomerId: string | null = null;

const createGuestCustomerId = (): string => {
  if (typeof crypto.randomUUID === 'function') return crypto.randomUUID();

  const bytes = crypto.getRandomValues(new Uint8Array(16));
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, value => value.toString(16).padStart(2, '0')).join('');
  return `${hex.slice(0, 8)}-${hex.slice(8, 12)}-${hex.slice(12, 16)}-${hex.slice(16, 20)}-${hex.slice(20)}`;
};

/**
 * Provides a pseudonymous, browser-scoped customer ID for guest orders.
 * It identifies repeat orders on this browser; it is not an authentication token.
 */
export const getGuestCustomerId = (): string => {
  if (inMemoryGuestCustomerId) return inMemoryGuestCustomerId;

  try {
    const storedId = window.localStorage.getItem(GUEST_CUSTOMER_ID_KEY);
    if (storedId && UUID_PATTERN.test(storedId)) {
      inMemoryGuestCustomerId = storedId;
      return storedId;
    }

    const newId = createGuestCustomerId();
    window.localStorage.setItem(GUEST_CUSTOMER_ID_KEY, newId);
    inMemoryGuestCustomerId = newId;
    return newId;
  } catch {
    // Keep guest checkout working when browser storage is disabled.
    inMemoryGuestCustomerId = createGuestCustomerId();
    return inMemoryGuestCustomerId;
  }
};
