import { useState } from 'react';
import { ProcessedProperty } from '@/types/property';
import { estimateARV, calculateProfitPotential } from '@/lib/propertyUtils';

interface QuickAnalysisModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export function QuickAnalysisModal({ isOpen, onClose }: QuickAnalysisModalProps) {
  const [analyzing, setAnalyzing] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [formData, setFormData] = useState({
    mlsNumber: '',
    address: '',
    community: '',
    quadrant: 'SE',
    propertyType: 'Detached',
    style: 'Bungalow',
    yearBuilt: '',
    sqft: '',
    lotSize: '',
    bedrooms: '',
    bathrooms: '',
    currentPrice: '',
    originalPrice: '',
    dom: '',
    isVacant: false,
    publicRemarks: ''
  });

  const handleAnalyze = async () => {
    setAnalyzing(true);
    setResult(null);

    try {
      // Create a mock property object from form data
      const property: Partial<ProcessedProperty> = {
        id: formData.mlsNumber || 'OFFMARKET',
        mlsNumber: formData.mlsNumber || 'Off-Market',
        address: formData.address,
        community: formData.community,
        quadrant: formData.quadrant as any,
        propertyType: formData.propertyType,
        style: formData.style,
        yearBuilt: parseInt(formData.yearBuilt) || 0,
        sqft: parseInt(formData.sqft) || 0,
        lotSizeSqft: parseInt(formData.lotSize) || 0,
        bedrooms: parseInt(formData.bedrooms) || 0,
        bathrooms: parseFloat(formData.bathrooms) || 0,
        currentPrice: parseInt(formData.currentPrice) || 0,
        originalPrice: parseInt(formData.originalPrice) || parseInt(formData.currentPrice) || 0,
        dom: parseInt(formData.dom) || 0,
        pricePerSqft: (parseInt(formData.currentPrice) || 0) / (parseInt(formData.sqft) || 1),
        isVacant: formData.isVacant,
        publicRemarks: formData.publicRemarks,
        status: 'Active',
        isEstateSale: formData.publicRemarks.toLowerCase().includes('estate'),
        isForeclosure: formData.publicRemarks.toLowerCase().includes('foreclosure'),
        isProbate: formData.publicRemarks.toLowerCase().includes('probate'),
        isBankOwned: formData.publicRemarks.toLowerCase().includes('bank owned'),
        longDOM: parseInt(formData.dom) >= 60,
        priceReduction: parseInt(formData.originalPrice) > parseInt(formData.currentPrice),
        isRenovated: false,
        renovationKeywords: [],
        basement: '',
        listingDate: '',
        cdom: parseInt(formData.dom) || 0,
        zoning: ''
      };

      // Call AI analysis
      const response = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ properties: [property] })
      });

      const { analyzed } = await response.json();
      
      if (analyzed && analyzed.length > 0) {
        const analysis = analyzed[0];
        const profit = calculateProfitPotential(property as ProcessedProperty);
        
        setResult({
          ...analysis,
          ...profit,
          property
        });
      }
    } catch (error) {
      console.error('Quick analysis error:', error);
      alert('Analysis failed. Check console for details.');
    } finally {
      setAnalyzing(false);
    }
  };

  const handleReset = () => {
    setFormData({
      mlsNumber: '',
      address: '',
      community: '',
      quadrant: 'SE',
      propertyType: 'Detached',
      style: 'Bungalow',
      yearBuilt: '',
      sqft: '',
      lotSize: '',
      bedrooms: '',
      bathrooms: '',
      currentPrice: '',
      originalPrice: '',
      dom: '',
      isVacant: false,
      publicRemarks: ''
    });
    setResult(null);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="p-6">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-900">⚡ Quick Property Analysis</h2>
            <button
              onClick={onClose}
              className="text-gray-400 hover:text-gray-600 text-2xl"
            >
              ×
            </button>
          </div>

          <p className="text-sm text-gray-600 mb-6">
            Analyze a single MLS# property or off-market deal from a wholesaler
          </p>

          {/* Form */}
          <div className="space-y-4 mb-6">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  MLS# (optional for off-market)
                </label>
                <input
                  type="text"
                  value={formData.mlsNumber}
                  onChange={(e) => setFormData({ ...formData, mlsNumber: e.target.value })}
                  placeholder="C1234567"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Address *
                </label>
                <input
                  type="text"
                  value={formData.address}
                  onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                  placeholder="123 Main Street SW"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Community *</label>
                <input
                  type="text"
                  value={formData.community}
                  onChange={(e) => setFormData({ ...formData, community: e.target.value })}
                  placeholder="Braeside"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Quadrant *</label>
                <select
                  value={formData.quadrant}
                  onChange={(e) => setFormData({ ...formData, quadrant: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option>NE</option>
                  <option>SE</option>
                  <option>SW</option>
                  <option>NW</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Year Built *</label>
                <input
                  type="number"
                  value={formData.yearBuilt}
                  onChange={(e) => setFormData({ ...formData, yearBuilt: e.target.value })}
                  placeholder="1975"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Property Type *</label>
                <select
                  value={formData.propertyType}
                  onChange={(e) => setFormData({ ...formData, propertyType: e.target.value })}
                  className="w-full border border-gray-300 rounded px-3 py-2"
                >
                  <option>Detached</option>
                  <option>Duplex</option>
                  <option>Half Duplex</option>
                  <option>Townhouse</option>
                  <option>Row Home</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Style</label>
                <input
                  type="text"
                  value={formData.style}
                  onChange={(e) => setFormData({ ...formData, style: e.target.value })}
                  placeholder="Bungalow, 2 Storey, Bi-Level"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
            </div>

            <div className="grid grid-cols-4 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Sqft *</label>
                <input
                  type="number"
                  value={formData.sqft}
                  onChange={(e) => setFormData({ ...formData, sqft: e.target.value })}
                  placeholder="1200"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Lot Sqft</label>
                <input
                  type="number"
                  value={formData.lotSize}
                  onChange={(e) => setFormData({ ...formData, lotSize: e.target.value })}
                  placeholder="5000"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Beds *</label>
                <input
                  type="number"
                  value={formData.bedrooms}
                  onChange={(e) => setFormData({ ...formData, bedrooms: e.target.value })}
                  placeholder="3"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Baths *</label>
                <input
                  type="number"
                  step="0.5"
                  value={formData.bathrooms}
                  onChange={(e) => setFormData({ ...formData, bathrooms: e.target.value })}
                  placeholder="2"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">Current Price *</label>
                <input
                  type="number"
                  value={formData.currentPrice}
                  onChange={(e) => setFormData({ ...formData, currentPrice: e.target.value })}
                  placeholder="425000"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Original Price (if reduced)
                </label>
                <input
                  type="number"
                  value={formData.originalPrice}
                  onChange={(e) => setFormData({ ...formData, originalPrice: e.target.value })}
                  placeholder="450000"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">DOM</label>
                <input
                  type="number"
                  value={formData.dom}
                  onChange={(e) => setFormData({ ...formData, dom: e.target.value })}
                  placeholder="45"
                  className="w-full border border-gray-300 rounded px-3 py-2"
                />
              </div>
            </div>

            <div className="flex items-center">
              <input
                type="checkbox"
                id="isVacant"
                checked={formData.isVacant}
                onChange={(e) => setFormData({ ...formData, isVacant: e.target.checked })}
                className="rounded border-gray-300 text-primary-600"
              />
              <label htmlFor="isVacant" className="ml-2 text-sm text-gray-700">
                Property is vacant
              </label>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Description / Notes
              </label>
              <textarea
                value={formData.publicRemarks}
                onChange={(e) => setFormData({ ...formData, publicRemarks: e.target.value })}
                placeholder="Estate sale, needs work, original owner..."
                rows={3}
                className="w-full border border-gray-300 rounded px-3 py-2"
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 mb-6">
            <button
              onClick={handleAnalyze}
              disabled={analyzing || !formData.address || !formData.currentPrice}
              className="flex-1 px-6 py-3 bg-primary-600 text-white rounded-md hover:bg-primary-700 disabled:bg-gray-400 font-medium"
            >
              {analyzing ? 'Analyzing...' : 'Analyze Property'}
            </button>
            <button
              onClick={handleReset}
              className="px-6 py-3 bg-gray-200 text-gray-700 rounded-md hover:bg-gray-300 font-medium"
            >
              Reset
            </button>
          </div>

          {/* Results */}
          {result && (
            <div className="border-t pt-6">
              <h3 className="text-xl font-bold text-gray-900 mb-4">Analysis Results</h3>
              
              <div className="grid grid-cols-2 gap-6 mb-6">
                <div className="bg-blue-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">AI Grade</div>
                  <div className="text-3xl font-bold text-blue-900">{result.aiScore}</div>
                </div>
                <div className="bg-green-50 p-4 rounded-lg">
                  <div className="text-sm text-gray-600 mb-1">Estimated Profit</div>
                  <div className="text-3xl font-bold text-green-900">
                    ${(result.estimatedProfit / 1000).toFixed(0)}K
                  </div>
                  <div className="text-xs text-gray-600 mt-1">
                    {(result.profitMargin * 100).toFixed(1)}% margin
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4 mb-6 text-sm">
                <div>
                  <div className="text-gray-600">Acquisition</div>
                  <div className="font-semibold">${(result.acquisitionCost / 1000).toFixed(0)}K</div>
                </div>
                <div>
                  <div className="text-gray-600">Est. Reno</div>
                  <div className="font-semibold">${(result.estimatedRenoCost / 1000).toFixed(0)}K</div>
                  <div className="text-xs text-gray-500">{result.estimatedRenoScope}</div>
                </div>
                <div>
                  <div className="text-gray-600">Est. ARV</div>
                  <div className="font-semibold">${(result.estimatedARV / 1000).toFixed(0)}K</div>
                </div>
              </div>

              <div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
                <p className="text-sm font-medium text-blue-900 mb-2">AI Quick Take:</p>
                <p className="text-sm text-blue-800">{result.quickTake}</p>
              </div>

              {result.riskFlags && result.riskFlags.length > 0 && (
                <div className="mt-4 bg-yellow-50 border-l-4 border-yellow-400 p-4 rounded">
                  <p className="text-sm font-medium text-yellow-900 mb-2">⚠️ Risk Flags:</p>
                  <ul className="text-sm text-yellow-800 list-disc list-inside">
                    {result.riskFlags.map((flag: string, i: number) => (
                      <li key={i}>{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
