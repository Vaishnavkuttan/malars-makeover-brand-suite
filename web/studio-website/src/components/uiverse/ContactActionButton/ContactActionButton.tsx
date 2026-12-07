/*
 * From Uiverse.io by Li-Deheng - https://uiverse.io/Li-Deheng/dangerous-bulldog-28
 * MIT License, Copyright (c) Li-Deheng, Li-Deheng (李德恒)
 */

import React from 'react';
import './ContactActionButton.css';

export interface ContactActionButtonProps {
  href: string;
  label: string;
  hoverTitle: string;
  hoverSubtitle: string;
  icon: React.ReactNode;
  badge?: React.ReactNode;
  variant?: 'primary' | 'secondary';
  external?: boolean;
  disabled?: boolean;
  disabledHint?: string;
  className?: string;
}

export const ContactActionButton: React.FC<ContactActionButtonProps> = ({
  href,
  label,
  hoverTitle,
  hoverSubtitle,
  icon,
  badge,
  variant = 'secondary',
  external = false,
  disabled = false,
  disabledHint,
  className = '',
}) => {
  const pillClasses = `uiverse-contact-pill uiverse-contact-pill--${variant}${
    disabled ? ' uiverse-contact-pill--disabled' : ''
  }${className ? ` ${className}` : ''}`;

  if (disabled) {
    return (
      <button
        type="button"
        disabled
        title={disabledHint}
        aria-disabled="true"
        className={pillClasses}
      >
        <div className="uiverse-contact-pill__avatar-wrap" aria-hidden="true">
          <div className="uiverse-contact-pill__avatar">{icon}</div>
        </div>
        <div className="uiverse-contact-pill__notice">
          <div className="uiverse-contact-pill__resting">
            <span>{label}</span>
            {badge !== undefined && badge !== null && (
              <span className="uiverse-contact-pill__badge" aria-hidden="true">
                {badge}
              </span>
            )}
          </div>
        </div>
      </button>
    );
  }

  return (
    <a
      href={href}
      target={external ? '_blank' : undefined}
      rel={external ? 'noreferrer' : undefined}
      className={pillClasses}
    >
      <div className="uiverse-contact-pill__avatar-wrap" aria-hidden="true">
        <div className="uiverse-contact-pill__status" />
        <div className="uiverse-contact-pill__avatar">{icon}</div>
      </div>

      <div className="uiverse-contact-pill__notice">
        <div className="uiverse-contact-pill__hover-title">{hoverTitle}</div>
        <div className="uiverse-contact-pill__resting">
          <span>{label}</span>
          {badge !== undefined && badge !== null && (
            <span className="uiverse-contact-pill__badge" aria-hidden="true">
              {badge}
            </span>
          )}
        </div>
        <div className="uiverse-contact-pill__hover-sub">{hoverSubtitle}</div>
      </div>
    </a>
  );
};

export default ContactActionButton;
