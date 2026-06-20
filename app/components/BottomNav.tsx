'use client';

import { motion } from 'framer-motion';
import {
  BookOpenIcon,
  BeakerIcon,
  ArchiveBoxIcon,
  ClockIcon,
  BookmarkIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { TabId } from '../types';

const tabsLievitati: { id: TabId; label: string; icon: typeof BookOpenIcon }[] = [
  { id: 'recipes', label: 'Ricette', icon: BookOpenIcon },
  { id: 'preferments', label: 'Prefermenti', icon: BeakerIcon },
  { id: 'pantry', label: 'Dispensa', icon: ArchiveBoxIcon },
  { id: 'history', label: 'Storico', icon: ClockIcon },
  { id: 'saved', label: 'Salvate', icon: BookmarkIcon },
];

const tabsSimple: { id: TabId; label: string; icon: typeof BookOpenIcon }[] = [
  { id: 'recipes', label: 'Ricette', icon: BookOpenIcon },
  { id: 'pantry', label: 'Dispensa', icon: ArchiveBoxIcon },
  { id: 'history', label: 'Storico', icon: ClockIcon },
  { id: 'saved', label: 'Salvate', icon: BookmarkIcon },
];

export function BottomNav() {
  const { activeTab, setActiveTab, activeBook } = useBakeryStore();

  // Show preferments tab only for lievitati
  const tabs = activeBook === 'lievitati' ? tabsLievitati : tabsSimple;

  return (
    <nav className="bottom-nav">
      {tabs.map((tab) => {
        const Icon = tab.icon;
        const isActive = activeTab === tab.id;

        return (
          <button
            key={tab.id}
            className="nav-item"
            onClick={() => setActiveTab(tab.id)}
            aria-label={tab.label}
          >
            <motion.div
              initial={false}
              animate={isActive ? { scale: 1.1 } : { scale: 1 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            >
              <Icon className="w-6 h-6" />
            </motion.div>
            <span className="text-xs font-medium">{tab.label}</span>
            {isActive && (
              <motion.div
                layoutId="activeTab"
                className="absolute bottom-1 left-1/2 -translate-x-1/2 w-1 h-1 rounded-full bg-current"
                transition={{ type: 'spring', stiffness: 500, damping: 30 }}
              />
            )}
          </button>
        );
      })}
    </nav>
  );
}
