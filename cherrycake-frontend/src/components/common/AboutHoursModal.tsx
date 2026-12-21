import { useDispatch, useSelector } from 'react-redux';
import { useNavigate } from 'react-router-dom';
import { closeAboutModal, type AppDispatch, type RootState } from '../../store';
import useTranslation from '../../i18n/useTranslation';
import './AboutHoursModal.css';

export function AboutHoursModal() {
  const dispatch = useDispatch<AppDispatch>();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const isOpen = useSelector((state: RootState) => state.ui?.isAboutModalOpen);

  if (!isOpen) return null;

  const handleBooking = () => {
    dispatch(closeAboutModal());
    navigate('/booking');
  };

  const handleBrowseMenu = () => {
    dispatch(closeAboutModal());
    navigate('/menu');
  };

  return (
    <div
      className="cc-modal open cc-about-modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-labelledby="aboutModalTitle"
      onClick={(e) => {
        if (e.target === e.currentTarget) dispatch(closeAboutModal());
      }}
    >
      <div className="modal-dialog cc-about-modal-dialog">
        <div className="cc-about-modal-header">
          <div className="cc-about-modal-brand">
            <div className="cc-about-modal-icon">
              <img src="/TransparentSakuraFlower.png" alt="Cherry Cake" />
            </div>
            <div>
              <span className="cc-about-modal-eyebrow">
                {t('about.eyebrow', 'Haute Pâtisserie & Specialty Café')}
              </span>
              <h2 id="aboutModalTitle" className="cc-about-modal-title">
                {t('about.title', 'About & Hospitality Hours')}
              </h2>
            </div>
          </div>
          <button
            type="button"
            className="modal-close-round-btn cc-about-modal-close"
            onClick={() => dispatch(closeAboutModal())}
            aria-label="Close About modal"
          >
            &times;
          </button>
        </div>

        <div className="cc-about-modal-story">
          <h3>{t('about.heritageTitle', 'Our Heritage & Craftsmanship')}</h3>
          <p>
            {t(
              'about.heritageText',
              'Founded with a passion for exquisite confectionery, Cherry Cake unites classical French viennoiserie with delicate Japanese cherry blossom botanicals. Every gateau, macaron, and celebration tier is handcrafted daily by our master pâtissiers using single-origin Normandy butter, organic vanilla beans, and premier Belgian chocolate.',
            )}
          </p>
        </div>

        <div className="cc-about-modal-hours">
          <h3 className="cc-about-modal-hours-heading">
            {t('about.hoursTitle', 'Operating Schedules')}
          </h3>
          <div className="cc-about-modal-hours-grid">
            <div className="cc-about-modal-hour-card">
              <div className="cc-about-modal-hour-emoji">☕</div>
              <strong>{t('about.diningRoomTitle', 'Café & Dining Room')}</strong>
              <div className="cc-about-modal-hour-lines">
                <div>{t('about.diningMonFri', 'Monday – Friday: 08:00 – 22:00')}</div>
                <div>{t('about.diningSatSun', 'Saturday – Sunday: 09:00 – 23:00')}</div>
              </div>
            </div>

            <div className="cc-about-modal-hour-card">
              <div className="cc-about-modal-hour-emoji">🛍️</div>
              <strong>{t('about.hubPickupTitle', 'Boutique Hub Pickup')}</strong>
              <div className="cc-about-modal-hour-lines">
                <div>{t('about.hubPickupDaily', 'Daily: 08:30 – 21:30')}</div>
                <div className="cc-about-modal-note-mint">
                  {t('about.hubPickupNote', 'Pre-orders ready in 15 minutes')}
                </div>
              </div>
            </div>

            <div className="cc-about-modal-hour-card">
              <div className="cc-about-modal-hour-emoji">🛵</div>
              <strong>{t('about.deliveryTitle', 'Climate-Controlled Delivery')}</strong>
              <div className="cc-about-modal-hour-lines">
                <div>{t('about.deliveryDaily', 'Daily: 10:00 – 20:30')}</div>
                <div className="cc-about-modal-note-pink">
                  {t('about.deliveryNote', 'Insulated thermal packaging')}
                </div>
              </div>
            </div>
          </div>
        </div>

        <div className="cc-about-modal-contact">
          <div>
            <span className="cc-about-modal-label">{t('about.flagshipLocation', 'Flagship Location:')}</span>{' '}
            <strong className="cc-about-modal-address">14 Sakura Boulevard, Central District</strong>
          </div>
          <div>
            <span className="cc-about-modal-label">{t('about.concierge', 'Concierge:')}</span>{' '}
            <strong className="cc-about-modal-phone">+998 (71) 200-26-26</strong>
          </div>
        </div>

        <div className="cc-about-modal-actions">
          <button
            type="button"
            className="btn btn-secondary cc-about-modal-btn-secondary"
            onClick={handleBrowseMenu}
          >
            {t('hero.viewMenu', 'View Menu')}
          </button>
          <button
            type="button"
            className="btn btn-primary cc-about-modal-btn-primary"
            onClick={handleBooking}
          >
            {t('about.ctaBooking', 'Reserve a Table')}
          </button>
        </div>
      </div>
    </div>
  );
}

export default AboutHoursModal;
