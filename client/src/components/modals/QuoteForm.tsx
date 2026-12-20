import { useState, type FormEvent } from 'react';
import { CheckCircle2 } from 'lucide-react';
import { enquiriesApi } from '../../lib/api';
import { LoadingSpinner } from './LoadingSpinner';

export type QuoteSource = 'lead_gate_modal' | 'navbar_modal' | 'service_page' | 'contact_page';
type Values = { name: string; phone: string; email: string; service: string; location: string; message: string };
type Errors = Partial<Record<keyof Values, string>>;
type QuoteFormProps = { source: QuoteSource; defaultService?: string; onSuccess: () => void };
const services = ['Interior Solutions', 'Aristo Doors', 'Profile Doors', 'Sliding Wardrobe Doors', 'ACP Sheets & Elevation Works', 'False Ceiling'];
const emptyValues: Values = { name: '', phone: '', email: '', service: '', location: '', message: '' };

function validate(values: Values): Errors {
  const errors: Errors = {};
  if (values.name.trim().length < 2) errors.name = 'Please enter at least 2 characters.';
  if (!/^[6-9]\d{9}$/.test(values.phone.trim())) errors.phone = 'Enter a valid 10-digit Indian mobile number.';
  if (values.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email.trim())) errors.email = 'Enter a valid email address.';
  if (!services.includes(values.service)) errors.service = 'Please select a service.';
  if (values.location.trim().length < 2) errors.location = 'Please enter at least 2 characters.';
  return errors;
}

export function QuoteForm({ source, defaultService, onSuccess }: QuoteFormProps) {
  const [values, setValues] = useState<Values>({ ...emptyValues, service: services.includes(defaultService || '') ? defaultService! : '' });
  const [errors, setErrors] = useState<Errors>({});
  const [apiError, setApiError] = useState('');
  const [busy, setBusy] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const change = (field: keyof Values, value: string) => {
    setValues((current) => ({ ...current, [field]: value }));
    setErrors((current) => ({ ...current, [field]: undefined }));
    setApiError('');
  };
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors = validate(values);
    setErrors(nextErrors);
    setApiError('');
    if (Object.keys(nextErrors).length) return;
    setBusy(true);
    try {
      await enquiriesApi.submitEnquiry({ ...values, name: values.name.trim(), phone: values.phone.trim(), email: values.email.trim(), location: values.location.trim(), source });
      setSubmitted(true);
      window.setTimeout(onSuccess, 1500);
    } catch (error) {
      setApiError(error instanceof Error ? error.message : 'We could not send your enquiry. Please try again.');
      setBusy(false);
    }
  };

  if (submitted) return <div className="quote-success" role="status"><CheckCircle2 size={38}/><h3>Thank you!</h3><p>Our design team will contact you shortly.</p></div>;
  const fieldError = (field: keyof Values) => errors[field] && <span className="quote-field-error" id={`quote-${field}-error`}>{errors[field]}</span>;
  return <form className="quote-form" onSubmit={submit} noValidate>
    {apiError && <div className="quote-api-error" role="alert">{apiError}</div>}
    <div className="quote-form-grid">
      <label htmlFor="quote-name">Full Name <b>*</b><input id="quote-name" autoComplete="name" value={values.name} onChange={(e) => change('name', e.target.value)} aria-invalid={!!errors.name} aria-describedby={errors.name ? 'quote-name-error' : undefined}/>{fieldError('name')}</label>
      <label htmlFor="quote-phone">Phone / WhatsApp Number <b>*</b><input id="quote-phone" type="tel" inputMode="numeric" autoComplete="tel-national" maxLength={10} placeholder="10-digit mobile number" value={values.phone} onChange={(e) => change('phone', e.target.value.replace(/\D/g, '').slice(0, 10))} aria-invalid={!!errors.phone} aria-describedby={errors.phone ? 'quote-phone-error' : undefined}/>{fieldError('phone')}</label>
      <label htmlFor="quote-email">Email Address <span>(optional)</span><input id="quote-email" type="email" autoComplete="email" value={values.email} onChange={(e) => change('email', e.target.value)} aria-invalid={!!errors.email} aria-describedby={errors.email ? 'quote-email-error' : undefined}/>{fieldError('email')}</label>
      <label htmlFor="quote-service">Service Interested In <b>*</b><select id="quote-service" value={values.service} onChange={(e) => change('service', e.target.value)} aria-invalid={!!errors.service} aria-describedby={errors.service ? 'quote-service-error' : undefined}><option value="">Select a service</option>{services.map((service) => <option key={service}>{service}</option>)}</select>{fieldError('service')}</label>
      <label className="quote-field-full" htmlFor="quote-location">Project Location / City <b>*</b><input id="quote-location" autoComplete="address-level2" value={values.location} onChange={(e) => change('location', e.target.value)} aria-invalid={!!errors.location} aria-describedby={errors.location ? 'quote-location-error' : undefined}/>{fieldError('location')}</label>
      <label className="quote-field-full" htmlFor="quote-message">Brief Project Requirements <span>(optional)</span><textarea id="quote-message" rows={3} value={values.message} onChange={(e) => change('message', e.target.value)} placeholder="Tell us a little about your project..."/></label>
    </div>
    <button className="quote-submit" type="submit" disabled={busy}>{busy ? <><LoadingSpinner/> Sending your enquiry…</> : 'Request My Free Consultation'}</button>
  </form>;
}
