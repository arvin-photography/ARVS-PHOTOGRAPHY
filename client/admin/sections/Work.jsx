import { useEffect, useState } from 'react';
import Icon from '../components/Icon';
import { AddPhotos, EditableImage, EditableText, ItemTools, SecHead, pad, useDragSort } from '../components/Editable';
import { moveItem, removeItem } from '../lib/store';
import imageSizes from '../../src/data/image-sizes.json'; // photo shapes measured at build

const frameRatio = (r) => Math.min(16 / 9, Math.max(2 / 3, r));

/* The film frame around a project cover takes the photo's shape, like on the site:
   known from the build's size list, and measured when a new photo loads. */
function CoverFrame({ path, fallback, onChange, children }) {
  const known = imageSizes[path];
  const [measured, setMeasured] = useState(null);
  useEffect(() => setMeasured(null), [path]);
  const ratio = frameRatio(measured || (known ? known[0] / known[1] : fallback));
  return (
    // tall frames are drawn narrower so they read at a similar size to wide ones
    <div className="ed-film" style={{ width: ratio < 1 ? `${Math.round(Math.max(55, ratio * 95))}%` : '100%' }}>
      {children[0]}
      <EditableImage path={path} onChange={onChange} label="cover photo" ratio={String(ratio)} onImageLoad={(w, h) => w && h && setMeasured(w / h)} />
      {children[1]}
    </div>
  );
}

function Series({ base, project, set, update }) {
  const gallery = project.gallery || [];
  const drag = useDragSort((from, to) => update([...base, 'gallery'], (a) => moveItem(a, from, to)));
  return (
    <div className="ed-series">
      <div className="ed-series-head">
        <strong>Series photos · {gallery.length}</strong>
        <span>Shown when a visitor opens this project. Drag to reorder.</span>
      </div>
      <div className="ed-series-grid">
        {gallery.map((g, j) => (
          <div className="ed-series-item ed-item" key={`${j}-${g}`} {...drag(j)}>
            <ItemTools index={j} count={gallery.length} mini onMove={(to) => update([...base, 'gallery'], (a) => moveItem(a, j, to))} />
            <EditableImage
              path={g}
              compact
              ratio="1"
              label="photo"
              onChange={(v) => set([...base, 'gallery', j], v)}
              onRemove={() => update([...base, 'gallery'], (a) => removeItem(a, j))}
            />
            {project.cover === g ? (
              <span className="ed-badge">Cover</span>
            ) : (
              <button type="button" className="ed-chip-btn" onClick={() => set([...base, 'cover'], g)} title="Use this photo as the cover">
                <Icon name="star" size={13} /> Use as cover
              </button>
            )}
          </div>
        ))}
        <AddPhotos compact ratio="1" label="Add" onAdd={(paths) => update([...base, 'gallery'], (a = []) => [...a, ...paths])} />
      </div>
    </div>
  );
}

export default function Work({ data, set, update }) {
  const projects = data.projects.projects || [];
  const list = ['projects', 'projects'];
  const heading = { line1: 'Stories told', start: 'in', accent: '1/250th', end: 'of a second', ...data.projects.heading };
  const setHeading = (key, v) => set(['projects', 'heading'], { ...heading, [key]: v });

  const addProject = () =>
    update(list, (a = []) => [
      ...a,
      { title: 'New project', category: 'Category', location: 'Location', year: String(new Date().getFullYear()), cover: '', blurb: '', gallery: [] },
    ]);

  return (
    <div className="ed-site ed-works">
      <SecHead n="02" title="Selected work">
        {pad(projects.length)} projects
      </SecHead>
      <h2 className="ed-works-title">
        <EditableText value={heading.line1} onChange={(v) => setHeading('line1', v)} label="Heading, line 1" />
        <br />
        <EditableText value={heading.start} onChange={(v) => setHeading('start', v)} label="Line 2, before the red words" optional />{' '}
        <em>
          <EditableText value={heading.accent} onChange={(v) => setHeading('accent', v)} label="Red italic words" optional />
        </em>{' '}
        <EditableText value={heading.end} onChange={(v) => setHeading('end', v)} label="Line 2, after the red words" optional />
      </h2>

      <div className="ed-works-grid">
        {projects.map((p, i) => {
          const base = [...list, i];
          const f = (key) => ({ value: p[key], onChange: (v) => set([...base, key], v) });
          return (
            <article className={`ed-work ed-item${i % 2 ? ' is-alt' : ''}`} key={i} id={`project-${i}`}>
              <ItemTools
                index={i}
                count={projects.length}
                onMove={(to) => update(list, (a) => moveItem(a, i, to))}
                onRemove={() => update(list, (a) => removeItem(a, i))}
                removeLabel="Delete project"
                confirmText={`Delete the project “${p.title}”? (You can still Undo before publishing.)`}
              />
              <CoverFrame path={p.cover} fallback={i % 2 ? 4 / 5 : 3 / 2} onChange={(v) => set([...base, 'cover'], v)}>
                <span className="ed-film-code">
                  ARV 400 <b>▸ {12 + i * 2}</b> {12 + i * 2}A
                </span>
                <span className="ed-film-code is-bottom">
                  {p.year} ◂ {pad(i + 1)} — {String(p.category || '').toUpperCase()}
                </span>
              </CoverFrame>
              <div className="ed-work-info">
                <span className="ed-work-no">{pad(i + 1)}</span>
                <EditableText as="h3" {...f('title')} label="Project title" />
                <p className="ed-work-meta">
                  <EditableText {...f('category')} label="Category" /> — <EditableText {...f('location')} label="Location" />,{' '}
                  <EditableText {...f('year')} label="Year" />
                </p>
                <EditableText as="p" {...f('blurb')} label="Short story (shown when opened)" multiline className="ed-work-blurb" placeholder="A sentence or two about this series" />
              </div>
              <Series base={base} project={p} set={set} update={update} />
            </article>
          );
        })}
        <button type="button" className="ed-add-card" onClick={addProject}>
          <Icon name="plus" size={26} />
          <span>New project</span>
          <small>Then add a cover and photos</small>
        </button>
      </div>
    </div>
  );
}
