import { useState, useRef, useEffect } from "react";
import { Globe, Check, ChevronDown } from "lucide-react";
import { LANGUAGES, Language } from "@/src/lib/translation";

interface LanguageSelectorProps {
  currentLanguage: string;
  onLanguageChange: (langName: string) => void;
}

export default function LanguageSelector({
  currentLanguage,
  onLanguageChange
}: LanguageSelectorProps) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const activeLang = LANGUAGES.find((l) => l.name === currentLanguage) || LANGUAGES[0];

  return (
    <div className="relative inline-block text-left select-none" ref={dropdownRef}>
      {/* Selector Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="inline-flex items-center gap-2 bg-slate-50 hover:bg-slate-100 border border-slate-200/60 dark:bg-slate-900 dark:hover:bg-slate-800 dark:border-slate-800 rounded-xl px-3 py-2 text-xs font-bold text-slate-700 dark:text-slate-200 transition-all shadow-3xs cursor-pointer"
        id="language-selector-dropdown-btn"
      >
        <Globe className="w-3.5 h-3.5 text-indigo-500 animate-spin-slow" />
        <span>
          {activeLang.nativeName} <span className="text-slate-400 font-normal">({activeLang.name})</span>
        </span>
        <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform duration-200 ${isOpen ? "rotate-180" : ""}`} />
      </button>

      {/* Dropdown Options */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-72 max-h-96 overflow-y-auto bg-white dark:bg-slate-950 border border-slate-150 dark:border-slate-850 rounded-2xl shadow-xl z-50 p-1.5 focus:outline-none divide-y divide-slate-50 dark:divide-slate-900 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="py-1 px-2.5">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">Select Voice / Language</p>
            <p className="text-[9px] text-slate-400 mt-0.5">Application UI and post translations dynamically align</p>
          </div>
          
          <div className="py-1.5 grid grid-cols-1 gap-0.5">
            {LANGUAGES.map((lang) => {
              const isSelected = lang.name === currentLanguage;
              return (
                <button
                  key={lang.code}
                  onClick={() => {
                    onLanguageChange(lang.name);
                    setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs transition-all text-left cursor-pointer ${
                    isSelected
                      ? "bg-indigo-50 text-indigo-600 dark:bg-indigo-950/40 dark:text-indigo-400 font-bold"
                      : "text-slate-600 dark:text-slate-300 hover:bg-slate-50 dark:hover:bg-slate-900"
                  }`}
                >
                  <div className="flex flex-col">
                    <span className="font-semibold">{lang.nativeName}</span>
                    <span className="text-[9px] text-slate-400 font-normal">{lang.name}</span>
                  </div>
                  {isSelected && <Check className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
