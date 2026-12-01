import { useState } from 'react';

export function FeedbackModal({ isOpen, onClose }) {
  const [type, setType] = useState('suggestion');
  const [message, setMessage] = useState('');
  const [senderContact, setSenderContact] = useState('');
  const [status, setStatus] = useState('idle'); // idle | submitting | success | error

  // YAHAN APNA FORMSPREE FORM ID PASTE KAREIN
  const FORMSPREE_ENDPOINT = 'https://formspree.io/f/mdegqngv';

  if (!isOpen) return null;

  async function handleSubmit(e) {
    e.preventDefault();
    if (!message.trim()) return;

    setStatus('submitting');
    try {
      const res = await fetch(FORMSPREE_ENDPOINT, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Accept': 'application/json'
        },
        body: JSON.stringify({
          feedbackType: type,
          message: message,
          userEmail: senderContact || 'Anonymous',
          submittedAt: new Date().toISOString()
        })
      });

      if (res.ok) {
        setStatus('success');
        setTimeout(() => {
          setStatus('idle');
          setMessage('');
          setSenderContact('');
          onClose();
        }, 1800);
      } else {
        setStatus('error');
      }
    } catch {
      setStatus('error');
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4 backdrop-blur-sm animate-fadeIn">
      <div className="w-full max-w-md rounded-2xl border border-line bg-panel p-6 shadow-2xl">
        <div className="flex items-center justify-between border-b border-line pb-3">
          <h3 className="text-base font-semibold text-ink">Suggest Changes or Report Issue</h3>
          <button
            onClick={onClose}
            type="button"
            className="rounded p-1 text-mute hover:bg-bg hover:text-ink transition"
          >
            ✕
          </button>
        </div>

        {status === 'success' ? (
          <div className="py-8 text-center text-sm font-medium text-emerald-500">
            ✓ Thank you! Your feedback has been sent directly to the developer.
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="mt-4 space-y-4">
            {/* Type selector */}
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setType('suggestion')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold border transition ${
                  type === 'suggestion'
                    ? 'border-acc bg-acc/10 text-acc'
                    : 'border-line bg-bg text-mute hover:text-ink'
                }`}
              >
                💡 Suggestion
              </button>
              <button
                type="button"
                onClick={() => setType('bug')}
                className={`flex-1 rounded-lg py-1.5 text-xs font-semibold border transition ${
                  type === 'bug'
                    ? 'border-red-500 bg-red-500/10 text-red-400'
                    : 'border-line bg-bg text-mute hover:text-ink'
                }`}
              >
                🐞 Report Bug
              </button>
            </div>

            {/* Message Area */}
            <div>
              <label className="block text-xs font-medium text-mute mb-1">
                Your Feedback / What happened? *
              </label>
              <textarea
                required
                rows={4}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder={
                  type === 'suggestion'
                    ? 'What feature or improvement would make RepoPrompt better for you?'
                    : 'Describe the bug, repo link or error message...'
                }
                className="w-full rounded-lg border border-line bg-bg p-3 text-xs text-ink placeholder-mute/60 focus:border-acc focus:outline-none"
              />
            </div>

            {/* Optional Email */}
            <div>
              <label className="block text-xs font-medium text-mute mb-1">
                Your Email <span className="text-[10px] text-mute/80">(optional, only if you want a reply)</span>
              </label>
              <input
                type="email"
                value={senderContact}
                onChange={e => setSenderContact(e.target.value)}
                placeholder="yourname@domain.com"
                className="w-full rounded-lg border border-line bg-bg px-3 py-2 text-xs text-ink placeholder-mute/60 focus:border-acc focus:outline-none"
              />
            </div>

            {status === 'error' && (
              <p className="text-xs text-red-500">Failed to send. Please check your connection and try again.</p>
            )}

            {/* Actions */}
            <div className="flex items-center justify-end gap-2 pt-2 border-t border-line">
              <button
                type="button"
                onClick={onClose}
                className="rounded-lg px-3 py-1.5 text-xs font-medium text-mute hover:text-ink"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={status === 'submitting' || !message.trim()}
                className="rounded-lg bg-ink px-4 py-1.5 text-xs font-semibold text-bg transition hover:opacity-90 disabled:opacity-50"
              >
                {status === 'submitting' ? 'Sending...' : 'Send Feedback'}
              </button>
            </div>
          </form>
        )}
      </div>
    </div>
  );
}