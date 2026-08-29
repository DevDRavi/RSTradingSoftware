import Link from 'next/link';
import { trucks } from '../lib/spareParts';
import CountrySelector from '../components/CountrySelector';
import ImportMenu from '../components/ImportMenu';
import ExportMenu from '../components/ExportMenu';
import HeroBannerSlider from '../components/HeroBannerSlider';
import TruckCatalog from '../components/TruckCatalog';

export default function HomePage() {
  return (
    <main className="truck-home">
      <nav className="truck-nav">
        <Link href="/" className="brand"><span className="brand-mark">A</span><span>AXIS<small>TRUCK PARTS</small></span></Link>
        <span className="nav-note">COMMERCIAL VEHICLE SPARES</span>
        <div className="nav-actions">
          <CountrySelector />
          <ImportMenu />
          <ExportMenu />
          <a className="nav-cta" href="#truck-catalogue">Browse catalogue <span>→</span></a>
        </div>
      </nav>

      {/* ── Hero Banner Slider – full-width, all content inside ── */}
      <HeroBannerSlider />

      <TruckCatalog />

      <section className="truck-promise">
        <p className="eyebrow"><span /> FLEET-READY PARTS</p>
        <div><h2>Search less.<br /><em>Keep moving.</em></h2><p>Every directory is organized for the truck you selected, so the parts, descriptions, and specifications stay focused on the job at hand.</p></div>
      </section>

      <footer>
        <Link href="/" className="brand"><span className="brand-mark">A</span><span>AXIS<small>TRUCK PARTS</small></span></Link>
        <span>© 2026 AXIS COMMERCIAL</span>
      </footer>
    </main>
  );
}
