import { useNavigate } from 'react-router-dom';
import useTranslation from '../i18n/useTranslation';
import Photorealistic3DMap from '../components/common/Photorealistic3DMap';
import './About.css';

export function About() {
  const navigate = useNavigate();
  const { t } = useTranslation();

  const metrics = [
    {
      value: '17',
      accentClass: 'about-accent-gold',
      label: t('about.metricNations', 'Connected Nations & Hubs'),
    },
    {
      value: '100%',
      accentClass: 'about-accent-pink',
      label: t('about.metricIngredients', 'Pure Natural Ingredients'),
    },
    {
      value: '04:30 AM',
      accentClass: 'about-accent-mint',
      label: t('about.metricDawn', 'Fresh Dawn Baking Daily'),
    },
    {
      value: '1,200+',
      accentClass: 'about-accent-raspberry',
      label: t('about.metricCelebrations', 'Celebrations & Weddings'),
    },
  ];

  const promises = [
    {
      title: t('about.promiseButter', 'Normandy AOP Butter:'),
      desc: t('about.promiseButterDesc', '84% fat content for delicate, paper-thin flakiness.'),
    },
    {
      title: t('about.promiseVanilla', 'Madagascar Bourbon Vanilla:'),
      desc: t('about.promiseVanillaDesc', 'Fragrant, rich, whole vanilla bean caviar.'),
    },
    {
      title: t('about.promiseCocoa', 'Single-Origin Cocoa:'),
      desc: t('about.promiseCocoaDesc', 'Sustainable 72% Belgian dark chocolate couvertures.'),
    },
    {
      title: t('about.promiseColdChain', 'Cold-Chain Integrity:'),
      desc: t('about.promiseColdChainDesc', 'Specialized electric delivery vans keeping cakes at a pristine +4°C.'),
    },
  ];

  const pillars = [
    {
      emoji: '🥐',
      accentClass: 'about-accent-pink',
      title: t('about.pillar1Title', 'Master Viennoiserie'),
      desc: t('about.pillar1Desc', 'Slow cold-fermented doughs folded across 72 micro-layers, yielding crisp golden crusts with meltingly soft honeycomb interiors.'),
    },
    {
      emoji: '🍓',
      accentClass: 'about-accent-gold',
      title: t('about.pillar2Title', 'Organic Orchard Fruit'),
      desc: t('about.pillar2Desc', 'Hand-picked wild raspberries, mountain cherries, and orchard blueberries harvested at peak ripeness for pure, natural fruit coulis.'),
    },
    {
      emoji: '🎂',
      accentClass: 'about-accent-mint',
      title: t('about.pillar3ModTitle', 'Tailored Modifiers & Pairings'),
      desc: t('about.pillar3ModDesc', 'Personalize every dessert and beverage with curated fillings, glazes, and regional accompaniments.'),
    },
    {
      emoji: '☕',
      accentClass: 'about-accent-raspberry',
      title: t('about.pillar4Title', 'Specialty Barista Roast'),
      desc: t('about.pillar4Desc', 'Single-origin Ethiopian and Colombian Arabica beans micro-roasted weekly to pair in exquisite balance with every pastry notes.'),
    },
  ];

  const chefs = [
    {
      emoji: '👨‍🍳',
      avatarClass: 'is-pink',
      accentClass: 'about-accent-pink',
      name: 'Chef Pierre Delacroix',
      role: t('about.chef1Role', 'Executive Pastry Director'),
      desc: t('about.chef1Desc', 'Over 20 years of classical Parisian pâtisserie mastery, overseeing dough lamination, viennoiserie, and signature celebration gateaux.'),
    },
    {
      emoji: '👩‍🍳',
      avatarClass: 'is-gold',
      accentClass: 'about-accent-gold',
      name: 'Chef Yumi Takahashi',
      role: t('about.chef2Role', 'Botanical & Matcha Specialist'),
      desc: t('about.chef2Desc', 'Pioneering the fusion of Japanese cherry blossom petals, Uji ceremonial matcha, and white peach purees with French textures.'),
    },
    {
      emoji: '👨‍🍳',
      avatarClass: 'is-mint',
      accentClass: 'about-accent-mint',
      name: 'Chef Rustam Karimov',
      role: t('about.chef3Role', 'Regional Honey & Nut Artisan'),
      desc: t('about.chef3Desc', 'Specialist in traditional Silk Road honey cakes (Medovik), mountain walnuts, pistachios, and regional spice infusions.'),
    },
  ];

  return (
    <div className="about-page-container">
      <section className="about-hero">
        <div className="about-hero-badge">
          <img src="/TransparentSakuraFlower.png" alt="Sakura" />
          <span>{t('about.heroBadge', 'Haute Pâtisserie & Specialty Café')}</span>
        </div>

        <h1 className="about-hero-title">
          {t('about.heroTitle', 'Sweet Moments, Crafted with Heritage & Passion')}
        </h1>

        <p className="about-hero-desc">
          {t(
            'about.heroDesc',
            'Where timeless French viennoiserie marries delicate Japanese cherry blossom botanicals. Handcrafted daily before sunrise using 100% natural dairy cream, organic vanilla, farm-picked berries, and single-origin Belgian chocolate.',
          )}
        </p>

        <div className="about-metrics-grid">
          {metrics.map((metric) => (
            <div key={metric.value} className="about-metric-card">
              <div className={`about-metric-value ${metric.accentClass}`}>{metric.value}</div>
              <div className="about-metric-label">{metric.label}</div>
            </div>
          ))}
        </div>
      </section>

      <section className="about-section">
        <div className="about-story-grid">
          <div>
            <span className="about-eyebrow">
              {t('about.storyEyebrow', 'Our Origin & Philosophy')}
            </span>
            <h2 className="about-section-title">
              {t('about.storyTitle', 'Two Cultures, One Harmonious Sweet Perfection')}
            </h2>
            <p className="about-story-p">
              {t(
                'about.storyP1',
                'Cherry Cake was born from a singular culinary vision: to weave the uncompromising architectural rigor of classical French pâtisserie with the subtle, ephemeral grace of Japanese cherry blossom florals.',
              )}
            </p>
            <p className="about-story-p">
              {t(
                'about.storyP2',
                'We refuse artificial colorings, synthetic stabilizers, and industrialized shortcuts. Every single layer of puff pastry is hand-laminated over three days using single-origin Normandy butter. Every fruit filling is simmered in copper pots from farm-picked mountain cherries and wild strawberries.',
              )}
            </p>

            <div className="about-btn-row">
              <button
                type="button"
                className="btn btn-primary about-pill-btn"
                onClick={() => navigate('/menu')}
              >
                {t('hero.viewMenu', 'Explore Artisan Menu')} &rarr;
              </button>
              <button
                type="button"
                className="btn btn-secondary about-pill-btn-outline"
                onClick={() => navigate('/booking')}
              >
                {t('about.ctaBooking', 'Reserve a Table')}
              </button>
            </div>
          </div>

          <div className="about-promise-box">
            <div className="about-promise-orb">
              <img src="/TransparentSakuraFlower.png" alt="Cherry Cake Sakura Flower" />
            </div>

            <h3 className="about-promise-title">
              {t('about.promiseTitle', "The Pâtissier's Golden Promise")}
            </h3>

            <div className="about-promise-list">
              {promises.map((item) => (
                <div key={item.title} className="about-promise-item">
                  <span className="about-promise-check">✓</span>
                  <div className="about-promise-copy">
                    <strong>{item.title}</strong> {item.desc}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="about-map-section">
        <Photorealistic3DMap />
      </section>

      <section className="about-section">
        <div className="about-section-center-head">
          <span className="about-eyebrow">{t('about.pillarsEyebrow', 'Artisanal Standards')}</span>
          <h2>{t('about.pillarsTitle', 'Our Four Pillars of Culinary Excellence')}</h2>
        </div>

        <div className="about-pillars-grid">
          {pillars.map((pillar) => (
            <div key={pillar.title} className="card about-pillar-card">
              <div className="about-pillar-emoji">{pillar.emoji}</div>
              <h3 className={pillar.accentClass}>{pillar.title}</h3>
              <p>{pillar.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-hours-panel">
        <div className="about-hours-head">
          <div>
            <span className="about-eyebrow">
              {t('about.schedEyebrow', 'Hospitality & Pickup Schedules')}
            </span>
            <h2>{t('about.schedTitle', 'Café, Dining & Distribution Hours')}</h2>
          </div>
          <button
            type="button"
            className="btn btn-primary about-pill-btn"
            onClick={() => navigate('/booking')}
          >
            {t('about.bookDiningTable', '📅 Book a Dining Table')}
          </button>
        </div>

        <div className="about-hours-grid">
          <div className="about-hour-box">
            <div className="about-hour-emoji">☕</div>
            <strong>{t('about.diningRoomTitle', 'Café & Dining Room')}</strong>
            <div className="about-hour-lines">
              <div>{t('about.diningMonFri', 'Monday – Friday: 08:00 – 22:00')}</div>
              <div>{t('about.diningSatSun', 'Saturday – Sunday: 09:00 – 23:00')}</div>
              <div className="about-hour-note about-accent-pink">
                {t('about.diningNote', 'Sakura garden & indoor dining')}
              </div>
            </div>
          </div>

          <div className="about-hour-box">
            <div className="about-hour-emoji">🛍️</div>
            <strong>{t('about.hubPickupTitle', 'Boutique Hub Pickup')}</strong>
            <div className="about-hour-lines">
              <div>{t('about.hubPickupDaily', 'Daily: 08:30 – 21:30')}</div>
              <div className="about-hour-note about-accent-mint">
                {t('about.hubPickupNote', 'Pre-orders ready in 15 minutes')}
              </div>
            </div>
          </div>

          <div className="about-hour-box">
            <div className="about-hour-emoji">🛵</div>
            <strong>{t('about.deliveryTitle', 'Climate-Controlled Delivery')}</strong>
            <div className="about-hour-lines">
              <div>{t('about.deliveryDaily', 'Daily: 10:00 – 20:30')}</div>
              <div className="about-hour-note about-accent-gold">
                {t('about.deliveryNote', 'Insulated thermal packaging')}
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="about-section">
        <div className="about-section-center-head">
          <span className="about-eyebrow">{t('about.chefsEyebrow', 'Culinary Leadership')}</span>
          <h2>{t('about.chefsTitle', 'Meet Our Master Pâtissiers')}</h2>
        </div>

        <div className="about-chefs-grid">
          {chefs.map((chef) => (
            <div key={chef.name} className="about-chef-card">
              <div className={`about-chef-avatar ${chef.avatarClass}`}>{chef.emoji}</div>
              <h3>{chef.name}</h3>
              <div className={`about-chef-role ${chef.accentClass}`}>{chef.role}</div>
              <p>{chef.desc}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="about-cta-banner">
        <h2>{t('about.ctaTitle', 'Ready to Experience the Artistry?')}</h2>
        <p>
          {t(
            'about.ctaDesc',
            'Explore our artisan catalog, reserve an afternoon tea table at our flagship café, or design a bespoke celebration cake.',
          )}
        </p>

        <div className="about-cta-actions">
          <button
            type="button"
            className="btn btn-primary about-cta-btn"
            onClick={() => navigate('/menu')}
          >
            {t('about.ctaMenu', '🍰 Browse Full Menu')}
          </button>
          <button
            type="button"
            className="btn btn-secondary about-cta-btn-secondary"
            onClick={() => navigate('/booking')}
          >
            {t('about.ctaBooking', '🪑 Reserve a Table')}
          </button>
        </div>
      </section>
    </div>
  );
}

export default About;
