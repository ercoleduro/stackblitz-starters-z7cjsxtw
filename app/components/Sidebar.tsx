'use client';

import { useEffect, useRef } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { XMarkIcon, ArrowRightOnRectangleIcon } from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { RECIPE_BOOKS, RecipeCategoryBook } from '../types';
import { useAuth } from '../contexts/AuthContext';

export function Sidebar() {
  const { sidebarOpen, setSidebarOpen, activeBook, setActiveBook } = useBakeryStore();
  const { user, signOut } = useAuth();
  const sidebarRef = useRef<HTMLDivElement>(null);
  const dragControls = useDragControls();

  // Close on escape key
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && sidebarOpen) {
        setSidebarOpen(false);
      }
    };
    window.addEventListener('keydown', handleEscape);
    return () => window.removeEventListener('keydown', handleEscape);
  }, [sidebarOpen, setSidebarOpen]);

  // Close on click outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (sidebarRef.current && !sidebarRef.current.contains(e.target as Node)) {
        setSidebarOpen(false);
      }
    };
    if (sidebarOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [sidebarOpen, setSidebarOpen]);

  const handleBookSelect = (bookId: RecipeCategoryBook) => {
    setActiveBook(bookId);
  };

  return (
    <AnimatePresence>
      {sidebarOpen && (
        <>
          {/* Overlay */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 bg-black/40 z-50"
            style={{ backdropFilter: 'blur(2px)' }}
          />

          {/* Sidebar */}
          <motion.div
            ref={sidebarRef}
            initial={{ x: '-100%' }}
            animate={{ x: 0 }}
            exit={{ x: '-100%' }}
            transition={{ type: 'spring', damping: 30, stiffness: 300 }}
            drag="x"
            dragControls={dragControls}
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.1}
            onDragEnd={(_, info) => {
              if (info.offset.x < -100 || info.velocity.x < -500) {
                setSidebarOpen(false);
              }
            }}
            className="fixed left-0 top-0 bottom-0 w-72 z-50 overflow-y-auto"
            style={{
              background: 'var(--surface)',
              boxShadow: '4px 0 20px rgba(0, 0, 0, 0.15)',
              paddingTop: 'env(safe-area-inset-top, 0px)',
              paddingBottom: 'env(safe-area-inset-bottom, 0px)',
            }}
          >
            {/* Header */}
            <div
              className="flex items-center justify-between p-4 border-b"
              style={{ borderColor: 'var(--border)' }}
            >
              <h2
                className="text-lg font-bold"
                style={{ color: 'var(--text)' }}
              >
                Ricettari
              </h2>
              <button
                onClick={() => setSidebarOpen(false)}
                className="p-2 rounded-full transition-colors"
                style={{ background: 'var(--accent)' }}
              >
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            {/* Recipe Books */}
            <div className="p-2">
              {RECIPE_BOOKS.map((book) => {
                const isActive = activeBook === book.id;

                return (
                  <button
                    key={book.id}
                    onClick={() => handleBookSelect(book.id)}
                    className={`w-full flex items-center gap-3 p-3 rounded-xl mb-1 transition-all ${
                      isActive ? 'shadow-md' : ''
                    }`}
                    style={{
                      background: isActive ? 'var(--primary)' : 'transparent',
                      color: isActive ? 'white' : 'var(--text)',
                    }}
                  >
                    <span className="text-2xl">{book.icon}</span>
                    <span className="font-medium">{book.name}</span>
                  </button>
                );
              })}
            </div>

            {/* User Info & Sign Out */}
            <div className="p-4 border-t mt-8" style={{ borderColor: 'var(--border)' }}>
              {user && (
                <div className="mb-4">
                  <p className="text-xs" style={{ color: 'var(--text-muted)' }}>
                    Utente
                  </p>
                  <p className="text-sm font-medium truncate" style={{ color: 'var(--text)' }}>
                    {user.email}
                  </p>
                </div>
              )}
              <button
                onClick={async () => {
                  setSidebarOpen(false);
                  await signOut();
                }}
                className="w-full flex items-center gap-3 p-3 rounded-xl transition-all"
                style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}
              >
                <ArrowRightOnRectangleIcon className="w-5 h-5" />
                <span className="font-medium">Esci</span>
              </button>
            </div>

            {/* Footer */}
            <div
              className="p-4 border-t"
              style={{
                borderColor: 'var(--border)',
                background: 'var(--surface)',
              }}
            >
              <p
                className="text-xs text-center"
                style={{ color: 'var(--text-muted)' }}
              >
                Panificazione Pro v2.0
              </p>
            </div>
          </motion.div>
        </>
      )}
    </AnimatePresence>
  );
}
