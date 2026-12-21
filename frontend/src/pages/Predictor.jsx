import React, { useState } from 'react';
import { api } from '../services/api';
import { Brain, HelpCircle, ShieldAlert, Sparkles, Loader } from 'lucide-react';

export const Predictor = () => {
  const [tenure, setTenure] = useState(12);
  const [distance, setDistance] = useState(10);
  const [maritalStatus, setMaritalStatus] = useState('Single');
  const [addresses, setAddresses] = useState(1);
  const [category, setCategory] = useState('Laptop & Accessory');
  const [devices, setDevices] = useState(1);
  const [satisfaction, setSatisfaction] = useState(3);
  const [daysSinceOrder, setDaysSinceOrder] = useState(7);
  const [cashback, setCashback] = useState(50.00);
  const [complain, setComplain] = useState('No');

  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const [error, setError] = useState(null);

  const adjustCounter = (val, setter, min, max, delta) => {
    setter(prev => {
      const next = parseFloat((prev + delta).toFixed(2));
      if (next < min) return min;
      if (next > max) return max;
      return next;
    });
  };

  const handlePredict = async () => {
    setLoading(true);
    setResults(null);
    setError(null);
    try {
      const res = await api.predict.simulate({
        tenure: parseInt(tenure),
        warehouse_to_home: parseInt(distance),
        num_devices_registered: parseInt(devices),
        product_category: category,
        satisfaction_score: parseInt(satisfaction),
        marital_status: maritalStatus,
        num_addresses: parseInt(addresses),
        complain: complain === 'Yes' ? 1 : 0,
        days_since_last_order: parseInt(daysSinceOrder),
        cashback_amount: parseFloat(cashback),
      });

      setResults({
        churn: {
          churn_probability: res.churn_probability,
          risk_level: res.risk_level,
        },
        segment: {
          segment: res.segment,
          details: res.segment_details,
        },
        recommendation: {
          recommendation_text: res.recommendation_text,
          action_type: res.action_type,
          priority: res.priority,
        },
      });
    } catch (err) {
      setError(err.message || "Simulation failed");
    } finally {
      setLoading(false);
    }
  };

  const getSegmentBadgeClass = (segment) => {
    if (segment === 'Premium') return 'bg-gold-pale text-gold-dark border-gold-border';
    if (segment === 'Regular') return 'bg-surface-warm text-navy border-line-strong';
    return 'bg-tierSlate-pale text-tierSlate-dark border-tierSlate-border';
  };

  return (
    <div className="flex-1 bg-ivory p-8 min-h-screen overflow-y-auto">
      <header className="mb-8 pb-5 border-b border-line">
        <h2 className="font-serif text-3xl font-bold tracking-tight text-navy">Customer Churn Simulator</h2>
        <p className="text-sm text-ink-secondary mt-1">Configure client behavior attributes and run risk models in real-time</p>
      </header>

      {error && (
        <div className="mb-6 bg-danger-pale border border-danger-border text-danger-dark rounded-xl p-4 flex items-start space-x-3">
          <ShieldAlert size={20} className="shrink-0 mt-0.5" />
          <div className="text-sm">
            <span className="font-semibold">Simulation Error: </span>
            <span>{error}</span>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Input Parameters panel */}
        <div className="lg:col-span-2 premium-card p-6 space-y-6">
          <h3 className="font-serif text-xl font-bold text-navy flex items-center space-x-2 pb-3 border-b border-line">
            <span>Customer Attributes</span>
          </h3>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Tenure slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-navy">
                <span>Tenure (Months)</span>
                <span className="text-gold-dark font-bold">{tenure}</span>
              </div>
              <input
                type="range"
                min="0"
                max="60"
                value={tenure}
                onChange={(e) => setTenure(e.target.value)}
                className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-ink-muted font-medium">
                <span>0</span>
                <span>60</span>
              </div>
            </div>

            {/* Warehouse to Home Distance */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-navy">
                <span>Warehouse to Home Distance (km)</span>
                <span className="text-gold-dark font-bold">{distance}</span>
              </div>
              <input
                type="range"
                min="1"
                max="50"
                value={distance}
                onChange={(e) => setDistance(e.target.value)}
                className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-ink-muted font-medium">
                <span>1</span>
                <span>50</span>
              </div>
            </div>

            {/* Marital Status */}
            <div className="space-y-2">
              <label className="premium-label">Marital Status</label>
              <select
                value={maritalStatus}
                onChange={(e) => setMaritalStatus(e.target.value)}
                className="premium-input py-2 px-3"
              >
                <option value="Single">Single</option>
                <option value="Married">Married</option>
                <option value="Divorced">Divorced</option>
              </select>
            </div>

            {/* Number of Addresses */}
            <div className="space-y-2">
              <label className="premium-label">Number of Addresses</label>
              <div className="flex items-center space-x-3 bg-surface border border-line-strong rounded-lg px-3 py-1.5 justify-between">
                <span className="text-sm font-semibold text-navy">{addresses}</span>
                <div className="flex space-x-1.5">
                  <button onClick={() => adjustCounter(addresses, setAddresses, 1, 10, -1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">-</button>
                  <button onClick={() => adjustCounter(addresses, setAddresses, 1, 10, 1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Preferred Order Category */}
            <div className="space-y-2">
              <label className="premium-label">Preferred Order Category</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="premium-input py-2 px-3"
              >
                <option value="Laptop & Accessory">Laptop & Accessory</option>
                <option value="Mobile Phone">Mobile Phone</option>
                <option value="Fashion">Fashion</option>
                <option value="Grocery">Grocery</option>
                <option value="Others">Others</option>
              </select>
            </div>

            {/* Number of Devices Registered */}
            <div className="space-y-2">
              <label className="premium-label">Number of Devices Registered</label>
              <div className="flex items-center space-x-3 bg-surface border border-line-strong rounded-lg px-3 py-1.5 justify-between">
                <span className="text-sm font-semibold text-navy">{devices}</span>
                <div className="flex space-x-1.5">
                  <button onClick={() => adjustCounter(devices, setDevices, 1, 6, -1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">-</button>
                  <button onClick={() => adjustCounter(devices, setDevices, 1, 6, 1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Satisfaction Score slider */}
            <div className="space-y-2">
              <div className="flex justify-between text-xs font-semibold text-navy">
                <span>Satisfaction Score</span>
                <span className="text-gold-dark font-bold">{satisfaction}</span>
              </div>
              <input
                type="range"
                min="1"
                max="5"
                step="1"
                value={satisfaction > 5 ? 5 : satisfaction}
                onChange={(e) => setSatisfaction(e.target.value)}
                className="w-full h-1.5 bg-line rounded-lg appearance-none cursor-pointer"
              />
              <div className="flex justify-between text-[11px] text-ink-muted font-medium">
                <span>1</span>
                <span>5</span>
              </div>
            </div>

            {/* Days Since Last Order */}
            <div className="space-y-2">
              <label className="premium-label">Days Since Last Order</label>
              <div className="flex items-center space-x-3 bg-surface border border-line-strong rounded-lg px-3 py-1.5 justify-between">
                <span className="text-sm font-semibold text-navy">{daysSinceOrder}</span>
                <div className="flex space-x-1.5">
                  <button onClick={() => adjustCounter(daysSinceOrder, setDaysSinceOrder, 0, 30, -1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">-</button>
                  <button onClick={() => adjustCounter(daysSinceOrder, setDaysSinceOrder, 0, 30, 1)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Cashback Amount */}
            <div className="space-y-2">
              <label className="premium-label">Cashback Amount ($)</label>
              <div className="flex items-center space-x-3 bg-surface border border-line-strong rounded-lg px-3 py-1.5 justify-between">
                <span className="text-sm font-semibold text-navy">${cashback.toFixed(2)}</span>
                <div className="flex space-x-1.5">
                  <button onClick={() => adjustCounter(cashback, setCashback, 0, 300, -10.00)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">-</button>
                  <button onClick={() => adjustCounter(cashback, setCashback, 0, 300, 10.00)} className="px-2.5 py-0.5 bg-surface-warm border border-line text-navy font-semibold text-sm rounded hover:bg-navy hover:text-white transition-colors">+</button>
                </div>
              </div>
            </div>

            {/* Has Complained */}
            <div className="space-y-2">
              <label className="premium-label">Has Complained?</label>
              <select
                value={complain}
                onChange={(e) => setComplain(e.target.value)}
                className="premium-input py-2 px-3"
              >
                <option value="No">No</option>
                <option value="Yes">Yes</option>
              </select>
            </div>
          </div>

          <div className="pt-4 border-t border-line flex justify-end">
            <button
              onClick={handlePredict}
              disabled={loading}
              className="flex items-center space-x-2 px-6 py-3 rounded-full text-sm font-bold text-navy bg-gold-gradient shadow-gold hover:shadow-gold-hover transition-all duration-200 disabled:opacity-50"
            >
              {loading ? <Loader size={16} className="animate-spin" /> : <Brain size={16} />}
              <span>Predict Churn Probability</span>
            </button>
          </div>
        </div>

        {/* Prediction Results panel */}
        <div className="premium-card p-6 flex flex-col justify-between">
          <div>
            <h3 className="font-serif text-xl font-bold text-navy pb-3 border-b border-line mb-6">
              Intelligence Outputs
            </h3>

            {!results ? (
              <div className="text-center py-20 text-ink-secondary space-y-3">
                <HelpCircle size={40} className="mx-auto text-line-strong" />
                <p className="text-sm font-semibold text-navy">No simulation run yet</p>
                <p className="text-xs text-ink-muted">Adjust attributes on the left and click predict to run model pipeline</p>
              </div>
            ) : (
              <div className="space-y-6">
                {/* Churn Risk Output */}
                <div>
                  <h4 className="text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">Churn Prediction Model</h4>
                  <div className="bg-ivory p-4 rounded-xl border border-line space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-ink-secondary">Churn Probability:</span>
                      <span className="font-serif text-2xl font-bold text-navy">
                        {(results.churn.churn_probability * 100).toFixed(2)}%
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-ink-secondary">Risk Classification:</span>
                      <span className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                        results.churn.risk_level === 'High'
                          ? 'bg-danger-pale text-danger-dark border-danger-border'
                          : results.churn.risk_level === 'Medium'
                          ? 'bg-amber-pale text-amber-dark border-amber-border'
                          : 'bg-teal-pale text-teal-dark border-teal-border'
                      }`}>
                        {results.churn.risk_level} Risk
                      </span>
                    </div>
                  </div>
                </div>

                {/* Behavioral Segmentation Output */}
                <div>
                  <h4 className="text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">Behavior Segmentation Model</h4>
                  <div className="bg-ivory p-4 rounded-xl border border-line">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-xs text-ink-secondary">Assigned Segment:</span>
                      <span className={`text-xs font-bold px-2.5 py-1 rounded-full border ${getSegmentBadgeClass(results.segment.segment)}`}>
                        {results.segment.segment} Customer
                      </span>
                    </div>
                  </div>
                </div>

                {/* Decision Recommendation Output */}
                <div>
                  <h4 className="text-xs font-bold text-ink-secondary uppercase tracking-wider mb-2">Decision Intelligence Action</h4>
                  <div className="bg-gold-pale border border-gold-border p-4 rounded-xl relative overflow-hidden space-y-2.5">
                    <div className="absolute top-2 right-2 text-gold/40">
                      <Sparkles size={20} />
                    </div>
                    <div className="flex justify-between items-center text-xs">
                      <span className="font-semibold px-2.5 py-0.5 rounded-full bg-surface border border-gold-border text-navy capitalize">
                        {results.recommendation.action_type}
                      </span>
                      <span className={`font-bold ${
                        results.recommendation.priority === 'High' ? 'text-danger-dark' :
                        results.recommendation.priority === 'Medium' ? 'text-amber-dark' : 'text-teal-dark'
                      }`}>
                        {results.recommendation.priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-navy leading-relaxed">
                      {results.recommendation.recommendation_text}
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default Predictor;
