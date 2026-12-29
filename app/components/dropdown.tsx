"use client";

import { useState } from "react";

export interface DropdownOption {
  id: string;
  label: string;
  color?: string;
}

type DropdownProps = {
  label: string;
  placeholder: string;
  options: DropdownOption[];
  selectedIds: string[];
  onToggle: (id: string) => void;
  onCreate?: (name: string, hex?: string) => Promise<DropdownOption>;
  colorOptions?: boolean;
  multiple?: boolean;
  disabled?: boolean;
};

export default function Dropdown({
  label,
  placeholder,
  options,
  selectedIds,
  onToggle,
  onCreate,
  colorOptions = false,
  multiple = true,
  disabled = false,
}: DropdownProps) {
  const [open, setOpen] = useState(false);
  const [creating, setCreating] = useState(false);
  const [name, setName] = useState("");
  const [hex, setHex] = useState("#D4AF37");
  const [saving, setSaving] = useState(false);
  const [createError, setCreateError] = useState("");

  async function saveOption() {
    if (!onCreate || !name.trim() || saving) return;
    setSaving(true);
    setCreateError("");
    try {
      const created = await onCreate(name.trim(), colorOptions ? hex : undefined);
      if (!selectedIds.includes(created.id)) onToggle(created.id);
      setName("");
      setHex("#D4AF37");
      setCreating(false);
      setOpen(false);
    } catch {
      setCreateError(`Could not create this ${label.toLowerCase()}. Try again.`);
    } finally {
      setSaving(false);
    }
  }

  const selected = options.filter((option) => selectedIds.includes(option.id));

  return (
    <div className="field-label">
      <span>{label}</span>
      <div className="relative mt-2">
        <button
          type="button"
          disabled={disabled}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="flex min-h-11 w-full items-center justify-between gap-3 rounded-lg border border-gray-200 bg-white px-3 py-2 text-left text-sm text-[#171717] disabled:opacity-50"
        >
          <span className="flex min-w-0 flex-wrap gap-1.5">
            {selected.length && !multiple ? (
              <span className="inline-flex items-center gap-2 py-1 text-sm">
                {selected[0].color && <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: selected[0].color }} />}
                {selected[0].label}
              </span>
            ) : selected.length ? selected.map((option) => (
              <span key={option.id} className="inline-flex items-center gap-1.5 rounded-full bg-[#F4F2ED] px-2.5 py-1 text-xs">
                {option.color && <span className="h-3 w-3 rounded-full border border-black/10" style={{ backgroundColor: option.color }} />}
                {option.label}
              </span>
            )) : <span className="py-1 text-gray-400">{placeholder}</span>}
          </span>
          <svg
            aria-hidden="true"
            viewBox="0 0 20 20"
            fill="none"
            className={`h-4 w-4 shrink-0 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`}
          >
            <path
              d="m5 7.5 5 5 5-5"
              stroke="currentColor"
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth="1.7"
            />
          </svg>
        </button>
        {open && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 overflow-hidden rounded-lg border border-gray-200 bg-white shadow-lg">
            <div className="max-h-56 overflow-y-auto p-1">
              {options.length ? options.map((option) => {
                const checked = selectedIds.includes(option.id);
                return (
                  <button key={option.id} type="button" role="option" aria-selected={checked} onClick={() => { onToggle(option.id); if (!multiple) setOpen(false); }} className="flex w-full items-center gap-2.5 rounded-md px-3 py-2 text-left text-sm hover:bg-gray-50">
                    <span className={`flex h-4 w-4 items-center justify-center border ${multiple ? "rounded" : "rounded-full"} ${checked ? "border-accent bg-accent text-white" : "border-gray-300"}`}>
                      {checked && (multiple ? <svg aria-hidden="true" viewBox="0 0 16 16" className="h-3 w-3" fill="none"><path d="m3 8 3.2 3.2L13 4.5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg> : <span className="h-1.5 w-1.5 rounded-full bg-white" />)}
                    </span>
                    {option.color && <span className="h-4 w-4 rounded-full border border-black/10" style={{ backgroundColor: option.color }} />}
                    <span className="flex-1">{option.label}</span>
                  </button>
                );
              }) : <p className="px-3 py-2 text-sm text-gray-500">No options yet.</p>}
            </div>
            {creating && onCreate ? (
              <div className="border-t border-gray-100 p-3">
                <label className="block text-xs font-semibold text-gray-600">
                  New {label.toLowerCase()}
                  <input autoFocus value={name} onChange={(event) => setName(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter") { event.preventDefault(); void saveOption(); } }} placeholder={colorOptions ? "e.g. Midnight Black" : "e.g. Linen"} className="mt-1 h-10 w-full rounded-md border border-gray-200 px-3 text-sm font-normal text-[#171717] outline-none focus:border-accent" />
                </label>
                {createError && <p role="alert" className="mt-2 text-xs text-red-600">{createError}</p>}
                {colorOptions && <label className="mt-2 flex items-center gap-2 text-xs font-semibold text-gray-600">Color <input aria-label="New color value" type="color" value={hex} onChange={(event) => setHex(event.target.value.toUpperCase())} className="h-8 w-10 cursor-pointer rounded border border-gray-200 p-0.5" /><span className="font-mono">{hex}</span></label>}
                <div className="mt-3 flex justify-end gap-2">
                  <button type="button" onClick={() => { setCreating(false); setName(""); }} className="rounded-md px-3 py-1.5 text-xs text-gray-600 hover:bg-gray-100">Cancel</button>
                  <button type="button" disabled={!name.trim() || saving} onClick={() => void saveOption()} className="rounded-md bg-[#171717] px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50">{saving ? "Creating…" : "Create and select"}</button>
                </div>
              </div>
            ) : onCreate ? (
              <button type="button" onClick={() => setCreating(true)} className="flex w-full items-center gap-2 border-t border-gray-100 px-3 py-2.5 text-left text-sm font-medium text-accent hover:bg-gray-50">＋ Create new {label.toLowerCase()}</button>
            ) : null}
          </div>
        )}
      </div>
      {open && <button type="button" aria-label="Close options" className="fixed inset-0 z-10 cursor-default" onClick={() => setOpen(false)} />}
    </div>
  );
}
