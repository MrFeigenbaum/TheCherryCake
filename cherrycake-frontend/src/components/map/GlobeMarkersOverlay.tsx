import type { CSSProperties } from 'react';
import type { TranslateFn } from '../../i18n/useTranslation';
import {
  HUBS,
  getFlagSrc,
  type Hub,
  type ProjectedHubPosition,
} from './hubsData';

interface GlobeMarkersOverlayProps {
  projectedPositions: Record<string, ProjectedHubPosition>;
  selectedHub: Hub;
  hoveredHub: Hub | null;
  onJumpToHub: (hub: Hub) => void;
  onHoverHub: (hub: Hub | null) => void;
  t: TranslateFn;
}

export function GlobeMarkersOverlay({
  projectedPositions,
  selectedHub,
  hoveredHub,
  onJumpToHub,
  onHoverHub,
  t,
}: GlobeMarkersOverlayProps) {
  return (
    <>
      {HUBS.map((hub) => {
        const pos = projectedPositions[hub.code];
        if (!pos || !pos.visible) return null;

        const isSelected = selectedHub.code === hub.code;
        const isHovered = hoveredHub?.code === hub.code;
        const markerStyle = {
          left: `${pos.x}px`,
          top: `${pos.y}px`,
          '--hub-color': hub.color,
        } as CSSProperties;

        if (isSelected) {
          return (
            <div
              key={hub.code}
              className="cc-globe-callout"
              style={markerStyle}
              onClick={() => onJumpToHub(hub)}
            >
              <div className="cc-globe-callout-card">
                <div className="cc-globe-callout-flag-wrap">
                  <div className="cc-globe-callout-flag-glow" />
                  <img
                    src={getFlagSrc(hub.code)}
                    alt={hub.country}
                    className="cc-globe-callout-flag"
                  />
                </div>
                <div>
                  <div className="cc-globe-callout-city">{hub.city}</div>
                  <div className="cc-globe-callout-title">{hub.title}</div>
                  <div className="cc-globe-callout-meta">
                    🕒 {hub.hours} &bull; 💳 {hub.currency}
                  </div>
                </div>
              </div>
              <div className="cc-globe-callout-arrow" />
            </div>
          );
        }

        return (
          <div
            key={hub.code}
            className={`cc-globe-pin ${isHovered ? 'is-hovered' : ''}`}
            style={markerStyle}
            onClick={() => onJumpToHub(hub)}
            onMouseEnter={() => onHoverHub(hub)}
            onMouseLeave={() => onHoverHub(null)}
            title={`${hub.city}, ${hub.country} (${hub.title})`}
          >
            <div className="cc-globe-pin-core">
              <div className="cc-globe-pin-orbit" />
              <div className="cc-globe-pin-track" />
              <div className="cc-globe-pin-badge">
                <img src={getFlagSrc(hub.code)} alt={hub.country} />
              </div>
            </div>

            {isHovered && (
              <div className="cc-globe-pin-tooltip">
                {hub.city} &bull;{' '}
                <span className="cc-globe-pin-tooltip-country">{hub.country}</span>
              </div>
            )}
          </div>
        );
      })}

      <div className="cc-globe-hint-pill">
        <span className="cc-globe-hint-dot" />
        <span>
          {t(
            'about.mapInteractionHint',
            '360° Drag to rotate · Scroll to zoom · Click pins to inspect',
          )}
        </span>
      </div>

      <div className="cc-globe-count-pill">
        <span>✨</span>
        <span>{t('about.nationsConnected', '17 Operating Nations Connected')}</span>
      </div>
    </>
  );
}
