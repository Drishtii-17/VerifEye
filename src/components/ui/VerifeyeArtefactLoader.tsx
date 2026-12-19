// src/components/ui/VerifeyeArtefactLoader.tsx
import React, { useEffect } from 'react';
import './VerifeyeArtefactLoader.css';

export type VerifeyeLoaderState = 'loading' | 'verified' | 'threat';
export type VerifeyeLoaderSize = 'standard' | 'compact' | 'inline';

export interface VerifeyeArtefactLoaderProps {
  state?: VerifeyeLoaderState;
  size?: VerifeyeLoaderSize;
  fullPage?: boolean;
  isExiting?: boolean;
  primaryText?: string;
  secondaryText?: string;
  showText?: boolean;
  className?: string;
  onComplete?: () => void;
  autoCompleteDelay?: number;
}

export const VerifeyeArtefactLoader: React.FC<VerifeyeArtefactLoaderProps> = ({
  state = 'loading',
  size = 'standard',
  fullPage = false,
  isExiting = false,
  primaryText,
  secondaryText,
  showText = true,
  className = '',
  onComplete,
  autoCompleteDelay = 1600,
}) => {
  // Resolve default semantic copy according to approved specification
  const resolvedPrimaryText =
    primaryText !== undefined
      ? primaryText
      : state === 'verified'
      ? 'Account Verified'
      : state === 'threat'
      ? 'Threat Detected'
      : 'Investigating the Unknown';

  const resolvedSecondaryText =
    secondaryText !== undefined
      ? secondaryText
      : state === 'verified'
      ? 'Account verified successfully'
      : state === 'threat'
      ? 'Authoritative scan detected security risks'
      : 'Analyzing available security signals';

  // Automatically trigger completion transition if a callback is provided
  useEffect(() => {
    if ((state === 'verified' || state === 'threat') && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, autoCompleteDelay);
      return () => clearTimeout(timer);
    }
  }, [state, onComplete, autoCompleteDelay]);

  const renderSvgStage = () => (
    <div className="verifeye-stage w-full h-full" data-state={state}>
      <svg className="artefact-svg" viewBox="0 0 120 120" aria-hidden="true">
        {/* Precision Alignment Grid */}
        <circle className="grid-boundary" cx="60" cy="60" r="52" />
        <line className="grid-crosshair" x1="60" y1="4" x2="60" y2="116" />
        <line className="grid-crosshair" x1="4" y1="60" x2="116" y2="60" />

        {/* Fragmented Outer Monolith */}
        <polygon className="fragment frag-top" points="60,22 86,48 60,48 42,30" />
        <polygon className="fragment frag-right" points="86,48 86,74 66,94 66,66" />
        <polygon className="fragment frag-bottom" points="60,98 34,72 60,72 78,90" />
        <polygon className="fragment frag-left" points="34,72 34,46 54,26 54,54" />

        {/* Hidden Internal Core */}
        <polygon className="inner-core" points="60,40 72,52 72,68 60,80 48,68 48,52" />

        {/* Analytical Laser Plane */}
        <rect className="laser-plane" x="12" y="59.25" width="96" height="1.5" rx="0.75" />

        {/* Center Node */}
        <circle className="core-node" cx="60" cy="60" r="2.5" />
      </svg>
    </div>
  );

  const renderMeta = () => (
    showText && (
      <div className="verifeye-meta">
        <div className="verifeye-primary-text">
          <span className="active-dot" />
          <span>{resolvedPrimaryText}</span>
        </div>
        {resolvedSecondaryText && (
          <div className="verifeye-secondary-text">{resolvedSecondaryText}</div>
        )}
      </div>
    )
  );

  if (fullPage) {
    return (
      <div
        className={`verifeye-fullpage-loader ${isExiting ? 'verifeye-fullpage-exit' : ''} ${className}`}
        role="status"
        aria-live="polite"
        aria-busy={state === 'loading'}
      >
        {/* Ambient Atmospheric Backdrop */}
        <div className="verifeye-fullpage-glow" aria-hidden="true" />
        <div className="verifeye-fullpage-grid" aria-hidden="true" />
        <div className="verifeye-fullpage-vignette" aria-hidden="true" />

        {/* Precision Geometric HUD Framing */}
        <div className="verifeye-hud-frame" aria-hidden="true">
          <div className="verifeye-hud-corner hud-top-left" />
          <div className="verifeye-hud-corner hud-top-right" />
          <div className="verifeye-hud-corner hud-bottom-left" />
          <div className="verifeye-hud-corner hud-bottom-right" />
          <div className="verifeye-hud-line hud-line-top" />
          <div className="verifeye-hud-line hud-line-bottom" />
        </div>

        {/* Centerpiece Stage & Meta */}
        <div className="verifeye-fullpage-center">
          <div className="verifeye-stage-box">
            {renderSvgStage()}
          </div>
          {renderMeta()}
        </div>
      </div>
    );
  }

  return (
    <div className={`verifeye-artefact-root size-${size} ${className}`} role="status" aria-live="polite">
      <div className="verifeye-stage-box">
        {renderSvgStage()}
      </div>
      {size !== 'inline' && renderMeta()}
    </div>
  );
};

export default VerifeyeArtefactLoader;
