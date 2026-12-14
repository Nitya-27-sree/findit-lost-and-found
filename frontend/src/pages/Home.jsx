import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { SearchX, PackageCheck, Filter, BellRing, ArrowRight } from 'lucide-react';
import ItemCard from '../components/ItemCard.jsx';
import { Loader, ErrorState, EmptyState } from '../components/States.jsx';
import { getItems, parseError } from '../api/client.js';

const FEATURES = [
  { icon: SearchX, title: 'Report what you lost', text: 'Describe the item, where you last had it and how to reach you.' },
  { icon: PackageCheck, title: 'Post what you found', text: 'Help a stranger get their belongings back in a minute.' },
  { icon: Filter, title: 'Search and filter', text: 'Narrow by category, lost or found, and recovery status.' },
  { icon: BellRing, title: 'Track recovery', text: 'Mark an item as recovered so no one keeps searching for it.' },
];

export default function Home() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await getItems({ limit: 6 })); }
    catch (err) { setError(parseError(err).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  return (
    <>
      <section className="hero">
        <div className="container hero-inner">
          <div className="hero-copy">
            <h1>Lost something? Found something? Let’s get it home.</h1>
            <p>FindIt is a shared board for your campus or community. Post a report, search what others have posted, and mark items as recovered.</p>
            <div className="hero-cta">
              <Link to="/report?type=Lost" className="btn btn-light btn-lg">Report lost item</Link>
              <Link to="/report?type=Found" className="btn btn-outline-light btn-lg">Report found item</Link>
            </div>
          </div>
          <div className="hero-tags" aria-hidden="true">
            <div className="tag-card tag-lost">
              <span className="badge badge-lost">Lost</span>
              <strong>Navy backpack</strong>
              <small>Central Library · 2nd floor</small>
            </div>
            <div className="tag-link"><ArrowRight size={20} /></div>
            <div className="tag-card tag-found">
              <span className="badge badge-found">Found</span>
              <strong>Navy backpack</strong>
              <small>Security desk · Gate 2</small>
            </div>
          </div>
        </div>
      </section>

      <section className="container section">
        <div className="feature-grid">
          {FEATURES.map(({ icon: Icon, title, text }) => (
            <div key={title} className="feature">
              <span className="feature-icon"><Icon size={22} /></span>
              <h3>{title}</h3>
              <p className="muted">{text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="container section">
        <div className="section-head">
          <h2>Recent reports</h2>
          <Link to="/items" className="link">See all items <ArrowRight size={16} /></Link>
        </div>
        {loading && <Loader label="Loading recent reports…" />}
        {error && <ErrorState message={error} onRetry={load} />}
        {!loading && !error && items.length === 0 && (
          <EmptyState title="Nothing reported yet" text="Be the first to post a lost or found item." />
        )}
        {!loading && !error && items.length > 0 && (
          <div className="grid">{items.map((i) => <ItemCard key={i._id} item={i} compact />)}</div>
        )}
      </section>
    </>
  );
}
