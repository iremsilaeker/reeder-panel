import { useState, useRef } from "react";
import { useOutsideClick } from "../hooks/useOutsideClick";

export default function CustomDropdown({ 
  label, 
  options, 
  value, 
  onChange, 
  searchable = false, 
  placeholder = "Seçiniz..." 
}) {
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState("");
  const dropdownRef = useRef(null);

  useOutsideClick(dropdownRef, () => setIsOpen(false));

  const filteredOptions = options.filter(option => 
    option.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="relative w-full" ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-4 py-2.5 border border-gray-200 rounded-xl focus:ring-2 focus:ring-emerald-500 transition-shadow bg-gray-50 focus:bg-white text-sm flex justify-between items-center text-gray-700 outline-none"
      >
        <span className="truncate">
          {options.find(o => o.id == value)?.name || label || placeholder}
        </span>
        <svg className={`h-4 w-4 text-emerald-600 transition-transform ${isOpen ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 9l-7 7-7-7"></path>
        </svg>
      </button>

      {isOpen && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-100 rounded-xl shadow-lg overflow-hidden text-sm flex flex-col">
          {searchable && (
            <div className="p-2 border-b border-gray-100 bg-gray-50">
              <input
                type="text"
                placeholder="Ara..."
                className="w-full px-3 py-1.5 border border-gray-200 rounded-lg focus:outline-none focus:border-emerald-500 text-sm"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                autoFocus
              />
            </div>
          )}
          <div className="max-h-40 overflow-y-auto custom-scrollbar">
            {filteredOptions.length > 0 ? (
              filteredOptions.map(option => (
                <button
                  key={option.id}
                  type="button"
                  className="w-full text-left px-4 py-2 hover:bg-emerald-50 text-gray-700 transition-colors"
                  onClick={() => {
                    onChange(option.id);
                    setIsOpen(false);
                    setSearch("");
                  }}
                >
                  {option.name}
                </button>
              ))
            ) : (
              <div className="px-4 py-3 text-gray-400 text-center italic">Sonuç bulunamadı</div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}