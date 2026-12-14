import { Link, useParams, useSearchParams } from "react-router-dom";
import logo from "/img/logo-arte-digital-provisorio.png";
import { VIRTUAL_GALLERIES } from "../data/virtualGalleries";

export default function VirtualGalleryViewerPage() {
  const { sala } = useParams();
  const [searchParams] = useSearchParams();
  const obraId = searchParams.get("obra");

  const currentGallery =
    VIRTUAL_GALLERIES.find((g) => g.slug === sala) || VIRTUAL_GALLERIES[0];

  return (
    <div className="virtual-museum-page">
      <div className="virtual-museum-container">
        <header className="virtual-museum-toolbar">
          <div className="virtual-museum-brand">
            <Link to="/" className="brand-lockup">
              <img
                className="brand-logo"
                src={logo}
                alt="Logo Arte Digital Floripa"
              />
              <div>
                <span className="brand-title-top">ARTE DIGITAL</span>
                <br />
                <span className="brand-title-bottom">FLORIPA</span>
              </div>
            </Link>

            <div className="virtual-museum-heading">
              <h1 className="virtual-museum-title">{currentGallery.title}</h1>
              <p className="virtual-museum-subtitle">
                <span className="vm-subtitle-desktop">
                  Arraste para explorar em 360° e clique sobre uma obra para ver
                  os detalhes
                </span>
                <span className="vm-subtitle-mobile">
                  Arraste para explorar em 360° e toque sobre uma obra para ver
                  os detalhes
                </span>
              </p>
            </div>
          </div>

          <div className="virtual-museum-actions">
            <nav className="vm-switcher" aria-label="Alternar galeria">
              {VIRTUAL_GALLERIES.map((g) => (
                <Link
                  key={g.slug}
                  to={`/galeria-virtual/${g.slug}`}
                  className={`vm-switcher-pill ${
                    g.slug === currentGallery.slug ? "active" : ""
                  }`.trim()}
                >
                  {g.title.replace("Galeria ", "")}
                </Link>
              ))}
            </nav>

            {obraId && (
              <Link to={`/obras/${obraId}`} className="home-cta-btn">
                Voltar para a Obra
              </Link>
            )}

            <Link
              to="/galeria-virtual"
              className="home-cta-btn home-cta-btn-inverse"
            >
              Todas as Galerias
            </Link>
          </div>
        </header>

        <div className="virtual-museum-frame-wrapper">
          <iframe
            key={currentGallery.slug}
            src={`/galerias/viewer.html?sala=${currentGallery.slug}`}
            title={`${currentGallery.title} - Galeria Virtual 360°`}
            className="virtual-museum-iframe"
            allowFullScreen
          />
        </div>
      </div>
    </div>
  );
}
