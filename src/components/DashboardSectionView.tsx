import React, { useState, useMemo } from 'react';
import { Palette, Search, Plus, Trash2, ArrowRightLeft, ExternalLink, Settings, ShieldAlert, BadgeInfo, ZoomIn, ZoomOut } from 'lucide-react';
import { Section, Item } from '../types';
import { LucideIcon } from './LucideIcon';

interface DashboardSectionViewProps {
  isEditMode: boolean;
  section: Section;
  items: Item[];
  allSections: Section[];
  itemScale: number;
  onAddItem: (sectionId: string) => void;
  onEditItem: (item: Item) => void;
  onDeleteItem: (itemId: string) => void;
  onMoveItem: (itemId: string, targetSectionId: string) => void;
  onItemColorUpdate: (itemId: string, color: string) => void;
  onSectionTitleUpdate: (title: string) => void;
  onSectionColorUpdate: (color: string) => void;
  onSectionScaleUpdate: (scale: number) => void;
  globalSearch: string;
}

const SCALE_PRESETS = [0.75, 1, 1.25, 1.5, 1.75, 2];

function hexToRgb(hex: string): string {
  const c = hex.replace('#', '');
  return `${parseInt(c.substring(0, 2), 16)}, ${parseInt(c.substring(2, 4), 16)}, ${parseInt(c.substring(4, 6), 16)}`;
}

export const DashboardSectionView: React.FC<DashboardSectionViewProps> = ({
  isEditMode,
  section,
  items,
  allSections,
  itemScale,
  onAddItem,
  onEditItem,
  onDeleteItem,
  onMoveItem,
  onItemColorUpdate,
  onSectionTitleUpdate,
  onSectionColorUpdate,
  onSectionScaleUpdate,
  globalSearch,
}) => {
  const [localSearch, setLocalSearch] = useState('');

  const currentScale = section.scale || itemScale || 1;
  const sectionRgb = useMemo(() => hexToRgb(section.color), [section.color]);

  // Filter items matching both global search and section-specific local search
  const filteredItems = items.filter((item) => {
    const textToMatch = `${item.label} ${item.url}`.toLowerCase();
    const matchesGlobal = !globalSearch || textToMatch.includes(globalSearch.toLowerCase());
    const matchesLocal = !localSearch || textToMatch.includes(localSearch.toLowerCase());
    return matchesGlobal && matchesLocal;
  });

  const sectionCssVars = {
    '--section-color': section.color,
    '--section-rgb': sectionRgb,
  } as React.CSSProperties;

  return (
    <div
      className="relative flex-1 bg-[var(--surface-light)] backdrop-blur-xl border border-[var(--glass-border)] rounded-3xl p-6 flex flex-col min-w-0 h-full transition-all duration-300 shadow-[var(--shadow)] overflow-hidden min-h-[400px]"
      style={{ ...sectionCssVars, borderTop: `4px solid ${section.color}` }}
    >
      {/* Search Background Decor */}
      <div 
        className="absolute top-0 right-0 w-80 h-80 opacity-5 pointer-events-none rounded-full blur-[80px]"
        style={{ backgroundColor: section.color }}
      />

      {/* Section Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-[var(--glass-border)] mb-5 flex-shrink-0 z-10">
        <div className="flex items-center gap-3.5">
          {isEditMode ? (
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={section.color}
                onChange={(e) => onSectionColorUpdate(e.target.value)}
                className="w-10 h-10 border border-[var(--glass-border)] rounded-xl cursor-pointer bg-transparent"
                title="Change department theme color"
              />
              <input
                type="text"
                value={section.title}
                onChange={(e) => onSectionTitleUpdate(e.target.value)}
                className="bg-[var(--primary)] font-extrabold text-xl font-sans text-[var(--text)] border border-[var(--glass-border)] px-3 py-1.5 rounded-xl outline-none focus:border-[var(--accent)] focus:ring-1 focus:ring-[var(--accent)] transition-all duration-200"
                placeholder="Department Title"
              />
            </div>
          ) : (
            <div className="flex items-center gap-3.5">
              <div 
                className="w-11 h-11 rounded-2xl flex items-center justify-center shadow-lg"
                style={{ backgroundColor: `rgba(var(--section-rgb), 0.1)`, border: `1px solid rgba(var(--section-rgb), 0.2)` }}
              >
                <Palette className="w-5 h-5" style={{ color: `rgba(var(--section-rgb), 0.9)` }} />
              </div>
              <h2 className="text-2xl font-extrabold text-[var(--text)] tracking-tight">
                {section.title}
              </h2>
            </div>
          )}
        </div>

        <div className="flex items-center gap-3">
          {/* Per-module scale control in edit mode */}
          {isEditMode && (
            <div className="flex items-center gap-1.5 bg-[var(--primary)] border border-[var(--glass-border)] rounded-full px-2.5 py-1.5">
              <ZoomOut className="w-3.5 h-3.5 text-[var(--text-muted)]" />
              <div className="flex gap-0.5">
                {SCALE_PRESETS.map((s) => (
                  <button
                    key={s}
                    onClick={() => onSectionScaleUpdate(s)}
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full transition-all cursor-pointer ${
                      currentScale === s
                        ? 'bg-[var(--accent)]/20 text-[var(--accent)] border border-[var(--accent)]/30'
                        : 'text-[var(--text-muted)] hover:text-[var(--text)] hover:bg-[var(--glass)]'
                    }`}
                  >
                    {Math.round(s * 100)}%
                  </button>
                ))}
              </div>
              <ZoomIn className="w-3.5 h-3.5 text-[var(--text-muted)]" />
            </div>
          )}

          {/* Local Search and Filter */}
          <div className="flex items-center bg-[var(--glass)] border border-[var(--glass-border)] rounded-full px-4 py-2 hover:bg-[var(--glass)] focus-within:border-[var(--accent)] focus-within:bg-[var(--primary)] transition-all duration-300">
            <Search className="w-4 h-4 text-[var(--text-muted)] mr-2" />
            <input
              type="text"
              placeholder={`Filter ${section.title}...`}
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-[var(--text)] placeholder-[var(--text-muted)] w-full sm:w-44 font-medium"
            />
          </div>
        </div>
      </div>

      {/* Info Notice when in Edit Mode */}
      {isEditMode && (
        <div className="flex items-center gap-2.5 px-4 py-3 bg-gradient-to-r from-blue-500/10 to-indigo-500/10 border border-blue-400/20 rounded-2xl mb-4 text-xs text-[var(--accent)] animate-in fade-in duration-200 shrink-0">
          <BadgeInfo className="w-4 h-4 text-[var(--accent)]" />
          <span>
            <strong>Edit Mode Active:</strong> Adjust item size using the scale buttons above. Double-click any link card to rename it, change icons, and move cards across lists seamlessly.
          </span>
        </div>
      )}

      {/* Empty State */}
      {filteredItems.length === 0 ? (
        <div className="flex-1 flex flex-col items-center justify-center py-12 px-4 text-center z-10 transition-all duration-300">
          <div className="w-14 h-14 rounded-full bg-[var(--glass)] flex items-center justify-center mb-4">
            <ShieldAlert className="w-6 h-6 text-[var(--text-muted)]" />
          </div>
          <p className="text-sm font-bold text-[var(--text-muted)]">No reports found</p>
          <p className="text-xs text-[var(--text-muted)] opacity-85 mt-1 max-w-sm">
            {localSearch || globalSearch
              ? 'Try widening your filters or search constraints.'
              : 'Add some direct external document resource links in this section.'}
          </p>
          {isEditMode && (
            <button
              onClick={() => onAddItem(section.id)}
              className="mt-4 flex items-center gap-2 bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-xs font-bold text-white px-4 py-2 rounded-full cursor-pointer shadow-md transition-all duration-200"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Your First Link Item</span>
            </button>
          )}
        </div>
      ) : (
        /* Grid Links Area */
        <div className="flex-1 overflow-y-auto pr-1 z-10 min-h-0">
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 pb-4">
            {filteredItems.map((item) => {
              const itemRgb = item.color ? hexToRgb(item.color) : sectionRgb;
              const accentColor = item.color || section.color;
              return (
              <div
                key={item.id}
                className="group relative bg-[var(--surface)] p-4 rounded-3xl flex items-center gap-3.5 shadow-[var(--shadow)] select-none transition-all duration-300 hover:-translate-y-1"
                style={{
                  transform: `scale(${currentScale})`,
                  transformOrigin: 'top left',
                  width: `calc(${100 / currentScale}%)`,
                  border: '1px solid rgba(var(--section-rgb), 0.25)',
                  backgroundColor: 'rgba(var(--section-rgb), 0.04)',
                }}
              >
                {/* Visual Accent Decoration Tag */}
                <div 
                  className="absolute top-0 bottom-0 left-0 w-1.5 rounded-l-3xl transition-all duration-300"
                  style={{ backgroundColor: accentColor, opacity: 0.5 }}
                />

                {/* Left Side: Avatar Icon */}
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center flex-shrink-0"
                  style={{ backgroundColor: `rgba(var(--section-rgb), 0.1)` }}
                >
                  <LucideIcon name={item.icon || 'Link'} className="w-6 h-6 transition-transform duration-300 group-hover:scale-110" style={{ color: accentColor }} />
                </div>

                {/* Middle Section: Text Name Label */}
                <div className="flex flex-col min-w-0 flex-1 pr-2">
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--text)] text-sm font-extrabold tracking-wide cursor-pointer truncate flex items-center gap-1 leading-none"
                    onClick={(e) => {
                      if (isEditMode) e.preventDefault();
                    }}
                  >
                    <span>{item.label}</span>
                  </a>
                </div>

                {/* Right side: Action controls */}
                {!isEditMode && (
                  <button
                    onClick={() => window.open(item.url, '_blank')}
                    className="text-[var(--text-muted)] p-2 hover:bg-[var(--glass)] rounded-full transition-all duration-350 cursor-pointer flex-shrink-0"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </button>
                )}

                {/* Interactive Modification options under Edit Mode */}
                {isEditMode && (
                  <div className="flex items-center gap-1.5 flex-shrink-0">
                    <input
                      type="color"
                      value={item.color || section.color}
                      onChange={(e) => onItemColorUpdate(item.id, e.target.value)}
                      className="w-6 h-6 border border-[var(--glass-border)] rounded-full cursor-pointer bg-transparent truncate"
                      title="Custom link icon color"
                    />

                    <button
                      onClick={() => onEditItem(item)}
                      className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] bg-[var(--glass)] hover:bg-[var(--glass)] rounded-xl transition-all duration-200"
                      title="Edit labels/URL/icon"
                    >
                      <Settings className="w-3.5 h-3.5" />
                    </button>

                    <div className="relative group/move">
                      <button 
                        className="p-1.5 text-[var(--text-muted)] hover:text-[var(--accent)] bg-[var(--glass)] hover:bg-[var(--glass)] rounded-xl transition-all duration-200"
                        title="Move to another department"
                      >
                        <ArrowRightLeft className="w-3.5 h-3.5" />
                      </button>
                      <div className="absolute right-0 bottom-full mb-1 w-44 bg-[var(--surface)] border border-[var(--glass-border)] shadow-[var(--shadow)] rounded-xl p-1.5 z-25 hidden group-hover/move:block animate-in fade-in zoom-in-95 duration-100">
                        <span className="block text-[9px] font-black tracking-wider text-[var(--text-muted)] uppercase p-1.5 pb-1 select-none border-b border-[var(--glass-border)] mb-1.5">
                          Move link to column:
                        </span>
                        {allSections.map((sec) => (
                          <button
                            key={sec.id}
                            onClick={() => onMoveItem(item.id, sec.id)}
                            className={`w-full text-left text-xs px-2 py-1.5 rounded-lg text-[var(--text)]/80 transition-colors duration-150 ${
                              sec.id === section.id ? 'bg-indigo-500/15 text-indigo-500 font-bold' : 'hover:bg-[var(--glass)] hover:text-[var(--text)]'
                            }`}
                          >
                            {sec.title}
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      onClick={() => onDeleteItem(item.id)}
                      className="p-1.5 text-rose-450 hover:text-rose-500 bg-rose-500/5 hover:bg-rose-500/10 rounded-xl transition-all duration-200"
                      title="Delete link"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                )}
              </div>
            );
          })}

            {isEditMode && (
              <button
                onClick={() => onAddItem(section.id)}
                className="group border border-dashed border-[var(--glass-border)] hover:border-[var(--accent)]/50 hover:bg-[var(--accent)]/5 p-4 rounded-3xl flex items-center justify-center gap-2 transition-all duration-300 min-h-[78px] text-[var(--text-muted)] hover:text-[var(--accent)] cursor-pointer font-bold select-none text-sm"
                style={{ transform: `scale(${currentScale})`, transformOrigin: 'top left', width: `calc(${100 / currentScale}%)` }}
              >
                <Plus className="w-4 h-4 text-[var(--text-muted)] group-hover:text-[var(--accent)] transition-all duration-300" />
                <span>Add Custom Link</span>
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
