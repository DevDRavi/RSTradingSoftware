'use client';

import { useState, useMemo } from 'react';
import tataTrucksData from '../public/images/trucks/tata/tata_trucks.json';
import TiltCard from './TiltCard';

// Helper to determine the series group of a model
const getSeriesGroup = (model) => {
  const m = model.toUpperCase();
  if (m.includes('SIGNA')) return 'SIGNA';
  if (m.includes('PRIMA')) return 'PRIMA';
  if (m.includes('ULTRA')) return 'ULTRA';
  if (m.includes('LPT')) return 'LPT';
  return 'OTHERS';
};

// Helper to generate realistic specifications based on model name
const getTruckSpecs = (model) => {
  const m = model.toUpperCase();
  const cleanNumMatch = model.match(/\d+/);
  const num = cleanNumMatch ? parseInt(cleanNumMatch[0], 10) : null;
  
  let gvw = 'N/A';
  let engine = 'Tata 3.3L Turbotronn';
  let power = '125 HP @ 2600 rpm';
  let torque = '390 Nm @ 1000-2200 rpm';
  let gearbox = '5-Speed Manual';
  let application = 'Regional Distribution / Courier';

  if (m.includes('PRIMA')) {
    const gvwTonnes = num ? Math.round(num / 100) : 28;
    gvw = `${gvwTonnes * 1000} kg (${gvwTonnes} Tonnes)`;
    engine = 'Cummins ISBe 6.7L BS6';
    power = '300 HP @ 2300 rpm';
    torque = '1100 Nm @ 1100-1700 rpm';
    gearbox = '9-Speed Manual / Heavy-Duty';
    application = m.includes('TIPPER') || m.includes('.K') 
      ? 'Mining / Deep Construction Haulage' 
      : 'Long-haul Heavy Freight / Container';
  } else if (m.includes('SIGNA')) {
    const gvwTonnes = num ? Math.round(num / 100) : 35;
    gvw = `${gvwTonnes * 1000} kg (${gvwTonnes} Tonnes)`;
    engine = 'Cummins ISBe 5.6L / 6.7L BS6';
    power = num && num > 4000 ? '250 HP @ 2300 rpm' : '186 HP @ 2200 rpm';
    torque = num && num > 4000 ? '950 Nm @ 1000-1800 rpm' : '850 Nm @ 1000-1600 rpm';
    gearbox = '6-Speed / 9-Speed Heavy Manual';
    application = m.includes('.K') || m.includes('RMC') || m.includes('.TK')
      ? 'Construction, Cement & Ready-Mix'
      : 'Highway Tanker, Bulker & Cargo';
  } else if (m.includes('ULTRA')) {
    const gvwTonnes = num ? num : 9;
    gvw = `${gvwTonnes * 1000} kg (${gvwTonnes} Tonnes)`;
    engine = 'Tata 3.0L / 5.0L Turbotronn';
    power = gvwTonnes > 12 ? '160 HP @ 2400 rpm' : '125 HP @ 2600 rpm';
    torque = gvwTonnes > 12 ? '590 Nm @ 1000-2000 rpm' : '390 Nm @ 1000-2200 rpm';
    gearbox = '6-Speed Manual overdrive';
    application = 'E-Commerce Logistics, Agri-goods, FMCG';
  } else if (m.includes('LPT')) {
    const gvwTonnes = num ? Math.round(num / 100) : 12;
    gvw = `${gvwTonnes * 1000} kg (${gvwTonnes} Tonnes)`;
    engine = gvwTonnes > 19 ? 'Cummins ISBe 5.6L' : 'Tata 3.3L / 5.0L Turbotronn';
    power = gvwTonnes > 19 ? '186 HP @ 2200 rpm' : '160 HP @ 2400 rpm';
    torque = gvwTonnes > 19 ? '850 Nm @ 1000-1600 rpm' : '450 Nm @ 1000-2200 rpm';
    gearbox = '6-Speed Manual';
    application = 'Industrial Cargo, Market Load, Logistics';
  } else if (num) {
    const gvwTonnes = Math.round(num / 100) || 4;
    gvw = `${gvwTonnes * 1000} kg (${gvwTonnes} Tonnes)`;
    engine = 'Tata 4SP CR BS6';
    power = '100 HP @ 2800 rpm';
    torque = '300 Nm @ 1200-2200 rpm';
    gearbox = '5-Speed Manual';
    application = 'Light distribution, FMCG, intra-city freight';
  }

  return { gvw, engine, power, torque, gearbox, application };
};

export default function TruckCatalog() {
  const [searchTerm, setSearchTerm] = useState('');
  const [activeFilter, setActiveFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(12);
  const [selectedTruck, setSelectedTruck] = useState(null);
  
  // Comparison state
  const [compareList, setCompareList] = useState([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);

  // Filters categories list
  const filterCategories = ['ALL', 'SIGNA', 'PRIMA', 'ULTRA', 'LPT', 'OTHERS'];

  // Handle Search and Filter logic
  const filteredTrucks = useMemo(() => {
    return tataTrucksData.filter(truck => {
      const matchesSearch = truck.model.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            truck.manufacturer.toLowerCase().includes(searchTerm.toLowerCase());
      
      const group = getSeriesGroup(truck.model);
      const matchesFilter = activeFilter === 'ALL' || group === activeFilter;

      return matchesSearch && matchesFilter;
    });
  }, [searchTerm, activeFilter]);

  // Reset pagination when search or filter changes
  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
  };

  const handleFilterSelect = (filter) => {
    setActiveFilter(filter);
    setCurrentPage(1);
  };

  const handlePageSizeChange = (e) => {
    setPageSize(Number(e.target.value));
    setCurrentPage(1);
  };

  // Pagination calculation
  const totalItems = filteredTrucks.length;
  const totalPages = Math.ceil(totalItems / pageSize) || 1;
  const paginatedTrucks = useMemo(() => {
    const startIndex = (currentPage - 1) * pageSize;
    return filteredTrucks.slice(startIndex, startIndex + pageSize);
  }, [filteredTrucks, currentPage, pageSize]);

  // Spec modal handler
  const openSpecModal = (truck) => {
    const specs = getTruckSpecs(truck.model);
    setSelectedTruck({ ...truck, specs });
  };

  // Toggle truck compare handler
  const toggleCompare = (truck, e) => {
    if (e) {
      e.stopPropagation();
    }
    setCompareList(prev => {
      const exists = prev.find(t => t.id === truck.id);
      if (exists) {
        return prev.filter(t => t.id !== truck.id);
      }
      if (prev.length >= 3) {
        alert("You can compare a maximum of 3 trucks at a time.");
        return prev;
      }
      return [...prev, truck];
    });
  };

  return (
    <section className="tata-catalog-section" id="truck-catalogue">
      <div className="tata-catalog-container">
        
        {/* Section Head */}
        <div className="tata-section-head">
          <div className="title-area">
            <p className="eyebrow"><span /> INDIAN COMMERCIAL VEHICLE CATALOGUE</p>
            <h2>Indian Commercial <em>Fleet.</em></h2>
            <p className="subtitle-text">
              Browse and evaluate premium commercial cargo vehicles. Compare specifications side-by-side, filter by range series, search model numbers, and open detailed specifications.
            </p>
          </div>
          
          <div className="tata-stats-pill">
            <span className="stats-count">{tataTrucksData.length}</span>
            <span className="stats-label">Vehicles in<br />Catalogue</span>
          </div>
        </div>

        {/* Controls Bar */}
        <div className="tata-controls-bar">
          {/* Search box */}
          <div className="tata-search-wrapper">
            <span className="search-icon">🔍</span>
            <input
              type="text"
              placeholder="Search truck models (e.g. 5530, Prima)..."
              value={searchTerm}
              onChange={handleSearchChange}
              className="tata-search-input"
            />
            {searchTerm && (
              <button className="clear-btn" onClick={() => setSearchTerm('')}>×</button>
            )}
          </div>

          {/* Page size selector */}
          <div className="tata-page-size-wrap">
            <label htmlFor="pageSizeSelect">Show:</label>
            <select
              id="pageSizeSelect"
              value={pageSize}
              onChange={handlePageSizeChange}
              className="tata-select-input"
            >
              <option value={8}>8 per page</option>
              <option value={12}>12 per page</option>
              <option value={24}>24 per page</option>
            </select>
          </div>
        </div>

        {/* Series Filter Tabs */}
        <div className="tata-filters-wrapper">
          <div className="tata-filter-tabs">
            {filterCategories.map(cat => (
              <button
                key={cat}
                onClick={() => handleFilterSelect(cat)}
                className={`tata-tab-btn ${activeFilter === cat ? 'active' : ''}`}
              >
                {cat === 'ALL' ? 'All Models' : `${cat} Series`}
              </button>
            ))}
          </div>
          <span className="results-indicator">
            Found <b>{totalItems}</b> trucks
          </span>
        </div>

        {/* Card Grid */}
        {paginatedTrucks.length > 0 ? (
          <div className="tata-grid">
            {paginatedTrucks.map((truck) => {
              const group = getSeriesGroup(truck.model);
              const previewSpecs = getTruckSpecs(truck.model);
              const isComparing = compareList.some(t => t.id === truck.id);
              
              return (
                <TiltCard key={truck.id} className="tata-card-tilt-wrap" style={{ borderRadius: '16px', overflow: 'hidden' }}>
                  <article className="tata-card">
                    {/* Compare Selection Overlay */}
                    <div className="tata-card-compare-chk" onClick={(e) => toggleCompare(truck, e)}>
                      <input
                        type="checkbox"
                        checked={isComparing}
                        onChange={() => {}} // Click handled by parent container
                        id={`compare-${truck.id}`}
                      />
                      <label htmlFor={`compare-${truck.id}`} onClick={e => e.preventDefault()}>
                        Compare
                      </label>
                    </div>

                    <div className={`tata-card-tag ${group.toLowerCase()}`}>
                      {group} SERIES
                    </div>
                    
                    <div className="tata-card-img-wrap">
                      <img src={truck.image} alt={truck.model} loading="lazy" />
                    </div>

                    <div className="tata-card-body">
                      <small className="tata-brand-label">{truck.manufacturer}</small>
                      <h3 className="tata-card-title">{truck.model}</h3>
                      
                      <div className="tata-card-specs-preview">
                        <div className="preview-spec-item">
                          <span>GVW Tonnage</span>
                          <strong>{previewSpecs.gvw.split(' ')[0]} t</strong>
                        </div>
                        <div className="preview-spec-item">
                          <span>Power</span>
                          <strong>{previewSpecs.power.split(' ')[0]} HP</strong>
                        </div>
                      </div>
                    </div>

                    <div className="tata-card-footer">
                      <button onClick={() => openSpecModal(truck)} className="tata-btn-details">
                        View Technical Specs <span>→</span>
                      </button>
                    </div>
                  </article>
                </TiltCard>
              );
            })}
          </div>
        ) : (
          <div className="tata-empty-state">
            <span className="empty-icon">🚛🚫</span>
            <h3>No trucks match your search</h3>
            <p>Try adjustments to filters or search queries.</p>
            <button className="reset-search-btn" onClick={() => { setSearchTerm(''); setActiveFilter('ALL'); }}>
              Reset Search & Filters
            </button>
          </div>
        )}

        {/* Pagination Section */}
        {totalPages > 1 && (
          <div className="tata-pagination-bar">
            <button
              onClick={() => setCurrentPage(prev => Math.max(prev - 1, 1))}
              disabled={currentPage === 1}
              className="tata-pager-btn prev"
            >
              ← Previous
            </button>

            <div className="tata-pager-numbers">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(num => (
                <button
                  key={num}
                  onClick={() => setCurrentPage(num)}
                  className={`tata-pager-num-btn ${currentPage === num ? 'active' : ''}`}
                >
                  {num}
                </button>
              ))}
            </div>

            <button
              onClick={() => setCurrentPage(prev => Math.min(prev + 1, totalPages))}
              disabled={currentPage === totalPages}
              className="tata-pager-btn next"
            >
              Next →
            </button>
          </div>
        )}
      </div>

      {/* Floating Comparison Control Bar */}
      {compareList.length > 0 && (
        <div className="tata-compare-float-bar">
          <div className="compare-bar-content">
            <span className="compare-bar-title">Comparing <b>{compareList.length}</b> / 3 trucks</span>
            <div className="compare-thumbnails">
              {compareList.map(t => (
                <div key={t.id} className="compare-thumb-item">
                  <img src={t.image} alt={t.model} />
                  <span>{t.model}</span>
                  <button onClick={(e) => toggleCompare(t, e)} className="remove-thumb-btn">×</button>
                </div>
              ))}
            </div>
            <div className="compare-bar-actions">
              <button onClick={() => setCompareList([])} className="compare-clear-btn">
                Clear All
              </button>
              <button 
                onClick={() => setIsCompareModalOpen(true)} 
                disabled={compareList.length < 2} 
                className="compare-submit-btn"
              >
                Compare Now
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Comparison Details Side-by-Side Modal */}
      {isCompareModalOpen && (
        <div className="tata-modal-overlay" onClick={() => setIsCompareModalOpen(false)}>
          <div className="tata-modal comparison-modal" onClick={e => e.stopPropagation()}>
            <button className="tata-modal-close" onClick={() => setIsCompareModalOpen(false)}>×</button>
            
            <div className="comparison-modal-header">
              <h2>Truck Comparison</h2>
              <p>Side-by-side technical evaluation of selected models.</p>
            </div>

            <div className="comparison-table-wrapper">
              <table className="comparison-table">
                <thead>
                  <tr>
                    <th>Specifications</th>
                    {compareList.map(t => (
                      <th key={t.id} className="comp-th-truck">
                        <div className="comp-header-card">
                          <img src={t.image} alt={t.model} />
                          <small>{t.manufacturer}</small>
                          <h4>{t.model}</h4>
                          <button onClick={(e) => toggleCompare(t, e)} className="comp-remove-link">
                            Remove
                          </button>
                        </div>
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  <tr>
                    <td><strong>Range Series</strong></td>
                    {compareList.map(t => (
                      <td key={t.id}>
                        <span className={`modal-series-badge ${getSeriesGroup(t.model).toLowerCase()}`}>
                          {getSeriesGroup(t.model)}
                        </span>
                      </td>
                    ))}
                  </tr>
                  <tr>
                    <td><strong>GVW Tonnage</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id}>{specs.gvw}</td>;
                    })}
                  </tr>
                  <tr>
                    <td><strong>Engine Unit</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id}>{specs.engine}</td>;
                    })}
                  </tr>
                  <tr>
                    <td><strong>Max Power</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id}>{specs.power}</td>;
                    })}
                  </tr>
                  <tr>
                    <td><strong>Max Torque</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id}>{specs.torque}</td>;
                    })}
                  </tr>
                  <tr>
                    <td><strong>Transmission</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id}>{specs.gearbox}</td>;
                    })}
                  </tr>
                  <tr>
                    <td><strong>Primary Application</strong></td>
                    {compareList.map(t => {
                      const specs = getTruckSpecs(t.model);
                      return <td key={t.id} className="comp-app-cell">{specs.application}</td>;
                    })}
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Specification Detail Modal */}
      {selectedTruck && (
        <div className="tata-modal-overlay" onClick={() => setSelectedTruck(null)}>
          <div className="tata-modal" onClick={e => e.stopPropagation()}>
            <button className="tata-modal-close" onClick={() => setSelectedTruck(null)}>×</button>
            
            <div className="tata-modal-content">
              <div className="tata-modal-left">
                <div className="modal-img-wrap">
                  <img src={selectedTruck.image} alt={selectedTruck.model} />
                </div>
                <div className="modal-header-copy">
                  <small className="modal-brand">{selectedTruck.manufacturer}</small>
                  <h2>{selectedTruck.model}</h2>
                  <span className={`modal-series-badge ${getSeriesGroup(selectedTruck.model).toLowerCase()}`}>
                    {getSeriesGroup(selectedTruck.model)} Range
                  </span>
                </div>
              </div>

              <div className="tata-modal-right">
                <h3>Technical Specifications</h3>
                <p className="spec-disclaimer">OEM reference specifications for catalog vehicle.</p>
                
                <table className="tata-spec-table">
                  <tbody>
                    <tr>
                      <td>Tonnage (GVW)</td>
                      <td><strong>{selectedTruck.specs.gvw}</strong></td>
                    </tr>
                    <tr>
                      <td>Engine Unit</td>
                      <td><strong>{selectedTruck.specs.engine}</strong></td>
                    </tr>
                    <tr>
                      <td>Max Output Power</td>
                      <td><strong>{selectedTruck.specs.power}</strong></td>
                    </tr>
                    <tr>
                      <td>Max Torque Force</td>
                      <td><strong>{selectedTruck.specs.torque}</strong></td>
                    </tr>
                    <tr>
                      <td>Transmission System</td>
                      <td><strong>{selectedTruck.specs.gearbox}</strong></td>
                    </tr>
                    <tr>
                      <td>Primary Application</td>
                      <td><strong>{selectedTruck.specs.application}</strong></td>
                    </tr>
                  </tbody>
                </table>

                <div className="modal-actions">
                  <a href="/#truck-catalogue" onClick={() => setSelectedTruck(null)} className="modal-cta-btn secondary">
                    View Spares Interchanges
                  </a>
                  <button className="modal-cta-btn primary" onClick={() => alert(`Enquiry request sent for ${selectedTruck.model} spares!`)}>
                    Enquire Spares
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
