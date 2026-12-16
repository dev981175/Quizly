import { useEffect, useMemo, useState } from 'react'
import { ArrowRight, FileText, Plus, Search, StickyNote, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api.js'

const NOTE_COLORS = ['sage', 'sand', 'sky']

export default function StudyNotesPage({ user, onLogin }) {
  const [notes, setNotes] = useState([])
  const [activeId, setActiveId] = useState('')
  const [title, setTitle] = useState('')
  const [body, setBody] = useState('')
  const [tag, setTag] = useState('Quick thought')
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All notes')
  const [loading, setLoading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!user) return
    let alive = true
    setLoading(true)
    api('/notes')
      .then((data) => {
        if (alive) setNotes(data.notes || [])
      })
      .catch((requestError) => {
        if (alive) setError(requestError.message)
      })
      .finally(() => {
        if (alive) setLoading(false)
      })
    return () => {
      alive = false
    }
  }, [user])

  const filteredNotes = useMemo(() => {
    const query = search.trim().toLowerCase()
    return notes.filter((note) => {
      const matchesSearch = `${note.title} ${note.body} ${note.tag}`.toLowerCase().includes(query)
      return matchesSearch && (filter === 'All notes' || note.tag === filter)
    })
  }, [notes, search, filter])
  const tags = useMemo(() => ['All notes', ...new Set(notes.map((note) => note.tag))], [notes])

  function startNewNote() {
    setActiveId('')
    setTitle('')
    setBody('')
    setTag('Quick thought')
    setError('')
    setNotice('')
  }

  function selectNote(note) {
    setActiveId(note._id)
    setTitle(note.title)
    setBody(note.body)
    setTag(note.tag)
    setError('')
    setNotice('')
  }

  async function saveNote(event) {
    event.preventDefault()
    if (!title.trim() || !body.trim()) return
    setSaving(true)
    setError('')
    setNotice('')
    try {
      const data = await api(activeId ? `/notes/${activeId}` : '/notes', {
        method: activeId ? 'PATCH' : 'POST',
        body: JSON.stringify({ title: title.trim(), body: body.trim(), tag }),
      })
      setNotes((current) => [data.note, ...current.filter((note) => note._id !== data.note._id)])
      setActiveId(data.note._id)
      setTitle(data.note.title)
      setBody(data.note.body)
      setTag(data.note.tag)
      setNotice('Note saved to your account.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  async function deleteNote() {
    if (!activeId) return
    setSaving(true)
    setError('')
    try {
      await api(`/notes/${activeId}`, { method: 'DELETE' })
      setNotes((current) => current.filter((note) => note._id !== activeId))
      startNewNote()
      setNotice('Note deleted.')
    } catch (requestError) {
      setError(requestError.message)
    } finally {
      setSaving(false)
    }
  }

  if (!user) {
    return (
      <section className="learning-page notes-page">
        <header className="learning-page-heading">
          <div>
            <div className="welcome-kicker">
              <span className="kicker-rule" /> KEEP THE GOOD IDEAS
            </div>
            <h1>
              Study notes<span className="title-period">.</span>
            </h1>
            <p>Capture the ideas you want to remember and find them when you need them.</p>
          </div>
          <span className="notes-count">
            <StickyNote size={16} /> Your private notebook
          </span>
        </header>
        <div className="practice-empty notes-signin">
          <span className="practice-empty-icon">
            <StickyNote size={22} />
          </span>
          <h2>Your notes belong to you</h2>
          <p>Sign in to create a private notebook that stays with your account.</p>
          <button className="button button-primary" onClick={onLogin}>
            Sign in to open notes <ArrowRight size={15} />
          </button>
        </div>
      </section>
    )
  }

  return (
    <section className="learning-page notes-page">
      <header className="learning-page-heading">
        <div>
          <div className="welcome-kicker">
            <span className="kicker-rule" /> SAVE WHAT YOU LEARN
          </div>
          <h1>
            Study notes<span className="title-period">.</span>
          </h1>
          <p>A quiet space for useful ideas, reminders, and little breakthroughs.</p>
        </div>
        <span className="notes-count">
          <StickyNote size={16} /> {notes.length} {notes.length === 1 ? 'note' : 'notes'}
        </span>
      </header>
      <div className="notes-toolbar">
        <label className="notes-search">
          <Search size={17} />
          <span className="sr-only">Search notes</span>
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search your notes"
          />
        </label>
        <div className="notes-filters" role="group" aria-label="Filter notes by category">
          {tags.map((item) => (
            <button
              key={item}
              className={filter === item ? 'notes-filter-active' : ''}
              onClick={() => setFilter(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <button className="button button-primary notes-new-button" onClick={startNewNote}>
          <Plus size={16} /> New note
        </button>
      </div>
      {error && (
        <p className="inline-error notes-alert" role="alert">
          {error}
        </p>
      )}
      {notice && (
        <p className="notes-notice" role="status">
          {notice}
        </p>
      )}
      <div className="notes-layout">
        <aside className="notes-list" aria-label="Your notes">
          {loading ? (
            <div className="notes-list-empty" aria-busy="true">
              Loading your notebook…
            </div>
          ) : filteredNotes.length ? (
            filteredNotes.map((note, index) => (
              <button
                key={note._id}
                className={`note-list-item ${activeId === note._id ? 'note-list-active' : ''}`}
                onClick={() => selectNote(note)}
              >
                <span
                  className={`note-list-mark note-color-${NOTE_COLORS[index % NOTE_COLORS.length]}`}
                >
                  <FileText size={17} />
                </span>
                <span className="note-list-copy">
                  <strong>{note.title}</strong>
                  <small>
                    {note.body.slice(0, 62)}
                    {note.body.length > 62 ? '…' : ''}
                  </small>
                  <span>
                    {note.tag} <i>·</i>{' '}
                    {new Date(note.updatedAt).toLocaleDateString(undefined, {
                      month: 'short',
                      day: 'numeric',
                    })}
                  </span>
                </span>
              </button>
            ))
          ) : (
            <div className="notes-list-empty">
              <StickyNote size={20} />
              <strong>
                {search || filter !== 'All notes' ? 'No notes found' : 'Your notebook is ready'}
              </strong>
              <span>
                {search || filter !== 'All notes'
                  ? 'Try a different search or filter.'
                  : 'Start with one thought worth remembering.'}
              </span>
            </div>
          )}
        </aside>
        <form className="note-editor" onSubmit={saveNote}>
          <div className="note-editor-top">
            <span>
              <span className="note-live-dot" /> PRIVATE NOTE
            </span>
            {activeId && (
              <button
                type="button"
                className="icon-button note-delete"
                onClick={deleteNote}
                disabled={saving}
                aria-label="Delete note"
              >
                <Trash2 size={17} />
              </button>
            )}
          </div>
          <label className="sr-only" htmlFor="note-title">
            Note title
          </label>
          <input
            id="note-title"
            className="note-title-input"
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            placeholder="Give this note a title"
            maxLength={120}
            required
          />
          <div className="note-editor-meta">
            <label htmlFor="note-tag">Filed under</label>
            <select id="note-tag" value={tag} onChange={(event) => setTag(event.target.value)}>
              <option>Quick thought</option>
              <option>Key concept</option>
              <option>Question</option>
              <option>To revisit</option>
            </select>
            <span>{body.length}/3000</span>
          </div>
          <label className="sr-only" htmlFor="note-body">
            Note content
          </label>
          <textarea
            id="note-body"
            value={body}
            onChange={(event) => setBody(event.target.value)}
            placeholder="Write down a useful idea, a question to explore, or something you want to remember…"
            maxLength={3000}
            required
          />
          <div className="note-editor-footer">
            <span>
              {activeId
                ? `Last updated ${new Date(notes.find((note) => note._id === activeId)?.updatedAt || Date.now()).toLocaleDateString()}`
                : 'Only you can see your notes'}
            </span>
            <button
              className="button button-primary"
              type="submit"
              disabled={saving || !title.trim() || !body.trim()}
            >
              {saving ? 'Saving…' : activeId ? 'Save changes' : 'Save note'}{' '}
              <ArrowRight size={15} />
            </button>
          </div>
        </form>
      </div>
      {filteredNotes.length === 0 && !loading && (
        <button className="notes-mobile-create" onClick={startNewNote}>
          <X size={14} /> Clear selection
        </button>
      )}
    </section>
  )
}
