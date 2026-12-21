import type { CSSProperties } from 'react';
import type { TranslateFn } from '../../i18n/useTranslation';
import { HUBS, getFlagSrc, type Hub } from './hubsData';

interface SelectedHubPanelProps {
  selectedHub: Hub;
  currentRegion: string;
  onSelectRegion: (hub: Hub) => void;
  onJumpToHub: (hub: Hub) => void;
  t: TranslateFn;
}

export function SelectedHubPanel({
  selectedHub,
  currentRegion,
  onSelectRegion,
  onJumpToHub,
  t,
}: SelectedHubPanelProps) {
  const isCurrentRegion = currentRegion === selectedHub.code;

  return (
    <>
      <div
        key={selectedHub.code}
        className="cc-hub-panel-enter cc-globe-hub-panel"
        style={{ '--hub-color': selectedHub.color } as CSSProperties}
      >
        <div className="cc-globe-hub-info">
          <div className="cc-globe-hub-flag">
            <img src={getFlagSrc(selectedHub.code)} alt={selectedHub.country} />
          </div>

          <div>
            <div className="cc-globe-hub-title-row">
              <h3>
                {selectedHub.city}, {selectedHub.country}
              </h3>
              <span className="cc-globe-hub-badge">{selectedHub.title}</span>
            </div>
            <div className="cc-globe-hub-meta">
              📍 {selectedHub.address} &bull; 🕒 {selectedHub.hours} &bull; 💳 {selectedHub.currency}
            </div>
            <div className="cc-globe-hub-specialty">
              🍰 {t('about.regionalSignature', 'Regional Signature:')}{' '}
              <em>{selectedHub.specialty}</em>
            </div>
          </div>
        </div>

        <div className="cc-globe-hub-actions">
          <button
            type="button"
            className={`cc-globe-region-btn ${isCurrentRegion ? 'is-active' : ''}`}
            onClick={() => onSelectRegion(selectedHub)}
          >
            {isCurrentRegion
              ? t('about.activeRegion', '✓ Active Region')
              : `${t('about.switchStoreTo', 'Switch Store to')} ${selectedHub.country}`}
          </button>
        </div>
      </div>

      <div className="cc-globe-pills-grid">
        <span className="cc-globe-pills-label">
          {t('about.exploreHub', 'Explore Hub:')}
        </span>
        {HUBS.map((hub) => {
          const isSelected = selectedHub.code === hub.code;
          return (
            <button
              key={hub.code}
              type="button"
              className={`cc-map-pill cc-globe-hub-pill ${isSelected ? 'is-selected' : ''}`}
              style={{ '--hub-color': hub.color } as CSSProperties}
              onClick={() => onJumpToHub(hub)}
            >
              <img src={getFlagSrc(hub.code)} alt={hub.country} />
              <span>{hub.city}</span>
            </button>
          );
        })}
      </div>
    </>
  );
}
