import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import FilterBar, { EMPTY_FILTERS } from '../components/FilterBar.jsx';
import ItemCard from '../components/ItemCard.jsx';
import ConfirmDialog from '../components/ConfirmDialog.jsx';
import { Loader, ErrorState, EmptyState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { getItems, deleteItem, parseError } from '../api/client.js';

export default function Items() {
  const toast = useToast();
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [toDelete, setToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    setLoading(true); setError('');
    try { setItems(await getItems(filters)); }
    catch (err) { setError(parseError(err).message); }
    finally { setLoading(false); }
  }, [filters]);

  // Debounce so we don't hit the API on every keystroke.
  useEffect(() => {
    const timer = setTimeout(load, 300);
    return () => clearTimeout(timer);
  }, [load]);

  const confirmDelete = async () => {
    setDeleting(true);
    try {
      await deleteItem(toDelete._id);
      setItems((list) => list.filter((i) => i._id !== toDelete._id));
      toast.success(`“${toDelete.itemName}” was deleted`);
      setToDelete(null);
    } catch (err) {
      toast.error(parseError(err).message);
    } finally { setDeleting(false); }
  };

  const filtered = Object.values(filters).some(Boolean);

  return (
    <div className="container section">
      <div className="section-head">
        <div><h1>All items</h1><p className="muted">{loading ? 'Loading…' : `${items.length} item${items.length === 1 ? '' : 's'}`}</p></div>
        <Link to="/report" className="btn btn-primary">Report item</Link>
      </div>
      <FilterBar filters={filters} onChange={setFilters} />

      {loading && <Loader label="Loading items…" />}
      {error && !loading && <ErrorState message={error} onRetry={load} />}
      {!loading && !error && items.length === 0 && (
        <EmptyState
          title={filtered ? 'No items match your filters' : 'No items reported yet'}
          text={filtered ? 'Try a different keyword or clear the filters.' : 'Post the first lost or found report.'}
        />
      )}
      {!loading && !error && items.length > 0 && (
        <div className="grid">{items.map((i) => <ItemCard key={i._id} item={i} onDelete={setToDelete} />)}</div>
      )}

      {toDelete && (
        <ConfirmDialog
          title="Delete this report?"
          message={`“${toDelete.itemName}” will be permanently removed. This cannot be undone.`}
          busy={deleting} onConfirm={confirmDelete} onCancel={() => setToDelete(null)}
        />
      )}
    </div>
  );
}
