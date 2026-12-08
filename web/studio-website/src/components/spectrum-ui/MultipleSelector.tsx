import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, ChevronDown, X } from 'lucide-react';

export interface MultiSelectOption {
  value: string;
  label: string;
}

interface MultipleSelectorProps {
  options: MultiSelectOption[];
  selectedValues: string[];
  minSelected?: number;
  placeholder?: string;
  ariaLabel: string;
  onToggleValue: (value: string) => void;
}

export function MultipleSelector({
  options,
  selectedValues,
  minSelected = 1,
  placeholder = 'Add ceremony…',
  ariaLabel,
  onToggleValue,
}: MultipleSelectorProps) {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const rootRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
        setQuery('');
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setOpen(false);
        setQuery('');
      }
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const selectedOptions = useMemo(
    () => options.filter((opt) => selectedValues.includes(opt.value)),
    [options, selectedValues]
  );

  const filteredOptions = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((opt) => opt.label.toLowerCase().includes(q));
  }, [options, query]);

  const allSelected = selectedValues.length >= options.length;

  return (
    <div ref={rootRef} className="multi-selector" aria-label={ariaLabel}>
      <div
        className={`multi-selector__control${open ? ' is-open' : ''}`}
        onClick={() => {
          setOpen(true);
          inputRef.current?.focus();
        }}
      >
        <div className="multi-selector__chips" role="group" aria-label={ariaLabel}>
          <AnimatePresence initial={false} mode="popLayout">
            {selectedOptions.map((opt) => {
              const isLocked = selectedValues.length <= minSelected;
              return (
                <motion.span
                  key={opt.value}
                  layout
                  initial={{ opacity: 0, scale: 0.85 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.82, transition: { duration: 0.14 } }}
                  transition={{ type: 'spring', stiffness: 460, damping: 30 }}
                  className="multi-selector__chip"
                >
                  <span>{opt.label}</span>
                  {!isLocked && (
                    <button
                      type="button"
                      className="multi-selector__chip-remove"
                      aria-label={`Remove ${opt.label}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onToggleValue(opt.value);
                      }}
                    >
                      <X size={11} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  )}
                </motion.span>
              );
            })}
          </AnimatePresence>

          {(!allSelected || query.length > 0) && (
            <input
              ref={inputRef}
              type="text"
              className="multi-selector__input"
              value={query}
              placeholder={placeholder}
              aria-label={`${ariaLabel} search`}
              aria-expanded={open}
              onFocus={() => setOpen(true)}
              onChange={(e) => {
                setQuery(e.target.value);
                setOpen(true);
              }}
            />
          )}
        </div>

        <button
          type="button"
          className={`multi-selector__chevron${open ? ' is-open' : ''}`}
          aria-label={open ? 'Close ceremony selector' : 'Open ceremony selector'}
          aria-expanded={open}
          onClick={(e) => {
            e.stopPropagation();
            setOpen((v) => !v);
          }}
        >
          <ChevronDown size={15} aria-hidden="true" />
        </button>
      </div>

      <AnimatePresence>
        {open && (
          <motion.div
            className="multi-selector__dropdown"
            role="listbox"
            aria-multiselectable="true"
            aria-label={ariaLabel}
            initial={{ opacity: 0, y: 6, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 4, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.78 }}
          >
            {filteredOptions.length === 0 ? (
              <div className="multi-selector__empty">No matching ceremonies</div>
            ) : (
              filteredOptions.map((opt) => {
                const isSelected = selectedValues.includes(opt.value);
                const isLocked = isSelected && selectedValues.length <= minSelected;
                return (
                  <button
                    key={opt.value}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    disabled={isLocked}
                    className={`multi-selector__option${isSelected ? ' is-selected' : ''}`}
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleValue(opt.value);
                      setQuery('');
                    }}
                  >
                    <span className="multi-selector__option-check" aria-hidden="true">
                      {isSelected && <Check size={13} strokeWidth={2.6} />}
                    </span>
                    <span className="multi-selector__option-label">{opt.label}</span>
                    {isLocked && <span className="multi-selector__option-hint">Min 1</span>}
                  </button>
                );
              })
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
