import React from 'react';
import { Loader } from 'lucide-react';

const VARIANT_CLASSES = {
  primary: 'btn-primary',
  secondary: 'btn-secondary',
  ghost: 'btn-ghost',
  danger: 'btn-danger',
};

const SIZE_CLASSES = {
  sm: 'text-xs px-3.5 py-2',
  md: 'text-sm px-5 py-2.5',
  lg: 'text-sm px-7 py-3.5',
  icon: 'p-2 w-9 h-9',
};

export const Button = ({
  variant = 'primary',
  size = 'md',
  type = 'button',
  loading = false,
  disabled = false,
  fullWidth = false,
  pulseGlow = false,
  icon: Icon,
  iconRight: IconRight,
  className = '',
  children,
  ...props
}) => {
  const variantClass = VARIANT_CLASSES[variant] || VARIANT_CLASSES.primary;
  const sizeClass =
    variant === 'ghost' && size === 'md'
      ? 'text-sm px-1.5 py-1'
      : SIZE_CLASSES[size] || SIZE_CLASSES.md;

  return (
    <button
      type={type}
      disabled={disabled || loading}
      className={[
        variantClass,
        sizeClass,
        fullWidth ? 'w-full' : '',
        pulseGlow && variant === 'primary' ? 'btn-pulse-glow' : '',
        className,
      ]
        .filter(Boolean)
        .join(' ')}
      {...props}
    >
      <span className="relative z-10 inline-flex items-center justify-center gap-2">
        {loading ? (
          <Loader size={size === 'sm' ? 14 : 16} className="animate-spin shrink-0" />
        ) : (
          Icon && <Icon size={size === 'sm' ? 14 : 16} className="shrink-0" />
        )}
        {children}
        {!loading && IconRight && (
          <IconRight size={size === 'sm' ? 14 : 16} className="shrink-0" />
        )}
      </span>
    </button>
  );
};

export default Button;
