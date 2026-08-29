import Link from 'next/link';
import { notFound } from 'next/navigation';
import { spareParts } from '../../../lib/spareParts';
import TiltCard from '../../../components/TiltCard';

export function generateStaticParams() {
  return spareParts.map((part) => ({ slug: part.slug }));
}

export default async function PartDetailPage({ params }) {
  const { slug } = await params;
  const part = spareParts.find((item) => item.slug === slug);

  if (!part) {
    notFound();
  }

  return (
    <main className="part-detail-page">
      <header className="detail-topbar">
        <Link href="/" className="brand">
          <span className="brand-mark">A</span>
          <span>
            AXIS
            <small>DRIVEN PARTS</small>
          </span>
        </Link>
        <Link href="/" className="detail-backlink">
          ← Back to catalog
        </Link>
      </header>

      <section className="detail-hero">
        <div className="detail-copy">
          <p className="eyebrow">
            <span /> {part.tag}
          </p>
          <h1>{part.name}</h1>
          <p className="detail-description">{part.description}</p>

          <div className="detail-meta">
            <div>
              <small>Category</small>
              <strong>{part.category}</strong>
            </div>
            <div>
              <small>Compatibility</small>
              <strong>{part.compatibility}</strong>
            </div>
            <div>
              <small>Stock</small>
              <strong>{part.stock} units ready</strong>
            </div>
          </div>

          <div className="detail-cta-row">
            <span className="detail-price">
              {part.currency} {part.price.toLocaleString('en-IN')}
            </span>
            <button className="button primary">Add to cart</button>
          </div>
        </div>

        <TiltCard className="viewer-panel-tilt-wrap" style={{ borderRadius: '26px', overflow: 'hidden' }}>
          <div className="viewer-panel part-photo-panel" style={{ height: '100%', border: 'none', borderRadius: '0', boxShadow: 'none' }}>
            <img src={part.image} alt={part.name} />
            <span>PRODUCT PHOTO</span>
          </div>
        </TiltCard>
      </section>

      <section className="detail-grid">
        <article className="detail-panel specs">
          <h2>Core specifications</h2>
          <ul>
            <li>
              <span>Material</span>
              <strong>{part.material}</strong>
            </li>
            <li>
              <span>Fitment</span>
              <strong>{part.dimensions}</strong>
            </li>
            <li>
              <span>Warranty</span>
              <strong>{part.warranty}</strong>
            </li>
            <li>
              <span>Rating</span>
              <strong>{part.rating}/5</strong>
            </li>
          </ul>
        </article>

        <article className="detail-panel features">
          <h2>Why this part stands out</h2>
          <ul>
            {part.features.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
        </article>
      </section>

      <section className="stat-grid">
        {part.stats.map((stat) => (
          <div key={stat.label} className="stat-box">
            <small>{stat.label}</small>
            <b>{stat.value}</b>
          </div>
        ))}
      </section>


    </main>
  );
}
