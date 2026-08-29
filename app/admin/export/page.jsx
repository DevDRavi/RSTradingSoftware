'use client';

import { useState } from 'react';
import Link from 'next/link';

function toCSV(countries) {
  const header = 'id,couCode,countryName';
  const rows = countries.map(c => `${c.id},"${c.couCode}","${c.countryName}"`);
  return [header, ...rows].join('\n');
}

function toXML(countries) {
  const items = countries
    .map(c => `  <country>\n    <id>${c.id}</id>\n    <couCode>${c.couCode}</couCode>\n    <countryName>${c.countryName}</countryName>\n  </country>`)
    .join('\n');
  return `<?xml version="1.0" encoding="UTF-8"?>\n<countries>\n${items}\n</countries>`;
}

function download(content, filename, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export default function ExportPage() {
  const [format, setFormat] = useState('json');
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState(null);

  const handleExport = async () => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/countries');
      const data = await res.json();
      if (!data.success || !data.countries?.length) {
        setStatus({ success: false, error: 'No countries found in database.' });
        return;
      }
      const countries = data.countries;
      if (format === 'json') {
        download(JSON.stringify({ countries }, null, 2), 'countries.json', 'application/json');
      } else if (format === 'csv') {
        download(toCSV(countries), 'countries.csv', 'text/csv');
      } else {
        download(toXML(countries), 'countries.xml', 'application/xml');
      }
      setStatus({ success: true, count: countries.length, format });
    } catch (err) {
      setStatus({ success: false, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className='import-page'>
      <header className='import-header'>
        <div className='import-header-inner'>
          <Link href='/' className='brand'>
            <span className='brand-mark'>A</span>
            <span>AXIS<small>ADMIN</small></span>
          </Link>
          <Link href='/' className='back-link'>← Back to Home</Link>
        </div>
      </header>

      <div className='import-container'>
        <div className='import-hero'>
          <div className='import-hero-icon'>📤</div>
          <h1 className='import-title'>Country <span>Export</span></h1>
          <p className='import-subtitle'>
            Download the country list from SQLite as JSON, CSV, or XML.
          </p>
        </div>

        <div className='import-content'>
          <div className='import-panel'>
            <div className='panel-header'>
              <div className='panel-icon'>🌍</div>
              <div>
                <h3>Select Export Format</h3>
                <p>Choose a file format and click export to download all countries.</p>
              </div>
            </div>

            <div style={{ margin: '24px 0' }}>
              <label style={{ display: 'block', font: '10px DM Mono', letterSpacing: '1.2px', marginBottom: '10px', color: '#55564f' }}>
                FILE FORMAT
              </label>
              <select
                value={format}
                onChange={e => setFormat(e.target.value)}
                style={{
                  width: '100%',
                  padding: '14px 16px',
                  border: '1px solid #bcbab2',
                  background: '#f8f5ee',
                  color: '#161715',
                  font: '13px Manrope, Arial, sans-serif',
                  fontWeight: 600,
                  cursor: 'pointer',
                  appearance: 'none',
                  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1l5 5 5-5' stroke='%23161715' stroke-width='1.5' fill='none'/%3E%3C/svg%3E")`,
                  backgroundRepeat: 'no-repeat',
                  backgroundPosition: 'right 16px center',
                }}
              >
                <option value='json'>JSON — countries.json</option>
                <option value='csv'>CSV — countries.csv</option>
                <option value='xml'>XML — countries.xml</option>
              </select>
            </div>

            <button className='btn-primary' onClick={handleExport} disabled={loading}>
              {loading ? (
                <><span className='spinner'></span>Exporting...</>
              ) : (
                <><span>↓</span>Export {format.toUpperCase()}</>
              )}
            </button>
          </div>
        </div>

        {status && (
          <div className={'status-message' + (status.success ? ' success' : ' error')}>
            <div className='status-icon'>{status.success ? '✓' : '✕'}</div>
            <div className='status-content'>
              {status.success ? (
                <div>
                  <div className='status-title'>Export Successful!</div>
                  <div className='status-text'>
                    <strong>{status.count}</strong> countries exported as <strong>{status.format.toUpperCase()}</strong>.
                  </div>
                </div>
              ) : (
                <div>
                  <div className='status-title'>Export Failed</div>
                  <div className='status-text'>{status.error}</div>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </main>
  );
}
