import { CheckCircle2, Clock } from 'lucide-react';

export const TypeBadge = ({ type }) => (
  <span className={`badge badge-${type.toLowerCase()}`}>{type}</span>
);

export const StatusBadge = ({ status }) => (
  <span className={`badge badge-status ${status === 'Recovered' ? 'is-recovered' : 'is-open'}`}>
    {status === 'Recovered' ? <CheckCircle2 size={13} /> : <Clock size={13} />}
    {status}
  </span>
);
