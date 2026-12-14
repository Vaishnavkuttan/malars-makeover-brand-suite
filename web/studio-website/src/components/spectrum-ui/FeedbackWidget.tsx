import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, MessageSquareHeart, Send, X } from 'lucide-react';
import { WHATSAPP_NUMBER } from '../../data/studioData';
import { useToastStack } from './ToastStack';

interface MoodOption {
  id: string;
  emoji: string;
  label: string;
}

const MOODS: MoodOption[] = [
  { id: 'loved', emoji: '😍', label: 'Loved it' },
  { id: 'good', emoji: '😊', label: 'Helpful' },
  { id: 'okay', emoji: '🙂', label: 'Okay' },
  { id: 'improve', emoji: '🤔', label: 'Could improve' },
];

export function FeedbackWidget() {
  const [open, setOpen] = useState(false);
  const [selectedMood, setSelectedMood] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shouldFocusDialogRef = useRef(false);
  const shouldRestoreFocusRef = useRef(false);
  const { pushToast } = useToastStack();

  const handleTriggerRef = useCallback((node: HTMLButtonElement | null) => {
    if (node && shouldRestoreFocusRef.current) {
      shouldRestoreFocusRef.current = false;
      node.focus({ preventScroll: true });
    }
  }, []);

  const handleCloseBtnRef = useCallback((node: HTMLButtonElement | null) => {
    if (node && shouldFocusDialogRef.current) {
      shouldFocusDialogRef.current = false;
      node.focus({ preventScroll: true });
    }
  }, []);

  const openFeedback = () => {
    shouldFocusDialogRef.current = true;
    setOpen(true);
  };

  const closeFeedback = useCallback((restoreFocus: boolean) => {
    shouldRestoreFocusRef.current = restoreFocus;
    setOpen(false);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeFeedback(true);
    };
    const onPointerDown = (e: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(e.target as Node)) {
        closeFeedback(false);
      }
    };
    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('pointerdown', onPointerDown);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      document.removeEventListener('pointerdown', onPointerDown);
    };
  }, [open, closeFeedback]);

  const activeMoodObj = MOODS.find((m) => m.id === selectedMood);

  const whatsappFeedbackHref = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
    [
      "Website Feedback · Malar's Makeover Studio",
      activeMoodObj ? `Rating: ${activeMoodObj.emoji} ${activeMoodObj.label}` : null,
      note.trim() ? `Note: ${note.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n')
  )}`;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedMood && !note.trim()) return;
    setSubmitted(true);
    pushToast({
      status: 'success',
      title: 'Thank you for your feedback!',
      description: 'You can also share it directly with Malarvizhi on WhatsApp.',
    });
  };

  const handleReset = () => {
    setSelectedMood(null);
    setNote('');
    setSubmitted(false);
  };

  return (
    <div ref={rootRef} className="feedback-widget-shell">
      <AnimatePresence mode="wait">
        {!open ? (
          <motion.button
            ref={handleTriggerRef}
            key="feedback-pill"
            type="button"
            className="feedback-trigger-pill"
            onClick={openFeedback}
            initial={{ opacity: 0, scale: 0.9, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 8, transition: { duration: 0.12 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 30 }}
            aria-label="Share website feedback"
            aria-haspopup="dialog"
            aria-expanded={open}
          >
            <MessageSquareHeart size={15} aria-hidden="true" />
            <span className="feedback-trigger-pill__text">Feedback</span>
          </motion.button>
        ) : (
          <motion.div
            key="feedback-card"
            className="feedback-card"
            role="dialog"
            aria-label="Share studio website feedback"
            initial={{ opacity: 0, scale: 0.92, y: 16 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.94, y: 12, transition: { duration: 0.14 } }}
            transition={{ type: 'spring', stiffness: 420, damping: 30, mass: 0.85 }}
          >
            <div className="feedback-card__head">
              <div>
                <span className="feedback-card__kicker">Quick Feedback</span>
                <h3 className="feedback-card__title">How was your experience?</h3>
              </div>
              <button
                ref={handleCloseBtnRef}
                type="button"
                className="feedback-card__close"
                aria-label="Close feedback card"
                onClick={() => closeFeedback(true)}
              >
                <X size={15} aria-hidden="true" />
              </button>
            </div>

            <AnimatePresence mode="wait">
              {submitted ? (
                <motion.div
                  key="feedback-thanks"
                  className="feedback-card__thanks"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -8 }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                >
                  <span className="feedback-card__check-circle" aria-hidden="true">
                    <Check size={20} strokeWidth={2.5} />
                  </span>
                  <strong>Feedback recorded — thank you!</strong>
                  <p>
                    Want Malarvizhi to read your note right away? Send it directly on WhatsApp.
                  </p>
                  <div className="feedback-card__thanks-actions">
                    <a
                      className="feedback-card__wa-btn"
                      href={whatsappFeedbackHref}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <Send size={14} aria-hidden="true" />
                      <span>Send on WhatsApp</span>
                    </a>
                    <button
                      type="button"
                      className="feedback-card__again-btn"
                      onClick={handleReset}
                    >
                      Write another
                    </button>
                  </div>
                </motion.div>
              ) : (
                <motion.form
                  key="feedback-form"
                  className="feedback-card__form"
                  onSubmit={handleSubmit}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0, transition: { duration: 0.12 } }}
                >
                  <div className="feedback-moods" role="radiogroup" aria-label="Experience rating">
                    {MOODS.map((mood) => {
                      const active = selectedMood === mood.id;
                      return (
                        <button
                          key={mood.id}
                          type="button"
                          role="radio"
                          aria-checked={active}
                          className={`feedback-mood-btn${active ? ' is-active' : ''}`}
                          onClick={() => setSelectedMood(mood.id)}
                        >
                          <span className="feedback-mood-btn__emoji" aria-hidden="true">
                            {mood.emoji}
                          </span>
                          <span className="feedback-mood-btn__label">{mood.label}</span>
                        </button>
                      );
                    })}
                  </div>

                  <AnimatePresence initial={false}>
                    {selectedMood && (
                      <motion.div
                        className="feedback-card__expand"
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ type: 'spring', stiffness: 360, damping: 30 }}
                      >
                        <textarea
                          className="feedback-card__textarea"
                          rows={3}
                          maxLength={300}
                          placeholder="Share a quick thought about our booking planner, lookbook, or packages (optional)…"
                          value={note}
                          onChange={(e) => setNote(e.target.value)}
                          aria-label="Feedback message"
                        />
                        <div className="feedback-card__footer">
                          <span className="feedback-card__hint">Private · Never stored</span>
                          <button type="submit" className="feedback-card__submit">
                            <Send size={13} aria-hidden="true" />
                            <span>Send Feedback</span>
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.form>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
