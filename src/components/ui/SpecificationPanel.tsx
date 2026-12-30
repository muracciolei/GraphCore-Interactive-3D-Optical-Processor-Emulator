'use client'

import { useTranslation } from 'react-i18next'
import { Card, Badge } from './UIPrimitives'

export function SpecificationPanel() {
  const { t } = useTranslation()

  const specs = [
    { key: 'architecture', label: t('specification.architecture') },
    { key: 'medium', label: t('specification.medium') },
    { key: 'logicModel', label: t('specification.logicModel') },
    { key: 'wavelengths', label: t('specification.wavelengths') },
    { key: 'phases', label: t('specification.phases') },
    { key: 'totalStates', label: t('specification.totalStates') },
    { key: 'primitives', label: t('specification.primitives') },
    { key: 'execution', label: t('specification.execution') },
    { key: 'status', label: t('specification.status') },
    { key: 'version', label: t('specification.version') },
  ]

  return (
    <Card title={t('specification.title')} className="w-80 h-full">
      <div className="space-y-3 text-sm">
        {specs.map((spec) => (
          <div key={spec.key} className="flex items-start gap-2 text-slate-300">
            <span className="font-mono text-slate-500 w-6 text-right">›</span>
            <span className="font-mono text-[11px] leading-relaxed">{spec.label}</span>
          </div>
        ))}
        
        <div className="pt-4 border-t border-slate-800">
          <p className="text-[10px] text-slate-500 leading-relaxed">
            {t('specification.disclaimer')}
          </p>
        </div>

        <div className="pt-4 border-t border-slate-800 flex flex-wrap gap-2">
          <Badge variant="info">Base-256</Badge>
          <Badge variant="warning">Conceptual</Badge>
          <Badge variant="default">v0.1</Badge>
          <Badge variant="default">Photonic</Badge>
          <Badge variant="default">Graphene</Badge>
        </div>
      </div>
    </Card>
  )
}

export function Header({ onLanguageChange }: { onLanguageChange: (lang: 'no' | 'en') => void }) {
  const { t, i18n } = useTranslation()
  const currentLang = i18n.language as 'no' | 'en'

  return (
    <header className="fixed top-0 left-0 right-0 z-50 h-12 bg-graphite-500/95 backdrop-blur-md border-b border-slate-800 flex items-center justify-between px-4">
      <div className="flex items-center gap-4">
        <div className="flex items-center gap-2">
          <span className="font-mono text-lg font-bold text-cyan-400">GraphCore</span>
          <span className="text-[10px] text-slate-500 uppercase tracking-wider">{t('app.subtitle')}</span>
        </div>
        <div className="hidden md:flex items-center gap-1 bg-slate-900/50 border border-slate-700 rounded px-2">
          <span className="text-[10px] font-mono text-slate-500 px-2">{t('header.processor')}</span>
          <span className="text-[10px] font-mono text-slate-500 px-2">{t('header.simulation')}</span>
          <span className="text-[10px] font-mono text-cyan-400 px-2">{t('header.specification')}</span>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="flex items-center gap-1 bg-slate-900/50 border border-slate-700 rounded">
          <button
            onClick={() => onLanguageChange('no')}
            className={`px-2 py-1 text-[10px] font-mono rounded transition-colors ${
              currentLang === 'no' 
                ? 'bg-cyan-500/20 text-cyan-400' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
            aria-pressed={currentLang === 'no'}
          >
            NO
          </button>
          <button
            onClick={() => onLanguageChange('en')}
            className={`px-2 py-1 text-[10px] font-mono rounded transition-colors ${
              currentLang === 'en' 
                ? 'bg-cyan-500/20 text-cyan-400' 
                : 'text-slate-500 hover:text-slate-300'
            }`}
            aria-pressed={currentLang === 'en'}
          >
            EN
          </button>
        </div>

        <div className="text-[10px] font-mono text-slate-500">
          {t('app.version')} • {t('app.status')}
        </div>
      </div>
    </header>
  )
}

export function Footer() {
  const { t } = useTranslation()

  return (
    <footer className="fixed bottom-0 left-0 right-0 z-50 h-10 bg-graphite-500/95 backdrop-blur-md border-t border-slate-800 flex items-center justify-center px-4">
      <p className="text-[10px] font-mono text-slate-500 text-center">
        {t('footer.note')}
      </p>
    </footer>
  )
}