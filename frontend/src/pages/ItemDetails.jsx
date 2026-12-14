import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, MapPin, CalendarDays, Mail, User, Pencil, Trash2, BadgeCheck, RotateCcw, ImageOff } from 'lucide-react';
import { TypeBadge, StatusBadge } from '../components/Badges.jsx';
import { Loader, ErrorState } from '../components/States.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { useToast } from '../components/Toast.jsx';
import { getItem, updateItem, deleteItem, parseError } from '../api/client.js';
import { formatDate } from '../utils/constants.js';

export default function ItemDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const toast = useToast();
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItem(await getItem(id)); }
    catch (err) { setError(parseError(err).message); }
    finally { setLoading(false); }
  }, [id]);
  useEffect(() => { load(); }, [load]);

  const toggleRecovered = async () => {
    setBusy(true);
    const next = item.status === 'Recovered' ? 'Open' : 'Recovered';
    try {
      setItem(await updateItem(id, { status: next }));
      toast.success(next === 'Recovered' ? 'Marked as recovered' : 'Reopened as an active report');
    } catch (err) { toast.error(parseError(err).message); }
    finally { setBusy(false); }
  };

  const remove = async () => {
    setBusy(true);
    try {
      await deleteItem(id);
      toast.success('Report deleted');
      navigate('/items');
    } catch (err) { toast.error(parseError(err).message); setBusy(false); setConfirming(false); }
  };

  if (loading) return <div className="container"><Loader label="Loading item…" /></div>;
  if (error) return <div className="container"><ErrorState message={error} onRetry={load} /></div>;

  return (
    <div className="container section">
      <Link to="/items" className="link back"><ArrowLeft size={16} /> Back to all items</Link>
      <div className="details card">
        <div className="details-media">
          {item.imageUrl && <img src={item.imageUrl} alt={item.itemName} onError={(e) => { e.currentTarget.style.display = 'none'; }} />}
          <ImageOff size={40} className="thumb-fallback" />
        </div>
        <div className="details-body">
          <div className="item-top">
            <TypeBadge type={item.reportType} /><StatusBadge status={item.status} />
            <span className="chip">{item.category}</span>
          </div>
          <h1>{item.itemName}</h1>
          <p className="description">{item.description}</p>
          <dl className="info">
            <div><dt><MapPin size={16} /> Location</dt><dd>{item.location}</dd></div>
            <div><dt><CalendarDays size={16} /> Date {item.reportType.toLowerCase()}</dt><dd>{formatDate(item.date)}</dd></div>
            <div><dt><User size={16} /> Contact</dt><dd>{item.contactName}</dd></div>
            <div><dt><Mail size={16} /> Email</dt><dd><a className="link" href={`mailto:${item.contactEmail}`}>{item.contactEmail}</a></dd></div>
          </dl>
          <p className="muted small">Reported {formatDate(item.createdAt)}{item.updatedAt !== item.createdAt && ` · Updated ${formatDate(item.updatedAt)}`}</p>
          <div className="details-actions">
            <button className={`btn ${item.status === 'Recovered' ? 'btn-ghost' : 'btn-primary'}`} onClick={toggleRecovered} disabled={busy}>
              {item.status === 'Recovered' ? <><RotateCcw size={16} /> Reopen report</> : <><BadgeCheck size={16} /> Mark as recovered</>}
            </button>
            <Link className="btn btn-soft" to={`/items/${id}/edit`}><Pencil size={16} /> Edit</Link>
            <button className="btn btn-danger-soft" onClick={() => setConfirming(true)} disabled={busy}><Trash2 size={16} /> Delete</button>
          </div>
        </div>
      </div>
      {confirming && (
        <ConfirmDialog title="Delete this report?" message={`“${item.itemName}” will be permanently removed.`}
          busy={busy} onConfirm={remove} onCancel={() => setConfirming(false)} />
      )}
    </div>
  );
}
