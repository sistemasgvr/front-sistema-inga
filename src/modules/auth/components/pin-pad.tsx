"use client";

import { useEffect } from "react";
import { Icon } from "@/components/ui/icon";

export const PIN_MIN = 4;
export const PIN_MAX = 6;

type PinPadProps = {
  value: string;
  onChange: (pin: string) => void;
  /** Al pulsar Enter en el teclado físico. */
  onSubmit?: () => void;
  error?: string;
  disabled?: boolean;
};

const TECLAS = ["1", "2", "3", "4", "5", "6", "7", "8", "9"];

/**
 * Teclado numérico para marcar el PIN (pantallas táctiles). También acepta el
 * teclado físico: dígitos, Retroceso, Escape y Enter.
 */
export function PinPad({ value, onChange, onSubmit, error, disabled }: PinPadProps) {
  const agregar = (digito: string) => {
    if (disabled || value.length >= PIN_MAX) return;
    onChange(value + digito);
  };
  const borrar = () => !disabled && onChange(value.slice(0, -1));
  const limpiar = () => !disabled && onChange("");

  useEffect(() => {
    const alPresionar = (e: KeyboardEvent) => {
      if (disabled || e.ctrlKey || e.metaKey || e.altKey) return;
      if (/^\d$/.test(e.key)) {
        e.preventDefault();
        if (value.length < PIN_MAX) onChange(value + e.key);
      } else if (e.key === "Backspace") {
        e.preventDefault();
        onChange(value.slice(0, -1));
      } else if (e.key === "Escape") {
        onChange("");
      } else if (e.key === "Enter") {
        e.preventDefault();
        onSubmit?.();
      }
    };
    window.addEventListener("keydown", alPresionar);
    return () => window.removeEventListener("keydown", alPresionar);
  }, [value, onChange, onSubmit, disabled]);

  const teclaBase =
    "flex h-14 items-center justify-center rounded-xl border text-xl font-semibold transition-colors select-none disabled:cursor-not-allowed disabled:opacity-50 sm:h-16";
  const teclaNumero = `${teclaBase} border-gray-200 bg-white text-gray-800 hover:bg-gray-50 active:bg-brand-50 active:border-brand-300 dark:border-gray-800 dark:bg-gray-900 dark:text-white/90 dark:hover:bg-white/[0.03]`;
  const teclaAccion = `${teclaBase} border-transparent bg-gray-100 text-gray-600 hover:bg-gray-200 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700`;

  return (
    <div>
      {/* Casillas: cuántos dígitos lleva, sin mostrarlos. */}
      <div
        className="mb-2 flex justify-center gap-3"
        role="status"
        aria-label={`PIN: ${value.length} dígitos ingresados`}
      >
        {Array.from({ length: PIN_MAX }, (_, i) => {
          const lleno = i < value.length;
          const opcional = i >= PIN_MIN;
          return (
            <span
              key={i}
              className={`h-4 w-4 rounded-full border-2 transition-colors ${
                lleno
                  ? error
                    ? "border-error-500 bg-error-500"
                    : "border-brand-500 bg-brand-500"
                  : error
                    ? "border-error-300"
                    : opcional
                      ? "border-dashed border-gray-300 dark:border-gray-700"
                      : "border-gray-300 dark:border-gray-600"
              }`}
            />
          );
        })}
      </div>
      <p
        className={`mb-5 min-h-5 text-center text-xs ${
          error ? "text-error-500" : "text-gray-500 dark:text-gray-400"
        }`}
      >
        {error ?? `De ${PIN_MIN} a ${PIN_MAX} dígitos`}
      </p>

      <div className="grid grid-cols-3 gap-3">
        {TECLAS.map((digito) => (
          <button
            key={digito}
            type="button"
            className={teclaNumero}
            onClick={() => agregar(digito)}
            disabled={disabled}
          >
            {digito}
          </button>
        ))}
        <button
          type="button"
          className={teclaAccion}
          onClick={limpiar}
          disabled={disabled || !value}
          aria-label="Limpiar PIN"
        >
          <Icon name="mdi:close" size={22} />
        </button>
        <button
          type="button"
          className={teclaNumero}
          onClick={() => agregar("0")}
          disabled={disabled}
        >
          0
        </button>
        <button
          type="button"
          className={teclaAccion}
          onClick={borrar}
          disabled={disabled || !value}
          aria-label="Borrar último dígito"
        >
          <Icon name="mdi:backspace-outline" size={22} />
        </button>
      </div>
    </div>
  );
}
