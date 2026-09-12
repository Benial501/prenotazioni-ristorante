"use client";

import { formatPriceDelta } from "@/lib/money";
import { formatOptionLabel } from "@/lib/option-label";
import type { MenuOptionGroup } from "@/types";

/**
 * Un gruppo di opzioni di un prodotto (Formato, Ingredienti da
 * togliere, Extra...). Si adatta da solo:
 *
 *  • scelta singola  → pulsanti radio
 *  • scelta multipla → caselle di spunta
 *
 * L'admin non deve conoscere questa distinzione: la deduce dal tipo e
 * dal numero massimo di scelte impostato sul gruppo.
 */
export function OptionGroup({
  group,
  selectedIds,
  onToggle,
  currency,
  error,
}: {
  group: MenuOptionGroup;
  selectedIds: string[];
  onToggle: (optionId: string) => void;
  currency: string;
  error?: string;
}) {
  const singleChoice = group.type === "VARIANT" || group.maxSelect === 1;
  const inputType = singleChoice ? "radio" : "checkbox";

  const maxReached =
    !singleChoice && group.maxSelect > 0 && selectedIds.length >= group.maxSelect;

  return (
    <fieldset className="border-t border-line px-4 py-5 sm:px-6">
      <legend className="flex w-full flex-wrap items-baseline gap-2 pb-1">
        <span className="font-display text-base font-semibold">{group.name}</span>
        {group.required || group.minSelect > 0 ? (
          <span className="rounded-full bg-brand-soft px-2 py-0.5 text-xs font-semibold text-brand">
            Obbligatorio
          </span>
        ) : (
          <span className="text-xs text-faint">Facoltativo</span>
        )}
      </legend>

      {(group.helpText || group.maxSelect > 1) && (
        <p className="mb-3 text-sm text-muted">
          {group.helpText}
          {group.helpText && group.maxSelect > 1 ? " · " : ""}
          {group.maxSelect > 1 ? `Massimo ${group.maxSelect}` : ""}
        </p>
      )}

      {error && (
        <p role="alert" className="mb-3 text-sm font-medium text-[#b91c1c]">
          {error}
        </p>
      )}

      <div className="flex flex-col gap-1">
        {group.options.map((option) => {
          const checked = selectedIds.includes(option.id);
          const disabled = !checked && maxReached;

          return (
            <label
              key={option.id}
              className={[
                "flex cursor-pointer items-center gap-3 rounded-xl px-3 py-2.5 transition-colors",
                checked ? "bg-brand-softer" : "hover:bg-canvas",
                disabled ? "cursor-not-allowed opacity-45" : "",
              ].join(" ")}
            >
              <input
                type={inputType}
                name={group.id}
                checked={checked}
                disabled={disabled}
                onChange={() => onToggle(option.id)}
                className="h-5 w-5 shrink-0 accent-[var(--brand)]"
              />
              <span className="flex-1 text-[15px]">
                {formatOptionLabel(group.type, option.name)}
              </span>
              {option.priceDelta !== 0 && (
                <span className="shrink-0 text-sm font-semibold tabular-nums text-muted">
                  {formatPriceDelta(option.priceDelta, currency)}
                </span>
              )}
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
