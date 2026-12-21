import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { Brain, Sparkles, User, ShieldAlert, CheckCircle, Loader } from 'lucide-react';

export const Customers = () => {
  const [customers, setCustomers] = useState([]);
  const [selectedCust, setSelectedCust] = useState(null);
  const [custDetails, setCustDetails] = useState(null);
  const [loading, setLoading] = useState(true);

  const [runningAction, setRunningAction] = useState(false);

  const fetchCustomers = async () => {
    setLoading(true);
    try {
      const data = await api.customers.list();
      setCustomers(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleSelectCustomer = async (cust) => {
    setSelectedCust(cust);
    setCustDetails(null);
    try {
      const details = await api.customers.getDetails(cust.id);
      setCustDetails(details);
    } catch (err) {
      console.error(err);
    }
  };

  const handleRunDecisionEngine = async (cust) => {
    setRunningAction(true);
    try {
      await api.decisionEngine.recommend(cust.id);
      alert("Decision Intelligence completed. Next-best-action updated!");
      if (selectedCust && selectedCust.id === cust.id) {
        const details = await api.customers.getDetails(cust.id);
        setCustDetails(details);
      }
      fetchCustomers();
    } catch (err) {
      alert("Failed: " + err.message);
    } finally {
      setRunningAction(false);
    }
  };

  if (loading) {
    return (
      <div className="flex-1 min-h-screen flex flex-col items-center justify-center bg-ivory text-navy">
        <Loader size={36} className="animate-spin text-gold mb-4" />
        <p className="text-sm text-ink-secondary">Loading customer database...</p>
      </div>
    );
  }

  return (
    <div className="flex-1 bg-ivory p-8 min-h-screen overflow-y-auto flex gap-8">
      {/* Customer List Section */}
      <div className={`transition-all duration-300 ${selectedCust ? 'w-2/3' : 'w-full'}`}>
        <header className="mb-6 pb-5 border-b border-line">
          <h2 className="font-serif text-3xl font-bold tracking-tight text-navy">Customer Retention Directory</h2>
          <p className="text-sm text-ink-secondary mt-1">Review behavioral segments and run decision logs</p>
        </header>

        <div className="premium-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-surface-warm border-b border-line text-xs font-semibold text-navy uppercase tracking-wider">
                <th className="px-6 py-4">Customer ID</th>
                <th className="px-6 py-4">Name</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Spending</th>
                <th className="px-6 py-4">Churn Status</th>
                <th className="px-6 py-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-line text-sm text-navy">
              {customers.map((c) => {
                const isSelected = selectedCust?.id === c.id;
                return (
                  <tr
                    key={c.id}
                    className={`transition-colors duration-200 hover:bg-surface-warm/70 cursor-pointer ${
                      isSelected ? 'bg-gold-pale/60' : ''
                    }`}
                    onClick={() => handleSelectCustomer(c)}
                  >
                    <td className="px-6 py-4 font-mono text-xs font-semibold text-gold-dark">{c.id}</td>
                    <td className="px-6 py-4 font-medium text-navy">{c.name}</td>
                    <td className="px-6 py-4 text-ink-secondary">{c.product_category || 'N/A'}</td>
                    <td className="px-6 py-4 font-semibold text-navy">${parseFloat(c.total_spending).toFixed(2)}</td>
                    <td className="px-6 py-4">
                      {c.churn === 1 ? (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-danger-pale text-danger-dark border border-danger-border">
                          <ShieldAlert size={12} />
                          <span>At Risk</span>
                        </span>
                      ) : (
                        <span className="inline-flex items-center space-x-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-teal-pale text-teal-dark border border-teal-border">
                          <CheckCircle size={12} />
                          <span>Loyal</span>
                        </span>
                      )}
                    </td>
                    <td className="px-6 py-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <button
                        onClick={() => handleRunDecisionEngine(c)}
                        disabled={runningAction}
                        className="p-2 rounded-lg bg-surface border border-line-strong text-navy hover:bg-navy hover:text-gold-bright hover:border-navy transition-all duration-200 disabled:opacity-50"
                        title="Run Decision Engine"
                      >
                        <Brain size={16} />
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Customer Detail Drawer Section */}
      {selectedCust && (
        <div className="w-1/3 premium-card p-6 h-fit sticky top-8">
          <div className="flex items-center justify-between pb-4 border-b border-line mb-6">
            <div className="flex items-center space-x-3">
              <div className="p-2.5 bg-gold-pale border border-gold-border rounded-xl text-gold-dark">
                <User size={18} />
              </div>
              <div>
                <h3 className="font-serif font-bold text-navy text-lg leading-tight">{selectedCust.name}</h3>
                <span className="text-xs text-ink-muted font-mono">{selectedCust.id}</span>
              </div>
            </div>
            <button
              onClick={() => setSelectedCust(null)}
              className="text-navy hover:text-gold-dark text-sm font-semibold underline-offset-4 hover:underline transition-colors duration-200"
            >
              Close
            </button>
          </div>

          {custDetails ? (
            <div className="space-y-6">
              {/* Demographics */}
              <div className="grid grid-cols-2 gap-4 bg-ivory p-4 rounded-xl border border-line text-xs">
                <div>
                  <p className="text-ink-muted font-medium">Gender / Age</p>
                  <p className="font-semibold text-navy mt-0.5">{custDetails.customer.gender || 'N/A'}, {custDetails.customer.age || 'N/A'} yrs</p>
                </div>
                <div>
                  <p className="text-ink-muted font-medium">Tenure (months)</p>
                  <p className="font-semibold text-navy mt-0.5">{custDetails.customer.tenure} months</p>
                </div>
                <div>
                  <p className="text-ink-muted font-medium">Satisfaction Score</p>
                  <p className="font-semibold text-navy mt-0.5">{custDetails.customer.satisfaction_score} / 5</p>
                </div>
                <div>
                  <p className="text-ink-muted font-medium">Cashback Amount</p>
                  <p className="font-semibold text-navy mt-0.5">${parseFloat(custDetails.customer.cashback_amount).toFixed(2)}</p>
                </div>
              </div>

              {/* Latest Recommendation plan */}
              <div>
                <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2">Next-Best-Action</h4>
                {custDetails.recommendations.length > 0 ? (
                  <div className="bg-gold-pale border border-gold-border rounded-xl p-4 relative overflow-hidden">
                    <div className="absolute top-2 right-2 text-gold/40">
                      <Sparkles size={22} />
                    </div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-xs font-semibold px-2.5 py-0.5 rounded-full bg-surface border border-gold-border text-navy capitalize">
                        {custDetails.recommendations[0].action_type}
                      </span>
                      <span className={`text-xs font-bold ${
                        custDetails.recommendations[0].priority === 'High' ? 'text-danger-dark' :
                        custDetails.recommendations[0].priority === 'Medium' ? 'text-amber-dark' : 'text-teal-dark'
                      }`}>
                        {custDetails.recommendations[0].priority} Priority
                      </span>
                    </div>
                    <p className="text-xs text-navy leading-relaxed">
                      {custDetails.recommendations[0].recommendation_text}
                    </p>
                  </div>
                ) : (
                  <div className="text-center py-5 bg-ivory border border-dashed border-line-strong rounded-xl">
                    <p className="text-xs text-ink-secondary mb-3">No recommendation generated yet</p>
                    <button
                      onClick={() => handleRunDecisionEngine(selectedCust)}
                      disabled={runningAction}
                      className="inline-flex items-center space-x-2 text-xs font-semibold bg-gold-gradient text-navy px-4 py-2 rounded-full shadow-gold hover:shadow-gold-hover transition-all duration-200 disabled:opacity-50"
                    >
                      <Brain size={14} />
                      <span>Run Decision Engine</span>
                    </button>
                  </div>
                )}
              </div>

              {/* Predictions Log */}
              <div>
                <h4 className="text-xs font-bold text-navy uppercase tracking-wider mb-2">Model Prediction History</h4>
                {custDetails.predictions.length > 0 ? (
                  <div className="space-y-2 max-h-40 overflow-y-auto pr-1">
                    {custDetails.predictions.slice(0, 3).map((p, idx) => (
                      <div key={idx} className="flex justify-between items-center text-xs p-2.5 bg-ivory border border-line rounded-lg">
                        <span className="capitalize font-semibold text-ink-secondary">{p.model_type} Model</span>
                        <span className="font-mono font-semibold text-navy">{p.result_value}</span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-xs text-ink-muted italic">No predictions run on models yet.</p>
                )}
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-12">
              <Loader size={20} className="animate-spin text-gold mb-2" />
              <p className="text-xs text-ink-secondary">Loading profile data...</p>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default Customers;
