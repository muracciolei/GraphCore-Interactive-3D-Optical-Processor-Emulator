'use client'

import { forwardRef } from 'react'

export interface ButtonProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'danger'
  size?: 'sm' | 'md' | 'lg'
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ variant = 'primary', size = 'md', className = '', children, disabled, ...props }, ref) => {
    const baseClasses = 'font-mono rounded transition-all duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-cyan-400/50 focus-visible:ring-offset-2 focus-visible:ring-offset-graphite-500 disabled:opacity-40 disabled:cursor-not-allowed active:scale-[0.98]'
    
    const variantClasses = {
      primary: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30 hover:bg-cyan-500/30 hover:border-cyan-500/50',
      secondary: 'bg-slate-800/50 text-slate-300 border border-slate-700 hover:bg-slate-700/50 hover:border-slate-600',
      danger: 'bg-red-500/20 text-red-400 border border-red-500/30 hover:bg-red-500/30 hover:border-red-500/50',
    }

    const sizeClasses = {
      sm: 'px-2 py-1 text-[11px]',
      md: 'px-3 py-1.5 text-xs',
      lg: 'px-4 py-2 text-sm',
    }

    return (
      <button
        ref={ref}
        className={`${baseClasses} ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
        disabled={disabled}
        {...props}
      >
        {children}
      </button>
    )
  }
)

Button.displayName = 'Button'

export interface SelectProps extends React.SelectHTMLAttributes<HTMLSelectElement> {
  options: { value: string | number; label: string }[]
  label?: string
}

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ options, className = '', label, ...props }, ref) => {
    return (
      <div className="w-full">
        {label && <label className="label">{label}</label>}
        <select
          ref={ref}
          className={`select w-full ${className}`}
          {...props}
        >
          {options.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>
      </div>
    )
  }
)

Select.displayName = 'Select'

export interface LabelProps extends React.LabelHTMLAttributes<HTMLLabelElement> {
  children: React.ReactNode
}

export const Label = ({ children, className = '', ...props }: LabelProps) => {
  return (
    <label className={`label ${className}`} {...props}>
      {children}
    </label>
  )
}

export const Card = ({ children, className = '', title }: { children: React.ReactNode; className?: string; title?: string }) => {
  return (
    <div className={`panel ${className}`}>
      {title && <div className="panel-header">{title}</div>}
      <div className="p-4">{children}</div>
    </div>
  )
}

export const Badge = ({ children, variant = 'default', className = '' }: { 
  children: React.ReactNode
  variant?: 'default' | 'success' | 'warning' | 'error' | 'info'
  className?: string
}) => {
  const variantClasses = {
    default: 'bg-slate-700/50 text-slate-300 border border-slate-600',
    success: 'bg-green-500/20 text-green-400 border border-green-500/30',
    warning: 'bg-amber-500/20 text-amber-400 border border-amber-500/30',
    error: 'bg-red-500/20 text-red-400 border border-red-500/30',
    info: 'bg-cyan-500/20 text-cyan-400 border border-cyan-500/30',
  }

  return (
    <span className={`inline-flex items-center px-2 py-0.5 rounded text-[10px] font-mono border ${variantClasses[variant]} ${className}`}>
      {children}
    </span>
  )
}

export const Separator = ({ className = '' }: { className?: string }) => {
  return <hr className={`border-slate-800 ${className}`} />
}

export const Tabs = ({ tabs, activeTab, onChange }: { 
  tabs: { id: string; label: string }[]
  activeTab: string
  onChange: (id: string) => void
}) => {
  return (
    <div className="flex gap-1 bg-slate-900/30 rounded p-1 border border-slate-700">
      {tabs.map((tab) => (
        <button
          key={tab.id}
          onClick={() => onChange(tab.id)}
          className={`flex-1 px-3 py-1.5 text-xs font-mono rounded transition-all ${
            activeTab === tab.id
              ? 'bg-slate-700/50 text-slate-100'
              : 'text-slate-500 hover:text-slate-300'
          }`}
        >
          {tab.label}
        </button>
      ))}
    </div>
  )
}

export const ProgressBar = ({ value, max = 100, className = '', showValue = false }: {
  value: number
  max?: number
  className?: string
  showValue?: boolean
}) => {
  const percentage = Math.min(100, Math.max(0, (value / max) * 100))
  
  return (
    <div className={`w-full h-1.5 bg-slate-800 rounded-full overflow-hidden ${className}`}>
      <div
        className="h-full bg-gradient-to-r from-cyan-500 to-blue-500 transition-all duration-300"
        style={{ width: `${percentage}%` }}
      />
      {showValue && (
        <span className="absolute right-0 top-full text-[10px] text-slate-500 mt-1">
          {Math.round(percentage)}%
        </span>
      )}
    </div>
  )
}