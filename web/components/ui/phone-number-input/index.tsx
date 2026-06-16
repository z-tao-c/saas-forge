'use client';

import clsx from 'clsx';
import { useEffect, useState } from 'react';
import { Select } from '../select';

const COUNTRIES = [
  { iso: 'CN', name: 'China', dialCode: '+86' },
  { iso: 'HK', name: 'Hong Kong', dialCode: '+852' },
  { iso: 'US', name: 'United States', dialCode: '+1' },
  { iso: 'CA', name: 'Canada', dialCode: '+1' },
  { iso: 'GB', name: 'United Kingdom', dialCode: '+44' },
  { iso: 'JP', name: 'Japan', dialCode: '+81' },
  { iso: 'KR', name: 'South Korea', dialCode: '+82' },
  { iso: 'SG', name: 'Singapore', dialCode: '+65' },
  { iso: 'MY', name: 'Malaysia', dialCode: '+60' },
  { iso: 'TH', name: 'Thailand', dialCode: '+66' },
  { iso: 'VN', name: 'Vietnam', dialCode: '+84' },
  { iso: 'ID', name: 'Indonesia', dialCode: '+62' },
  { iso: 'PH', name: 'Philippines', dialCode: '+63' },
  { iso: 'IN', name: 'India', dialCode: '+91' },
  { iso: 'AU', name: 'Australia', dialCode: '+61' },
  { iso: 'DE', name: 'Germany', dialCode: '+49' },
  { iso: 'FR', name: 'France', dialCode: '+33' },
] as const;

type Country = (typeof COUNTRIES)[number];
type CountryIso = Country['iso'];

const COUNTRIES_BY_DIAL_CODE = [...COUNTRIES].sort(
  (left, right) => right.dialCode.length - left.dialCode.length,
);

export type PhoneNumberInputProps = {
  autoComplete?: string;
  className?: string;
  defaultCountry?: CountryIso;
  disabled?: boolean;
  hint?: string;
  label: string;
  onChange: (value: string) => void;
  placeholder?: string;
  tone?: 'app' | 'auth';
  value: string;
};

export function PhoneNumberInput({
  autoComplete = 'tel-national',
  className,
  defaultCountry = 'CN',
  disabled,
  hint,
  label,
  onChange,
  placeholder,
  tone = 'auth',
  value,
}: PhoneNumberInputProps) {
  const [selectedCountryIso, setSelectedCountryIso] =
    useState<CountryIso>(defaultCountry);
  const { country, localNumber } = splitPhoneNumber(value, selectedCountryIso);

  useEffect(() => {
    if (!value.trim().startsWith('+')) {
      return;
    }

    setSelectedCountryIso(country.iso);
  }, [country.iso, value]);

  function handleCountryChange(nextIso: string) {
    const nextCountry = getCountry(nextIso as CountryIso);
    setSelectedCountryIso(nextCountry.iso);
    onChange(localNumber ? `${nextCountry.dialCode}${localNumber}` : '');
  }

  function handleLocalNumberChange(nextValue: string) {
    const nextLocalNumber = nextValue.replace(/\D/g, '');
    onChange(nextLocalNumber ? `${country.dialCode}${nextLocalNumber}` : '');
  }

  return (
    <label className={clsx('block', className)}>
      <div className="mb-2 flex items-center justify-between gap-3">
        <span
          className={clsx(
            'text-[11px] font-semibold uppercase tracking-[0.28em]',
            tone === 'auth' ? 'text-white/76' : 'text-[var(--text-primary)]',
          )}
        >
          {label}
        </span>
        {hint ? (
          <span
            className={clsx(
              'text-[11px]',
              tone === 'auth' ? 'text-white/38' : 'text-[var(--text-muted)]',
            )}
          >
            {hint}
          </span>
        ) : null}
      </div>
      <div className="grid grid-cols-[150px_minmax(0,1fr)] gap-2">
        <Select
          ariaLabel={`${label} country code`}
          className={clsx('px-3', tone === 'app' && 'h-[46px]')}
          disabled={disabled}
          onValueChange={handleCountryChange}
          tone={tone}
          value={country.iso}
        >
          {COUNTRIES.map((item) => (
            <option key={item.iso} value={item.iso}>
              <span className="inline-flex items-center gap-2">
                <FlagImage country={item} />
                <span>{item.dialCode}</span>
              </span>
            </option>
          ))}
        </Select>
        <input
          autoComplete={autoComplete}
          className={clsx(
            'h-[46px] min-w-0 rounded-2xl border px-4 text-sm outline-none transition duration-200 disabled:cursor-not-allowed disabled:opacity-60',
            tone === 'auth'
              ? 'border-white/10 bg-white/5 text-white placeholder:text-white/28 focus:border-violet-400/60 focus:bg-white/[0.07] focus:ring-4 focus:ring-violet-500/15'
              : 'theme-input placeholder:text-[var(--text-muted)] hover:border-[var(--border-strong)] focus:border-[var(--border-strong)] focus:ring-4 focus:ring-[var(--accent-ring)]',
          )}
          disabled={disabled}
          inputMode="tel"
          onChange={(event) => handleLocalNumberChange(event.target.value)}
          placeholder={placeholder}
          type="tel"
          value={localNumber}
        />
      </div>
    </label>
  );
}

function splitPhoneNumber(
  value: string,
  defaultCountryIso: CountryIso,
): { country: Country; localNumber: string } {
  const normalizedValue = value.trim().replace(/[\s()-]/g, '');
  const defaultCountry = getCountry(defaultCountryIso);

  if (!normalizedValue) {
    return {
      country: defaultCountry,
      localNumber: '',
    };
  }

  if (!normalizedValue.startsWith('+')) {
    return {
      country: defaultCountry,
      localNumber: normalizedValue.replace(/\D/g, ''),
    };
  }

  const country =
    COUNTRIES_BY_DIAL_CODE.find((item) =>
      normalizedValue.startsWith(item.dialCode),
    ) ?? defaultCountry;

  return {
    country,
    localNumber: normalizedValue
      .slice(country.dialCode.length)
      .replace(/\D/g, ''),
  };
}

function getCountry(iso: CountryIso): Country {
  return COUNTRIES.find((country) => country.iso === iso) ?? COUNTRIES[0];
}

function FlagImage({ country }: { country: Country }) {
  return (
    <img
      alt={`${country.name} flag`}
      className="h-4 w-5 shrink-0 rounded-[3px] object-cover shadow-[0_0_0_1px_rgba(255,255,255,0.16)]"
      height={16}
      loading="lazy"
      src={getTwemojiFlagUrl(country.iso)}
      width={20}
    />
  );
}

function getTwemojiFlagUrl(iso: CountryIso) {
  const codepoints = iso
    .toLowerCase()
    .split('')
    .map((char) => (0x1f1e6 + char.charCodeAt(0) - 97).toString(16))
    .join('-');

  return `https://cdn.jsdelivr.net/gh/twitter/twemoji@14.0.2/assets/svg/${codepoints}.svg`;
}
