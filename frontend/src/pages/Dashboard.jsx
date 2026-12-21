import React, { useState, useEffect, useCallback } from 'react';
import { api } from '../services/api';
import { KPICard } from '../components/KPICard';
import {
  DollarSign, Users, TrendingDown, Calendar,
  Download, Database, Loader, Filter
} from 'lucide-react';
import {
  AreaChart, Area, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

export const Dashboard = () => {
  const [summary, setSummary] = useState(null);
  const [categories, setCategories] = useState([]);
  const [selectedCategory, setSelectedCategory] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const [seeding, setSeeding] = useState(false);

  const role = api.auth.getRole();
  const canModify = role === 'Admin' || role === 'Manager';

  const loadData = useCallback(async (category = '') => {
    setLoading(true);
    setError('');
    try {
      const data = await api.customers.summary(category);
      setSummary(data);
      if (Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch (err) {
      console.error("Failed to load dashboard summary", err);
      setError(err.message || "Failed to load dashboard metrics");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData(selectedCategory);
  }, [selectedCategory, loadData]);

  const handleExport = async (format) => {
    setExporting(true);
    try {
      const blob = await api.reports.export(format);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `smartbiz_report_${new Date().toISOString().slice(0,10)}.${format === 'pdf' ? 'pdf' : 'xlsx'}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    } catch (err) {
      alert("Failed to export report: " + err.message);
    } finally {
      setExporting(false);
    }
  };

  const handleSeed = async () => {
    if (!window.confirm("Seeding will overwrite current records. Proceed?")) return;
    setSeeding(true);
    try {
      await api.customers.seed();
      alert("Database successfully seeded!");
      await loadData(selectedCategory);
    } catch (err) {
      alert("Seeding failed: " + err.message);
    } finally {
      setSeeding(false);
    }
  };

  if (loading && !summary) {
    return (
      <div className="flex-1 min-h-screen flex flex-col items-center justify-center bg-dark-bg text-dark-text">
        <Loader size={36} className="animate-spin text-dark-accent mb-4" />
        <p className="text-sm text-dark-textMuted font-medium">Aggregating live business metrics...</p>
      </div>
    );
  }

  const totalCustomers = summary?.total_customers ?? 0;
  const totalSpending = summary?.total_spending ?? 0;
  const activeCustomers = summary?.active_customers ?? 0;
  const churnRate = summary?.churn_rate ?? 0;
  const forecastedSales = summary?.forecasted_sales ?? 0;
  const forecastTrend = summary?.forecast_trend ?? 'Stable';
  const monthlyRevenue = summary?.monthly_revenue ?? [];
  const revenueTrendPct = summary?.revenue_trend_pct;
  const isPartialSales = summary?.monthly_revenue_is_partial_sample ?? false;

  const revenueTrendLabel =
    revenueTrendPct !== null && revenueTrendPct !== undefined
      ? `${revenueTrendPct >= 0 ? '+' : ''}${revenueTrendPct.toFixed(1)}%`
      : null;

  const revenueTrendType =
    revenueTrendPct === null || revenueTrendPct === undefined
      ? 'neutral'
      : revenueTrendPct >= 0
      ? 'positive'
      : 'negative';

  const forecastTrendType =
    forecastTrend === 'Upward'
      ? 'positive'
      : forecastTrend === 'Downward'
      ? 'negative'
      : 'neutral';

  // Model-driven Churn Risk Distribution (Low, Medium, High)
  const riskCounts = summary?.risk_counts ?? { Low: 0, Medium: 0, High: 0 };
  const churnRiskData = [
    { name: 'Low Risk', count: riskCounts.Low ?? 0, fill: '#10B981' },
    { name: 'Medium Risk', count: riskCounts.Medium ?? 0, fill: '#F59E0B' },
    { name: 'High Risk', count: riskCounts.High ?? 0, fill: '#EF4444' }
  ];

  // K-Means Customer Segment Breakdown (Premium, Regular, Low-Value)
  const segmentCounts = summary?.segment_counts ?? { Premium: 0, Regular: 0, 'Low-Value': 0 };
  const segmentData = [
    { name: 'Premium Tier', value: segmentCounts.Premium ?? 0, color: '#3B82F6' },
    { name: 'Regular Tier', value: segmentCounts.Regular ?? 0, color: '#A78BFA' },
    { name: 'Low-Value Tier', value: segmentCounts['Low-Value'] ?? 0, color: '#6B7280' }
  ];

  return (
    <div className="flex-1 bg-dark-bg p-8 min-h-screen overflow-y-auto">
      {/* Header section */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-dark-border mb-8">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-dark-text">Retention Analytics Dashboard</h2>
          <p className="text-sm text-dark-textMuted mt-1">
            Aggregated across all {totalCustomers.toLocaleString()} customers{selectedCategory ? ` in ${selectedCategory}` : ''}
          </p>
        </div>

        {/* Actions panel */}
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          {canModify && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center space-x-2 px-4 py-2 border border-dark-border rounded-lg text-sm font-semibold text-dark-text bg-dark-card hover:bg-dark-border hover:border-dark-accent transition-all duration-300 disabled:opacity-50"
            >
              {seeding ? <Loader size={16} className="animate-spin" /> : <Database size={16} />}
              <span>Seed DB</span>
            </button>
          )}

          <button
            onClick={() => handleExport('excel')}
            disabled={exporting}
            className="flex items-center space-x-2 px-4 py-2 border border-dark-border rounded-lg text-sm font-semibold text-dark-text bg-dark-card hover:bg-dark-border hover:border-dark-accent transition-all duration-300 disabled:opacity-50"
          >
            <Download size={16} />
            <span>Excel</span>
          </button>

          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            className="flex items-center space-x-2 px-4 py-2 rounded-lg text-sm font-semibold text-white bg-dark-accent hover:bg-dark-accentHover shadow-glow transition-all duration-300 disabled:opacity-50"
          >
            {exporting ? <Loader size={16} className="animate-spin" /> : <Download size={16} />}
            <span>PDF Export</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-danger/10 border border-danger/25 text-danger text-sm rounded-lg">
          {error}
        </div>
      )}

      {/* Filter Options */}
      <section className="bg-dark-card border border-dark-border rounded-xl p-4 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-dark-text">
          <Filter size={18} className="text-dark-accent" />
          <span className="text-sm font-bold uppercase tracking-wider">Segmentation Filters</span>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="w-full md:w-56 bg-dark-bg border border-dark-border rounded-lg py-2 px-3 text-sm text-dark-text focus:outline-none focus:border-dark-accent transition-all duration-300 cursor-pointer"
          >
            <option value="">All Product Categories</option>
            {categories.map(c => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>
        </div>
      </section>

      {/* KPI Cards Grid */}
      <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <KPICard
          title="Total Spending (Revenue)"
          value={`$${totalSpending.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={revenueTrendLabel ? "MoM from Sale records" : `Across ${totalCustomers.toLocaleString()} customers`}
          icon={DollarSign}
          trend={revenueTrendLabel}
          trendType={revenueTrendType}
        />
        <KPICard
          title="Active Customers"
          value={activeCustomers.toLocaleString()}
          subtitle={`Of ${totalCustomers.toLocaleString()} total customers`}
          icon={Users}
        />
        <KPICard
          title="Churn Rate (actual, from data)"
          value={`${churnRate.toFixed(2)}%`}
          subtitle={`${(summary?.churned_count ?? 0).toLocaleString()} churned in dataset`}
          icon={TrendingDown}
        />
        <KPICard
          title="Forecasted Sales (illustrative)"
          value={`$${forecastedSales.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`}
          subtitle={`Same ${totalCustomers.toLocaleString()} customer base`}
          tooltip="Illustrative synthetic forecast (cashback & tenure formula model) summed across all customers in the selected population."
          icon={Calendar}
          trend={forecastTrend}
          trendType={forecastTrendType}
        />
      </section>

      {/* Recharts Graphical Panels */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-10">
        {/* 1. Revenue Trend Line Chart */}
        {monthlyRevenue.length > 0 ? (
          <div className="lg:col-span-2 bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
              <h3 className="text-lg font-bold text-dark-text">
                Monthly Revenue Trend{isPartialSales ? ' (illustrative)' : ''}
              </h3>
              {isPartialSales && (
                <span className="text-xs text-dark-textMuted">
                  From seeded Sale dates ({summary.monthly_revenue_customer_count} of {totalCustomers.toLocaleString()} customers)
                </span>
              )}
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.2}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
                  <XAxis dataKey="month" stroke="#9CA3AF" fontSize={12} tickLine={false} />
                  <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} />
                  <Tooltip
                    contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', color: '#F9FAFB' }}
                    formatter={(val) => [`$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Revenue']}
                  />
                  <Area type="monotone" dataKey="revenue" stroke="#3B82F6" strokeWidth={2} fillOpacity={1} fill="url(#colorRevenue)" isAnimationActive={false} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col items-center justify-center text-center">
            <h3 className="text-lg font-bold text-dark-text mb-2">Monthly Revenue Trend</h3>
            <p className="text-sm text-dark-textMuted">No dated Sale records available for this selection.</p>
          </div>
        )}

        {/* 2. Customer Segment Breakdown PieChart (K-Means) */}
        <div className="bg-dark-card border border-dark-border rounded-xl p-6 flex flex-col">
          <h3 className="text-lg font-bold text-dark-text mb-4">Behavioral Segmentation Tiers</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  isAnimationActive={false}
                >
                  {segmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', color: '#F9FAFB' }}
                  formatter={(val) => [Number(val).toLocaleString(), 'Customers']}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-extrabold text-dark-text">{totalCustomers.toLocaleString()}</span>
              <span className="text-xs text-dark-textMuted font-semibold uppercase">Customers</span>
            </div>
          </div>
          {/* Custom Legends */}
          <div className="mt-4 grid grid-cols-3 gap-2 text-center text-xs">
            {segmentData.map(item => (
              <div key={item.name} className="flex flex-col items-center">
                <span className="inline-block w-3 h-3 rounded-full mb-1" style={{ backgroundColor: item.color }} />
                <span className="text-dark-textMuted truncate max-w-full font-medium">{item.name}</span>
                <span className="font-bold text-dark-text mt-0.5">{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Churn Risk Bar Chart (Model-predicted) */}
      <section className="bg-dark-card border border-dark-border rounded-xl p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-4">
          <h3 className="text-lg font-bold text-dark-text">Predicted churn risk (model)</h3>
          <span className="text-xs text-dark-textMuted">
            Thresholds: &lt;0.35 Low, 0.35–0.65 Medium, &ge;0.65 High
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={churnRiskData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1F2937" vertical={false} />
              <XAxis dataKey="name" stroke="#9CA3AF" fontSize={12} tickLine={false} />
              <YAxis stroke="#9CA3AF" fontSize={12} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: '#111827', borderColor: '#1F2937', color: '#F9FAFB' }}
                cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                formatter={(val) => [Number(val).toLocaleString(), 'Customers']}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} isAnimationActive={false}>
                {churnRiskData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.fill} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
};

export default Dashboard;

