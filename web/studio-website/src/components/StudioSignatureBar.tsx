import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { ArrowUpRight, Check, Share2 } from 'lucide-react';
import igArtistAvatar from '../assets/ig-artist-avatar.png';
import { INSTAGRAM_URL } from '../data/studioData';
import { useToastStack } from './spectrum-ui/ToastStack';
import './StudioSignatureBar.css';

const CREDENTIALS = [
  'Certified Pro Artist',
  'HD & Glass Bridal Finish',
  'Open to Travel',
] as const;

async function copyTextToClipboard(text: string): Promise<boolean> {
  if (typeof navigator !== 'undefined' && navigator.clipboard?.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch {
      // Fall through to execCommand fallback
    }
  }

  if (typeof document === 'undefined') return false;

  try {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.setAttribute('readonly', '');
    textarea.style.position = 'fixed';
    textarea.style.opacity = '0';
    textarea.style.pointerEvents = 'none';
    document.body.appendChild(textarea);
    textarea.select();
    const ok = document.execCommand('copy');
    document.body.removeChild(textarea);
    return ok;
  } catch {
    return false;
  }
}

export function StudioSignatureBar() {
  const { pushToast } = useToastStack();
  const [copied, setCopied] = useState(false);
  const copyTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (copyTimerRef.current !== null) {
        window.clearTimeout(copyTimerRef.current);
      }
    };
  }, []);

  const markCopied = useCallback(() => {
    if (copyTimerRef.current !== null) {
      window.clearTimeout(copyTimerRef.current);
    }
    setCopied(true);
    copyTimerRef.current = window.setTimeout(() => {
      setCopied(false);
      copyTimerRef.current = null;
    }, 2200);
  }, []);

  const handleShare = useCallback(async () => {
    const isCoarsePointer =
      typeof window !== 'undefined' &&
      Boolean(window.matchMedia?.('(pointer: coarse)').matches);

    if (
      isCoarsePointer &&
      typeof navigator !== 'undefined' &&
      typeof navigator.share === 'function'
    ) {
      try {
        await navigator.share({
          title: "Malar's Makeover Studio · Bridal Atelier",
          text: 'Follow @malarsmakeover for HD & Glass Bridal Finish artistry in Guduvanchery, Chennai.',
          url: INSTAGRAM_URL,
        });
        return;
      } catch (err) {
        if (err instanceof DOMException && err.name === 'AbortError') {
          return;
        }
        // Fallback to clipboard copy if native share fails
      }
    }

    const ok = await copyTextToClipboard(INSTAGRAM_URL);
    if (ok) {
      markCopied();
      pushToast({
        status: 'success',
        title: 'Link copied',
        description: '@malarsmakeover Instagram profile link is ready to share.',
      });
    } else {
      pushToast({
        status: 'info',
        title: 'Share @malarsmakeover',
        description: INSTAGRAM_URL,
      });
    }
  }, [markCopied, pushToast]);

  return (
    <section
      className="studio-sig-wrap content-shell"
      aria-label="Studio Instagram signature"
    >
      <div className="studio-sig-card">
        <div className="studio-sig-top">
          <div className="studio-sig-identity">
            <div className="studio-sig-avatar-ring">
              <img
                className="studio-sig-avatar"
                src={igArtistAvatar}
                alt="Malar MakeOver Artist portrait"
                width={56}
                height={56}
                loading="lazy"
                decoding="async"
              />
            </div>

            <div className="studio-sig-meta">
              <span className="studio-sig-badge">BRIDAL ATELIER</span>
              <h2 className="studio-sig-title" translate="no">
                Malar MakeOver Artist
              </h2>
              <p className="studio-sig-subtitle">
                <span translate="no">@malarsmakeover</span> · Guduvanchery, Chennai
              </p>
            </div>
          </div>

          <div className="studio-sig-actions">
            <div className="studio-sig-follow-shell">
              <a
                className="studio-sig-follow"
                href={INSTAGRAM_URL}
                target="_blank"
                rel="noopener noreferrer"
              >
                <span>
                  Follow <span translate="no">@malarsmakeover</span>
                </span>
                <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
              </a>
            </div>

            <div className="studio-sig-share-wrap">
              <AnimatePresence>
                {copied && (
                  <motion.span
                    role="status"
                    aria-live="polite"
                    className="studio-sig-tooltip"
                    initial={{ opacity: 0, y: 6, scale: 0.92 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 4, scale: 0.94 }}
                    transition={{ duration: 0.18, ease: 'easeOut' }}
                  >
                    Link copied
                  </motion.span>
                )}
              </AnimatePresence>

              <button
                type="button"
                className={`studio-sig-share${copied ? ' is-copied' : ''}`}
                onClick={handleShare}
                aria-label={
                  copied
                    ? 'Instagram profile link copied'
                    : 'Share @malarsmakeover Instagram profile'
                }
                title={copied ? 'Link copied' : 'Share Instagram profile'}
              >
                {copied ? (
                  <Check size={16} strokeWidth={2.2} aria-hidden="true" />
                ) : (
                  <Share2 size={16} strokeWidth={2} aria-hidden="true" />
                )}
              </button>
            </div>
          </div>
        </div>

        <ul className="studio-sig-credentials" aria-label="Studio credentials">
          {CREDENTIALS.map((item) => (
            <li key={item} className="studio-sig-credential">
              <span className="studio-sig-sparkle" aria-hidden="true">
                ✦
              </span>
              <span>{item}</span>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
