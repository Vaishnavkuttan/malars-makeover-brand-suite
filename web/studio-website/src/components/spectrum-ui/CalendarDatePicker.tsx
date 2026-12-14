import React, { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, X } from 'lucide-react';

interface CalendarDatePickerProps {
  id: string;
  value: string; // YYYY-MM-DD or ''
  minDateIso: string; // YYYY-MM-DD (IST today)
  onChange: (nextIso: string) => void;
  ariaLabel?: string;
}

const WEEKDAYS = ['Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa', 'Su'];
const MONTHS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

function parseIso(iso: string): { year: number; month: number; day: number } | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso);
  if (!m) return null;
  return { year: Number(m[1]), month: Number(m[2]) - 1, day: Number(m[3]) };
}

function toIso(year: number, month: number, day: number): string {
  const mm = String(month + 1).padStart(2, '0');
  const dd = String(day).padStart(2, '0');
  return `${year}-${mm}-${dd}`;
}

function daysBetweenIso(fromIso: string, toDateIso: string): number {
  const a = parseIso(fromIso);
  const b = parseIso(toDateIso);
  if (!a || !b) return 999;
  const utcA = Date.UTC(a.year, a.month, a.day);
  const utcB = Date.UTC(b.year, b.month, b.day);
  return Math.round((utcB - utcA) / 86_400_000);
}

function formatDisplayDate(iso: string): string {
  const p = parseIso(iso);
  if (!p) return '';
  return `${String(p.day).padStart(2, '0')} ${MONTHS[p.month].slice(0, 3)} ${p.year}`;
}

export function CalendarDatePicker({
  id,
  value,
  minDateIso,
  onChange,
  ariaLabel = 'Choose event date',
}: CalendarDatePickerProps) {
  const minParsed = useMemo(
    () => parseIso(minDateIso) ?? { year: 2026, month: 0, day: 1 },
    [minDateIso]
  );
  const initialParsed = parseIso(value) ?? minParsed;

  const [open, setOpen] = useState(false);
  const [viewYear, setViewYear] = useState(initialParsed.year);
  const [viewMonth, setViewMonth] = useState(initialParsed.month);
  const rootRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const parsed = parseIso(value);
    if (parsed) {
      setViewYear(parsed.year);
      setViewMonth(parsed.month);
    }
  }, [value]);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  const yearOptions = useMemo(() => {
    const start = minParsed.year;
    return Array.from({ length: 6 }, (_, i) => start + i);
  }, [minParsed.year]);

  const calendarCells = useMemo(() => {
    const firstDayOfMonth = new Date(Date.UTC(viewYear, viewMonth, 1));
    const daysInMonth = new Date(Date.UTC(viewYear, viewMonth + 1, 0)).getUTCDate();
    // Monday = 0 ... Sunday = 6
    const startOffset = (firstDayOfMonth.getUTCDay() + 6) % 7;

    const cells: Array<{
      iso: string;
      day: number;
      outside: boolean;
      disabled: boolean;
      withinLockWindow: boolean;
    }> = [];

    // Leading days from previous month
    const prevMonthDays = new Date(Date.UTC(viewYear, viewMonth, 0)).getUTCDate();
    for (let i = startOffset - 1; i >= 0; i--) {
      const d = prevMonthDays - i;
      const pm = viewMonth === 0 ? 11 : viewMonth - 1;
      const py = viewMonth === 0 ? viewYear - 1 : viewYear;
      const iso = toIso(py, pm, d);
      const diff = daysBetweenIso(minDateIso, iso);
      cells.push({
        iso,
        day: d,
        outside: true,
        disabled: diff < 0,
        withinLockWindow: diff >= 0 && diff < 7,
      });
    }

    // Current month days
    for (let d = 1; d <= daysInMonth; d++) {
      const iso = toIso(viewYear, viewMonth, d);
      const diff = daysBetweenIso(minDateIso, iso);
      cells.push({
        iso,
        day: d,
        outside: false,
        disabled: diff < 0,
        withinLockWindow: diff >= 0 && diff < 7,
      });
    }

    // Trailing days to complete 6 rows (42 cells) or 5 rows (35 cells)
    const targetLen = cells.length <= 35 ? 35 : 42;
    let nextDay = 1;
    while (cells.length < targetLen) {
      const nm = viewMonth === 11 ? 0 : viewMonth + 1;
      const ny = viewMonth === 11 ? viewYear + 1 : viewYear;
      const iso = toIso(ny, nm, nextDay);
      const diff = daysBetweenIso(minDateIso, iso);
      cells.push({
        iso,
        day: nextDay,
        outside: true,
        disabled: diff < 0,
        withinLockWindow: diff >= 0 && diff < 7,
      });
      nextDay += 1;
    }

    return cells;
  }, [viewYear, viewMonth, minDateIso]);

  const canGoPrev =
    viewYear > minParsed.year || (viewYear === minParsed.year && viewMonth > minParsed.month);
  const canGoNext = viewYear < yearOptions[yearOptions.length - 1] || viewMonth < 11;

  const stepMonth = (delta: number) => {
    let m = viewMonth + delta;
    let y = viewYear;
    if (m < 0) {
      m = 11;
      y -= 1;
    } else if (m > 11) {
      m = 0;
      y += 1;
    }
    if (y < minParsed.year || (y === minParsed.year && m < minParsed.month)) return;
    if (y > yearOptions[yearOptions.length - 1]) return;
    setViewYear(y);
    setViewMonth(m);
  };

  return (
    <div ref={rootRef} className="studio-datepicker">
      <button
        id={id}
        type="button"
        className={`studio-datepicker__trigger${open ? ' is-open' : ''}${
          value ? ' has-value' : ''
        }`}
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={ariaLabel}
        onClick={() => setOpen((v) => !v)}
      >
        <CalendarIcon size={15} className="studio-datepicker__cal-icon" aria-hidden="true" />
        <span className="studio-datepicker__value">
          {value ? formatDisplayDate(value) : 'Pick event date'}
        </span>
        {value && (
          <span
            role="button"
            tabIndex={0}
            className="studio-datepicker__clear"
            aria-label="Clear selected date"
            onClick={(e) => {
              e.stopPropagation();
              onChange('');
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                e.stopPropagation();
                onChange('');
              }
            }}
          >
            <X size={13} aria-hidden="true" />
          </span>
        )}
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="studio-datepicker__popover"
            role="dialog"
            aria-label="Event date calendar"
            initial={{ opacity: 0, y: 8, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 6, scale: 0.97 }}
            transition={{ type: 'spring', stiffness: 460, damping: 32, mass: 0.8 }}
          >
            <div className="studio-datepicker__header">
              <button
                type="button"
                className="studio-datepicker__nav"
                aria-label="Previous month"
                disabled={!canGoPrev}
                onClick={() => stepMonth(-1)}
              >
                <ChevronLeft size={16} aria-hidden="true" />
              </button>

              <div className="studio-datepicker__selects">
                <select
                  aria-label="Select month"
                  className="studio-datepicker__select"
                  value={viewMonth}
                  onChange={(e) => setViewMonth(Number(e.target.value))}
                >
                  {MONTHS.map((label, idx) => (
                    <option
                      key={label}
                      value={idx}
                      disabled={viewYear === minParsed.year && idx < minParsed.month}
                    >
                      {label}
                    </option>
                  ))}
                </select>
                <select
                  aria-label="Select year"
                  className="studio-datepicker__select"
                  value={viewYear}
                  onChange={(e) => {
                    const nextY = Number(e.target.value);
                    setViewYear(nextY);
                    if (nextY === minParsed.year && viewMonth < minParsed.month) {
                      setViewMonth(minParsed.month);
                    }
                  }}
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={y}>
                      {y}
                    </option>
                  ))}
                </select>
              </div>

              <button
                type="button"
                className="studio-datepicker__nav"
                aria-label="Next month"
                disabled={!canGoNext}
                onClick={() => stepMonth(1)}
              >
                <ChevronRight size={16} aria-hidden="true" />
              </button>
            </div>

            <div className="studio-datepicker__weekdays" aria-hidden="true">
              {WEEKDAYS.map((wd) => (
                <span key={wd}>{wd}</span>
              ))}
            </div>

            <div className="studio-datepicker__grid" role="grid">
              {calendarCells.map((cell) => {
                const isSelected = value === cell.iso;
                const isToday = minDateIso === cell.iso;
                return (
                  <button
                    key={cell.iso}
                    type="button"
                    disabled={cell.disabled}
                    aria-pressed={isSelected}
                    aria-label={`${formatDisplayDate(cell.iso)}${
                      cell.withinLockWindow ? ' (fewer than 7 days: non-cancellable)' : ''
                    }`}
                    title={
                      cell.withinLockWindow
                        ? 'Fewer than 7 days away (non-cancellable in IST)'
                        : formatDisplayDate(cell.iso)
                    }
                    className={`studio-datepicker__day${cell.outside ? ' is-outside' : ''}${
                      isSelected ? ' is-selected' : ''
                    }${isToday ? ' is-today' : ''}${
                      cell.withinLockWindow && !cell.disabled ? ' is-lock-window' : ''
                    }`}
                    onClick={() => {
                      onChange(cell.iso);
                      setOpen(false);
                    }}
                  >
                    <span>{cell.day}</span>
                    {cell.withinLockWindow && !cell.disabled && (
                      <span className="studio-datepicker__lock-dot" aria-hidden="true" />
                    )}
                  </button>
                );
              })}
            </div>

            <div className="studio-datepicker__footer">
              <span className="studio-datepicker__legend">
                <span className="studio-datepicker__lock-dot" aria-hidden="true" />
                <span>Fewer than 7 days (non-cancellable, IST)</span>
              </span>
              <button
                type="button"
                className="studio-datepicker__today-btn"
                onClick={() => {
                  setViewYear(minParsed.year);
                  setViewMonth(minParsed.month);
                  onChange(minDateIso);
                  setOpen(false);
                }}
              >
                Today (IST)
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
