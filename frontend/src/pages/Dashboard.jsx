import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ClipboardList, SearchX, PackageCheck, BadgeCheck } from 'lucide-react';
import { Loader, ErrorState } from '../components/States.jsx';
import ItemCard from '../components/ItemCard.jsx';
import { getStats, parseError } from '../api/client.js';

const StatCard = ({ icon: Icon, label, value, tone }) => (
  <div className={`card stat stat-${tone}`}>
    <span className="stat-icon"><Icon size={22} /></span>
    <div>
      <div className="stat-value">{value}</div>
      <div className="muted">{label}</div>
    </div>
  </div>
);

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setStats(await getStats()); }
    catch (err) { setError(parseError(err).message); }
    finally { setLoading(false); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (loading) return <div className="container"><Loader label="Loading dashboard…" /></div>;
  if (error) return <div className="container"><ErrorState message={error} onRetry={load} /></div>;

  const maxCount = Math.max(1, ...stats.byCategory.map((c) => c.count));
  const rate = stats.total ? Math.round((stats.recovered / stats.total) * 100) : 0;

  return (
    <div className="container section">
      <div className="section-head">
        <div><h1>Dashboard</h1><p className="muted">A live summary of everything reported on FindIt.</p></div>
        <Link to="/report" className="btn btn-primary">Report item</Link>
      </div>

      <div className="stat-grid">
        <StatCard icon={ClipboardList} label="Total reported" value={stats.total} tone="blue" />
        <StatCard icon={SearchX} label="Lost items" value={stats.lost} tone="purple" />
        <StatCard icon={PackageCheck} label="Found items" value={stats.found} tone="blue" />
        <StatCard icon={BadgeCheck} label="Recovered" value={stats.recovered} tone="green" />
      </div>

      <div className="dash-cols">
        <section className="card pad">
          <h3>Recovery rate</h3>
          <div className="rate">{rate}%</div>
          <div className="bar"><span style={{ width: `${rate}%` }} /></div>
          <p className="muted">{stats.recovered} of {stats.total} reports recovered · {stats.open} still open</p>

          <h3 className="mt">Reports by category</h3>
          {stats.byCategory.length === 0 && <p className="muted">No data yet.</p>}
          {stats.byCategory.map(({ category, count }) => (
            <div key={category} className="cat-row">
              <span>{category}</span>
              <div className="bar slim"><span style={{ width: `${(count / maxCount) * 100}%` }} /></div>
              <strong>{count}</strong>
            </div>
          ))}
        </section>

        <section>
          <h3 className="recent-title">Recent reports</h3>
          {stats.recent.length === 0 && <p className="muted">No reports yet.</p>}
          <div className="stack">
            {stats.recent.map((i) => <ItemCard key={i._id} item={i} compact />)}
          </div>
        </section>
      </div>
    </div>
  );
}
