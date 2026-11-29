// Storage: how much of GitHub's space the website uses, plus the "Clean up old photos" button.
// Every photo ever published stays in the site's history (even after it is replaced or
// deleted), so the number grows over time. Clean up keeps the website exactly as it is and
// drops those old versions.
import { useCallback, useEffect, useState } from 'react';
import Icon from './Icon';
import { STORAGE_LIMIT } from '../lib/backend';

const fmt = (bytes) => {
  if (bytes >= 1024 ** 3) return `${parseFloat((bytes / 1024 ** 3).toFixed(2))} GB`;
  if (bytes >= 1024 ** 2) return `${(bytes / 1024 ** 2).toFixed(bytes >= 100 * 1024 ** 2 ? 0 : 1)} MB`;
  return `${Math.max(0, Math.round(bytes / 1024))} KB`;
};

const level = (share) => (share >= 0.8 ? 'is-full' : share >= 0.5 ? 'is-high' : 'is-ok');

// worth cleaning up once old versions are a good part of a sizeable total
const worthIt = (s) => s.history >= 50 * 1024 ** 2 && s.history >= s.total * 0.25;

export default function Storage({ backend, dirty, toast }) {
  const [info, setInfo] = useState(null); // null = loading, false = unavailable
  const [open, setOpen] = useState(false);
  const [agreed, setAgreed] = useState(false);
  const [cleaning, setCleaning] = useState(false);
  const [cleaned, setCleaned] = useState(false);

  const load = useCallback(async () => {
    if (!backend?.storage) return;
    try {
      setInfo(await backend.storage());
    } catch {
      setInfo(false);
    }
  }, [backend]);

  useEffect(() => {
    load();
  }, [load]);

  // Esc closes the window
  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && !cleaning && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, cleaning]);

  if (!info) return null;

  const share = Math.min(1, info.total / STORAGE_LIMIT);
  const pct = `${Math.max(1.5, share * 100)}%`;
  const canClean = !!backend.cleanHistory && !dirty && !backend.expired;

  const clean = async () => {
    setCleaning(true);
    try {
      await backend.cleanHistory();
      setCleaned(true);
      setAgreed(false);
      toast('Clean-up done. The website stays exactly the same.', 'success');
    } catch (e) {
      toast(e.message, 'error');
    } finally {
      setCleaning(false);
    }
  };

  return (
    <>
      <button type="button" className="ed-storage" onClick={() => setOpen(true)} title="How much space your photos use">
        <span className="ed-storage-head">
          <span>Storage</span>
          <strong>{fmt(info.total)}</strong>
        </span>
        <span className={`ed-storage-bar ${level(share)}`}>
          <i style={{ width: pct }} />
        </span>
        <small>
          of {fmt(STORAGE_LIMIT)} · {worthIt(info) ? 'clean-up recommended' : 'details'}
        </small>
      </button>

      {open && (
        <div className="ed-modal" role="dialog" aria-modal="true" aria-labelledby="storage-title" onClick={(e) => e.target === e.currentTarget && !cleaning && setOpen(false)}>
          <div className="ed-modal-box ed-storage-box">
            <h2 id="storage-title">Storage</h2>
            <p>
              Your photos are kept on GitHub, which comfortably holds up to <b>{fmt(STORAGE_LIMIT)}</b> per website.
            </p>

            <div className="ed-storage-big">
              <strong>{fmt(info.total)}</strong>
              <span>used of {fmt(STORAGE_LIMIT)}</span>
            </div>
            <span className={`ed-storage-bar is-big ${level(share)}`}>
              <i style={{ width: pct }} />
            </span>

            <dl className="ed-storage-rows">
              <div>
                <dt>Photos on your website now</dt>
                <dd>{fmt(info.photos)}</dd>
              </div>
              <div>
                <dt>Old photo versions in the history</dt>
                <dd>about {fmt(info.history)}</dd>
              </div>
              <div>
                <dt>Saved versions (each Publish)</dt>
                <dd>{info.versions}</dd>
              </div>
            </dl>
            <p className="ed-storage-note">
              <Icon name="info" size={15} /> A photo you replace or delete stays in the history, so it still takes space. GitHub updates this number a little while after each Publish.
            </p>

            <section className="ed-storage-clean">
              <h3>
                Clean up old photos
                <em className={worthIt(info) ? 'is-rec' : ''}>{worthIt(info) ? 'Recommended' : 'Not needed yet'}</em>
              </h3>
              {cleaned ? (
                <p className="ed-storage-done">
                  <Icon name="check" size={16} /> Done. The old versions are gone and your website is unchanged. GitHub frees the space during its regular maintenance, so the number above can take a few days to go down.
                </p>
              ) : (
                <>
                  <ul>
                    <li>Removes photos you have replaced or deleted from the history, to free up space.</li>
                    <li>
                      Your website stays <b>exactly as it is now</b>: nothing on it changes.
                    </li>
                    <li>The list of past versions is cleared, so you can’t go back to an older version afterwards.</li>
                    <li>If a developer works on your website’s code, let them know you cleaned up.</li>
                  </ul>
                  {!backend.cleanHistory ? (
                    <p className="ed-storage-why">Clean-up works in the live editor (the website’s /admin page), not on this computer.</p>
                  ) : dirty ? (
                    <p className="ed-storage-why">Publish or discard your changes first.</p>
                  ) : backend.expired ? (
                    <p className="ed-storage-why">Sign in again first.</p>
                  ) : null}
                  <label className="ed-storage-agree">
                    <input type="checkbox" checked={agreed} disabled={!canClean || cleaning} onChange={(e) => setAgreed(e.target.checked)} />I understand that past versions will be removed.
                  </label>
                  <button type="button" className="ed-btn is-danger" disabled={!canClean || !agreed || cleaning} onClick={clean}>
                    {cleaning ? <span className="ed-spinner" /> : <Icon name="trash" />}
                    {cleaning ? 'Cleaning up…' : 'Clean up now'}
                  </button>
                </>
              )}
            </section>

            <button type="button" className="ed-modal-close" onClick={() => !cleaning && setOpen(false)} aria-label="Close">
              <Icon name="close" />
            </button>
          </div>
        </div>
      )}
    </>
  );
}
