// Returns the price as the API expects it, or null when the text is not a price.
// An empty field means free.
export function parsePrice(input: string): string | null {
  const value = input.trim().replace(",", ".");
  if (value === "") return "0";
  return /^\d{1,6}(\.\d{1,2})?$/.test(value) ? value : null;
}
