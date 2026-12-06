export function normalizePersonalNote(value: string): string {
  return value.trim().slice(0, 120);
}
