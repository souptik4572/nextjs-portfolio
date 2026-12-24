"use client";

import { useId } from "react";
import { ArrowUp, Plus, Trash2 } from "lucide-react";
import { Controller, type Control, type FieldValues, type Path } from "react-hook-form";
import FormField, { inputClass } from "./FormField";

interface RowField {
  name: string;
  label: string;
  placeholder?: string;
  type?: "text" | "number" | "multiline";
  /** Turns the field into a list to choose from: value → label. */
  options?: Record<string, string>;
}

interface RowsFieldProps<T extends FieldValues> {
  control: Control<T>;
  name: Path<T>;
  fields: RowField[];
  /** What one row is called, e.g. "outcome". */
  item: string;
}

type Row = Record<string, string | number>;
type RowErrors = Partial<Record<string, { message?: string }>>[];

const BUTTON =
  "w-9 h-9 flex items-center justify-center rounded-xl text-slate-400 transition-colors disabled:opacity-30";

/** Edits a list of objects: one block per row, which can be added, removed and moved up. */
export default function RowsField<T extends FieldValues>({
  control,
  name,
  fields,
  item,
}: RowsFieldProps<T>) {
  const listId = useId();

  return (
    <Controller
      control={control}
      name={name}
      render={({ field: { value, onChange }, fieldState }) => {
        const rows: Row[] = value ?? [];
        const errors = fieldState.error as RowErrors | undefined;
        const change = (at: number, patch: Row) =>
          onChange(rows.map((row, i) => (i === at ? { ...row, ...patch } : row)));
        const moveUp = (at: number) =>
          onChange([...rows.slice(0, at - 1), rows[at], rows[at - 1], ...rows.slice(at + 1)]);

        return (
          <div className="space-y-3">
            {rows.map((row, at) => (
              <div
                key={at}
                role="group"
                aria-label={`${item} ${at + 1}`}
                className="rounded-xl border border-black/[0.08] dark:border-white/[0.08] p-3"
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="text-[12px] font-semibold text-slate-500 dark:text-slate-400 first-letter:uppercase">
                    {item} {at + 1}
                  </span>
                  <span className="flex">
                    <button
                      type="button"
                      onClick={() => moveUp(at)}
                      disabled={at === 0}
                      aria-label={`Move ${item} ${at + 1} up`}
                      className={`${BUTTON} hover:text-[#007AFF] hover:bg-[#007AFF]/[0.08]`}
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      onClick={() => onChange(rows.filter((_, i) => i !== at))}
                      aria-label={`Delete ${item} ${at + 1}`}
                      className={`${BUTTON} hover:text-red-400 hover:bg-red-500/10`}
                    >
                      <Trash2 size={14} />
                    </button>
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {fields.map(({ name: key, label, placeholder, type = "text", options }) => {
                    const id = `${listId}-${at}-${key}`;
                    const error = errors?.[at]?.[key]?.message;
                    const props = {
                      id,
                      value: row[key] ?? "",
                      placeholder,
                      className: inputClass(Boolean(error)),
                    };
                    return (
                      <div key={key} className={type === "multiline" ? "sm:col-span-2" : undefined}>
                        <FormField label={label} htmlFor={id} error={error}>
                          {options ? (
                            <select {...props} onChange={(e) => change(at, { [key]: e.target.value })}>
                              {Object.entries(options).map(([option, text]) => (
                                <option key={option} value={option}>
                                  {text}
                                </option>
                              ))}
                            </select>
                          ) : type === "multiline" ? (
                            <textarea
                              {...props}
                              rows={2}
                              onChange={(e) => change(at, { [key]: e.target.value })}
                            />
                          ) : (
                            <input
                              {...props}
                              type={type}
                              onChange={({ target }) =>
                                change(at, {
                                  [key]:
                                    type === "number" && target.value !== ""
                                      ? Number(target.value)
                                      : target.value,
                                })
                              }
                            />
                          )}
                        </FormField>
                      </div>
                    );
                  })}
                </div>
              </div>
            ))}
            <button
              type="button"
              onClick={() =>
                onChange([...rows, Object.fromEntries(fields.map((field) => [field.name, ""]))])
              }
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[8px] text-[13px] text-[#007AFF] dark:text-[#4DB8FF] hover:bg-[#007AFF]/[0.07] dark:hover:bg-[#0A84FF]/[0.10] transition-colors border border-dashed border-[#007AFF]/30 dark:border-[#0A84FF]/30"
            >
              <Plus size={14} />
              Add {item}
            </button>
          </div>
        );
      }}
    />
  );
}
