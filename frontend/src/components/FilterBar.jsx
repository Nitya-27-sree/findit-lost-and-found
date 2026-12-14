import { Search, X } from 'lucide-react';
import { CATEGORIES } from '../utils/constants.js';

export const EMPTY_FILTERS = { search: '', category: '', reportType: '', status: '' };

export default function FilterBar({ filters, onChange }) {
  const set = (key) => (e) => onChange({ ...filters, [key]: e.target.value });
  const active = Object.values(filters).some(Boolean);

  return (
    <div className="filter-bar card">
      <div className="search-input">
        <Search size={18} />
        <input type="search" placeholder="Search by item name or description" value={filters.search}
          onChange={set('search')} aria-label="Search items" />
      </div>
      <select value={filters.category} onChange={set('category')} aria-label="Filter by category">
        <option value="">All categories</option>
        {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
      </select>
      <select value={filters.reportType} onChange={set('reportType')} aria-label="Filter by report type">
        <option value="">Lost &amp; Found</option>
        <option value="Lost">Lost</option>
        <option value="Found">Found</option>
      </select>
      <select value={filters.status} onChange={set('status')} aria-label="Filter by recovery status">
        <option value="">Any status</option>
        <option value="Open">Open</option>
        <option value="Recovered">Recovered</option>
      </select>
      <button className="btn btn-ghost" onClick={() => onChange(EMPTY_FILTERS)} disabled={!active}>
        <X size={16} /> Clear filters
      </button>
    </div>
  );
}
