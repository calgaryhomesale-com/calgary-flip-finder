'use client';

import { useState, useMemo } from 'react';
import Papa from 'papaparse';
import { RawProperty, ProcessedProperty } from '@/types/property';
import { processProperty, filterForFlipPotential, estimateARV } from '@/lib/propertyUtils';
import { calculateCompositeScore } from '@/lib/aiAnalysis';
import { QuickAnalysisModal } from '@/components/QuickAnalysisModal';

type SortField = 'compositeScore' | 'aiScore' | 'dom' | 'currentPrice' | 'yearBuilt' | 'community' | 'pricePerSqft' | 'estimatedARV' | 'propertyType';
type SortDirection = 'asc' | 'desc';

export default function Dashboard() {
  const [properties, setProperties] = useState<ProcessedProperty[]>([]);
  const [loading, setLoading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [showQuickAnalysis, setShowQuickAnalysis] = useState(false);
  const [quickAnalyzing, setQuickAnalyzing] = useState(false);
  const [sortField, setSortField] = useState<SortField>('compositeScore');
  const [sortDirection, setSortDirection] = useState<SortDirection>('desc');
  const [showLegend, setShowLegend] = useState(true);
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
        
        console.log(`Loaded ${results.data.length} properties, filtered to ${processed.length} flip candidates`);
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
        case 'estimatedARV':
          aVal = estimateARV(a);
          bVal = estimateARV(b);
          break;
        case 'propertyType':
          aVal = a.propertyType;
          bVal = b.propertyType;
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
      className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100"
      onClick={() => handleSort(field)}
    >
      <div className="flex items-center gap-1">
        {children}
        {sortField === field && (
          <span className="text-primary-600 font-bold">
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
            <p className="text-gray-500 mb-2">
              System will calculate composite scores and rank ALL property types appropriately
            </p>
            <p className="text-sm text-gray-400 mb-4">
              ✓ Detached, duplex, townhouse, row - all included  ✓ Renovated only if 15%+ below market  ✓ A deal is a deal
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
            {/* Quick Analysis available even with loaded properties */}
            <div className="mb-4">
              <button
                onClick={() => setShowQuickAnalysis(true)}
                className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 font-medium shadow-md"
              >
                ⚡ Quick Analysis - Single Property or Off-Market Deal
              </button>
            </div>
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
                    onClick={() => setShowQuickAnalysis(true)}
                    className="px-6 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 font-medium"
                  >
                    ⚡ Quick Analysis
                  </button>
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
                  <button
                    onClick={() => setShowLegend(!showLegend)}
                    className="px-4 py-2 bg-gray-600 text-white rounded-md hover:bg-gray-700 font-medium"
                  >
                    {showLegend ? 'Hide' : 'Show'} Legend
                  </button>
                </div>
              </div>
              
              {/* Sorting info and Legend */}
              <div className="mt-4 pt-4 border-t border-gray-200">
                <p className="text-sm text-gray-600">
                  <strong>Currently sorted by:</strong> {
                    sortField === 'compositeScore' ? 'Composite Score (Deal Potential)' :
                    sortField === 'aiScore' ? 'AI Grade (A-F)' :
                    sortField === 'dom' ? 'Days on Market' :
                    sortField === 'currentPrice' ? 'Price' :
                    sortField === 'yearBuilt' ? 'Year Built' :
                    sortField === 'pricePerSqft' ? 'Price/sqft' :
                    sortField === 'estimatedARV' ? 'Estimated ARV' :
                    sortField === 'propertyType' ? 'Property Type' :
                    'Community'
                  } ({sortDirection === 'desc' ? 'High to Low' : 'Low to High'})
                </p>
                
                {showLegend && (
                  <div className="mt-3 p-3 bg-blue-50 rounded-md">
                    <p className="text-sm font-semibold text-gray-800 mb-2">📊 SCORING LEGEND:</p>
                    <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-xs text-gray-700">
                      <div><strong>Composite Score:</strong> 0-25 points (Deal Potential)</div>
                      <div><strong>AI Grade:</strong> A (Best) to F (Pass)</div>
                      <div>• +3 pts: High DOM (60+ days)</div>
                      <div>• A: $100K+ profit potential</div>
                      <div>• +5 pts: Price reduced 3%+</div>
                      <div>• B: $60K-$100K profit</div>
                      <div>• +2 pts: Vacant property</div>
                      <div>• C: $40K-$60K profit</div>
                      <div>• +5 pts: Estate/Foreclosure/Probate</div>
                      <div>• D: $20K-$40K profit</div>
                      <div>• +2 pts: Below market $/sqft</div>
                      <div>• F: <$20K or major issues</div>
                    </div>
                    <p className="text-sm font-semibold text-gray-800 mt-3 mb-1">🚩 FLAGS:</p>
                    <div className="grid grid-cols-3 gap-x-4 gap-y-1 text-xs text-gray-700">
                      <div>🏛️ Estate Sale</div>
                      <div>🏦 Foreclosure/Bank</div>
                      <div>⚖️ Probate</div>
                      <div>🏚️ Vacant</div>
                      <div>📉 Price Reduced</div>
                      <div>📍 Google Maps</div>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Property Table */}
            <div className="bg-white rounded-lg shadow overflow-hidden">
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase w-8">#</th>
                      <SortHeader field="compositeScore">
                        <div className="flex flex-col">
                          <span>Deal</span>
                          <span>Score</span>
                        </div>
                      </SortHeader>
                      <SortHeader field="aiScore">
                        <div className="flex flex-col">
                          <span>AI</span>
                          <span>Grade</span>
                        </div>
                      </SortHeader>
                      <SortHeader field="propertyType">Type</SortHeader>
                      <SortHeader field="community">Community</SortHeader>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Address</th>
                      <SortHeader field="currentPrice">Price</SortHeader>
                      <SortHeader field="estimatedARV">
                        <div className="flex flex-col">
                          <span>Est</span>
                          <span>ARV</span>
                        </div>
                      </SortHeader>
                      <SortHeader field="pricePerSqft">$/sqft</SortHeader>
                      <SortHeader field="dom">DOM</SortHeader>
                      <SortHeader field="yearBuilt">Year</SortHeader>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Flags</th>
                      <th className="px-3 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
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

      {/* Quick Analysis Modal */}
      <QuickAnalysisModal 
        isOpen={showQuickAnalysis} 
        onClose={() => setShowQuickAnalysis(false)} 
      />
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
    if (score >= 12) return 'bg-green-600 text-white';
    if (score >= 8) return 'bg-blue-600 text-white';
    if (score >= 5) return 'bg-yellow-600 text-white';
    return 'bg-gray-500 text-white';
  };

  const estimatedARV = estimateARV(property);
  const potentialProfit = estimatedARV - property.currentPrice - 80000; // Rough: ARV - price - avg reno

  return (
    <>
      <tr className={`hover:bg-gray-50 ${property.includeInEmail ? 'bg-blue-50' : ''}`}>
        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-500 font-medium">
          {index}
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${compositeScoreColor(property.compositeScore || 0)}`}>
            {property.compositeScore || 0}
          </span>
        </td>
        <td className="px-3 py-3 whitespace-nowrap">
          {property.aiScore && (
            <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm font-bold ${scoreClass}`}>
              {property.aiScore.charAt(0)}
            </span>
          )}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-xs text-gray-900 font-medium">
          {property.propertyType}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm font-medium text-gray-900">
          {property.community}
          <div className="text-xs text-gray-500">{property.quadrant}</div>
        </td>
        <td className="px-3 py-3 text-sm text-gray-900">
          <button
            onClick={() => setExpanded(!expanded)}
            className="hover:text-primary-600 text-left"
          >
            {property.address.split(',')[0]}
            <div className="text-xs text-gray-500">
              {property.style} | {property.sqft.toLocaleString()} sf | {property.bedrooms}/{property.bathrooms}
            </div>
          </button>
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
          <div className="font-semibold">${(property.currentPrice / 1000).toFixed(0)}K</div>
          {property.priceReduction && (
            <div className="text-xs text-red-600">
              Was ${(property.originalPrice / 1000).toFixed(0)}K
            </div>
          )}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm">
          <div className="font-semibold text-green-700">${(estimatedARV / 1000).toFixed(0)}K</div>
          {potentialProfit > 0 && (
            <div className="text-xs text-green-600">
              +${(potentialProfit / 1000).toFixed(0)}K
            </div>
          )}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
          ${property.pricePerSqft.toFixed(0)}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900 font-medium">
          {property.dom}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm text-gray-900">
          {property.yearBuilt}
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm">
          <div className="flex gap-1">
            {opportunityFlags.map((flag, i) => (
              <span key={i} className="text-lg">{flag}</span>
            ))}
          </div>
        </td>
        <td className="px-3 py-3 whitespace-nowrap text-sm">
          <div className="flex gap-2">
            <button
              onClick={onToggleInclude}
              className={`px-3 py-1 rounded text-xs font-medium ${
                property.includeInEmail
                  ? 'bg-primary-600 text-white'
                  : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
              }`}
              title={property.includeInEmail ? 'Included in email' : 'Click to include'}
            >
              {property.includeInEmail ? '✓' : '+'}
            </button>
            <a
              href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.address + ', Calgary')}`}
              target="_blank"
              rel="noopener noreferrer"
              className="px-3 py-1 bg-green-600 text-white rounded text-xs font-medium hover:bg-green-700"
              title="Review lot on Google Maps"
            >
              📍
            </a>
          </div>
        </td>
      </tr>
      {expanded && (
        <tr className="bg-gray-50">
          <td colSpan={13} className="px-4 py-4">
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
                    placeholder={`Est: $${(estimatedARV / 1000).toFixed(0)}K`}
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
