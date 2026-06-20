'use client';

import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  CameraIcon,
  BookmarkIcon,
  TrashIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  XMarkIcon,
  ClockIcon,
  InformationCircleIcon,
  CheckIcon,
  PlusIcon,
  PencilIcon,
} from '@heroicons/react/24/outline';
import { useBakeryStore } from '../store';
import { HistorySession, Recipe, Preferment, RecipeNutrition, RecipeStep, RecipeCategoryBook } from '../types';
import { formatNumber, generateId } from '../utils/calculations';
import { compressImage, MAX_PHOTOS } from '../utils/storage';

// Interactive step editor component
function InteractiveStepCard({
  step,
  isCompleted,
  onUpdate,
  readonly,
  bookType,
}: {
  step: RecipeStep;
  isCompleted: boolean;
  onUpdate: (updates: Partial<RecipeStep>) => void;
  readonly: boolean;
  bookType: RecipeCategoryBook;
}) {
  const [expanded, setExpanded] = useState(false);

  // Only show temperature and volume for Lievitati
  const isLievitati = bookType === 'lievitati';

  return (
    <motion.div layout className={`card p-3 ${step.completed ? 'border-l-4 border-green-500' : ''}`}>
      <div className="flex items-center gap-2">
        <button
          onClick={() => !readonly && onUpdate({ completed: !step.completed })}
          className={`w-7 h-7 rounded-full flex items-center justify-center border-2 transition-colors ${
            step.completed ? 'bg-green-500 border-green-500 text-white' : 'border-gray-300'
          } ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
          disabled={readonly}
        >
          {step.completed && <CheckIcon className="w-4 h-4" />}
        </button>
        <span
          className={`flex-1 font-medium ${step.completed ? 'line-through opacity-50' : ''}`}
          style={{ color: 'var(--text)' }}
        >
          {step.name}
        </span>
        <button onClick={() => setExpanded(!expanded)} className="p-1">
          {expanded ? (
            <ChevronUpIcon className="w-5 h-5" />
          ) : (
            <ChevronDownIcon className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* Quick info badges */}
      {(step.duration || (isLievitati && (step.temp !== undefined || step.volumeIncrease !== undefined))) && !expanded && (
        <div className="flex flex-wrap gap-2 mt-2 ml-9">
          {step.duration && (
            <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
              {step.duration}
            </span>
          )}
          {isLievitati && step.temp !== undefined && (
            <span className="text-xs px-2 py-0.5 rounded" style={{ background: 'var(--accent)', color: 'var(--text-muted)' }}>
              {step.temp}C
            </span>
          )}
          {isLievitati && step.volumeIncrease !== undefined && step.volumeIncrease > 0 && (
            <span className="text-xs px-2 py-0.5 rounded bg-green-100 text-green-700">
              +{step.volumeIncrease}%
            </span>
          )}
        </div>
      )}

      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: 'auto', opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="mt-3 pt-3 border-t space-y-3"
            style={{ borderColor: 'var(--border)' }}
          >
            {/* Duration */}
            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                Tempo impiegato (opzionale)
              </label>
              {readonly ? (
                <p className="text-sm">{step.duration || '-'}</p>
              ) : (
                <input
                  type="text"
                  value={step.duration || ''}
                  onChange={(e) => onUpdate({ duration: e.target.value })}
                  placeholder="Es. 15 min, 1h, 2h 30m..."
                  className="input text-sm w-full py-1.5"
                />
              )}
            </div>

            {/* Temperature - only for Lievitati */}
            {isLievitati && (
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  Temperatura impasto (opzionale)
                </label>
                {readonly ? (
                  <p className="text-sm">{step.temp !== undefined ? `${step.temp}C` : '-'}</p>
                ) : (
                  <div className="flex gap-2 items-center">
                    <input
                      type="number"
                      step="0.1"
                      value={step.temp ?? ''}
                      onChange={(e) => onUpdate({ temp: e.target.value ? Number(e.target.value) : undefined })}
                      placeholder="Es. 24"
                      className="input text-sm flex-1 py-1.5"
                    />
                    <span className="text-sm">C</span>
                  </div>
                )}
              </div>
            )}

            {/* Volume % - only for Lievitati fermentation steps */}
            {isLievitati && ['lievitazione', 'appretto', 'puntata', 'massa'].some((k) =>
              step.name.toLowerCase().includes(k)
            ) && (
              <div>
                <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                  % Aumento volume (opzionale)
                </label>
                {readonly ? (
                  <p className="text-sm">{step.volumeIncrease !== undefined ? `${step.volumeIncrease}%` : '-'}</p>
                ) : (
                  <input
                    type="number"
                    step="0.1"
                    value={step.volumeIncrease ?? ''}
                    onChange={(e) => onUpdate({ volumeIncrease: e.target.value ? Number(e.target.value) : undefined })}
                    placeholder="Es. 50, 100, 150..."
                    className="input text-sm w-full py-1.5"
                  />
                )}
              </div>
            )}

            {/* Notes */}
            <div>
              <label className="block text-xs mb-1" style={{ color: 'var(--text-muted)' }}>
                Note step (opzionali)
              </label>
              {readonly ? (
                <p className="text-sm whitespace-pre-wrap">{step.notes || '-'}</p>
              ) : (
                <textarea
                  value={step.notes || ''}
                  onChange={(e) => onUpdate({ notes: e.target.value })}
                  placeholder="Note per questo step..."
                  rows={2}
                  className="input text-sm w-full resize-none py-1.5"
                />
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}

// Session detail component
function SessionDetail({
  session,
  onClose,
  onDelete,
  onUpdate,
}: {
  session: HistorySession;
  onClose: () => void;
  onDelete: () => void;
  onUpdate: (updates: Partial<HistorySession>) => void;
}) {
  const [expandedSection, setExpandedSection] = useState<string | null>('steps');
  const [steps, setSteps] = useState<RecipeStep[]>(session.stepsProgress);
  const [notes, setNotes] = useState(session.notes || '');
  const [productionNotes, setProductionNotes] = useState(session.productionNotes || '');
  const [photos, setPhotos] = useState<string[]>(session.photos || []);
  const [isCompleted, setIsCompleted] = useState(session.isCompleted);

  const readonly = isCompleted;

  // Autosave when steps change
  useEffect(() => {
    const timer = setTimeout(() => {
      if (JSON.stringify(steps) !== JSON.stringify(session.stepsProgress)) {
        onUpdate({ stepsProgress: steps });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [steps]);

  // Autosave notes
  useEffect(() => {
    const timer = setTimeout(() => {
      if (notes !== session.notes) {
        onUpdate({ notes });
      }
    }, 500);
    return () => clearTimeout(timer);
  }, [notes]);

  // Handle photo upload
  const handlePhotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    for (const file of Array.from(files)) {
      if (photos.length >= MAX_PHOTOS) break;
      try {
        const compressed = await compressImage(file);
        const newPhotos = [...photos, compressed];
        setPhotos(newPhotos);
        onUpdate({ photos: newPhotos });
      } catch (error) {
        console.error('Failed to compress image:', error);
      }
    }
  };

  const removePhoto = (index: number) => {
    const newPhotos = photos.filter((_, i) => i !== index);
    setPhotos(newPhotos);
    onUpdate({ photos: newPhotos });
  };

  const markCompleted = () => {
    setIsCompleted(true);
    onUpdate({
      isCompleted: true,
      endTime: Date.now(),
      productionNotes,
    });
  };

  const updateStep = (index: number, updates: Partial<RecipeStep>) => {
    const next = [...steps];
    next[index] = { ...next[index], ...updates };
    setSteps(next);
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="modal-overlay"
      onClick={onClose}
    >
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ type: 'spring', damping: 25, stiffness: 300 }}
        className="modal-content overflow-y-auto max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-xl font-bold" style={{ color: 'var(--text)' }}>
                {session.recipeSnapshot.title}
              </h2>
              <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                {new Date(session.date).toLocaleDateString('it-IT', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </p>
            </div>
            <button
              onClick={onClose}
              className="p-2 rounded-full"
              style={{ background: 'var(--accent)' }}
            >
              <XMarkIcon className="w-5 h-5" />
            </button>
          </div>

          {/* Status Badge */}
          <div className="flex gap-2 mb-4">
            <span className={`badge ${isCompleted ? 'badge-success' : 'badge-warning'}`}>
              {isCompleted ? 'Completata' : 'In Corso'}
            </span>
            {session.prefermentPercentage && (
              <span className="badge badge-primary">Pref. {session.prefermentPercentage}%</span>
            )}
          </div>

          {/* Photos */}
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium" style={{ color: 'var(--text-muted)' }}>
                Foto ({photos.length}/{MAX_PHOTOS})
              </label>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {photos.map((photo, index) => (
                <div key={index} className="relative">
                  <img
                    src={photo}
                    alt={`Foto ${index + 1}`}
                    className="w-full h-24 object-cover rounded-lg"
                  />
                  {!readonly && (
                    <button
                      onClick={() => removePhoto(index)}
                      className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 rounded-full flex items-center justify-center text-white"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  )}
                </div>
              ))}
              {!readonly && photos.length < MAX_PHOTOS && (
                <label className="w-full h-24 flex items-center justify-center cursor-pointer border-2 border-dashed rounded-lg" style={{ borderColor: 'var(--border)' }}>
                  <CameraIcon className="w-6 h-6" style={{ color: 'var(--text-muted)' }} />
                  <input
                    type="file"
                    accept="image/*"
                    capture="environment"
                    onChange={handlePhotoUpload}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          </div>

          {/* Nutrition Snapshot */}
          {session.nutritionSnapshot && session.nutritionSnapshot.totalWeight > 0 && (
            <div className="card p-4 mb-4">
              <h4 className="font-medium mb-2">Nutrizione</h4>
              <div className="grid grid-cols-2 gap-2 text-sm">
                <div>
                  <span style={{ color: 'var(--text-muted)' }}>Peso Totale:</span>{' '}
                  <span className="font-medium">{formatNumber(session.nutritionSnapshot.totalWeight)}g</span>
                </div>
                {session.nutritionSnapshot.total?.kcal !== undefined && session.nutritionSnapshot.total.kcal > 0 && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Kcal Totali:</span>{' '}
                    <span className="font-medium">{formatNumber(session.nutritionSnapshot.total.kcal, 0)}</span>
                  </div>
                )}
                {session.nutritionSnapshot.per100g?.kcal !== undefined && session.nutritionSnapshot.per100g.kcal > 0 && (
                  <div>
                    <span style={{ color: 'var(--text-muted)' }}>Kcal/100g:</span>{' '}
                    <span className="font-medium">{formatNumber(session.nutritionSnapshot.per100g.kcal, 0)}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Ingredients snapshot */}
          <div className="mb-4">
            <button
              onClick={() => setExpandedSection(expandedSection === 'recipe' ? null : 'recipe')}
              className="collapse-trigger w-full"
            >
              <span className="font-medium">Ingredienti Usati ({session.finalIngredients.length})</span>
              {expandedSection === 'recipe' ? (
                <ChevronUpIcon className="w-5 h-5" />
              ) : (
                <ChevronDownIcon className="w-5 h-5" />
              )}
            </button>
            {expandedSection === 'recipe' && (
              <div className="card p-4 mt-2">
                <div className="space-y-2">
                  {session.finalIngredients.map((ing, i) => (
                    <div key={i} className="flex justify-between text-sm">
                      <span>{ing.ingredientName}</span>
                      <span className="font-medium" style={{ color: 'var(--text-muted)' }}>
                        {formatNumber(ing.quantity)} {ing.unit}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Preferment */}
          {session.prefermentSnapshot && (
            <div className="mb-4">
              <button
                onClick={() => setExpandedSection(expandedSection === 'preferment' ? null : 'preferment')}
                className="collapse-trigger w-full"
              >
                <span className="font-medium">Prefermento: {session.prefermentSnapshot.name}</span>
                {expandedSection === 'preferment' ? (
                  <ChevronUpIcon className="w-5 h-5" />
                ) : (
                  <ChevronDownIcon className="w-5 h-5" />
                )}
              </button>
              {expandedSection === 'preferment' && session.prefermentSnapshot.ingredients && (
                <div className="card p-4 mt-2">
                  <div className="space-y-2 text-sm">
                    {session.prefermentSnapshot.ingredients.map((ing, idx) => (
                      <div key={idx} className="flex justify-between">
                        <span style={{ color: 'var(--text-muted)' }}>{ing.ingredientName}</span>
                        <span className="font-medium">{formatNumber(ing.quantity)} {ing.unit}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Interactive Steps */}
          <div className="mb-4">
            <h4 className="font-medium mb-3">Progressi Step</h4>
            <div className="space-y-2">
              {steps.map((step, index) => (
                <InteractiveStepCard
                  key={step.id}
                  step={step}
                  isCompleted={isCompleted}
                  onUpdate={(updates) => updateStep(index, updates)}
                  readonly={readonly}
                  bookType={session.bookType}
                />
              ))}
            </div>
          </div>

          {/* Notes */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
              Note Sessione
            </label>
            {readonly ? (
              <p className="text-sm whitespace-pre-wrap card p-3">{notes || '-'}</p>
            ) : (
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Note per questa sessione..."
                rows={2}
                className="input w-full resize-none"
              />
            )}
          </div>

          {/* Production Notes */}
          <div className="mb-4">
            <label className="block text-sm font-medium mb-2" style={{ color: 'var(--text-muted)' }}>
              Risultati Produzione
            </label>
            {readonly ? (
              <p className="text-sm whitespace-pre-wrap card p-3">{productionNotes || '-'}</p>
            ) : (
              <textarea
                value={productionNotes}
                onChange={(e) => setProductionNotes(e.target.value)}
                placeholder="Come  andata? Risultati, osservazioni..."
                rows={3}
                className="input w-full resize-none"
              />
            )}
          </div>

          {/* Completion Button */}
          {!isCompleted && (
            <button
              onClick={markCompleted}
              className="btn btn-primary w-full mb-3"
            >
              <CheckIcon className="w-5 h-5" /> Segna come Completata
            </button>
          )}

          <button onClick={onDelete} className="btn btn-danger w-full">
            <TrashIcon className="w-5 h-5" /> Elimina Sessione
          </button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export function HistoryPage() {
  const { history, deleteHistorySession, updateHistorySession, activeBook } = useBakeryStore();
  const [selectedSession, setSelectedSession] = useState<HistorySession | null>(null);

  return (
    <div className="min-h-screen pt-14">
      <header className="page-header">
        <h1 className="text-2xl font-bold" style={{ color: 'var(--text)' }}>
          Storico
        </h1>
        <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
          Le tue sessioni di {activeBook === 'lievitati' ? 'panificazione' : 'cucina'}
        </p>
      </header>

      <div className="p-4">
        {history.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="empty-state"
          >
            <ClockIcon className="w-16 h-16 mb-4 opacity-50" />
            <p className="text-lg font-medium">Nessun storico</p>
            <p className="text-sm mt-2" style={{ color: 'var(--text-muted)' }}>
              Apri una ricetta e salva la sessione per iniziare
            </p>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {history
              .sort((a, b) => b.date - a.date)
              .map((session, index) => (
                <motion.button
                  key={session.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                  onClick={() => setSelectedSession(session)}
                  className="card p-4 w-full text-left"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold" style={{ color: 'var(--text)' }}>
                          {session.recipeSnapshot.title}
                        </h3>
                        <span
                          className={`text-xs px-2 py-0.5 rounded ${
                            session.isCompleted ? 'bg-green-100 text-green-700' : 'bg-yellow-100 text-yellow-700'
                          }`}
                        >
                          {session.isCompleted ? 'Completata' : 'In Corso'}
                        </span>
                      </div>
                      <p className="text-sm mt-1" style={{ color: 'var(--text-muted)' }}>
                        {new Date(session.date).toLocaleDateString('it-IT', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                      <div className="flex items-center gap-3 mt-1 text-xs" style={{ color: 'var(--text-muted)' }}>
                        <span>{session.stepsProgress.filter((s) => s.completed).length}/{session.stepsProgress.length} step</span>
                        {session.photos.length > 0 && (
                          <span className="flex items-center gap-1">
                            <CameraIcon className="w-3 h-3" />
                            {session.photos.length}
                          </span>
                        )}
                      </div>
                    </div>
                    <ChevronDownIcon className="w-5 h-5 rotate-[-90deg]" style={{ color: 'var(--text-muted)' }} />
                  </div>
                </motion.button>
              ))}
          </div>
        )}
      </div>

      <AnimatePresence>
        {selectedSession && (
          <SessionDetail
            session={selectedSession}
            onClose={() => setSelectedSession(null)}
            onDelete={() => {
              deleteHistorySession(selectedSession.id);
              setSelectedSession(null);
            }}
            onUpdate={(updates) => {
              updateHistorySession(selectedSession.id, updates);
              setSelectedSession({ ...selectedSession, ...updates, updatedAt: Date.now() });
            }}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
