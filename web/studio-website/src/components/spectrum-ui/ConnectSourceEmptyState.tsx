import React, { useEffect, useRef, useState, type ReactNode } from 'react';
import { motion } from 'motion/react';
import { Check, Link2, Loader2, Plus } from 'lucide-react';

export interface ConnectSourceOption {
  id: string;
  title: string;
  subtitle: string;
  icon: ReactNode;
}

interface ConnectSourceEmptyStateProps {
  hubIcon: ReactNode;
  eyebrow: string;
  heading: string;
  description: string;
  sources: ConnectSourceOption[];
  connectedIds?: string[];
  compact?: boolean;
  onConnectSource: (sourceId: string) => void;
}

export function ConnectSourceEmptyState({
  hubIcon,
  eyebrow,
  heading,
  description,
  sources,
  connectedIds = [],
  compact = false,
  onConnectSource,
}: ConnectSourceEmptyStateProps) {
  const [connectingId, setConnectingId] = useState<string | null>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const handleSelect = (sourceId: string) => {
    if (connectingId) return;
    if (connectedIds.includes(sourceId)) return;
    setConnectingId(sourceId);
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reduceMotion) {
      setConnectingId(null);
      onConnectSource(sourceId);
      return;
    }
    timerRef.current = window.setTimeout(() => {
      setConnectingId(null);
      onConnectSource(sourceId);
    }, 180);
  };

  const hasConnected = connectedIds.length > 0;

  return (
    <div className={`connect-source-empty${compact ? ' connect-source-empty--compact' : ''}`}>
      {compact ? (
        <div className="planner-panel-head connect-source-empty__compact-head">
          <div>
            <h4>{heading}</h4>
            <p>{description}</p>
          </div>
          <span className="connect-source-status-pill">
            <span className="planner-cat-tab__dot is-live" aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>
        </div>
      ) : (
        <div className="connect-source-empty__header">
          <div className="connect-source-empty__bridge" aria-hidden="true">
            <span className="connect-source-empty__node connect-source-empty__node--source">
              {hubIcon}
            </span>
            <span className="connect-source-empty__rail">
              <span className="connect-source-empty__pulse" />
            </span>
            <span className="connect-source-empty__node connect-source-empty__node--plan">
              <Link2 size={15} />
            </span>
          </div>

          <span className="connect-source-empty__eyebrow">{eyebrow}</span>
          <h4 className="connect-source-empty__heading">{heading}</h4>
          <p className="connect-source-empty__desc">{description}</p>
        </div>
      )}

      <div className="connect-source-empty__grid" role="radiogroup" aria-label={heading}>
        {sources.map((src, idx) => {
          const isConnecting = connectingId === src.id;
          const isConnected = connectedIds.includes(src.id);
          return (
            <motion.button
              key={src.id}
              type="button"
              role="radio"
              aria-checked={isConnected}
              disabled={connectingId !== null && !isConnecting}
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{
                type: 'spring',
                stiffness: 420,
                damping: 30,
                delay: Math.min(idx * 0.03, 0.14),
              }}
              className={`connect-source-tile${isConnecting ? ' is-connecting' : ''}${
                isConnected ? ' is-connected' : ''
              }`}
              onClick={() => handleSelect(src.id)}
            >
              <span className="connect-source-tile__icon" aria-hidden="true">
                {src.icon}
              </span>
              <span className="connect-source-tile__copy">
                <strong>{src.title}</strong>
                <span>{src.subtitle}</span>
              </span>
              <span className="connect-source-tile__action" aria-hidden="true">
                {isConnecting ? (
                  <>
                    <Loader2 size={12} className="toast-spin" />
                    <span>Adding</span>
                  </>
                ) : isConnected ? (
                  <>
                    <Check size={12} strokeWidth={2.6} />
                    <span>Added</span>
                  </>
                ) : (
                  <>
                    <Plus size={12} />
                    <span>{hasConnected ? 'Switch' : 'Add'}</span>
                  </>
                )}
              </span>
            </motion.button>
          );
        })}
      </div>

      {!compact && (
        <p className="connect-source-empty__footnote">
          <Check size={12} aria-hidden="true" />
          <span>
            Tap any look above to connect it to <strong>Your Consultation Plan</strong> instantly.
          </span>
        </p>
      )}
    </div>
  );
}
