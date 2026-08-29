'use client';

import { createContext, useContext, useState, useEffect } from 'react';

const CountryContext = createContext();

export function CountryProvider({ children }) {
  const [countries, setCountries] = useState([]);
  const [selectedCountry, setSelectedCountry] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchCountries();
  }, []);

  const fetchCountries = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch('/api/countries');
      
      if (!response.ok) {
        throw new Error('HTTP error! status: ' + response.status);
      }
      
      const data = await response.json();
      
      if (data.success && data.countries && Array.isArray(data.countries)) {
        setCountries(data.countries);
        
        const savedCountry = sessionStorage.getItem('axis-selected-country');
        if (savedCountry) {
          const parsed = JSON.parse(savedCountry);
          setSelectedCountry(parsed);
        } else if (data.countries.length > 0) {
          setSelectedCountry(data.countries[0]);
        }
      } else {
        throw new Error(data.error || 'Invalid response format');
      }
    } catch (err) {
      setError(err.message);
      console.error('Failed to fetch countries:', err);
    } finally {
      setLoading(false);
    }
  };

  const selectCountry = (country) => {
    setSelectedCountry(country);
    sessionStorage.setItem('axis-selected-country', JSON.stringify(country));
  };

  return (
    <CountryContext.Provider
      value={{
        countries,
        selectedCountry,
        selectCountry,
        loading,
        error,
        refetch: fetchCountries
      }}
    >
      {children}
    </CountryContext.Provider>
  );
}

export function useCountry() {
  const context = useContext(CountryContext);
  if (!context) {
    throw new Error('useCountry must be used within CountryProvider');
  }
  return context;
}
