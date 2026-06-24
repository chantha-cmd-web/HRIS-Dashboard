import React, { useState } from 'react';
import { Building2, Gift, Search, Sun, Moon, Edit3, Check, RefreshCw, LogOut, Settings, WifiOff, AlertTriangle } from 'lucide-react';
import { ClockWidget } from './ClockWidget';
import { Profile } from '../types';

interface DashboardNavbarProps {
  isEditMode: boolean;
  setIsEditMode: (val: boolean) => void;
  currentUser: any;
  onLogout: () => void;
  theme: string;
  onThemeToggle: () => void;
  globalSearch: string;
  setGlobalSearch: (val: string) => void;
  onOpenSettings: () => void;
  dbSource: 'shared' | 'personal';
  profile: Profile;
  onTriggerMobileSidebar: () => void;
  isOfflineMode?: boolean;
  syncError?: string | null;
}

export const DashboardNavbar: React.FC<DashboardNavbarProps> = ({
  isEditMode,
  setIsEditMode,
  currentUser,
  onLogout,
  theme,
  onThemeToggle,
  globalSearch,
  setGlobalSearch,
  onOpenSettings,
  dbSource,
  profile,
  onTriggerMobileSidebar,
  isOfflineMode = false,
  syncError = null,
}) => {
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);

  // Get initials for profile avatar
  const getInitials = (name: string) => {
    return name
      .split(/\s+/)
      .map((w) => w[0])
      .join('')
      .toUpperCase()
      .slice(0, 2) || '@';
  };

  return (
    <header className="relative top-0 z-50 bg-[var(--surface)] backdrop-blur-md border-b border-[var(--glass-border)] px-4 md:px-6 h-[76px] flex items-center justify-between shadow-lg text-[var(--text)]">
      {/* Search background decor */}
      <div className="absolute inset-0 bg-gradient-to-r from-blue-500/5 via-cyan-500/5 to-purple-500/5 pointer-events-none" />
 
      {/* Left side */}
      <div className="flex items-center gap-4 z-10">
        <button
          onClick={onTriggerMobileSidebar}
          className="lg:hidden p-2 rounded-lg hover:bg-[var(--glass)] text-[var(--text)] transition-all duration-200"
          aria-label="Toggle navigation menu"
        >
          <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 6h16M4 12h16M4 18h16" />
          </svg>
        </button>
 
        <div className="flex items-center gap-3">
          <div className="w-[38px] height-[38px] h-[38px] rounded-xl bg-gradient-to-br from-blue-600 to-cyan-500 flex items-center justify-center shadow-md shadow-cyan-500/20">
            <Building2 className="w-5 h-5 text-white" />
          </div>
          <div className="w-[38px] height-[38px] h-[38px] rounded-xl bg-gradient-to-br from-purple-600 to-pink-500 flex items-center justify-center shadow-md shadow-pink-500/20 max-sm:hidden">
            <Gift className="w-5 h-5 text-white" />
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg md:text-xl tracking-tight bg-gradient-to-r from-[var(--text)] to-cyan-400 bg-clip-text text-transparent flex items-center gap-1.5 leading-none">
              HRIS
            </span>
            <span className="text-[10px] text-cyan-500 font-mono tracking-widest uppercase font-semibold leading-none mt-1">
              Dashboard
            </span>
          </div>
        </div>
      </div>
 
      {/* Right side */}
      <div className="flex items-center gap-2 md:gap-3 z-10">
        {/* Real-time sync badge */}
        {isOfflineMode ? (
          <div 
            className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 border border-amber-500/30 rounded-full text-[10px] font-bold text-amber-400 select-none max-md:hidden cursor-help"
            title={syncError ? `Database error/offline: ${syncError}` : "Working locally. Your edits are saved to local memory."}
          >
            <WifiOff className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span>OFFLINE LOCAL MODE</span>
          </div>
        ) : (
          <div className="flex items-center gap-1.5 px-3 py-1 bg-emerald-500/10 border border-emerald-500/30 rounded-full text-[10px] font-semibold text-emerald-400 select-none max-md:hidden">
            <RefreshCw className="w-3 h-3 animate-spin text-emerald-400" />
            <span>REAL-TIME CLOUD: {dbSource.toUpperCase()}</span>
          </div>
        )}
 
        {/* Clock */}
        <div className="max-sm:hidden px-2 border-r border-[var(--glass-border)]">
          <ClockWidget />
        </div>
 
        {/* Global Search */}
        <div className="relative flex items-center bg-[var(--glass)] border border-[var(--glass-border)] rounded-full px-3 py-1 hover:bg-[var(--glass)] focus-within:border-cyan-400 focus-within:bg-[var(--primary)] transition-all duration-300 max-sm:hidden">
          <Search className="w-3.5 h-3.5 text-[var(--text-muted)] mr-2" />
          <input
            type="text"
            placeholder="Search report links..."
            value={globalSearch}
            onChange={(e) => setGlobalSearch(e.target.value)}
            className="bg-transparent border-none outline-none text-xs text-[var(--text)] placeholder-[var(--text-muted)] w-36 lg:w-48 font-medium"
          />
        </div>
 
        {/* Edit mode toggle */}
        <button
          onClick={() => setIsEditMode(!isEditMode)}
          className={`flex items-center justify-center rounded-full p-2.5 transition-all duration-300 ${
            isEditMode
              ? 'bg-emerald-500 hover:bg-emerald-600 text-white shadow-lg shadow-emerald-500/20 border border-emerald-400'
              : 'bg-[var(--glass)] hover:bg-[var(--glass)] text-[var(--text)] border border-[var(--glass-border)]'
          }`}
          title={isEditMode ? 'Close Edit Mode' : 'Edit Dashboard Links'}
        >
          {isEditMode ? <Check className="w-4 h-4" /> : <Edit3 className="w-4 h-4" />}
        </button>
 
        {/* Theme mode icon */}
        <button
          onClick={onThemeToggle}
          className="bg-[var(--glass)] hover:bg-[var(--glass)] text-[var(--text)] border border-[var(--glass-border)] rounded-full p-2.5 transition-all duration-300"
          title={`Switch Theme (Current: ${theme.toUpperCase()})`}
        >
          {theme === 'light' ? <Sun className="w-4 h-4 text-amber-500" /> : <Moon className="w-4 h-4" />}
        </button>
 
        {/* Profile avatar always visible with Account Settings */}
        <div className="relative">
          <button
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center justify-center w-[38px] h-[38px] rounded-full border-2 border-cyan-400 bg-gradient-to-br from-[#06b6d4] to-[#8b5cf6] text-white text-xs font-bold font-mono shadow-md overflow-hidden"
            title="Account options"
          >
            {currentUser?.photoURL ? (
              <img referrerPolicy="no-referrer" src={currentUser.photoURL} alt={currentUser.displayName || ''} className="w-full h-full object-cover" />
            ) : (
              getInitials(profile.name)
            )}
          </button>

          {/* Profile Dropdown */}
          {profileDropdownOpen && (
            <>
              <div onClick={() => setProfileDropdownOpen(false)} className="fixed inset-0 z-40" />
              <div className="absolute right-0 mt-3 w-56 bg-[var(--surface)] backdrop-blur-xl border border-[var(--glass-border)] rounded-2xl p-2.5 shadow-[var(--shadow)] z-50 animate-in fade-in slide-in-from-top-3 duration-200">
                <div className="flex items-center gap-3 p-2.5 border-b border-[var(--glass-border)]">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-indigo-500 to-[#14b8a6] flex items-center justify-center font-bold font-mono text-white">
                    {currentUser?.photoURL ? (
                      <img referrerPolicy="no-referrer" src={currentUser.photoURL} alt={currentUser.displayName || ''} className="w-full h-full object-cover rounded-xl" />
                    ) : (
                      getInitials(profile.name)
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <strong className="text-xs font-bold text-[var(--text)] truncate">
                      {currentUser?.displayName || profile.name}
                    </strong>
                    <span className="text-[10px] text-cyan-500 font-semibold truncate">
                      {currentUser?.email || profile.role}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setProfileDropdownOpen(false);
                    onOpenSettings();
                  }}
                  className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-[var(--text)]/80 rounded-xl hover:bg-[var(--glass)] hover:text-[var(--text)] transition-all duration-150 mt-1.5"
                >
                  <Settings className="w-4 h-4 text-[var(--text-muted)]" />
                  <span>Account Settings</span>
                </button>

                {currentUser && (
                  <button
                    onClick={() => {
                      setProfileDropdownOpen(false);
                      onLogout();
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-medium text-rose-400 rounded-xl hover:bg-rose-500/15 transition-all duration-150"
                  >
                    <LogOut className="w-4 h-4 text-rose-400/80" />
                    <span>Log Out</span>
                  </button>
                )}
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
};
