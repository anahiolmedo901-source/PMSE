import type { Locale } from "@/i18n/config";
import { DEFAULT_PHONE_COUNTRY, PHONE_COUNTRIES } from "@/lib/telefono";

interface PhoneInputProps {
  id: string;
  lang: Locale;
  /** Campo del número; la lada va en `${name}Country`. */
  name?: string;
  countryLabel: string;
  inputClass: string;
  required?: boolean;
  invalid?: boolean;
  defaultCountry?: string;
  defaultNumber?: string;
  describedBy?: string;
}

/** Teléfono con recuadro de lada por país antes del número. */
export function PhoneInput({ id, lang, name = "phone", countryLabel, inputClass, required, invalid, defaultCountry, defaultNumber, describedBy }: PhoneInputProps) {
  return (
    <div className="flex gap-2">
      {/* El ancho va en el contenedor: inputClass trae w-full. */}
      <div className="w-[7.5rem] shrink-0 sm:w-[9.5rem]">
      <select
        id={`${id}-country`}
        name={`${name}Country`}
        aria-label={countryLabel}
        defaultValue={defaultCountry ?? DEFAULT_PHONE_COUNTRY}
        autoComplete="tel-country-code"
        className={`${inputClass} px-2 font-mono`}
      >
        {PHONE_COUNTRIES.map((c) => (
          <option key={c.iso} value={c.iso}>
            {c.iso} +{c.dial} · {c[lang]}
          </option>
        ))}
      </select>
      </div>
      <input
        id={id}
        name={name}
        type="tel"
        required={required}
        maxLength={22}
        autoComplete="tel-national"
        defaultValue={defaultNumber}
        aria-invalid={invalid || undefined}
        aria-describedby={describedBy}
        className={`${inputClass} min-w-0 flex-1 basis-0 font-mono`}
      />
    </div>
  );
}
