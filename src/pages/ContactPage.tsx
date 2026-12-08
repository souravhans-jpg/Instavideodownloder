import { CheckCircle2, Loader2, Mail, Send } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { SEOHead } from '../components/SEOHead';
import { submitContactForm } from '../services/downloadApi';

const TOPICS = [
  'General Support',
  'Authorized Provider Setup',
  'Copyright / DMCA Inquiry',
  'Bug Report',
];

export function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState(TOPICS[0]);
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [confirmation, setConfirmation] = useState<{
    referenceId: string;
    message: string;
  } | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErrorMsg(null);

    if (name.trim().length < 2) {
      setErrorMsg('Please enter your name (at least 2 characters).');
      return;
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) {
      setErrorMsg('Please enter a valid email address.');
      return;
    }

    if (message.trim().length < 10) {
      setErrorMsg('Please describe your question or request (at least 10 characters).');
      return;
    }

    setSubmitting(true);
    try {
      const response = await submitContactForm({
        name: name.trim(),
        email: email.trim(),
        topic,
        message: message.trim(),
      });

      if (response.status === 'ok' && response.referenceId) {
        setConfirmation({
          referenceId: response.referenceId,
          message: response.message,
        });
        setName('');
        setEmail('');
        setMessage('');
      } else {
        setErrorMsg(response.message || 'Could not submit your message. Please try again.');
      }
    } catch {
      setErrorMsg('Network error while sending your message. Please try again.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <>
      <SEOHead
        title="Contact Us – KlipKeep Support & Rights Inquiries"
        description="Contact the KlipKeep team for technical support, authorized media provider setup questions, or copyright and compliance notices."
        canonicalPath="/contact"
      />

      <div className="bg-white py-14 sm:py-20">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
          {/* Left Context Column */}
          <div className="lg:col-span-5 space-y-6">
            <div className="space-y-3">
              <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-slate-950">
                Contact KlipKeep
              </h1>
              <p className="text-base text-slate-600 leading-relaxed">
                Have a question about configuring an authorized media provider,
                reporting a broken link format, or submitting a rights inquiry?
                Send us a direct note below.
              </p>
            </div>

            <div className="pt-6 border-t border-slate-200 space-y-4 text-sm text-slate-600">
              <div className="flex items-start gap-3">
                <Mail className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <p className="font-semibold text-slate-900">Response window</p>
                  <p>Typically within 1–2 business days for support and provider inquiries.</p>
                </div>
              </div>
              <div className="p-4 bg-[#F8F9FB] border border-slate-200/80 rounded-xl space-y-1.5 text-xs">
                <p className="font-semibold text-slate-900">
                  Authorized Provider Configuration
                </p>
                <p className="text-slate-600 leading-relaxed">
                  For self-hosted deployments, set{' '}
                  <code className="font-mono text-slate-800">MEDIA_PROVIDER_API_URL</code>{' '}
                  and{' '}
                  <code className="font-mono text-slate-800">MEDIA_PROVIDER_API_KEY</code>{' '}
                  in your server environment variables.
                </p>
              </div>
            </div>
          </div>

          {/* Right Form Column */}
          <div className="lg:col-span-7">
            <div className="p-6 sm:p-8 bg-white border border-slate-200 rounded-2xl shadow-[0_8px_24px_rgba(15,23,42,0.04)]">
              {confirmation ? (
                <div role="status" className="space-y-5 py-4">
                  <div className="w-11 h-11 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center">
                    <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                  </div>
                  <div className="space-y-2">
                    <h2 className="text-xl font-bold text-slate-950">
                      Message received
                    </h2>
                    <p className="text-sm text-slate-600 leading-relaxed">
                      {confirmation.message}
                    </p>
                    <p className="text-xs font-mono text-slate-500">
                      Reference ID: {confirmation.referenceId}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => setConfirmation(null)}
                    className="inline-flex items-center justify-center min-h-[42px] px-4 py-2 text-sm font-semibold text-slate-900 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors cursor-pointer"
                  >
                    Send another message
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-name"
                        className="block text-sm font-medium text-slate-800"
                      >
                        Your name
                      </label>
                      <input
                        id="contact-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        placeholder="Alex Rivera"
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-100"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label
                        htmlFor="contact-email"
                        className="block text-sm font-medium text-slate-800"
                      >
                        Email address
                      </label>
                      <input
                        id="contact-email"
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="alex@example.com"
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-100"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-topic"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Topic
                    </label>
                    <select
                      id="contact-topic"
                      value={topic}
                      onChange={(e) => setTopic(e.target.value)}
                      className="w-full min-h-[44px] px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-100"
                    >
                      {TOPICS.map((item) => (
                        <option key={item} value={item}>
                          {item}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label
                      htmlFor="contact-message"
                      className="block text-sm font-medium text-slate-800"
                    >
                      Message
                    </label>
                    <textarea
                      id="contact-message"
                      rows={5}
                      required
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      placeholder="Include any relevant Instagram URL format or question details…"
                      className="w-full px-3.5 py-2.5 text-sm text-slate-900 bg-white border border-slate-300 rounded-xl focus:outline-none focus:border-rose-600 focus:ring-2 focus:ring-rose-100 resize-y"
                    />
                  </div>

                  {errorMsg && (
                    <p
                      role="alert"
                      className="text-sm text-rose-700 font-medium"
                    >
                      {errorMsg}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="inline-flex items-center justify-center gap-2 min-h-[48px] px-6 py-2.5 text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer disabled:opacity-60"
                  >
                    {submitting ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" aria-hidden="true" />
                        <span>Sending…</span>
                      </>
                    ) : (
                      <>
                        <Send className="w-4 h-4" aria-hidden="true" />
                        <span>Send Message</span>
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
