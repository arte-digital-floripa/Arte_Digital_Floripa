import { Link } from "react-router-dom";
import { useArtists } from "../hooks/useArtists";
import { useArtworks } from "../hooks/useArtworks";
import { VIRTUAL_GALLERIES } from "../data/virtualGalleries";

export default function VirtualMuseumPage() {
  const { artists } = useArtists();
  const { artworks } = useArtworks();

  return (
    <div className="virtual-museum-hub-page">
      {/* BLOCO 1: Hero adaptado da Home com a catedral sem moldura */}
      <section className="vm-hub-hero" aria-label="Galeria Virtual">
        <div className="home-hero-content">
          <div className="home-hero-brand-row">
            <span className="home-hero-accent-line" />
            <span className="home-hero-brand">ARTE DIGITAL FLORIPA</span>
          </div>

          <h1 className="home-hero-headline">
            A memoria artistica de Florianopolis em um novo espaco.
          </h1>

          <p className="home-hero-subtitle vm-hub-hero-subtitle">
            Obras, artistas e lugares que fazem parte da historia da cidade,
            agora acessiveis digitalmente.
          </p>
        </div>
      </section>

      {/* BLOCO 2: Estatísticas do Acervo (mesmo padrão da Home) */}
      <section className="home-stats-section">
        <div className="home-stats-grid">
          <div className="home-stat-item">
            <span className="home-stat-value">{artworks.length || 95}</span>
            <span className="home-stat-label">obras digitalizadas</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">{artists.length || 53}</span>
            <span className="home-stat-label">artistas</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">8</span>
            <span className="home-stat-label">locais</span>
          </div>
          <div className="home-stat-item">
            <span className="home-stat-value">{VIRTUAL_GALLERIES.length}</span>
            <span className="home-stat-label">galerias virtuais</span>
          </div>
        </div>
      </section>

      {/* BLOCO 3: Lista de galerias virtuais 360° */}
      <section className="vm-hub-list-section">
        <div className="vm-hub-list-container">
          {VIRTUAL_GALLERIES.map((gallery) => (
            <article
              key={gallery.slug}
              className={`vm-gallery-card vm-gallery-card--${gallery.align}`}
            >
              <img
                src={gallery.cover}
                alt={gallery.title}
                className="vm-gallery-card-bg"
                loading="lazy"
              />
              <div className="vm-gallery-card-scrim" />

              <div className="vm-gallery-card-content">
                <div className="vm-gallery-card-header">
                  <span className="vm-gallery-card-accent" />
                  <h2 className="vm-gallery-card-title">{gallery.title}</h2>
                  <p className="vm-gallery-card-subtitle">{gallery.subtitle}</p>
                </div>

                <Link
                  to={`/galeria-virtual/${gallery.slug}`}
                  className="vm-gallery-card-btn"
                >
                  <span>Entrar na galeria</span>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <line x1="5" y1="12" x2="19" y2="12" />
                    <polyline points="13 6 19 12 13 18" />
                  </svg>
                </Link>
              </div>
            </article>
          ))}
        </div>
      </section>
    </div>
  );
}
