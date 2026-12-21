import { useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setRegion, type AppDispatch, type RootState } from '../../store';
import useTranslation from '../../i18n/useTranslation';
import {
  CAMERA_PRESETS,
  HUBS,
  getFlagSrc,
  type GlobeControlsState,
  type Hub,
  type PresetKey,
  type ProjectedHubPosition,
} from '../map/hubsData';
import { mountGlobeScene } from '../map/globeScene';
import { GlobeMarkersOverlay } from '../map/GlobeMarkersOverlay';
import { SelectedHubPanel } from '../map/SelectedHubPanel';
import '../map/Photorealistic3DMap.css';

export function Photorealistic3DMap() {
  const dispatch = useDispatch<AppDispatch>();
  const { t } = useTranslation();
  const currentRegion = useSelector((state: RootState) => state.region?.code || 'UZB');
  const mountRef = useRef<HTMLDivElement>(null);

  const [manualHub, setManualHub] = useState<{ forRegion: string; hub: Hub } | null>(null);
  const selectedHub =
    manualHub && manualHub.forRegion === currentRegion
      ? manualHub.hub
      : HUBS.find((h) => h.code === currentRegion) || HUBS[0];

  const selectHub = (hub: Hub) => setManualHub({ forRegion: currentRegion, hub });

  const [hoveredHub, setHoveredHub] = useState<Hub | null>(null);
  const [activePreset, setActivePreset] = useState<PresetKey>('central-asia');
  const [isAutoRotating, setIsAutoRotating] = useState(true);
  const [projectedPositions, setProjectedPositions] = useState<
    Record<string, ProjectedHubPosition>
  >({});

  const controlsRef = useRef<GlobeControlsState>({
    targetLat: 42,
    targetLng: 65,
    currentLat: 42,
    currentLng: 65,
    targetDistance: 195,
    currentDistance: 195,
    isDragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    autoRotate: true,
  });

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return undefined;

    return mountGlobeScene({
      container,
      controlsRef,
      onDisableAutoRotate: () => setIsAutoRotating(false),
      onProjectPositions: setProjectedPositions,
    });
  }, []);

  const jumpToHub = (hub: Hub) => {
    selectHub(hub);
    const state = controlsRef.current;
    state.autoRotate = false;
    setIsAutoRotating(false);
    state.targetLat = hub.lat;
    state.targetLng = hub.lng;
    state.targetDistance = 160;
  };

  const applyPreset = (presetKey: PresetKey) => {
    const preset = CAMERA_PRESETS.find((p) => p.key === presetKey);
    if (!preset) return;
    setActivePreset(presetKey);
    const state = controlsRef.current;
    state.autoRotate = false;
    setIsAutoRotating(false);
    state.targetLat = preset.lat;
    state.targetLng = preset.lng;
    state.targetDistance = preset.distance;
    if (preset.hubCode) {
      const targetHub = HUBS.find((h) => h.code === preset.hubCode);
      if (targetHub) selectHub(targetHub);
    }
  };

  const toggleAutoRotate = () => {
    const next = !isAutoRotating;
    setIsAutoRotating(next);
    controlsRef.current.autoRotate = next;
  };

  const handleSelectRegion = (hub: Hub) => {
    dispatch(setRegion(hub.code));
    selectHub(hub);
  };

  return (
    <section id="global-footprint" className="cc-globe-section">
      <div className="cc-globe-glow" />

      <div className="cc-globe-header">
        <div>
          <span className="cc-globe-eyebrow">
            <img src="/TransparentSakuraFlower.png" alt="Sakura" />
            <span>{t('about.mapEyebrow', 'Haute Pâtisserie Global Footprint')}</span>
          </span>
          <h2 className="cc-globe-title">
            {t('about.mapTitle', 'Our International Pâtisserie Footprint')}
          </h2>
          <p className="cc-globe-subtitle">
            {t(
              'about.mapSubtitle',
              'Explore our artisanal bakeries, cold-chain distribution corridors, and single-origin ingredient sourcing spanning 17 countries.',
            )}
          </p>
        </div>

        <div className="cc-globe-presets-bar">
          {CAMERA_PRESETS.map((preset) => (
            <button
              key={preset.key}
              type="button"
              className={`cc-map-pill cc-globe-preset-btn ${activePreset === preset.key ? 'is-active' : ''}`}
              onClick={() => applyPreset(preset.key)}
            >
              {preset.flagCode ? (
                <img
                  src={getFlagSrc(preset.flagCode)}
                  alt={preset.flagCode.toUpperCase()}
                  className="cc-globe-preset-flag"
                />
              ) : (
                <span>🌍</span>
              )}
              <span>{t(preset.labelKey, preset.defaultLabel)}</span>
            </button>
          ))}
          <button
            type="button"
            className={`cc-globe-rotate-btn ${isAutoRotating ? 'is-active' : ''}`}
            onClick={toggleAutoRotate}
            title={isAutoRotating ? 'Pause rotation' : 'Resume rotation'}
          >
            {isAutoRotating ? '⏸' : '▶'}
          </button>
        </div>
      </div>

      <div className="cc-globe-viewport">
        <div ref={mountRef} className="cc-globe-canvas" />
        <GlobeMarkersOverlay
          projectedPositions={projectedPositions}
          selectedHub={selectedHub}
          hoveredHub={hoveredHub}
          onJumpToHub={jumpToHub}
          onHoverHub={setHoveredHub}
          t={t}
        />
      </div>

      <SelectedHubPanel
        selectedHub={selectedHub}
        currentRegion={currentRegion}
        onSelectRegion={handleSelectRegion}
        onJumpToHub={jumpToHub}
        t={t}
      />
    </section>
  );
}

export default Photorealistic3DMap;
