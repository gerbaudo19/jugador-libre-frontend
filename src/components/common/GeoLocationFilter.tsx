'use client';

import React, { useState, useEffect } from 'react';
import { getGeoCountries, getGeoStates, getGeoCities, GeoState } from '../../data/geo-locations';
import { useLanguage } from '@/context/LanguageContext';

interface GeoLocationFilterProps {
  country?: string;
  state?: string;
  city?: string;
  onChange: (geo: { country: string; state: string; city: string }) => void;
  className?: string;
  compact?: boolean;
  showAllCountriesOption?: boolean;
}

const COUNTRY_EN_LABELS: Record<string, string> = {
  'España': 'Spain',
  'Estados Unidos': 'United States',
  'Brasil': 'Brazil',
  'Italia': 'Italy',
  'Francia': 'France',
  'Alemania': 'Germany',
  'Reino Unido': 'United Kingdom',
  'Inglaterra': 'England',
  'México': 'Mexico',
  'República Dominicana': 'Dominican Republic',
  'Otro País': 'Other Country',
};

function translateGeoOption(name: string, isEn: boolean): string {
  if (!isEn) return name;
  if (COUNTRY_EN_LABELS[name]) return COUNTRY_EN_LABELS[name];
  if (name === 'Otra Provincia / Estado') return 'Other State / Province';
  if (name === 'Internacional / Otras Localidades') return 'International / Other Locations';
  if (name === 'Otra Localidad / A especificar') return 'Other City / To be specified';
  if (name === 'Ciudad / Sede a especificar en la descripción') return 'City / Venue specified in description';
  return name;
}

export function GeoLocationFilter({
  country = '',
  state = '',
  city = '',
  onChange,
  className = '',
  compact = false,
  showAllCountriesOption = true,
}: GeoLocationFilterProps) {
  const { isEn, tx } = useLanguage();
  const [selectedCountry, setSelectedCountry] = useState(country);
  const [selectedState, setSelectedState] = useState(state);
  const [selectedCity, setSelectedCity] = useState(city);

  useEffect(() => {
    setSelectedCountry(country);
  }, [country]);

  useEffect(() => {
    setSelectedState(state);
  }, [state]);

  useEffect(() => {
    setSelectedCity(city);
  }, [city]);

  const countries = getGeoCountries();
  const availableStates: GeoState[] = selectedCountry ? getGeoStates(selectedCountry) : [];
  const availableCities: string[] = selectedCountry && selectedState ? getGeoCities(selectedCountry, selectedState) : [];

  const handleCountryChange = (newCountry: string) => {
    setSelectedCountry(newCountry);
    setSelectedState('');
    setSelectedCity('');
    onChange({ country: newCountry, state: '', city: '' });
  };

  const handleStateChange = (newState: string) => {
    setSelectedState(newState);
    setSelectedCity('');
    onChange({ country: selectedCountry, state: newState, city: '' });
  };

  const handleCityChange = (newCity: string) => {
    setSelectedCity(newCity);
    onChange({ country: selectedCountry, state: selectedState, city: newCity });
  };

  return (
    <div className={className}>
      <div
        className={`grid gap-3 ${
          compact
            ? 'grid-cols-1 sm:grid-cols-3'
            : 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3'
        }`}
      >
        {/* 1. Selector de País */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
            {tx('País', 'Country')}
          </label>
          <select
            value={selectedCountry}
            onChange={(e) => handleCountryChange(e.target.value)}
            className="form-select h-10 text-xs sm:text-[13px] rounded-none bg-[#0E1311] border border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:bg-[#0E1311] focus:outline-none pr-8 w-full cursor-pointer transition-colors"
            data-testid="geo-select-country"
          >
            {showAllCountriesOption && (
              <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
                {tx('Todos los países', 'All countries')}
              </option>
            )}
            {countries.map((c) => (
              <option key={c.code} value={c.name} className="bg-[#0E1311] text-[#ECEAE4]">
                {translateGeoOption(c.name, isEn)}
              </option>
            ))}
          </select>
        </div>

        {/* 2. Selector de Provincia / Estado */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
            {tx('Provincia / Estado', 'State / Province')}
          </label>
          <select
            value={selectedState}
            onChange={(e) => handleStateChange(e.target.value)}
            disabled={!selectedCountry || availableStates.length === 0}
            className={`form-select h-10 text-xs sm:text-[13px] rounded-none border pr-8 w-full transition-colors ${
              !selectedCountry || availableStates.length === 0
                ? 'bg-[#0A0D0C] border-white/[0.06] text-[#A0A8A3]/50 cursor-not-allowed opacity-60'
                : 'bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:bg-[#0E1311] focus:outline-none cursor-pointer'
            }`}
            data-testid="geo-select-state"
          >
            <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
              {!selectedCountry
                ? tx('Primero elige un país', 'Select a country first')
                : tx('Todas las provincias', 'All states / provinces')}
            </option>
            {availableStates.map((s: GeoState) => (
              <option key={s.code} value={s.name} className="bg-[#0E1311] text-[#ECEAE4]">
                {translateGeoOption(s.name, isEn)}
              </option>
            ))}
          </select>
        </div>

        {/* 3. Selector de Ciudad / Localidad */}
        <div className="relative">
          <label className="block text-xs font-medium text-[#A0A8A3] mb-1.5">
            {tx('Ciudad / Localidad', 'City / Town')}
          </label>
          <select
            value={selectedCity}
            onChange={(e) => handleCityChange(e.target.value)}
            disabled={!selectedState || availableCities.length === 0}
            className={`form-select h-10 text-xs sm:text-[13px] rounded-none border pr-8 w-full transition-colors ${
              !selectedState || availableCities.length === 0
                ? 'bg-[#0A0D0C] border-white/[0.06] text-[#A0A8A3]/50 cursor-not-allowed opacity-60'
                : 'bg-[#0E1311] border-white/[0.12] text-[#ECEAE4] focus:border-white/[0.3] focus:bg-[#0E1311] focus:outline-none cursor-pointer'
            }`}
            data-testid="geo-select-city"
          >
            <option value="" className="bg-[#0E1311] text-[#ECEAE4]">
              {!selectedState
                ? tx('Elige una provincia', 'Select a state / province')
                : tx('Todas las localidades', 'All cities / towns')}
            </option>
            {availableCities.map((ct: string) => (
              <option key={ct} value={ct} className="bg-[#0E1311] text-[#ECEAE4]">
                {translateGeoOption(ct, isEn)}
              </option>
            ))}
          </select>
        </div>
      </div>
    </div>
  );
}
