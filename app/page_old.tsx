'use client';

import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { RawProperty, ProcessedProperty } from '@/types/property';
import { processProperty, filterForFlipPotential } from '@/lib/propertyUtils';
import { calculateCompositeScore } from '@/lib/aiAnalysis';

type SortField = 'compositeScore' | 'aiScore' | 'dom' | 'currentPrice' | 'yearBuilt' | 'community' | 'pricePerSqft';
type SortDirection = 'asc' | 'desc';

export default function Dashboard() {
  const [properties, setProperties] = useState<ProcessedProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [sortField, setSortField] = useState<SortField>('compositeScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [filter, setFilter] = useState({
    quadrant: 'All',
    minPrice: 300000,
    maxPrice: 600000,
    showOnlyIncluded: false
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);

    Papa.parse<RawProperty>(file, {
      header: true,
      complete: (results) => {
        const processed = results.data
          .filter(row => row['MLS® #']) // Filter out empty rows
          .map(processProperty)
          .filter(filterForFlipPotential)
          .map(prop => ({
            ...prop,
            compositeScore: calculateCompositeScore(prop)
          }));
        
        setProperties(processed);
        setLoading(false);
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        setLoading(false);
      }
    });
  };

  const handleAnalyzeAll = async () => {
    setAnalyzing(true);
    
    try {
      // Send ALL properties for analysis (backend will sort and analyze top 50)
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ properties })
      });
      
      const { analyzed } = await response.json();
      
      // Merge AI analysis back into properties
      setProperties(prev => prev.map(prop => {
        const analysis = analyzed.find((a: any) => a.id === prop.id);
        if (analysis) {
          return { ...prop, ...analysis };
        }
        return prop;
      }));
    } catch (error) {
      console.error('Analysis error:', error);
      alert('Analysis failed. Check console for details.');
    } finally {
      setAnalyzing(false);
    }
  };

  // Filter properties
  const filteredProperties = useMemo(() => {
    return properties.filter(prop => {
      if (filter.quadrant !== 'All' && prop.quadrant !== filter.quadrant) return false;
      if (prop.currentPrice < filter.minPrice || prop.currentPrice > filter.maxPrice) return false;
      if (filter.showOnlyIncluded && !prop.includeInEmail) return false;
      return true;
    });
  }, [properties, filter]);

  // Sort properties
  const sortedProperties = useMemo(() => {
    const sorted = [...filteredProperties];
    
    sorted.sort((a, b) => {
      let aVal: any;
      let bVal: any;
      
      switch (sortField) {
        case 'compositeScore':
          aVal = a.compositeScore || 0;
          bVal = b.compositeScore || 0;
          break;
        case 'aiScore':
          const scoreOrder: any = { 'A': 5, 'B': 4, 'C': 3, 'D': 2, 'F': 1 };
          aVal = a.aiScore ? scoreOrder[a.aiScore.charAt(0)] || 0 : 0;
          bVal = b.aiScore ? scoreOrder[b.aiScore.charAt(0)] || 0 : 0;
          break;
        case 'dom':
          aVal = a.dom;
          bVal = b.dom;
          break;
        case 'currentPrice':
          aVal = a.currentPrice;
          bVal = b.currentPrice;
          break;
        case 'yearBuilt':
          aVal = a.yearBuilt;
          bVal = b.yearBuilt;
          break;
        case 'community':
          aVal = a.community;
          bVal = b.community;
          break;
        case 'pricePerSqft':
          aVal = a.pricePerSqft;
          bVal = b.pricePerSqft;
          break;
        default:
          aVal = a.compositeScore || 0;
          bVal = b.compositeScore || 0;
      }
      
      if (sortDirection === 'asc') {
        return aVal > bVal ? 1 : -1;
      } else {
        return aVal < bVal ? 1 : -1;
      }
    });
    
    return sorted;
  }, [filteredProperties, sortField, sortDirection]);

  const handleSort = (field: SortField) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('desc');
    }
  };

  const toggleIncludeInEmail = (id: string) => {
    setProperties(prev => prev.map(prop => 
      prop.id === id ? { ...prop, includeInEmail: !prop.includeInEmail } : prop
    ));
  };

  const updateProperty = (id: string, updates: Partial<ProcessedProperty>) => {
    setProperties(prev => prev.map(prop => 
      prop.id === id ? { ...prop, ...updates } : prop
    ));
  };

  const SortHeader = ({ field, children }: { field: SortField; children: React.ReactNode }) => (
    <th
      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field && (
          <span className="text-primary-600">
            {sortDirection === 'asc' ? '↑' : '↓'}
          </span>
        )}
      </div>
    </th>
  );

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Calgary Flip Finder
              </h1>
              <p className="text-gray-600 mt-1">by Drew Allum - StoneMere Real Estate Solutions</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Properties Loaded</div>
              <div className="text-2xl font-bold text-primary-600">{properties.length}</div>
              <div className="text-xs text-gray-500 mt-1">Showing: {sortedProperties.length}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        {properties.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Matrix CSV Export</h3>
            <p className="text-gray-500 mb-4">
              System will calculate composite scores and sort ALL properties by deal potential
            </p>
            <label className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 cursor-pointer">
              {loading ? 'Processing...' : 'Choose File'}
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                disabled={loading}
              />
            </label>
          </div>
        )}

        {/* Dashboard */}
        {properties.length > 0 && (
          <>
            {/* Controls */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4 items-center flex-wrap">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quadrant</label>
                    <select
                      value={filter.quadrant}
                      onChange={(e) => setFilter({ ...filter, quadrant: e.target.value })}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option>All</option>
                      <option>NE</option>
                      <option>SE</option>
                      <option>SW</option>
                      <option>NW</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="number"
                        value={filter.minPrice}
                        onChange={(e) => setFilter({ ...filter, minPrice: parseInt(e.target.value) || 0 })}
                        className="border border-gray-300 rounded-md px-3 py-2 w-32"
                        placeholder="Min"
                      />
                      <span>-</span>
                      <input
                        type="number"
                        value={filter.maxPrice}
                        onChange={(e) => setFilter({ ...filter, maxPrice: parseInt(e.target.value) || 999999 })}
                        className="border border-gray-300 rounded-md px-3 py-2 w-32"
                        placeholder="Max"
                      />
                    </div>
                  </div>

                  <div className="flex items-center mt-6">
                    <input
                      type="checkbox"
                      id="showIncluded"
                      checked={filter.showOnlyIncluded}
                      onChange={(e) => setFilter({ ...filter, showOnlyIncluded: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <label htmlFor="showIncluded" className="ml-2 text-sm text-gray-700">
                      Show only selected for email
                    </label>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAnalyzeAll}
                    disabled={analyzing}
                    className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 font-medium"
                  >
                    {analyzing ? 'Analyzing Top 50...' : 'AI Analyze All Properties'}
                  </button>
                  <button
                    className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 font-medium"
                  >
                    Generate Email ({sortedProperties.filter(p => p.includeInEmail).length})
                  </button>
                </div>
              </div>
              
              {/* Sorting info */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <strong>Currently sorted by:</strong> {sortField === 'compositeScore' ? 'Composite Score (Deal Potential)' : sortField === 'aiScore' ? 'AI Score' : sortField === 'dom' ? 'Days on Market' : sortField === 'currentPrice' ? 'Price' : sortField === 'yearBuilt' ? 'Year Built' : sortField === 'pricePerSqft' ? 'Price/sqft' : 'Community'} ({sortDirection === 'desc' ? 'High to Low' : 'Low to High'})
                </p>
                <p className="text-xs text-gray-500 mt-1">
                  Click column headers to sort. Composite Score = DOM + Price Discount + Vacant + Distress Keywords
                </p>
              </div>
            </div>

            {/* Property Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider w-12">
                        #
                      </th>
                      <SortHeader field="compositeScore">Score</SortHeader>
                      <SortHeader field="aiScore">AI</SortHeader>
                      <SortHeader field="community">Community</SortHeader>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Address
                      </th>
                      <SortHeader field="currentPrice">Price</SortHeader>
                      <SortHeader field="pricePerSqft">$/sqft</SortHeader>
                      <SortHeader field="dom">DOM</SortHeader>
                      <SortHeader field="yearBuilt">Year</SortHeader>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Flags
                      </th>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {sortedProperties.map((property, index) => (
                      <PropertyRow
                        key={property.id}
                        property={property}
                        index={index + 1}
                        onToggleInclude={() => toggleIncludeInEmail(property.id)}
                        onUpdate={(updates) => updateProperty(property.id, updates)}
                      />
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PropertyRow({ 
  property, 
  index, 
  onToggleInclude,
  onUpdate 
}: { 
  property: ProcessedProperty; 
  index: number;
  onToggleInclude: () => void;
  onUpdate: (updates: Partial<ProcessedProperty>) => void;
}) {
  const [expanded, setExpanded] = useState(false);

  const opportunityFlags = [
    property.isEstateSale && '🏛️',
    property.isForeclosure && '🏦',
    property.isProbate && '⚖️',
    property.isBankOwned && '💰',
    property.isVacant && '🏚️',
    property.priceReduction && '📉',
  ].filter(Boolean);

  const scoreColors: any = {
    'A': 'bg-green-500 text-white',
    'B': 'bg-blue-500 text-white',
    'C': 'bg-yellow-500 text-white',
    'D': 'bg-orange-500 text-white',
    'F': 'bg-red-500 text-white',
  };

  const score = property.aiScore?.charAt(0) || '';
  const scoreClass = scoreColors[score] || 'bg-gray-300 text-gray-700';

  const compositeScoreColor = (score: number) => {
    if (score >= 10) return 'bg-green-600 text-white';
    if (score >= 7) return 'bg-blue-600 text-white';
    if (score >= 4) return 'bg-yellow-600 text-white';
    return 'bg-gray-400 text-white';
  };

  return (
    <>
      <tr className={`hover:bg-gray-50 ${property.includeInEmail ? 'bg-blue-50' : ''}`}>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-500">
          {index}
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${compositeScoreColor(property.compositeScore || 0)}`}>
            {property.compositeScore || 0}
          </span>
        </td>
        <td className="px-4 py-3 whitespace-nowrap">
          {property.aiScore && (
            <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold ${scoreClass}`}>
              {property.aiScore}
            </span>
          )}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
          {property.community}
          <div className="text-xs text-gray-500">{property.quadrant}</div>
        </td>
        <td className="px-4 py-3 text-sm text-gray-900">
          <button
            onClick={() => setExpanded(!expanded)}
            className="hover:text-primary-600 text-left"
          >
            {property.address.split(',')[0]}
            <div className="text-xs text-gray-500">
              {property.style} | {property.sqft} sqft | {property.bedrooms}/{property.bathrooms}
            </div>
          </button>
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
          ${(property.currentPrice / 1000).toFixed(0)}K
          {property.priceReduction && (
            <div className="text-xs text-red-600">
              Was ${(property.originalPrice / 1000).toFixed(0)}K
            </div>
          )}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
          ${property.pricePerSqft.toFixed(0)}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
          {property.dom}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
          {property.yearBuilt}
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm">
          <div className="flex gap-1">
            {opportunityFlags.map((flag, i) => (
              <span key={i} className="text-lg">{flag}</span>
            ))}
          </div>
        </td>
        <td className="px-4 py-3 whitespace-nowrap text-sm">
          <div className="flex gap-2">
            <button
              onClick={onToggleInclude}
              className={`px-3 py-1 rounded text-xs font-medium ${
                property.includeInEmail
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
            >
              {property.includeInEmail ? '✓' : '+'}
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address + ', Calgary')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700"
            >
              📍
            </a>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-gray-50">
          <td colSpan={11} className="px-4 py-4">
            <div className="space-y-4">
              {property.quickTake && (
                <div className="bg-blue-50 border-l-4 border-blue-400 p-3">
                  <p className="text-sm font-medium text-blue-900">AI Analysis:</p>
                  <p className="text-sm text-blue-800">{property.quickTake}</p>
                  {property.estimatedRenoScope && (
                    <p className="text-sm text-blue-700 mt-2">
                      Reno: {property.estimatedRenoScope} (${property.estimatedRenoCost?.min.toLocaleString()}-${property.estimatedRenoCost?.max.toLocaleString()})
                    </p>
                  )}
                </div>
              )}
              
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your ARV</label>
                  <input
                    type="number"
                    value={property.manualARV || ''}
                    onChange={(e) => onUpdate({ manualARV: parseInt(e.target.value) || undefined })}
                    placeholder="$560,000"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Lot Quality</label>
                  <input
                    type="text"
                    value={property.lotQuality || ''}
                    onChange={(e) => onUpdate({ lotQuality: e.target.value })}
                    placeholder="Corner, premium"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Your Notes</label>
                  <input
                    type="text"
                    value={property.drewNotes || ''}
                    onChange={(e) => onUpdate({ drewNotes: e.target.value })}
                    placeholder="Move fast on this"
                    className="w-full border border-gray-300 rounded px-3 py-2 text-sm"
                  />
                </div>
              </div>
              
              <div>
                <p className="text-sm font-medium text-gray-700 mb-2">Full Description:</p>
                <p className="text-sm text-gray-600">{property.publicRemarks}</p>
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  );
}

  const [properties, setProperties] = useState<ProcessedProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [filter, setFilter] = useState({
    quadrant: 'All',
    minPrice: 300000,
    maxPrice: 600000,
    showOnlyIncluded: false
  });

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setLoading(true);

    Papa.parse<RawProperty>(file, {
      header: true,
      complete: (results) => {
        const processed = results.data
          .filter(row => row['MLS® #']) // Filter out empty rows
          .map(processProperty)
          .filter(filterForFlipPotential);
        
        setProperties(processed);
        setLoading(false);
      },
      error: (error) => {
        console.error('CSV parse error:', error);
        setLoading(false);
      }
    });
  };

  const handleAnalyzeAll = async () => {
    setAnalyzing(true);
    
    try {
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ properties: properties.slice(0, 20) }) // Analyze top 20 for MVP
      });
      
      const { analyzed } = await response.json();
      
      // Merge AI analysis back into properties
      setProperties(prev => prev.map(prop => {
        const analysis = analyzed.find((a: any) => a.id === prop.id);
        if (analysis) {
          return { ...prop, ...analysis };
        }
        return prop;
      }));
    } catch (error) {
      console.error('Analysis error:', error);
    } finally {
      setAnalyzing(false);
    }
  };

  const filteredProperties = properties.filter(prop => {
    if (filter.quadrant !== 'All' && prop.quadrant !== filter.quadrant) return false;
    if (prop.currentPrice < filter.minPrice || prop.currentPrice > filter.maxPrice) return false;
    if (filter.showOnlyIncluded && !prop.includeInEmail) return false;
    return true;
  });

  const sortedProperties = [...filteredProperties].sort((a, b) => {
    // Sort by AI score first (A > B > C > D > F)
    const scoreOrder: any = { 'A': 5, 'B': 4, 'C': 3, 'D': 2, 'F': 1 };
    const aScore = a.aiScore ? scoreOrder[a.aiScore.charAt(0)] || 0 : 0;
    const bScore = b.aiScore ? scoreOrder[b.aiScore.charAt(0)] || 0 : 0;
    
    if (aScore !== bScore) return bScore - aScore;
    
    // Then by opportunity flags
    const aOpportunities = [a.isEstateSale, a.isForeclosure, a.isProbate, a.longDOM].filter(Boolean).length;
    const bOpportunities = [b.isEstateSale, b.isForeclosure, b.isProbate, b.longDOM].filter(Boolean).length;
    
    return bOpportunities - aOpportunities;
  });

  const toggleIncludeInEmail = (id: string) => {
    setProperties(prev => prev.map(prop => 
      prop.id === id ? { ...prop, includeInEmail: !prop.includeInEmail } : prop
    ));
  };

  const updateProperty = (id: string, updates: Partial<ProcessedProperty>) => {
    setProperties(prev => prev.map(prop => 
      prop.id === id ? { ...prop, ...updates } : prop
    ));
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex justify-between items-center">
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                Calgary Flip Finder
              </h1>
              <p className="text-gray-600 mt-1">by Drew Allum - StoneMere Real Estate Solutions</p>
            </div>
            <div className="text-right">
              <div className="text-sm text-gray-500">Properties Loaded</div>
              <div className="text-2xl font-bold text-primary-600">{properties.length}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Upload Section */}
        {properties.length === 0 && (
          <div className="bg-white rounded-lg shadow p-8 text-center">
            <div className="mb-4">
              <svg className="mx-auto h-12 w-12 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">Upload Matrix CSV Export</h3>
            <p className="text-gray-500 mb-4">
              Drag and drop your daily Matrix export, or click to browse
            </p>
            <label className="inline-flex items-center px-6 py-3 border border-transparent text-base font-medium rounded-md text-white bg-primary-600 hover:bg-primary-700 cursor-pointer">
              {loading ? 'Processing...' : 'Choose File'}
              <input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                className="hidden"
                disabled={loading}
              />
            </label>
          </div>
        )}

        {/* Dashboard */}
        {properties.length > 0 && (
          <>
            {/* Controls */}
            <div className="bg-white rounded-lg shadow p-6 mb-6">
              <div className="flex flex-wrap gap-4 items-center justify-between">
                <div className="flex gap-4 items-center">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Quadrant</label>
                    <select
                      value={filter.quadrant}
                      onChange={(e) => setFilter({ ...filter, quadrant: e.target.value })}
                      className="border border-gray-300 rounded-md px-3 py-2"
                    >
                      <option>All</option>
                      <option>NE</option>
                      <option>SE</option>
                      <option>SW</option>
                      <option>NW</option>
                    </select>
                  </div>
                  
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Price Range</label>
                    <div className="flex gap-2 items-center">
                      <input
                        type="number"
                        value={filter.minPrice}
                        onChange={(e) => setFilter({ ...filter, minPrice: parseInt(e.target.value) })}
                        className="border border-gray-300 rounded-md px-3 py-2 w-32"
                        placeholder="Min"
                      />
                      <span>-</span>
                      <input
                        type="number"
                        value={filter.maxPrice}
                        onChange={(e) => setFilter({ ...filter, maxPrice: parseInt(e.target.value) })}
                        className="border border-gray-300 rounded-md px-3 py-2 w-32"
                        placeholder="Max"
                      />
                    </div>
                  </div>

                  <div className="flex items-center mt-6">
                    <input
                      type="checkbox"
                      id="showIncluded"
                      checked={filter.showOnlyIncluded}
                      onChange={(e) => setFilter({ ...filter, showOnlyIncluded: e.target.checked })}
                      className="rounded border-gray-300 text-primary-600 focus:ring-primary-500"
                    />
                    <label htmlFor="showIncluded" className="ml-2 text-sm text-gray-700">
                      Show only selected for email
                    </label>
                  </div>
                </div>

                <div className="flex gap-3">
                  <button
                    onClick={handleAnalyzeAll}
                    disabled={analyzing}
                    className="px-6 py-2 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400"
                  >
                    {analyzing ? 'Analyzing...' : 'AI Analyze Top 20'}
                  </button>
                  <button
                    className="px-6 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    Generate Email ({sortedProperties.filter(p => p.includeInEmail).length})
                  </button>
                </div>
              </div>
            </div>

            {/* Property Cards */}
            <div className="space-y-4">
              {sortedProperties.map((property, index) => (
                <PropertyCard
                  key={property.id}
                  property={property}
                  index={index + 1}
                  onToggleInclude={() => toggleIncludeInEmail(property.id)}
                  onUpdate={(updates) => updateProperty(property.id, updates)}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function PropertyCard({ 
  property, 
  index, 
  onToggleInclude,
  onUpdate 
}: { 
  property: ProcessedProperty; 
  index: number;
  onToggleInclude: () => void;
  onUpdate: (updates: Partial<ProcessedProperty>) => void;
}) {
  const [showDetails, setShowDetails] = useState(false);

  const opportunityFlags = [
    property.isEstateSale && '🏛️ Estate Sale',
    property.isForeclosure && '🏦 Foreclosure',
    property.isProbate && '⚖️ Probate',
    property.isBankOwned && '🏦 Bank Owned',
    property.longDOM && `⏱️ ${property.dom} DOM`,
    property.priceReduction && '📉 Price Reduced',
  ].filter(Boolean);

  const scoreColors: any = {
    'A': 'bg-green-100 text-green-800 border-green-300',
    'B': 'bg-blue-100 text-blue-800 border-blue-300',
    'C': 'bg-yellow-100 text-yellow-800 border-yellow-300',
    'D': 'bg-orange-100 text-orange-800 border-orange-300',
    'F': 'bg-red-100 text-red-800 border-red-300',
  };

  const score = property.aiScore?.charAt(0) || '';
  const scoreClass = scoreColors[score] || 'bg-gray-100 text-gray-800 border-gray-300';

  return (
    <div className={`bg-white rounded-lg shadow-md p-6 border-2 ${property.includeInEmail ? 'border-primary-500' : 'border-transparent'}`}>
      <div className="flex items-start justify-between">
        <div className="flex-1">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-gray-500 font-medium">#{index}</span>
            {property.aiScore && (
              <span className={`px-3 py-1 rounded-full text-sm font-bold border-2 ${scoreClass}`}>
                {property.aiScore}
              </span>
            )}
            <h3 className="text-xl font-bold text-gray-900">
              {property.community} {property.style} - ${(property.currentPrice / 1000).toFixed(0)}K
            </h3>
            <span className="px-2 py-1 bg-gray-100 text-gray-700 text-sm rounded">
              {property.quadrant}
            </span>
          </div>

          <div className="text-gray-600 mb-3">
            {property.yearBuilt} | {property.sqft.toLocaleString()} sqft | {property.lotSizeSqft.toLocaleString()} sqft lot | {property.bedrooms}/{property.bathrooms} bed/bath
          </div>

          {opportunityFlags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-3">
              {opportunityFlags.map((flag, i) => (
                <span key={i} className="px-3 py-1 bg-amber-50 text-amber-800 text-sm rounded-full border border-amber-200">
                  {flag}
                </span>
              ))}
            </div>
          )}

          {property.quickTake && (
            <div className="bg-blue-50 border-l-4 border-blue-400 p-4 mb-3">
              <p className="text-blue-900 text-sm font-medium mb-1">AI Quick Take:</p>
              <p className="text-blue-800 text-sm">{property.quickTake}</p>
              {property.estimatedRenoScope && (
                <p className="text-blue-700 text-sm mt-2">
                  Est. Reno: {property.estimatedRenoScope} (${property.estimatedRenoCost?.min.toLocaleString()}-${property.estimatedRenoCost?.max.toLocaleString()})
                </p>
              )}
            </div>
          )}

          {/* Drew's inputs */}
          <div className="grid grid-cols-2 gap-4 mt-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Your ARV Estimate</label>
              <input
                type="number"
                value={property.manualARV || ''}
                onChange={(e) => onUpdate({ manualARV: parseInt(e.target.value) })}
                placeholder="$560,000"
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Lot Quality</label>
              <input
                type="text"
                value={property.lotQuality || ''}
                onChange={(e) => onUpdate({ lotQuality: e.target.value })}
                placeholder="Corner lot, premium"
                className="w-full border border-gray-300 rounded-md px-3 py-2"
              />
            </div>
          </div>

          <div className="mt-3">
            <label className="block text-sm font-medium text-gray-700 mb-1">Your Notes</label>
            <textarea
              value={property.drewNotes || ''}
              onChange={(e) => onUpdate({ drewNotes: e.target.value })}
              placeholder="Great street, walk to 17th Ave. Move fast on this one."
              rows={2}
              className="w-full border border-gray-300 rounded-md px-3 py-2"
            />
          </div>

          <button
            onClick={() => setShowDetails(!showDetails)}
            className="text-primary-600 hover:text-primary-800 text-sm font-medium mt-3"
          >
            {showDetails ? '▼ Hide' : '▶ Show'} Full Description
          </button>

          {showDetails && (
            <div className="mt-3 p-4 bg-gray-50 rounded-md text-sm text-gray-700">
              {property.publicRemarks}
            </div>
          )}
        </div>

        <div className="ml-6 flex flex-col gap-2">
          <button
            onClick={onToggleInclude}
            className={`px-4 py-2 rounded-md font-medium ${
              property.includeInEmail
                ? 'bg-primary-600 text-white hover:bg-primary-700'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            {property.includeInEmail ? '✓ Included' : 'Include'}
          </button>
          
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address + ', Calgary')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 text-center text-sm"
          >
            📍 Review Lot
          </a>
          
          <a
            href={`https://www.creb.com/`}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 text-center text-sm"
          >
            MLS #{property.mlsNumber}
          </a>
        </div>
      </div>
    </div>
  );
}
