import { Link } from "react-router-dom";
import { VIRTUAL_GALLERIES } from "../data/virtualGalleries";

export default function VirtualMuseumPage() {
  return (
    <div className="virtual-museum-hub-page">
      {/* Banner superior com a identidade visual do acervo */}
      <section className="vm-hub-hero" aria-label="Museu Virtual">
        <div className="vm-hub-hero-overlay" />
      </section>

      {/* Lista de galerias virtuais 360° */}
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
                  to={`/museu-virtual/${gallery.slug}`}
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
