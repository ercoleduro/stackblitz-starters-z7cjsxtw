'use client';

import { Bars3Icon, PlusIcon } from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { RECIPE_BOOKS } from '../types';

interface TopBarProps {
  onNewRecipe?: () => void;
  showNewButton?: boolean;
}

export function TopBar({ onNewRecipe, showNewButton = true }: TopBarProps) {
  const { toggleSidebar, activeBook } = useBakeryStore();

  const currentBook = RECIPE_BOOKS.find((b) => b.id === activeBook);
  const bookName = currentBook ? `${currentBook.icon} ${currentBook.name}` : 'Ricettario';

  return (
    <header
      className="fixed top-0 left-0 right-0 z-40 flex items-center justify-between px-4 h-14"
      style={{
        background: 'var(--surface)',
        borderBottom: '1px solid var(--border)',
        paddingTop: 'env(safe-area-inset-top, 0px)',
      }}
    >
      {/* Hamburger Menu */}
      <button
        onClick={toggleSidebar}
        className="p-2 rounded-lg transition-colors -ml-2"
        style={{ background: 'transparent' }}
      >
        <Bars3Icon className="w-6 h-6" style={{ color: 'var(--text)' }} />
      </button>

      {/* Current Book Title */}
      <h1
        className="text-base font-semibold truncate max-w-[200px]"
        style={{ color: 'var(--text)' }}
      >
        {bookName}
      </h1>

      {/* Quick Add Button */}
      {showNewButton && onNewRecipe ? (
        <button
          onClick={onNewRecipe}
          className="p-2 rounded-lg transition-colors -mr-2"
          style={{ background: 'var(--primary)' }}
        >
          <PlusIcon className="w-5 h-5 text-white" />
        </button>
      ) : (
        <div className="w-10" />
      )}
    </header>
  );
}
