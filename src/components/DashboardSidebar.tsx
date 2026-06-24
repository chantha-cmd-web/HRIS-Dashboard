import React, { useState } from 'react';
import { Layers, ChevronUp, ChevronDown, Plus, Trash2, Palette } from 'lucide-react';
import { Section } from '../types';
import { LucideIcon } from './LucideIcon';

interface DashboardSidebarProps {
  isEditMode: boolean;
  sections: Record<string, Section>;
  sectionOrder: string[];
  activeSectionId: string;
  onSelectSection: (id: string) => void;
  onSectionOrderChange: (newOrder: string[]) => void;
  onSectionUpdate: (id: string, updatedFields: Partial<Section>) => void;
  onAddSection: () => void;
  onDeleteSection: (id: string) => void;
  itemsCount: Record<string, number>;
  itemScale: number;
}

export const DashboardSidebar: React.FC<DashboardSidebarProps> = ({
  isEditMode,
  sections,
  sectionOrder,
  activeSectionId,
  onSelectSection,
  onSectionOrderChange,
  onSectionUpdate,
  onAddSection,
  onDeleteSection,
  itemsCount,
  itemScale,
}) => {
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  // Move section up in ordered order
  const handleMoveUp = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === 0) return;
    const newOrder = [...sectionOrder];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index - 1];
    newOrder[index - 1] = temp;
    onSectionOrderChange(newOrder);
  };

  // Move section down in ordered order
  const handleMoveDown = (index: number, e: React.MouseEvent) => {
    e.stopPropagation();
    if (index === sectionOrder.length - 1) return;
    const newOrder = [...sectionOrder];
    const temp = newOrder[index];
    newOrder[index] = newOrder[index + 1];
    newOrder[index + 1] = temp;
    onSectionOrderChange(newOrder);
  };

  // HTML5 Drag and Drop events
  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragOver = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) return;
    const newOrder = [...sectionOrder];
    const draggedItem = newOrder[draggedIndex];
    newOrder.splice(draggedIndex, 1);
    newOrder.splice(targetIndex, 0, draggedItem);
    onSectionOrderChange(newOrder);
    setDraggedIndex(targetIndex);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  // Section icons database mapping
  const getSectionIcon = (id: string): string => {
    const iconMap: Record<string, string> = {
      compliance: 'Shield',
      'comp-benefits': 'Coins',
      'hr-ops': 'Layers',
      'training-dev': 'GraduationCap',
      recruitment: 'UserPlus',
      'master-list': 'ClipboardList',
      'all-websites': 'Globe',
      hrbp: 'Users',
      canvawebsite: 'Palette',
    };
    return iconMap[id] || 'Settings';
  };

  return (
    <nav className="w-full lg:w-[290px] flex-shrink-0 bg-[var(--surface-light)] backdrop-blur-xl border border-[var(--glass-border)] rounded-3xl p-4 lg:py-6 flex flex-col gap-2 max-lg:flex-row max-lg:overflow-x-auto select-none shadow-[var(--shadow)]">
      {/* Sidebar header (desktop only) */}
      <div className="hidden lg:flex items-center justify-between px-2 pb-3 mb-2 border-b border-[var(--glass-border)]">
        <h3 className="text-[11px] font-black tracking-[2px] uppercase text-[var(--text-muted)] flex items-center">
          <Layers className="w-3.5 h-3.5 text-cyan-500 mr-2" />
          HR Modules
        </h3>
        {isEditMode && (
          <button
            onClick={onAddSection}
            className="flex items-center justify-center p-1 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-500 border border-cyan-500/25 rounded-md transition-all duration-200 cursor-pointer text-xs"
            title="Create Custom Module"
          >
            <Plus className="w-3.5 h-3.5" />
          </button>
        )}
      </div>
 
      {/* Navigation link elements */}
      <ul className="flex lg:flex-col gap-2.5 max-lg:flex-row w-full">
        {sectionOrder.map((secId, idx) => {
          const section = sections[secId];
          if (!section) return null;
 
          const isActive = activeSectionId === secId;
          const count = itemsCount[secId] || 0;
          const icon = getSectionIcon(secId);
 
          return (
            <li
              key={secId}
              draggable={isEditMode}
              onDragStart={() => handleDragStart(idx)}
              onDragOver={(e) => handleDragOver(e, idx)}
              onDragEnd={handleDragEnd}
              onClick={() => onSelectSection(secId)}
              className={`group relative flex items-center gap-3.5 p-3 rounded-2xl cursor-pointer transition-all duration-300 overflow-hidden ${
                draggedIndex === idx ? 'opacity-35 scale-95 border-dashed border-cyan-500/50 bg-cyan-500/5' : ''
              } ${
                isActive
                  ? 'bg-gradient-to-r from-cyan-500/15 via-cyan-500/5 to-transparent border border-[var(--glass-border)]'
                  : 'hover:bg-[var(--glass)] border border-transparent'
              }`}
              style={{ zoom: itemScale }}
            >
              {/* Dynamic sidebar marker indicator bar */}
              <div
                className={`absolute left-0 top-0 bottom-0 w-1 transition-all duration-300 rounded-r-md ${
                  isActive ? 'bg-cyan-500 shadow-[0_0_12px_#06b6d4]' : 'bg-transparent'
                }`}
                style={{ backgroundColor: section.color }}
              />
 
              {/* Icon Container */}
              <div
                className={`w-10 h-10 rounded-xl flex items-center justify-center transition-all duration-300 ${
                  isActive
                    ? 'scale-105 shadow-md shadow-cyan-500/10'
                    : 'bg-[var(--glass)] border border-[var(--glass-border)]'
                }`}
                style={{
                  backgroundColor: isActive ? `${section.color}22` : undefined,
                  borderColor: isActive ? `${section.color}33` : undefined,
                }}
              >
                <LucideIcon
                  name={icon}
                  className="w-5 h-5 transition-transform duration-300 group-hover:scale-110"
                  style={{ color: section.color }}
                />
              </div>
 
              {/* Label content */}
              <div className="flex flex-col min-w-0 pr-2">
                {isEditMode ? (
                  <input
                    type="text"
                    value={section.navLabel || section.title}
                    onChange={(e) =>
                      onSectionUpdate(secId, {
                        navLabel: e.target.value,
                        title: e.target.value,
                       })
                    }
                    onClick={(e) => e.stopPropagation()}
                    className="bg-[var(--primary)] border border-[var(--glass-border)] font-bold text-sm text-[var(--text)] px-1.5 py-0.5 rounded outline-none w-28 focus:border-cyan-500"
                  />
                ) : (
                  <span className={`text-sm font-bold tracking-wide truncate ${isActive ? 'text-[var(--text)]' : 'text-[var(--text-muted)]'}`}>
                    {section.navLabel || section.title}
                  </span>
                )}
                <span className="text-[10px] text-[var(--text-muted)] opacity-80 leading-none mt-1">
                  {count} {count === 1 ? 'link' : 'links'}
                </span>
              </div>
 
              {/* Order buttons or delete actions (Desktop only) */}
              {isEditMode ? (
                <div className="ml-auto flex items-center gap-1 max-lg:hidden">
                  <button
                    onClick={(e) => handleMoveUp(idx, e)}
                    className="p-1 text-[var(--text-muted)] hover:text-cyan-500 hover:bg-[var(--glass)] rounded"
                    title="Move Up"
                  >
                    <ChevronUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => handleMoveDown(idx, e)}
                    className="p-1 text-[var(--text-muted)] hover:text-cyan-500 hover:bg-[var(--glass)] rounded"
                    title="Move Down"
                  >
                    <ChevronDown className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDeleteSection(secId);
                    }}
                    className="p-1 text-rose-450 hover:text-rose-500 hover:bg-rose-500/10 rounded ml-1"
                    title="Delete Module"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="ml-auto text-xs font-semibold text-[var(--text-muted)] bg-[var(--glass)] px-2 py-0.5 rounded-full select-none max-lg:hidden">
                  {count}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </nav>
  );
};
