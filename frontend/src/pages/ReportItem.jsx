import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Send, Save } from 'lucide-react';
import { Loader, ErrorState } from '../components/States.jsx';
import { useToast } from '../components/Toast.jsx';
import { createItem, getItem, updateItem, parseError } from '../api/client.js';
import { CATEGORIES, toInputDate } from '../utils/constants.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Mirrors the backend rules so users get instant feedback. The server remains the source of truth. */
const validate = (v) => {
  const e = {};
  if (v.itemName.trim().length < 2) e.itemName = 'Enter the item name (at least 2 characters)';
  if (v.description.trim().length < 10) e.description = 'Describe the item in at least 10 characters';
  if (!v.category) e.category = 'Choose a category';
  if (!v.location.trim()) e.location = 'Enter where it was lost or found';
  if (!v.date) e.date = 'Choose a date';
  else if (v.date > toInputDate()) e.date = 'Date cannot be in the future';
  if (v.contactName.trim().length < 2) e.contactName = 'Enter your name';
  if (!EMAIL_REGEX.test(v.contactEmail.trim())) e.contactEmail = 'Enter a valid email address';
  if (v.imageUrl.trim() && !/^https?:\/\//i.test(v.imageUrl.trim())) e.imageUrl = 'Image URL must start with http:// or https://';
  return e;
};

const blank = (type) => ({
  itemName: '', description: '', category: '', reportType: type, location: '',
  date: toInputDate(), contactName: '', contactEmail: '', imageUrl: '',
});

/** Defined at module level so inputs keep focus between keystrokes. */
const Field = ({ name, label, error, hint, children }) => (
  <div className={`field ${error ? 'has-error' : ''}`}>
    <label htmlFor={name}>{label}</label>
    {children}
    {error ? <span className="error-text" role="alert">{error}</span> : hint && <span className="hint">{hint}</span>}
  </div>
);

export default function ReportItem() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const toast = useToast();
  const [params] = useSearchParams();
  const presetType = params.get('type') === 'Found' ? 'Found' : 'Lost';

  const [values, setValues] = useState(blank(presetType));
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(isEdit);
  const [loadError, setLoadError] = useState('');
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState('');

  useEffect(() => {
    if (!isEdit) { setValues(blank(presetType)); return; }
    getItem(id)
      .then((item) => setValues({ ...blank(item.reportType), ...item, date: toInputDate(item.date), imageUrl: item.imageUrl || '' }))
      .catch((err) => setLoadError(parseError(err).message))
      .finally(() => setLoading(false));
  }, [id, isEdit, presetType]);

  const set = (key) => (e) => {
    setValues((v) => ({ ...v, [key]: e.target.value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError('');
    const found = validate(values);
    setErrors(found);
    if (Object.keys(found).length) { setFormError('Please fix the highlighted fields.'); return; }

    setSaving(true);
    const payload = Object.fromEntries(
      Object.entries(values).filter(([k]) => ['itemName','description','category','reportType','location','date','contactName','contactEmail','imageUrl'].includes(k))
    );
    try {
      const saved = isEdit ? await updateItem(id, payload) : await createItem(payload);
      toast.success(isEdit ? 'Report updated' : 'Report submitted successfully');
      navigate(`/items/${saved._id}`);
    } catch (err) {
      const { message, fieldErrors } = parseError(err);
      setErrors(fieldErrors);
      setFormError(message);
      toast.error(message);
    } finally { setSaving(false); }
  };

  if (loading) return <div className="container"><Loader label="Loading report…" /></div>;
  if (loadError) return <div className="container"><ErrorState message={loadError} /></div>;

  const input = (name, props = {}) => (
    <input id={name} value={values[name]} onChange={set(name)} aria-invalid={Boolean(errors[name])} {...props} />
  );

  return (
    <div className="container section narrow">
      <h1>{isEdit ? 'Edit report' : 'Report an item'}</h1>
      <p className="muted">{isEdit ? 'Update the details below.' : 'The more detail you add, the easier it is to match.'}</p>

      <form className="card pad form" onSubmit={submit} noValidate>
        {formError && <div className="alert alert-error" role="alert">{formError}</div>}

        <div className="segmented" role="radiogroup" aria-label="Report type">
          {['Lost', 'Found'].map((t) => (
            <button type="button" key={t} role="radio" aria-checked={values.reportType === t}
              className={values.reportType === t ? `active ${t.toLowerCase()}` : ''}
              onClick={() => setValues((v) => ({ ...v, reportType: t }))}>
              I {t === 'Lost' ? 'lost' : 'found'} something
            </button>
          ))}
        </div>

        <div className="form-grid">
          <Field name="itemName" error={errors.itemName} label="Item name">{input('itemName', { placeholder: 'e.g. Blue backpack', maxLength: 100 })}</Field>
          <Field name="category" error={errors.category} label="Category">
            <select id="category" value={values.category} onChange={set('category')} aria-invalid={Boolean(errors.category)}>
              <option value="">Select a category</option>
              {CATEGORIES.map((c) => <option key={c}>{c}</option>)}
            </select>
          </Field>
          <Field name="description" error={errors.description} label="Description" hint="Colour, brand, marks, what’s inside…">
            <textarea id="description" rows={4} value={values.description} onChange={set('description')}
              maxLength={1000} aria-invalid={Boolean(errors.description)} placeholder="Describe the item" />
          </Field>
          <Field name="location" error={errors.location} label={`Where was it ${values.reportType.toLowerCase()}?`}>{input('location', { placeholder: 'e.g. Central Library, 2nd floor', maxLength: 150 })}</Field>
          <Field name="date" error={errors.date} label={`Date ${values.reportType.toLowerCase()}`}>{input('date', { type: 'date', max: toInputDate() })}</Field>
          <Field name="contactName" error={errors.contactName} label="Your name">{input('contactName', { placeholder: 'Full name', maxLength: 80 })}</Field>
          <Field name="contactEmail" error={errors.contactEmail} label="Your email">{input('contactEmail', { type: 'email', placeholder: 'you@example.com' })}</Field>
          <Field name="imageUrl" error={errors.imageUrl} label="Image URL (optional)" hint="Link to a photo of the item">{input('imageUrl', { type: 'url', placeholder: 'https://…' })}</Field>
        </div>

        <div className="form-actions">
          <Link to={isEdit ? `/items/${id}` : '/items'} className="btn btn-ghost">Cancel</Link>
          <button className="btn btn-primary" disabled={saving}>
            {isEdit ? <Save size={16} /> : <Send size={16} />}
            {saving ? 'Saving…' : isEdit ? 'Save changes' : 'Submit report'}
          </button>
        </div>
      </form>
    </div>
  );
}
