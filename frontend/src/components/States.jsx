import { Link } from 'react-router-dom';
import { AlertTriangle, PackageSearch } from 'lucide-react';

export const Loader = ({ label = 'Loading…' }) => (
  <div className="state-box" role="status">
    <div className="spinner" />
    <p className="muted">{label}</p>
  </div>
);

export const ErrorState = ({ message, onRetry }) => (
  <div className="state-box">
    <AlertTriangle size={36} color="var(--danger)" />
    <h3>We couldn’t load this</h3>
    <p className="muted">{message}</p>
    {onRetry && <button className="btn btn-primary" onClick={onRetry}>Try again</button>}
  </div>
);

export const EmptyState = ({ title = 'No items found', text, showReport = true }) => (
  <div className="state-box">
    <PackageSearch size={40} color="var(--purple)" />
    <h3>{title}</h3>
    {text && <p className="muted">{text}</p>}
    {showReport && <Link className="btn btn-primary" to="/report">Report an item</Link>}
  </div>
);
