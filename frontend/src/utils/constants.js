export const CATEGORIES = [
  'Electronics', 'Documents & IDs', 'Bags & Wallets', 'Keys',
  'Clothing', 'Accessories', 'Books & Stationery', 'Other',
];

export const formatDate = (value) =>
  new Date(value).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' });

/** yyyy-mm-dd in local time, for <input type="date"> */
export const toInputDate = (value = new Date()) => {
  const d = new Date(value);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
