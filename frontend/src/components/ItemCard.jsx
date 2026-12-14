import { Link } from 'react-router-dom';
import { MapPin, CalendarDays, Eye, Pencil, Trash2, ImageOff } from 'lucide-react';
import { TypeBadge, StatusBadge } from './Badges.jsx';
import { formatDate } from '../utils/constants.js';

export default function ItemCard({ item, onDelete, compact = false }) {
  return (
    <article className={`card item-card ${item.status === 'Recovered' ? 'is-recovered' : ''}`}>
      <div className="item-thumb">
        {item.imageUrl ? (
          <img src={item.imageUrl} alt={item.itemName} loading="lazy"
            onError={(e) => { e.currentTarget.style.display = 'none'; }} />
        ) : null}
        <ImageOff size={26} className="thumb-fallback" />
        <TypeBadge type={item.reportType} />
      </div>
      <div className="item-body">
        <div className="item-top">
          <span className="chip">{item.category}</span>
          <StatusBadge status={item.status} />
        </div>
        <h3 className="item-title">{item.itemName}</h3>
        <p className="item-meta"><MapPin size={14} /> {item.location}</p>
        <p className="item-meta"><CalendarDays size={14} /> {formatDate(item.date)}</p>
        <div className="item-actions">
          <Link className="btn btn-soft btn-sm" to={`/items/${item._id}`}><Eye size={15} /> View details</Link>
          {!compact && (
            <>
              <Link className="icon-btn" to={`/items/${item._id}/edit`} aria-label={`Edit ${item.itemName}`}><Pencil size={16} /></Link>
              <button className="icon-btn danger" onClick={() => onDelete(item)} aria-label={`Delete ${item.itemName}`}><Trash2 size={16} /></button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}
