import React, { useState, useEffect } from 'react';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, onSnapshot, setDoc, updateDoc } from 'firebase/firestore';
import { db, auth, signInWithGoogle, logOut, testConnection, handleFirestoreError } from './firebase';
import { DashboardState, Profile, Section, Item, OperationType, ThemeColors, DEFAULT_THEME_COLORS } from './types';
import { INITIAL_STATE, INITIAL_SECTIONS, INITIAL_ITEMS, INITIAL_SECTION_ORDER } from './data/defaultConfig';

// Components
import { DashboardNavbar } from './components/DashboardNavbar';
import { DashboardSidebar } from './components/DashboardSidebar';
import { DashboardSectionView } from './components/DashboardSectionView';
import { EditItemModal, SettingsModal } from './components/DashboardModals';

export default function App() {
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [activeSectionId, setActiveSectionId] = useState('compliance');
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // Modal displays
  const [settingsModalOpen, setSettingsModalOpen] = useState(false);
  const [editItemModalOpen, setEditItemModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<Item | null>(null);

  // Active sync status state
  const [dashboardState, setDashboardState] = useState<DashboardState>(INITIAL_STATE);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [isOfflineMode, setIsOfflineMode] = useState(false);
  
  const dbSource: 'shared' | 'personal' = currentUser ? 'personal' : 'shared';
  const docId = currentUser ? currentUser.uid : 'shared';

  // 1. Authenticated User Observer
  useEffect(() => {
    testConnection(); // Verify Firestore on startup
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
    });
    return () => unsubscribe();
  }, []);

  // 2. Real-Time Sync Subscriber
  useEffect(() => {
    setIsLoading(true);
    setSyncError(null);
    const docRef = doc(db, 'dashboards', docId);

    const unsubscribe = onSnapshot(
      docRef,
      (snapshot) => {
        try {
          if (snapshot.exists()) {
            const remoteData = snapshot.data() as DashboardState;
            setDashboardState(remoteData);
            setIsOfflineMode(false);
          } else {
            // If Firestore is empty, seed it with initial workspace template
            const seededState: DashboardState = {
              ...INITIAL_STATE,
              uid: docId,
              profile: currentUser
                ? { name: currentUser.displayName || 'John Doe', role: 'HR Manager' }
                : INITIAL_STATE.profile,
            };
            
            setDoc(docRef, seededState)
              .then(() => {
                setDashboardState(seededState);
                setIsOfflineMode(false);
              })
              .catch((e) => {
                console.warn("Firestore seed background error:", e);
                // Graceful fallback: set local state first
                setDashboardState(seededState);
                setIsOfflineMode(true);
                setSyncError(e instanceof Error ? e.message : String(e));
              });
          }
        } catch (err) {
          console.error("Error processing snapshot:", err);
          setIsOfflineMode(true);
          setSyncError(err instanceof Error ? err.message : String(err));
        } finally {
          setIsLoading(false);
        }
      },
      (error) => {
        console.warn("Firestore subscription connection blocked or not initialized:", error);
        setIsOfflineMode(true);
        setSyncError(error.message || String(error));
        
        // Load initial state as local fallback
        const seededState: DashboardState = {
          ...INITIAL_STATE,
          uid: docId,
          profile: currentUser
            ? { name: currentUser.displayName || 'John Doe', role: 'HR Manager' }
            : INITIAL_STATE.profile,
        };
        setDashboardState(seededState);
        setIsLoading(false);
      }
    );

    return () => unsubscribe();
  }, [docId, currentUser]);

  // 3. Theme & Scaling Side-Effects handler
  useEffect(() => {
    if (!dashboardState) return;

    // Apply scaling
    const scale = dashboardState.itemScale || 1.0;
    document.documentElement.style.setProperty('--item-scale', String(scale));

    // Apply theme
    const theme = dashboardState.theme || 'dark';
    document.documentElement.setAttribute('data-theme', theme);

    // Apply custom accent colors (theme CSS controls structural colors)
    const colors = dashboardState.colors;
    if (colors) {
      document.documentElement.style.setProperty('--accent', colors.accent);
      document.documentElement.style.setProperty('--accent2', colors.accent2);
      document.documentElement.style.setProperty('--accent3', colors.accent3);
      document.documentElement.style.setProperty('--secondary', colors.secondary);
    }
  }, [dashboardState]);

  // General Update Handler helper
  const updateFirebaseState = async (updates: Partial<DashboardState>) => {
    if (isOfflineMode) {
      // Offline local mode fallback
      setDashboardState((prev) => {
        return {
          ...prev,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      });
      return;
    }

    const docRef = doc(db, 'dashboards', docId);
    try {
      const mergedUpdates = {
        ...updates,
        updatedAt: new Date().toISOString(),
      };
      await updateDoc(docRef, mergedUpdates);
    } catch (e) {
      console.warn("Firestore write failed, updating local state and entering offline mode:", e);
      setSyncError(e instanceof Error ? e.message : String(e));
      setIsOfflineMode(true);
      
      // Update locally immediately
      setDashboardState((prev) => {
        return {
          ...prev,
          ...updates,
          updatedAt: new Date().toISOString(),
        };
      });
    }
  };

  // Switch Theme Toggle
  const handleThemeToggle = () => {
    const themeSequence: Array<DashboardState['theme']> = ['dark', 'light', 'sunset', 'forest', 'ocean'];
    const currentIdx = themeSequence.indexOf(dashboardState.theme || 'dark');
    const nextIdx = (currentIdx + 1) % themeSequence.length;
    const nextTheme = themeSequence[nextIdx];

    updateFirebaseState({ theme: nextTheme });
  };

  // Profile Information Updates
  const handleProfileUpdate = (profile: Profile) => {
    updateFirebaseState({ profile });
  };

  // Layout Scaling changes
  const handleScaleUpdate = (itemScale: number) => {
    updateFirebaseState({ itemScale });
  };

  // Custom Theme Colors update
  const handleColorsUpdate = (colors: ThemeColors) => {
    updateFirebaseState({ colors });
  };

  // Section Color Modifications
  const handleSectionColorUpdate = (sectionId: string, color: string) => {
    const updatedSections = { ...dashboardState.sections };
    if (updatedSections[sectionId]) {
      updatedSections[sectionId] = {
        ...updatedSections[sectionId],
        color,
        navColor: color,
      };
      updateFirebaseState({ sections: updatedSections });
    }
  };

  // Section Title Modifications
  const handleSectionTitleUpdate = (sectionId: string, title: string) => {
    const updatedSections = { ...dashboardState.sections };
    if (updatedSections[sectionId]) {
      updatedSections[sectionId] = {
        ...updatedSections[sectionId],
        title,
        navLabel: title,
      };
      updateFirebaseState({ sections: updatedSections });
    }
  };

  // Section Scale Modifications
  const handleSectionScaleUpdate = (sectionId: string, scale: number) => {
    const updatedSections = { ...dashboardState.sections };
    if (updatedSections[sectionId]) {
      updatedSections[sectionId] = {
        ...updatedSections[sectionId],
        scale,
      };
      updateFirebaseState({ sections: updatedSections });
    }
  };

  // Section Reordering (Sidebar panel order list updates)
  const handleSectionOrderChange = (sectionOrder: string[]) => {
    updateFirebaseState({ sectionOrder });
  };

  // Add customized Section Module
  const handleAddSection = (title: string, color: string) => {
    const cleanId = 'custom-' + Math.random().toString(36).substr(2, 9);
    const newSection: Section = { id: cleanId, title, color, navLabel: title, navColor: color };
    
    const updatedSections = { ...dashboardState.sections, [cleanId]: newSection };
    const updatedItems = { ...dashboardState.items, [cleanId]: [] };
    const updatedOrder = [...dashboardState.sectionOrder, cleanId];

    updateFirebaseState({
      sections: updatedSections,
      items: updatedItems,
      sectionOrder: updatedOrder,
    });
    setActiveSectionId(cleanId);
  };

  // Delete customized Section Module
  const handleDeleteSection = (sectionId: string) => {
    if (dashboardState.sectionOrder.length <= 1) return; // Prevent deleting the last element
    if (!window.confirm(`Are you sure you want to delete the "${dashboardState.sections[sectionId]?.title}" section along with all of its resources?`)) {
      return;
    }

    const updatedSections = { ...dashboardState.sections };
    delete updatedSections[sectionId];

    const updatedItems = { ...dashboardState.items };
    delete updatedItems[sectionId];

    const updatedOrder = dashboardState.sectionOrder.filter((id) => id !== sectionId);

    // Swap active section if deleting active one
    if (activeSectionId === sectionId) {
      setActiveSectionId(updatedOrder[0]);
    }

    updateFirebaseState({
      sections: updatedSections,
      items: updatedItems,
      sectionOrder: updatedOrder,
    });
  };

  // Add or edit link item action sheet
  const handleItemSave = (saveItem: Item) => {
    const currentList = dashboardState.items[activeSectionId] || [];
    let updatedList: Item[];

    if (editingItem) {
      // Modify
      updatedList = currentList.map((it) => (it.id === saveItem.id ? saveItem : it));
    } else {
      // Insert new
      updatedList = [...currentList, saveItem];
    }

    const updatedItems = {
      ...dashboardState.items,
      [activeSectionId]: updatedList,
    };

    updateFirebaseState({ items: updatedItems });
    setEditItemModalOpen(false);
    setEditingItem(null);
  };

  // Delete item from target folder
  const handleItemDelete = (itemId: string) => {
    const currentList = dashboardState.items[activeSectionId] || [];
    const updatedList = currentList.filter((it) => it.id !== itemId);

    const updatedItems = {
      ...dashboardState.items,
      [activeSectionId]: updatedList,
    };

    updateFirebaseState({ items: updatedItems });
  };

  // Custom Item Icon color overrides
  const handleItemColorUpdate = (itemId: string, color: string) => {
    const currentList = dashboardState.items[activeSectionId] || [];
    const updatedList = currentList.map((it) => (it.id === itemId ? { ...it, color } : it));

    const updatedItems = {
      ...dashboardState.items,
      [activeSectionId]: updatedList,
    };

    updateFirebaseState({ items: updatedItems });
  };

  // Translocate item linking elements between section containers
  const handleItemTranslocate = (itemId: string, targetSectionId: string) => {
    const sourceList = dashboardState.items[activeSectionId] || [];
    const itemToMove = sourceList.find((it) => it.id === itemId);
    if (!itemToMove) return;

    // Filter out of source
    const updatedSourceList = sourceList.filter((it) => it.id !== itemId);

    // Push into target list
    const targetList = dashboardState.items[targetSectionId] || [];
    const updatedTargetList = [...targetList, itemToMove];

    const updatedItems = {
      ...dashboardState.items,
      [activeSectionId]: updatedSourceList,
      [targetSectionId]: updatedTargetList,
    };

    updateFirebaseState({ items: updatedItems });
  };

  // Global Sync System Resets
  const handleResetToDefaults = () => {
    if (window.confirm('This will wipe all custom configurations on this channel and reload the baseline corporate setup. Proceed?')) {
      updateFirebaseState({
        sections: INITIAL_SECTIONS,
        items: INITIAL_ITEMS,
        sectionOrder: INITIAL_SECTION_ORDER,
        profile: { name: 'John Doe', role: 'HR Administrator' },
        itemScale: 1.0,
        theme: 'dark',
        colors: DEFAULT_THEME_COLORS,
        backgroundImage: '',
      });
      setActiveSectionId('compliance');
    }
  };

  // Custom Wallpaper upload handler
  const handleBgImageUpdate = (backgroundImage: string) => {
    updateFirebaseState({ backgroundImage });
  };

  // Quick stats loader mapping link counts per database section
  const loadItemsCount = () => {
    const counts: Record<string, number> = {};
    dashboardState.sectionOrder.forEach((secId) => {
      counts[secId] = (dashboardState.items[secId] || []).length;
    });
    return counts;
  };

  return (
    <div
      style={{
        backgroundImage: dashboardState.backgroundImage ? `url(${dashboardState.backgroundImage})` : undefined,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundAttachment: 'fixed',
      }}
      className="relative flex flex-col min-h-screen text-[var(--text)] font-sans transition-all duration-300 font-inter bg-[var(--bg)] overflow-x-hidden pb-10"
    >
      {/* Background Dark glass overlay if background is loaded */}
      {dashboardState.backgroundImage && (
        <div className="absolute inset-0 bg-black/60 backdrop-blur-xs pointer-events-none z-0" />
      )}

      {/* Main Spinner Loader cover */}
      {isLoading && (
        <div className="fixed inset-0 z-[100] bg-[#0b1120] flex flex-col items-center justify-center gap-4 transition-all duration-500">
          <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/5 border-t-cyan-400" />
          <span className="text-xs uppercase font-semibold text-white/55 tracking-widest font-mono">
            Loading Real-Time Workspace...
          </span>
        </div>
      )}

      {/* Dynamic Animated Core Workspace Header */}
      {!isLoading && (
        <div className="relative flex flex-col min-h-screen z-10">
          <DashboardNavbar
            isEditMode={isEditMode}
            setIsEditMode={setIsEditMode}
            currentUser={currentUser}
            onLogout={logOut}
            theme={dashboardState.theme}
            onThemeToggle={handleThemeToggle}
            globalSearch={globalSearch}
            setGlobalSearch={setGlobalSearch}
            onOpenSettings={() => setSettingsModalOpen(true)}
            dbSource={dbSource}
            profile={dashboardState.profile}
            onTriggerMobileSidebar={() => setMobileSidebarOpen(!mobileSidebarOpen)}
            isOfflineMode={isOfflineMode}
            syncError={syncError}
          />

          {/* Secondary banner context display */}
          <div className="bg-[var(--glass)] backdrop-blur-xs border-b border-[var(--glass-border)] px-6 py-2.5 flex items-center justify-between text-xs text-[var(--text-muted)] flex-wrap shrink-0">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              <span>Channel: <strong className="text-cyan-400 font-mono font-bold uppercase">{dbSource} workspace</strong></span>
              {!currentUser && (
                <span className="text-[10px] text-[var(--text-muted)] opacity-70 hidden sm:inline ml-2">
                  (Changes in Shared flow sync instantly with all guests worldwide.)
                </span>
              )}
            </div>
          </div>

          {/* Central Workspace Layout content panels */}
          <main className="flex-1 flex flex-col lg:flex-row gap-6 p-4 md:p-6 min-h-0">
            {/* Left Sidebar */}
            <div className="lg:block max-lg:hidden flex-shrink-0">
              <DashboardSidebar
                isEditMode={isEditMode}
                sections={dashboardState.sections}
                sectionOrder={dashboardState.sectionOrder}
                activeSectionId={activeSectionId}
                onSelectSection={setActiveSectionId}
                onSectionOrderChange={handleSectionOrderChange}
                onSectionUpdate={(id, updates) => {
                  if (updates.title) handleSectionTitleUpdate(id, updates.title);
                  if (updates.color) handleSectionColorUpdate(id, updates.color);
                }}
                onAddSection={() => setSettingsModalOpen(true)}
                onDeleteSection={handleDeleteSection}
                itemsCount={loadItemsCount()}
                itemScale={dashboardState.itemScale}
              />
            </div>

            {/* Mobile Navigation row display (Only when lg drawer is closed) */}
            <div className="lg:hidden w-full overflow-x-auto select-none">
              <div className="flex gap-2 pb-2">
                {dashboardState.sectionOrder.map((secId) => {
                  const s = dashboardState.sections[secId];
                  if (!s) return null;
                  const isActive = activeSectionId === secId;
                  return (
                    <button
                      key={secId}
                      onClick={() => setActiveSectionId(secId)}
                      className={`px-4 py-2 text-xs font-bold whitespace-nowrap rounded-full transition-all shrink-0 cursor-pointer ${
                        isActive
                          ? 'text-white shadow-sm'
                          : 'bg-[var(--glass)] border border-[var(--glass-border)] text-[var(--text)] hover:bg-[var(--glass)]'
                      }`}
                      style={{ backgroundColor: isActive ? s.color : undefined, zoom: dashboardState.itemScale }}
                    >
                      {s.title}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Dashboard Workspace and detail view cards */}
            {dashboardState.sections[activeSectionId] && (
              <DashboardSectionView
                isEditMode={isEditMode}
                section={dashboardState.sections[activeSectionId]}
                items={dashboardState.items[activeSectionId] || []}
                allSections={dashboardState.sectionOrder.map((id) => dashboardState.sections[id])}
                itemScale={dashboardState.itemScale}
                onAddItem={() => {
                  setEditingItem(null);
                  setEditItemModalOpen(true);
                }}
                onEditItem={(item) => {
                  setEditingItem(item);
                  setEditItemModalOpen(true);
                }}
                onDeleteItem={handleItemDelete}
                onMoveItem={handleItemTranslocate}
                onItemColorUpdate={handleItemColorUpdate}
                onSectionTitleUpdate={(val) => handleSectionTitleUpdate(activeSectionId, val)}
                onSectionColorUpdate={(val) => handleSectionColorUpdate(activeSectionId, val)}
                onSectionScaleUpdate={(val) => handleSectionScaleUpdate(activeSectionId, val)}
                globalSearch={globalSearch}
              />
            )}
          </main>

          {/* HR Legal Footer info bar */}
          <footer className="w-full flex items-center justify-between text-[11px] text-[var(--text-muted)] opacity-80 font-medium border-t border-[var(--glass-border)] px-6 py-4 bg-[var(--surface-light)] mt-auto shrink-0 select-none">
            <span>&copy; {new Date().getFullYear()} HRIS Dashboard Systems. All rights reserved.</span>
            <span className="font-sans font-bold flex items-center gap-1">
              រក្សាសិទ្ធិគ្រប់យ៉ាង • Systems Online
            </span>
          </footer>
        </div>
      )}

      {/* Dynamic Popups and overlays sheet */}
      {!isLoading && (
        <>
          <EditItemModal
            isOpen={editItemModalOpen}
            item={editingItem}
            onClose={() => {
              setEditItemModalOpen(false);
              setEditingItem(null);
            }}
            onSave={handleItemSave}
          />

          <SettingsModal
            isOpen={settingsModalOpen}
            profile={dashboardState.profile}
            onProfileUpdate={handleProfileUpdate}
            itemScale={dashboardState.itemScale}
            onScaleUpdate={handleScaleUpdate}
            colors={dashboardState.colors}
            onColorsUpdate={handleColorsUpdate}
            onClose={() => setSettingsModalOpen(false)}
            backgroundImage={dashboardState.backgroundImage}
            onBgImageUpdate={handleBgImageUpdate}
            onResetToDefaults={handleResetToDefaults}
            onAddSection={handleAddSection}
          />
        </>
      )}
    </div>
  );
}
