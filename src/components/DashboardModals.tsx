import React, { useState, useEffect } from 'react';
import { X, Save, Palette, Sliders, Image, Award, AlertCircle, Plus, Sparkles, User, UserCheck, Droplets } from 'lucide-react';
import { Item, Profile, Section, ThemeColors, DEFAULT_THEME_COLORS } from '../types';
import { AVAILABLE_ICONS, LucideIcon } from './LucideIcon';

interface EditItemModalProps {
  isOpen: boolean;
  item: Item | null;
  onClose: () => void;
  onSave: (updatedItem: Item) => void;
}

export const EditItemModal: React.FC<EditItemModalProps> = ({ isOpen, item, onClose, onSave }) => {
  const [label, setLabel] = useState('');
  const [url, setUrl] = useState('');
  const [icon, setIcon] = useState('Link');
  const [color, setColor] = useState('#06b6d4');

  useEffect(() => {
    if (item) {
      setLabel(item.label);
      setUrl(item.url);
      setIcon(item.icon || 'Link');
      setColor(item.color || '#06b6d4');
    } else {
      setLabel('');
      setUrl('');
      setIcon('Link');
      setColor('#06b6d4');
    }
  }, [item, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!label.trim() || !url.trim()) return;

    let formattedUrl = url.trim();
    if (formattedUrl && !/^https?:\/\//i.test(formattedUrl)) {
      formattedUrl = 'https://' + formattedUrl;
    }

    onSave({
      id: item?.id || Math.random().toString(36).substr(2, 9),
      label: label.trim(),
      url: formattedUrl,
      icon,
      color,
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity" />

      {/* Modal Card */}
      <div className="relative bg-[var(--surface)] border border-[var(--glass-border)] rounded-3xl p-6 sm:p-8 max-w-lg w-full shadow-2xl z-10 overflow-hidden transform duration-200 scale-100 flex flex-col max-h-[90vh]">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-[#06b6d4] to-[#8b5cf6]" />

        <div className="flex items-center justify-between mb-4 flex-shrink-0">
          <h3 className="text-lg font-extrabold tracking-tight text-[var(--text)] flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-cyan-500" />
            {item ? 'Modify Saved Resource Link' : 'Add New Resource Link'}
          </h3>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 hover:bg-[var(--glass)] rounded-full transition-colors cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 overflow-y-auto px-1 flex-1 py-1">
          {/* Label Title */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Resource Name
            </label>
            <input
              type="text"
              required
              placeholder="e.g. Monthly Attendance Tracker"
              value={label}
              onChange={(e) => setLabel(e.target.value)}
              className="w-full bg-[var(--glass)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-500 focus:bg-[var(--primary)] transition-all"
            />
          </div>

          {/* URL Address */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
              Google Sheet / Canva Site URL
            </label>
            <input
              type="text"
              required
              placeholder="e.g. https://docs.google.com/spreadsheets/d/..."
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              className="w-full bg-[var(--glass)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-500 focus:bg-[var(--primary)] transition-all font-mono"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            {/* Color Accent Picker */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Accent Theme Color
              </label>
              <div className="flex items-center gap-3 bg-[var(--glass)] border border-[var(--glass-border)] rounded-xl p-2.5">
                <input
                  type="color"
                  value={color}
                  onChange={(e) => setColor(e.target.value)}
                  className="w-8 h-8 rounded-lg cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs text-[var(--text-muted)] font-mono uppercase">{color}</span>
              </div>
            </div>

            {/* Icon Selected Preview State */}
            <div>
              <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                Selected Icon Preview
              </label>
              <div className="flex items-center gap-3 bg-[var(--glass)] border border-[var(--glass-border)] rounded-xl p-2.5 min-h-[50px]">
                <div className="w-8 h-8 rounded-lg bg-[var(--glass)] border border-[var(--glass-border)] flex items-center justify-center">
                  <LucideIcon name={icon} style={{ color }} className="w-5 h-5 animate-pulse" />
                </div>
                <span className="text-xs font-bold text-[var(--text)]/75 truncate">{icon}</span>
              </div>
            </div>
          </div>

          {/* List-based Vector Icon Selector */}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-2">
              Choose Vector Category Key
            </label>
            <div className="grid grid-cols-6 sm:grid-cols-8 gap-2 bg-[var(--glass)] border border-[var(--glass-border)] rounded-xl p-3 max-h-[140px] overflow-y-auto">
              {AVAILABLE_ICONS.map((iconName) => (
                <button
                  key={iconName}
                  type="button"
                  onClick={() => setIcon(iconName)}
                  className={`p-2 rounded-xl flex items-center justify-center transition-all ${
                    icon === iconName
                      ? 'bg-cyan-500/20 text-cyan-500 border border-cyan-500/30'
                      : 'hover:bg-[var(--glass)] text-[var(--text-muted)] hover:text-[var(--text)] border border-transparent'
                  }`}
                  title={iconName}
                >
                  <LucideIcon name={iconName} className="w-5 h-5 pointer-events-none" />
                </button>
              ))}
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex gap-3 justify-end pt-4 border-t border-[var(--glass-border)] flex-shrink-0">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2 text-xs font-bold text-[var(--text-muted)] bg-[var(--glass)] hover:bg-[var(--glass)]/80 border border-[var(--glass-border)] rounded-full transition-all cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex items-center gap-1.5 px-5 py-2 text-xs font-bold text-white bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 rounded-full transition-all cursor-pointer shadow-md shadow-blue-500/10"
            >
              <Save className="w-3.5 h-3.5" />
              <span>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

interface SettingsModalProps {
  isOpen: boolean;
  profile: Profile;
  onProfileUpdate: (p: Profile) => void;
  itemScale: number;
  onScaleUpdate: (s: number) => void;
  colors?: ThemeColors;
  onColorsUpdate?: (c: ThemeColors) => void;
  onClose: () => void;
  backgroundImage: string;
  onBgImageUpdate: (url: string) => void;
  onResetToDefaults: () => void;
  onAddSection: (title: string, color: string) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  profile,
  onProfileUpdate,
  itemScale,
  onScaleUpdate,
  colors: customColors,
  onColorsUpdate,
  onClose,
  backgroundImage,
  onBgImageUpdate,
  onResetToDefaults,
  onAddSection,
}) => {
  const [profileName, setProfileName] = useState(profile.name);
  const [profileRole, setProfileRole] = useState(profile.role);
  const [bgUrl, setBgUrl] = useState(backgroundImage);
  const [newSecTitle, setNewSecTitle] = useState('');
  const [newSecColor, setNewSecColor] = useState('#06b6d4');
  const [themeColors, setThemeColors] = useState<ThemeColors>(customColors || DEFAULT_THEME_COLORS);

  useEffect(() => {
    if (isOpen) {
      setProfileName(profile.name);
      setProfileRole(profile.role);
      setBgUrl(backgroundImage);
      setThemeColors(customColors || DEFAULT_THEME_COLORS);
    }
  }, [isOpen, profile, backgroundImage, customColors]);

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    const updated = { ...themeColors, [key]: value };
    setThemeColors(updated);
    onColorsUpdate?.(updated);
  };

  if (!isOpen) return null;

  const handleProfileChange = (name: string, role: string) => {
    setProfileName(name);
    setProfileRole(role);
    onProfileUpdate({ name, role });
  };

  const handleBgSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onBgImageUpdate(bgUrl.trim());
  };

  const handleAddSectionSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSecTitle.trim()) return;
    onAddSection(newSecTitle.trim(), newSecColor);
    setNewSecTitle('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Overlay Backdrop */}
      <div onClick={onClose} className="fixed inset-0 bg-black/70 backdrop-blur-md transition-opacity" />

      {/* Modal */}
      <div className="relative bg-[var(--surface)] border border-[var(--glass-border)] rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl z-10 flex flex-col max-h-[85vh] overflow-hidden transform duration-200 text-[var(--text)]">
        <div className="absolute top-0 left-0 right-0 h-1.5 bg-gradient-to-r from-blue-500 to-indigo-500" />

        <div className="flex items-center justify-between mb-5 flex-shrink-0">
          <h2 className="text-xl font-extrabold tracking-tight text-[var(--text)] flex items-center gap-2">
            <User className="w-5.5 h-5.5 text-cyan-400" />
            Account Settings
          </h2>
          <button onClick={onClose} className="text-[var(--text-muted)] hover:text-[var(--text)] p-1 hover:bg-[var(--glass)] rounded-full transition-all cursor-pointer">
            <X className="w-5.5 h-5.5" />
          </button>
        </div>

        {/* Modal Scrollable Panels */}
        <div className="space-y-6 overflow-y-auto px-1 flex-1 py-1">
          {/* Section 1: User Profile properties */}
          <div className="bg-[var(--glass)] border border-[var(--glass-border)] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-cyan-500 flex items-center gap-2">
              <User className="w-4 h-4" />
              User Profile info
            </h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Display Name
                </label>
                <input
                  type="text"
                  value={profileName}
                  onChange={(e) => handleProfileChange(e.target.value, profileRole)}
                  className="w-full bg-[var(--primary)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-500"
                  placeholder="Employee Name"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold uppercase tracking-wider text-[var(--text-muted)] mb-1.5">
                  Position / Role
                </label>
                <input
                  type="text"
                  value={profileRole}
                  onChange={(e) => handleProfileChange(profileName, e.target.value)}
                  className="w-full bg-[var(--primary)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-500"
                  placeholder="e.g. HR Administrator"
                />
              </div>
            </div>
          </div>

          {/* Section 2: Custom Colors */}
          <div className="bg-[var(--glass)] border border-[var(--glass-border)] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-cyan-500 flex items-center gap-2">
              <Droplets className="w-4 h-4" />
              Theme Colors
            </h3>
            <p className="text-xs text-[var(--text-muted)] opacity-85">Pick colors or paste hex codes. Changes save automatically.</p>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
              {([
                { key: 'primary', label: 'Primary' },
                { key: 'bg', label: 'Background' },
                { key: 'text', label: 'Text' },
                { key: 'textMuted', label: 'Text Muted' },
                { key: 'accent', label: 'Accent' },
                { key: 'accent2', label: 'Accent 2' },
                { key: 'accent3', label: 'Accent 3' },
                { key: 'secondary', label: 'Secondary' },
                { key: 'glassBorder', label: 'Glass Border' },
              ] as { key: keyof ThemeColors; label: string }[]).map(({ key, label }) => (
                <div key={key} className="flex items-center gap-2 bg-[var(--primary)] rounded-xl px-3 py-2 border border-[var(--glass-border)]">
                  <input
                    type="color"
                    value={themeColors[key]}
                    onChange={(e) => handleColorChange(key, e.target.value)}
                    className="w-7 h-7 rounded-lg cursor-pointer bg-transparent border-0 shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-bold text-[var(--text-muted)] leading-tight truncate">{label}</span>
                    <span className="block text-[9px] font-mono text-[var(--text-muted)]/60 truncate">{themeColors[key]}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Section 3: Visual Item Scale Slider */}
          <div className="bg-[var(--glass)] border border-[var(--glass-border)] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-cyan-500 flex items-center gap-2">
              <Sliders className="w-4 h-4" />
              Global Item Size
            </h3>
            <p className="text-xs text-[var(--text-muted)] opacity-85">Adjust the default size of all items. Each module can also be resized individually in edit mode.</p>

            {/* Preset buttons */}
            <div className="flex gap-1.5 flex-wrap">
              {[0.75, 1, 1.25, 1.5, 1.75, 2].map((s) => (
                <button
                  key={s}
                  onClick={() => onScaleUpdate(s)}
                  className={`text-xs font-bold px-3 py-1.5 rounded-full transition-all cursor-pointer border ${
                    itemScale === s
                      ? 'bg-cyan-500/20 text-cyan-500 border-cyan-500/40 shadow-sm shadow-cyan-500/10'
                      : 'bg-[var(--primary)] text-[var(--text-muted)] border-[var(--glass-border)] hover:border-cyan-500/30 hover:text-[var(--text)]'
                  }`}
                >
                  {Math.round(s * 100)}%
                </button>
              ))}
            </div>

            <div className="flex items-center gap-4 bg-[var(--primary)] p-3 rounded-xl border border-[var(--glass-border)]">
              <input
                type="range"
                min="0.5"
                max="2.0"
                step="0.05"
                value={itemScale}
                onChange={(e) => onScaleUpdate(parseFloat(e.target.value))}
                className="flex-1 accent-cyan-500 cursor-pointer h-1 rounded"
              />
              <span className="text-xs font-mono font-bold text-[var(--text)] bg-[var(--glass)] border border-[var(--glass-border)] px-2.5 py-1 rounded-md min-w-[54px] text-center">
                {Math.round(itemScale * 100)}%
              </span>
            </div>
          </div>

          {/* Section 4: Add Custom Departments */}
          <div className="bg-[var(--glass)] border border-[var(--glass-border)] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-cyan-500 flex items-center gap-2">
              <Plus className="w-4 h-4" />
              Create Custom Department Module
            </h3>
            <p className="text-xs text-[var(--text-muted)] opacity-85">Add a blank catalog category in the sidebar to organize custom spreadsheets.</p>
            <form onSubmit={handleAddSectionSubmit} className="flex flex-col sm:flex-row gap-3">
              <input
                type="text"
                required
                value={newSecTitle}
                onChange={(e) => setNewSecTitle(e.target.value)}
                placeholder="Module Name (e.g., Executive Hub)"
                className="flex-1 bg-[var(--primary)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-400"
              />
              <div className="flex items-center gap-2 bg-[var(--primary)] border border-[var(--glass-border)] rounded-xl p-1 px-3">
                <input
                  type="color"
                  value={newSecColor}
                  onChange={(e) => setNewSecColor(e.target.value)}
                  className="w-7 h-7 rounded cursor-pointer bg-transparent border-0"
                />
                <span className="text-xs font-mono text-[var(--text-muted)]">{newSecColor}</span>
              </div>
              <button
                type="submit"
                className="bg-cyan-550 hover:bg-cyan-600 text-xs font-extrabold text-white px-5 py-2.5 rounded-xl transition-all shadow-md shadow-cyan-500/10 cursor-pointer text-center whitespace-nowrap"
              >
                Add Module
              </button>
            </form>
          </div>

          {/* Section 5: Workspace Backdrop Image - Premium */}
          <div className="bg-[var(--glass)] border border-[var(--glass-border)] p-5 rounded-2xl space-y-4">
            <h3 className="text-xs font-black tracking-wider uppercase text-cyan-500 flex items-center gap-2">
              <Image className="w-4 h-4" />
              Background Image
            </h3>
            <p className="text-xs text-[var(--text-muted)] opacity-85">Upload a PNG or JPG or paste an image URL for a premium backdrop.</p>

            {/* Premium preview card */}
            <div
              className="relative w-full h-36 rounded-xl overflow-hidden border border-[var(--glass-border)] group cursor-pointer bg-[var(--primary)]"
              onClick={() => document.getElementById('bg-file-input')?.click()}
            >
              {backgroundImage ? (
                <img src={backgroundImage} alt="Background preview" className="w-full h-full object-cover transition-all duration-500 group-hover:scale-105" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-2 text-[var(--text-muted)]">
                  <Image className="w-8 h-8 opacity-40" />
                  <span className="text-xs font-medium">Click to upload or paste URL below</span>
                </div>
              )}
              {backgroundImage && (
                <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center">
                  <span className="text-xs font-bold text-white bg-black/50 px-4 py-2 rounded-full backdrop-blur-sm">Click to change</span>
                </div>
              )}
              <input
                id="bg-file-input"
                type="file"
                accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    const reader = new FileReader();
                    reader.onload = (ev) => {
                      const dataUrl = ev.target?.result as string;
                      setBgUrl(dataUrl);
                      onBgImageUpdate(dataUrl);
                    };
                    reader.readAsDataURL(file);
                  }
                }}
              />
            </div>

            {/* URL input as fallback */}
            <form onSubmit={handleBgSubmit} className="flex gap-2">
              <input
                type="text"
                value={bgUrl}
                onChange={(e) => setBgUrl(e.target.value)}
                placeholder="Or paste image URL here..."
                className="flex-1 bg-[var(--primary)] border border-[var(--glass-border)] rounded-xl px-4 py-2.5 text-sm text-[var(--text)] placeholder-[var(--text-muted)]/50 outline-none focus:border-cyan-500 font-mono"
              />
              <button
                type="submit"
                className="bg-gradient-to-r from-blue-600 to-cyan-500 hover:from-blue-700 hover:to-cyan-600 text-xs font-bold text-white px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-md shadow-blue-500/10"
              >
                Apply
              </button>
            </form>

            {backgroundImage && (
              <button
                type="button"
                onClick={() => {
                  setBgUrl('');
                  onBgImageUpdate('');
                }}
                className="text-xs font-bold text-rose-400 hover:text-rose-300 underline transition-all duration-200"
              >
                Remove Background Image
              </button>
            )}
          </div>

          {/* Section 6: Reset actions */}
          <div className="pt-4 border-t border-[var(--glass-border)]">
            <div className="flex items-center justify-between p-4 bg-rose-500/5 border border-rose-500/15 rounded-2xl">
              <div className="flex items-center gap-3">
                <AlertCircle className="w-5 h-5 text-rose-400 flex-shrink-0" />
                <div>
                  <h4 className="text-xs font-extrabold text-[var(--text)]">Reset Default Catalog</h4>
                  <p className="text-[10px] text-[var(--text-muted)] opacity-85">Force wipe custom edits and restore the pristine original layout configuration.</p>
                </div>
              </div>
              <button
                type="button"
                onClick={onResetToDefaults}
                className="bg-rose-500/15 hover:bg-rose-500 text-rose-450 hover:text-white border border-rose-500/35 hover:border-transparent text-[11px] font-black tracking-wider uppercase px-4 py-2 rounded-full cursor-pointer transition-all duration-200"
              >
                Reset Now
              </button>
            </div>
          </div>
        </div>

        {/* Modal footer */}
        <div className="flex gap-3 justify-end pt-5 border-t border-[var(--glass-border)] flex-shrink-0 mt-4">
          <button
            onClick={onClose}
            className="px-6 py-2.5 text-xs font-bold text-[var(--text-muted)] bg-[var(--glass)] hover:bg-[var(--glass)] border border-[var(--glass-border)] rounded-full transition-all cursor-pointer"
          >
            Close Settings
          </button>
        </div>
      </div>
    </div>
  );
};
