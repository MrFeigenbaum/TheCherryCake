import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setLanguage, type AppDispatch, type RootState } from '../../store';
import { LANGUAGES, getLanguageFlagSrc } from '../../i18n/translations';
import useTranslation from '../../i18n/useTranslation';

export function LanguageSwitcher({ className = '' }: { className?: string }) {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const currentLang = useSelector((state: RootState) => state.language?.current || 'en');
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleOutsideClick = (e: MouseEvent) => {
      if (dropdownRef.current && e.target instanceof Node && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('click', handleOutsideClick);
    return () => document.removeEventListener('click', handleOutsideClick);
  }, []);

  const handleSelect = (code: string) => {
    dispatch(setLanguage(code));
    setIsOpen(false);
  };

  const selectedLangObj = LANGUAGES.find((l) => l.code === currentLang) || {
    code: currentLang,
    label: currentLang.toUpperCase(),
    nativeName: currentLang.toUpperCase(),
    flagCode: 'en',
  };

  return (
    <div ref={dropdownRef} className={`lang-switcher-wrap ${className}`.trim()}>
      <select
        id="language-select"
        data-testid="language-select"
        value={currentLang}
        onChange={(e) => handleSelect(e.target.value)}
        className="sr-only"
        aria-hidden="true"
        tabIndex={-1}
      >
        {LANGUAGES.map((l) => (
          <option key={l.code} value={l.code}>
            {l.code.toUpperCase()} · {l.nativeName} ({l.label})
          </option>
        ))}
      </select>

      <button
        type="button"
        data-testid="language-switcher"
        className={`lang-select-trigger ${isOpen ? 'active' : ''}`}
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-haspopup="listbox"
        title="Select display language"
      >
        <img
          src={getLanguageFlagSrc(selectedLangObj.code)}
          alt={selectedLangObj.code}
          className="region-flag-img"
          onError={(e) => {
            e.currentTarget.style.display = 'none';
          }}
        />
        <span className="lang-code-text">{selectedLangObj.code.toUpperCase()}</span>
        <span className="lang-select-arrow">&#9662;</span>
      </button>

      {isOpen && (
        <div className="lang-dropdown-menu" role="listbox">
          <div className="lang-dropdown-header">
            <span>{t('header.chooseLanguage', 'Choose language')}</span>
          </div>
          <div className="lang-dropdown-list">
            {LANGUAGES.map((l) => {
              const isSelected = l.code === currentLang;
              return (
                <div
                  key={l.code}
                  role="option"
                  aria-selected={isSelected}
                  className={`lang-option ${isSelected ? 'selected' : ''}`}
                  onClick={() => handleSelect(l.code)}
                >
                  <img
                    src={getLanguageFlagSrc(l.code)}
                    alt={l.code}
                    className="region-flag-img"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="lang-option-code">{l.code.toUpperCase()}</span>
                  <span className="lang-option-name">{l.nativeName}</span>
                  <span className="lang-option-label">{l.label}</span>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

export default LanguageSwitcher;
