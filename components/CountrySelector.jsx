'use client';

import { useState, useRef, useEffect } from 'react';
import { useCountry } from '../contexts/CountryContext';

export default function CountrySelector() {
  const { countries, selectedCountry, selectCountry, loading, error } = useCountry();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  useEffect(() => {
    function handleClickOutside(event) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
      return () => document.removeEventListener('mousedown', handleClickOutside);
    }
  }, [isOpen]);

  const handleSelect = (country) => {
    selectCountry(country);
    setIsOpen(false);
  };

  if (loading) {
    return (
      <div className='country-selector'>
        <div className='country-selector-btn loading'>
          <span className='country-loader'>···</span>
        </div>
      </div>
    );
  }

  // On error or no countries, render nothing — user can use Import page
  if (error || countries.length === 0) return null;

  return (
    <div className='country-selector' ref={dropdownRef}>
      <button
        className={'country-selector-btn' + (isOpen ? ' open' : '')}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup='listbox'
      >
        {selectedCountry ? (
          <>
            <span className='country-name'>{selectedCountry.countryName}</span>
            <span className='country-code'>({selectedCountry.couCode})</span>
          </>
        ) : (
          <span>Select Country</span>
        )}
        <span className='dropdown-arrow'>{isOpen ? '▲' : '▼'}</span>
      </button>

      {isOpen && (
        <div className='country-dropdown' role='listbox'>
          {countries.map((country) => (
            <button
              key={country.id}
              className={'country-option' + (selectedCountry && selectedCountry.id === country.id ? ' selected' : '')}
              onClick={() => handleSelect(country)}
              role='option'
              aria-selected={selectedCountry && selectedCountry.id === country.id}
            >
              <span className='country-name'>{country.countryName}</span>
              <span className='country-code-small'>({country.couCode})</span>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
