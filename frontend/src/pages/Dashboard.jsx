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

const TOOLTIP_STYLE = {
  backgroundColor: '#FFFFFF',
  border: '1px solid #E6DFD3',
  borderRadius: '12px',
  color: '#0F1B3D',
  boxShadow: '0 12px 30px -10px rgba(15, 27, 61, 0.16)',
  fontSize: '13px',
};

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
      <div className="flex-1 min-h-screen flex flex-col items-center justify-center bg-ivory text-navy">
        <Loader size={36} className="animate-spin text-gold mb-4" />
        <p className="text-sm text-ink-secondary font-medium">Aggregating live business metrics...</p>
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

  // Model-driven Churn Risk Distribution (Low = teal, Medium = amber/gold, High = soft red)
  const riskCounts = summary?.risk_counts ?? { Low: 0, Medium: 0, High: 0 };
  const churnRiskData = [
    { name: 'Low Risk', count: riskCounts.Low ?? 0, fill: '#0E7C86' },
    { name: 'Medium Risk', count: riskCounts.Medium ?? 0, fill: '#C9A227' },
    { name: 'High Risk', count: riskCounts.High ?? 0, fill: '#C0392B' }
  ];

  // K-Means Customer Segment Breakdown (Premium = gold, Regular = navy, Low-Value = slate)
  const segmentCounts = summary?.segment_counts ?? { Premium: 0, Regular: 0, 'Low-Value': 0 };
  const segmentData = [
    { name: 'Premium Tier', value: segmentCounts.Premium ?? 0, color: '#C9A227' },
    { name: 'Regular Tier', value: segmentCounts.Regular ?? 0, color: '#0F1B3D' },
    { name: 'Low-Value Tier', value: segmentCounts['Low-Value'] ?? 0, color: '#64748B' }
  ];

  return (
    <div className="flex-1 bg-ivory p-8 min-h-screen overflow-y-auto">
      {/* Header section */}
      <header className="flex flex-col md:flex-row md:items-center md:justify-between pb-6 border-b border-line mb-8">
        <div>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-navy">Retention Analytics Dashboard</h2>
          <p className="text-sm text-ink-secondary mt-1">
            Aggregated across all {totalCustomers.toLocaleString()} customers{selectedCategory ? ` in ${selectedCategory}` : ''}
          </p>
        </div>

        {/* Actions panel */}
        <div className="flex flex-wrap gap-3 mt-4 md:mt-0">
          {canModify && (
            <button
              onClick={handleSeed}
              disabled={seeding}
              className="flex items-center space-x-2 px-4 py-2 rounded-full border-2 border-navy text-sm font-semibold text-navy bg-transparent hover:bg-navy hover:text-white transition-all duration-200 disabled:opacity-50"
            >
              {seeding ? <Loader size={16} className="animate-spin" /> : <Database size={16} />}
              <span>Seed DB</span>
            </button>
          )}

          <button
            onClick={() => handleExport('excel')}
            disabled={exporting}
            className="flex items-center space-x-2 px-4 py-2 rounded-full border-2 border-navy text-sm font-semibold text-navy bg-transparent hover:bg-navy hover:text-white transition-all duration-200 disabled:opacity-50"
          >
            <Download size={16} />
            <span>Excel</span>
          </button>

          <button
            onClick={() => handleExport('pdf')}
            disabled={exporting}
            className="flex items-center space-x-2 px-5 py-2 rounded-full text-sm font-semibold text-navy bg-gold-gradient shadow-gold hover:shadow-gold-hover transition-all duration-200 disabled:opacity-50"
          >
            {exporting ? <Loader size={16} className="animate-spin" /> : <Download size={16} />}
            <span>PDF Export</span>
          </button>
        </div>
      </header>

      {error && (
        <div className="mb-6 p-4 bg-danger-pale border border-danger-border text-danger-dark text-sm rounded-xl">
          {error}
        </div>
      )}

      {/* Filter Options */}
      <section className="premium-card p-4 mb-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center space-x-2.5 text-navy">
          <div className="p-1.5 rounded-lg bg-gold-pale border border-gold-border text-gold-dark">
            <Filter size={16} />
          </div>
          <span className="text-xs font-bold uppercase tracking-[0.14em] text-navy">Segmentation Filters</span>
        </div>
        <div className="flex items-center space-x-3 w-full md:w-auto">
          <select
            value={selectedCategory}
            onChange={(e) => setSelectedCategory(e.target.value)}
            className="premium-input md:w-60 py-2 px-3 cursor-pointer"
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
          <div className="lg:col-span-2 premium-card p-6 flex flex-col">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-5">
              <h3 className="font-serif text-xl font-bold text-navy">
                Monthly Revenue Trend{isPartialSales ? ' (illustrative)' : ''}
              </h3>
              {isPartialSales && (
                <span className="text-xs text-ink-muted">
                  From seeded Sale dates ({summary.monthly_revenue_customer_count} of {totalCustomers.toLocaleString()} customers)
                </span>
              )}
            </div>
            <div className="h-80 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={monthlyRevenue} margin={{ top: 10, right: 14, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#C9A227" stopOpacity={0.28} />
                      <stop offset="95%" stopColor="#C9A227" stopOpacity={0.02} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" vertical={false} />
                  <XAxis dataKey="month" stroke="#43506E" fontSize={12} tickLine={false} axisLine={{ stroke: '#E6DFD3' }} />
                  <YAxis stroke="#43506E" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip
                    contentStyle={TOOLTIP_STYLE}
                    labelStyle={{ color: '#0F1B3D', fontWeight: 700, marginBottom: '4px' }}
                    formatter={(val) => [`$${Number(val).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`, 'Revenue']}
                  />
                  <Area
                    type="monotone"
                    dataKey="revenue"
                    stroke="#0F1B3D"
                    strokeWidth={2.5}
                    fillOpacity={1}
                    fill="url(#colorRevenue)"
                    isAnimationActive={false}
                  />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>
        ) : (
          <div className="lg:col-span-2 premium-card p-6 flex flex-col items-center justify-center text-center">
            <h3 className="font-serif text-xl font-bold text-navy mb-2">Monthly Revenue Trend</h3>
            <p className="text-sm text-ink-muted">No dated Sale records available for this selection.</p>
          </div>
        )}

        {/* 2. Customer Segment Breakdown PieChart (K-Means) */}
        <div className="premium-card p-6 flex flex-col">
          <h3 className="font-serif text-xl font-bold text-navy mb-4">Behavioral Segmentation Tiers</h3>
          <div className="h-64 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={segmentData}
                  cx="50%"
                  cy="50%"
                  innerRadius={62}
                  outerRadius={86}
                  paddingAngle={4}
                  stroke="#FFFFFF"
                  strokeWidth={2}
                  dataKey="value"
                  isAnimationActive={false}
                >
                  {segmentData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={TOOLTIP_STYLE}
                  formatter={(val) => [Number(val).toLocaleString(), 'Customers']}
                />
              </PieChart>
            </ResponsiveContainer>
            {/* Center label */}
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="font-serif text-2xl font-bold text-navy">{totalCustomers.toLocaleString()}</span>
              <span className="text-[11px] text-ink-muted font-semibold uppercase tracking-wider">Customers</span>
            </div>
          </div>
          {/* Custom Legends */}
          <div className="mt-4 pt-4 border-t border-line grid grid-cols-3 gap-2 text-center text-xs">
            {segmentData.map(item => (
              <div key={item.name} className="flex flex-col items-center">
                <span className="inline-block w-3 h-3 rounded-full mb-1.5" style={{ backgroundColor: item.color }} />
                <span className="text-ink-secondary truncate max-w-full font-medium">{item.name}</span>
                <span className="font-bold text-navy mt-0.5 text-sm">{item.value.toLocaleString()}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Churn Risk Bar Chart (Model-predicted) */}
      <section className="premium-card p-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 mb-5">
          <h3 className="font-serif text-xl font-bold text-navy">Predicted churn risk (model)</h3>
          <span className="text-xs text-ink-muted font-medium">
            Thresholds: &lt;0.35 Low (teal), 0.35–0.65 Medium (gold), &ge;0.65 High (red)
          </span>
        </div>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={churnRiskData} margin={{ top: 10, right: 14, left: -12, bottom: 0 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#E6DFD3" vertical={false} />
              <XAxis dataKey="name" stroke="#43506E" fontSize={12} tickLine={false} axisLine={{ stroke: '#E6DFD3' }} />
              <YAxis stroke="#43506E" fontSize={12} tickLine={false} axisLine={false} />
              <Tooltip
                contentStyle={TOOLTIP_STYLE}
                cursor={{ fill: 'rgba(15, 27, 61, 0.04)' }}
                formatter={(val) => [Number(val).toLocaleString(), 'Customers']}
              />
              <Bar dataKey="count" radius={[8, 8, 0, 0]} isAnimationActive={false}>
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
