'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function CountryImportPage() {
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [preview, setPreview] = useState(null);
  const [activeTab, setActiveTab] = useState('api');

  const importFromApi = async () => {
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/countries/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'api' })
      });
      const data = await res.json();
      setStatus(data);
    } catch (err) {
      setStatus({ success: false, error: err.message });
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setStatus(null);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const json = JSON.parse(ev.target.result);
        const countries = json.countries || (Array.isArray(json) ? json : null);
        if (!countries || countries.length === 0) {
          setStatus({ success: false, error: 'JSON must contain a non-empty countries array' });
          return;
        }
        setPreview(countries);
      } catch {
        setStatus({ success: false, error: 'Invalid JSON file' });
      }
    };
    reader.readAsText(file);
  };

  const importFromJson = async () => {
    if (!preview) return;
    setLoading(true);
    setStatus(null);
    try {
      const res = await fetch('/api/countries/import', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ source: 'json', countries: preview })
      });
      const data = await res.json();
      setStatus(data);
      if (data.success) {
        setPreview(null);
        document.getElementById('json-upload').value = '';
      }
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
          <div className='import-hero-icon'>🌍</div>
          <h1 className='import-title'>Country <span>Import</span></h1>
          <p className='import-subtitle'>
            Import countries into SQLite database. Once saved, the country selector will use local data instead of the external API.
          </p>
        </div>

        {/* Tab Navigation */}
        <div className='import-tabs'>
          <button
            className={'import-tab' + (activeTab === 'api' ? ' active' : '')}
            onClick={() => { setActiveTab('api'); setStatus(null); setPreview(null); }}
          >
            <span className='tab-icon'>🔄</span>
            Fetch from API
          </button>
          <button
            className={'import-tab' + (activeTab === 'json' ? ' active' : '')}
            onClick={() => { setActiveTab('json'); setStatus(null); }}
          >
            <span className='tab-icon'>📄</span>
            Upload JSON File
          </button>
        </div>

        {/* Tab Content */}
        <div className='import-content'>
          {activeTab === 'api' ? (
            <div className='import-panel'>
              <div className='panel-header'>
                <div className='panel-icon'>🚀</div>
                <div>
                  <h3>Fetch from AutoParts API</h3>
                  <p>Pull the latest country list directly from the external API and save it to SQLite in one click.</p>
                </div>
              </div>
              <button
                className='btn-primary'
                onClick={importFromApi}
                disabled={loading}
              >
                {loading ? (
                  <>
                    <span className='spinner'></span>
                    Fetching...
                  </>
                ) : (
                  <>
                    <span>↓</span>
                    Fetch & Save to SQLite
                  </>
                )}
              </button>
            </div>
          ) : (
            <div className='import-panel'>
              <div className='panel-header'>
                <div className='panel-icon'>📦</div>
                <div>
                  <h3>Upload JSON File</h3>
                  <p>Upload a JSON file with a <code>countries</code> array. Each item must have <code>id</code>, <code>couCode</code>, and <code>countryName</code>.</p>
                </div>
              </div>

              <div className='file-upload-zone'>
                <input
                  type='file'
                  accept='.json,application/json'
                  onChange={handleFileChange}
                  className='file-input'
                  id='json-upload'
                />
                <label htmlFor='json-upload' className='file-label'>
                  <div className='file-icon'>📁</div>
                  <div className='file-text'>
                    <div className='file-title'>Choose JSON File</div>
                    <div className='file-hint'>or drag and drop here</div>
                  </div>
                </label>
              </div>

              {preview && (
                <>
                  <div className='preview-section'>
                    <div className='preview-header'>
                      <span className='preview-badge'>{preview.length} countries loaded</span>
                    </div>
                    <div className='preview-table-wrapper'>
                      <table className='preview-table'>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Code</th>
                            <th>Country Name</th>
                          </tr>
                        </thead>
                        <tbody>
                          {preview.slice(0, 8).map((c) => (
                            <tr key={c.id}>
                              <td>{c.id}</td>
                              <td><span className='code-badge'>{c.couCode}</span></td>
                              <td>{c.countryName}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                      {preview.length > 8 && (
                        <div className='preview-more'>+ {preview.length - 8} more countries</div>
                      )}
                    </div>
                  </div>

                  <button
                    className='btn-primary'
                    onClick={importFromJson}
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <span className='spinner'></span>
                        Saving...
                      </>
                    ) : (
                      <>
                        <span>💾</span>
                        Save {preview.length} Countries to SQLite
                      </>
                    )}
                  </button>
                </>
              )}
            </div>
          )}
        </div>

        {/* Status Messages */}
        {status && (
          <div className={'status-message' + (status.success ? ' success' : ' error')}>
            <div className='status-icon'>
              {status.success ? '✓' : '✕'}
            </div>
            <div className='status-content'>
              {status.success ? (
                <div>
                  <div className='status-title'>Import Successful!</div>
                  <div className='status-text'>
                    <strong>{status.inserted}</strong> countries saved to SQLite. 
                    Total in database: <strong>{status.totalInDb}</strong>
                  </div>
                </div>
              ) : (
                <div>
                  <div className='status-title'>Import Failed</div>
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
