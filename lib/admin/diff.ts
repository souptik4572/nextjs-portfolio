/**
 * Diff computation for the admin portal's save-review flow.
 * Compares two plain objects and returns a flat list of changed fields.
 */

export type DiffType = "changed" | "added" | "removed";

export interface DiffEntry {
  /** Dot-separated path, e.g. "highlights.2" */
  path: string;
  /** Human-readable label derived from the path */
  label: string;
  before: unknown;
  after: unknown;
  type: DiffType;
}

/** Convert camelCase / snake_case key to a readable label. */
export function toLabel(key: string): string {
  return key
    .replace(/_/g, " ")
    .replace(/([A-Z])/g, " $1")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/^./, (c) => c.toUpperCase());
}

/** Render a single value for display in the diff modal. */
export function renderValue(value: unknown): string {
  if (value === null || value === undefined) return "—";
  if (typeof value === "boolean") return value ? "Yes" : "No";
  if (Array.isArray(value)) {
    if (value.length === 0) return "( empty )";
    const preview = value.slice(0, 3).map(String).join(", ");
    return value.length > 3 ? `${preview} … +${value.length - 3} more` : preview;
  }
  const str = String(value).trim();
  if (str.length === 0) return "( empty )";
  return str.length > 400 ? str.slice(0, 400) + "…" : str;
}

/** Returns added items in `after` that are not in `before`. */
function arrayDelta(before: string[], after: string[]): { added: string[]; removed: string[] } {
  const bSet = new Set(before);
  const aSet = new Set(after);
  return {
    added: after.filter((x) => !bSet.has(x)),
    removed: before.filter((x) => !aSet.has(x)),
  };
}

/** Deep equality check (handles primitives, arrays of primitives, plain objects). */
function isEqual(a: unknown, b: unknown): boolean {
  if (a === b) return true;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    return a.every((v, i) => isEqual(v, b[i]));
  }
  if (typeof a === "object" && typeof b === "object" && a !== null && b !== null) {
    const ka = Object.keys(a as object);
    const kb = Object.keys(b as object);
    if (ka.length !== kb.length) return false;
    return ka.every((k) =>
      isEqual((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k]),
    );
  }
  return false;
}

const isBlank = (value: unknown) =>
  value === undefined || value === null || value === "" || (Array.isArray(value) && value.length === 0);

/** An object, or a list of them: something whose parts can be compared one by one. */
function isNested(value: unknown): value is Record<string, unknown> {
  if (Array.isArray(value)) return value.some((item) => typeof item === "object");
  return typeof value === "object" && value !== null;
}

/**
 * Lists the fields that differ between two objects, however deeply nested.
 * Lists of strings stay whole, so the review can show added and removed items.
 */
export function computeDiff(
  before: Record<string, unknown>,
  after: Record<string, unknown>,
  parent?: Pick<DiffEntry, "path" | "label">,
): DiffEntry[] {
  return [...new Set([...Object.keys(before), ...Object.keys(after)])].flatMap((key) => {
    const [old, next] = [before[key], after[key]];
    if (isEqual(old, next) || (isBlank(old) && isBlank(next))) return [];

    // Items of a list are counted from one.
    const name = /^\d+$/.test(key) ? String(Number(key) + 1) : toLabel(key);
    const path = parent ? `${parent.path}.${key}` : key;
    const label = parent ? `${parent.label} › ${name}` : name;
    if ((isNested(old) || isBlank(old)) && (isNested(next) || isBlank(next))) {
      return computeDiff(isNested(old) ? old : {}, isNested(next) ? next : {}, { path, label });
    }
    const type = old === undefined ? "added" : next === undefined ? "removed" : "changed";
    return [{ path, label, before: old, after: next, type }];
  });
}

/** For string-array fields, compute the item-level delta for display. */
export function getArrayDelta(
  before: unknown,
  after: unknown,
): { added: string[]; removed: string[] } | null {
  if (
    Array.isArray(before) &&
    Array.isArray(after) &&
    before.every((v) => typeof v === "string") &&
    after.every((v) => typeof v === "string")
  ) {
    return arrayDelta(before as string[], after as string[]);
  }
  return null;
}
