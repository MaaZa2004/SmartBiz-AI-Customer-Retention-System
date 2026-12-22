import React from 'react';
import { HelpCircle } from 'lucide-react';

export const KPICard = ({ title, value, subtitle, icon: Icon, trend, trendType = 'neutral', tooltip }) => {
  const getTrendColor = () => {
    if (trendType === 'positive') return 'text-teal-dark bg-teal-pale border border-teal-border';
    if (trendType === 'negative') return 'text-danger-dark bg-danger-pale border border-danger-border';
    return 'text-ink-secondary bg-surface-warm border border-line';
  };

  return (
    <div className="premium-card-hover p-6 group relative overflow-hidden">
      {/* Subtle gold top hairline on hover */}
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gold-gradient opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="flex items-start justify-between gap-2">
        <span className="text-sm font-medium text-ink-secondary inline-flex items-center gap-1.5 leading-snug">
          <span>{title}</span>
          {tooltip && (
            <span
              title={tooltip}
              aria-label={tooltip}
              className="cursor-help text-ink-muted hover:text-gold-dark shrink-0"
            >
              <HelpCircle size={14} />
            </span>
          )}
        </span>
        {Icon && (
          <div className="p-2.5 shrink-0 bg-gold-pale border border-gold-border rounded-xl text-gold-dark group-hover:bg-navy group-hover:border-navy group-hover:text-gold-bright transition-all duration-300">
            <Icon size={18} />
          </div>
        )}
      </div>
      <div className="mt-4">
        <h3 className="font-serif text-3xl font-bold tracking-tight text-navy">
          {value}
        </h3>
        <div className="flex flex-wrap items-center mt-2.5 gap-2 text-xs">
          {trend && (
            <span className={`font-semibold px-2 py-0.5 rounded-full ${getTrendColor()}`}>
              {trend}
            </span>
          )}
          <span className="text-ink-muted">{subtitle}</span>
        </div>
      </div>
    </div>
  );
};

export default KPICard;
