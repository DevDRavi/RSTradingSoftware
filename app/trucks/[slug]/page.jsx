import Link from 'next/link';
import { notFound } from 'next/navigation';
import { spareParts, trucks } from '../../../lib/spareParts';
import TiltCard from '../../../components/TiltCard';

export function generateStaticParams() {
  return trucks.map((truck) => ({ slug: truck.slug }));
}

export default async function TruckDirectoryPage({ params }) {
  const { slug } = await params;
  const truck = trucks.find((item) => item.slug === slug);
  if (!truck) notFound();
  const parts = spareParts.filter((part) => part.truck === slug);

  return (
    <main className="directory-page">
      <header className="directory-nav">
        <Link href="/" className="brand"><span className="brand-mark">A</span><span>AXIS<small>TRUCK PARTS</small></span></Link>
        <Link href="/" className="detail-backlink">← All trucks</Link>
      </header>
      <section className="directory-hero">
        <img src={truck.image} alt={truck.name} />
        <div>
          <p className="eyebrow"><span /> {truck.type}</p>
          <h1>{truck.name}<br /><i>parts directory.</i></h1>
          <p>{truck.description}</p>
          <div className="directory-count">
            <b>{parts.length}</b>
            <span>core OEM parts shown<br />for {truck.name}</span>
          </div>
        </div>
      </section>

      {/* Core Vehicle Parts Catalog Cards */}
      <section className="directory-list">
        <div className="directory-heading">
          <div>
            <p className="eyebrow"><span /> FITMENT FOCUSED</p>
            <h2>Vehicle Parts<br /><em>Catalog.</em></h2>
          </div>
          <p>Click any spare part card for its full specification, fitment diagrams, and verified SQLite analog interchange matches.</p>
        </div>
        <div className="directory-grid">
          {parts.map((part) => (
            <TiltCard key={part.id} className="directory-card-tilt-wrap" style={{ borderRadius: '0' }}>
              <article className="directory-card" style={{ height: '100%', margin: 0 }}>
                <img src={part.image} alt={part.name} />
                <div className="directory-card-copy">
                  <span>{part.category}</span>
                  <h3>{part.name}</h3>
                  <p>{part.shortDescription}</p>
                  <div>
                    <b>{part.currency} {part.price.toLocaleString('en-IN')}</b>
                    <Link href={`/parts/${part.slug}`}>View details & analogs →</Link>
                  </div>
                </div>
              </article>
            </TiltCard>
          ))}
        </div>
      </section>


    </main>
  );
}

