import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import {
  ArrowDownToLine, ArrowLeft, ArrowUpRight, Check, ChevronDown, Cloud,
  File, FileArchive, FileAudio, FileImage, FileText, FileVideo, HardDrive,
  LayoutGrid, List, LockKeyhole, LogOut, MoreHorizontal, Plus, Search,
  ShieldCheck, Sparkles, Trash2, UploadCloud, X
} from 'lucide-react'

const API = (import.meta.env.VITE_API_URL || 'https://cloud-file-storage-api-production.up.railway.app/api').replace(/\/$/, '')
const formatBytes = (bytes = 0) => {
  if (!bytes) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const index = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / 1024 ** index).toFixed(index ? 1 : 0)} ${units[index]}`
}
const formatDate = value => value ? new Date(value).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' }) : '—'
const fileIcon = type => {
  if (type?.startsWith('image/')) return FileImage
  if (type?.startsWith('video/')) return FileVideo
  if (type?.startsWith('audio/')) return FileAudio
  if (type?.includes('zip') || type?.includes('compressed')) return FileArchive
  if (type?.includes('pdf') || type?.includes('text')) return FileText
  return File
}

function App() {
  const [token, setToken] = useState(() => localStorage.getItem('vault_token') || '')
  const [mode, setMode] = useState('login')
  const [username, setUsername] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(false)
  const [authLoading, setAuthLoading] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [query, setQuery] = useState('')
  const [view, setView] = useState('grid')
  const [dragging, setDragging] = useState(false)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)
  const [activeMenu, setActiveMenu] = useState(null)
  const inputRef = useRef(null)

  const request = useCallback(async (path, options = {}) => {
    const headers = new Headers(options.headers || {})
    if (token) headers.set('Authorization', `Bearer ${token}`)
    const response = await fetch(`${API}${path}`, { ...options, headers })
    if (!response.ok) {
      let message = `Request failed (${response.status})`
      try {
        const body = await response.json()
        message = body.message || body.error || message
      } catch {}
      if (response.status === 401 || response.status === 403) {
        setToken('')
        localStorage.removeItem('vault_token')
      }
      throw new Error(message)
    }
    return response
  }, [token])

  const loadFiles = useCallback(async () => {
    if (!token) return
    setLoading(true)
    setError('')
    try {
      const response = await request('/files')
      setFiles(await response.json())
    } catch (e) {
      setError(e.message || 'Could not load files.')
    } finally {
      setLoading(false)
    }
  }, [request, token])

  useEffect(() => { loadFiles() }, [loadFiles])

  const filteredFiles = useMemo(() => files.filter(file =>
    file.originalName?.toLowerCase().includes(query.toLowerCase())
  ), [files, query])
  const totalBytes = files.reduce((sum, file) => sum + (file.size || 0), 0)

  async function authenticate(event) {
    event.preventDefault()
    setError('')
    setAuthLoading(true)
    try {
      const payload = mode === 'register' ? { username, email, password } : { username, password }
      const response = await fetch(`${API}/auth/${mode === 'register' ? 'register' : 'login'}`, {
        method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload)
      })
      if (!response.ok) {
        let message = 'Authentication failed.'
        try { const body = await response.json(); message = body.message || body.error || message } catch {}
        throw new Error(message)
      }
      if (mode === 'register') {
        setMode('login')
        setNotice('Account created. Sign in with your new credentials.')
      } else {
        const data = await response.json()
        localStorage.setItem('vault_token', data.token)
        setToken(data.token)
        setNotice('Signed in successfully.')
      }
    } catch (e) {
      setError(e.message || 'Could not connect to the server.')
    } finally { setAuthLoading(false) }
  }

  function logout() {
    localStorage.removeItem('vault_token')
    setToken('')
    setFiles([])
    setPassword('')
    setNotice('')
    setError('')
  }

  async function uploadFiles(selected) {
    const list = Array.from(selected || [])
    if (!list.length) return
    setUploading(true)
    setUploadProgress(0)
    setError('')
    try {
      for (let index = 0; index < list.length; index++) {
        const form = new FormData()
        form.append('file', list[index])
        await request('/files/upload', { method: 'POST', body: form })
        setUploadProgress(Math.round(((index + 1) / list.length) * 100))
      }
      setNotice(list.length === 1 ? 'File uploaded.' : `${list.length} files uploaded.`)
      await loadFiles()
    } catch (e) { setError(e.message || 'Upload failed.') }
    finally {
      setUploading(false)
      if (inputRef.current) inputRef.current.value = ''
    }
  }

  async function downloadFile(file) {
    setActiveMenu(null)
    try {
      const response = await request(`/files/${file.id}/download`)
      const blob = await response.blob()
      const url = URL.createObjectURL(blob)
      const anchor = document.createElement('a')
      anchor.href = url
      anchor.download = file.originalName || 'download'
      document.body.appendChild(anchor)
      anchor.click()
      anchor.remove()
      URL.revokeObjectURL(url)
    } catch (e) { setError(e.message || 'Download failed.') }
  }

  async function deleteFile(file) {
    setActiveMenu(null)
    if (!window.confirm(`Delete "${file.originalName}"? This cannot be undone.`)) return
    try {
      await request(`/files/${file.id}`, { method: 'DELETE' })
      setFiles(current => current.filter(item => item.id !== file.id))
      setNotice('File deleted.')
    } catch (e) { setError(e.message || 'Delete failed.') }
  }

  if (!token) return (
    <main className="auth-shell">
      <div className="auth-art">
        <div className="brand brand-light"><span className="brand-mark"><Cloud size={21} /></span><span>vault<span className="brand-dot">.</span></span></div>
        <div className="art-copy">
          <div className="eyebrow"><span className="eyebrow-line" /> YOUR FILES, IN THEIR PLACE</div>
          <h1>A calmer place<br />for your <em>digital life.</em></h1>
          <p>Keep important files together. Access them securely, whenever you need them.</p>
          <div className="art-orbit"><div className="orbit-ring ring-one" /><div className="orbit-ring ring-two" /><div className="orbit-core"><Cloud size={42} strokeWidth={1.3} /></div><span className="orbit-chip chip-one"><FileText size={16} /></span><span className="orbit-chip chip-two"><FileImage size={16} /></span><span className="orbit-chip chip-three"><LockKeyhole size={16} /></span></div>
        </div>
        <div className="art-footer"><span>PRIVATE BY DESIGN</span><span>BUILT FOR EVERYDAY WORK</span></div>
      </div>
      <section className="auth-panel">
        <div className="auth-top"><span>PERSONAL CLOUD STORAGE</span><span className="secure-label"><ShieldCheck size={14} /> Secure workspace</span></div>
        <div className="auth-card">
          <div className="auth-icon"><Cloud size={23} /></div>
          <p className="section-kicker">{mode === 'login' ? 'WELCOME BACK' : 'GET STARTED'}</p>
          <h2>{mode === 'login' ? 'Sign in to Vault' : 'Create your account'}</h2>
          <p className="auth-subtitle">{mode === 'login' ? 'Your files are right where you left them.' : 'Set up your personal file workspace in seconds.'}</p>
          {notice && <div className="notice"><Check size={15} />{notice}</div>}
          {error && <div className="error-message">{error}</div>}
          <form onSubmit={authenticate} className="auth-form">
            <label>Username<input value={username} onChange={e => setUsername(e.target.value)} placeholder="Enter your username" minLength={3} required autoComplete="username" /></label>
            {mode === 'register' && <label>Email address<input type="email" value={email} onChange={e => setEmail(e.target.value)} placeholder="you@example.com" required autoComplete="email" /></label>}
            <label>Password<input type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="At least 8 characters" minLength={mode === 'register' ? 8 : undefined} required autoComplete={mode === 'login' ? 'current-password' : 'new-password'} /></label>
            <button className="primary-btn auth-submit" disabled={authLoading}>{authLoading ? 'Please wait…' : mode === 'login' ? 'Sign in' : 'Create account'} <ArrowUpRight size={17} /></button>
          </form>
          <p className="switch-auth">{mode === 'login' ? "New to Vault?" : 'Already have an account?'} <button onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError(''); setNotice('') }}>{mode === 'login' ? 'Create an account' : 'Sign in'}</button></p>
        </div>
        <div className="auth-bottom"><span>© 2026 VAULT CLOUD</span><span><LockKeyhole size={12} /> Your workspace stays yours</span></div>
      </section>
    </main>
  )

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand"><span className="brand-mark"><Cloud size={20} /></span><span>vault<span className="brand-dot">.</span></span></div>
        <div className="workspace-switch"><div className="workspace-avatar">P</div><div><strong>Personal space</strong><small>Free workspace</small></div><ChevronDown size={15} /></div>
        <p className="nav-label">WORKSPACE</p>
        <button className="nav-item active"><LayoutGrid size={17} /> My files <span>{files.length}</span></button>
        <div className="sidebar-bottom">
          <div className="storage-card"><div className="storage-heading"><HardDrive size={15} /><span>Storage used</span></div><strong>{formatBytes(totalBytes)}</strong><div className="storage-track"><span style={{ width: '0%' }} /></div><small>Usage shown from uploaded files</small></div>
          <div className="profile-row"><div className="profile-avatar">{username?.[0]?.toUpperCase() || 'U'}</div><div className="profile-info"><strong>{username || 'Your account'}</strong><small>Personal account</small></div><button className="icon-btn" onClick={logout} title="Sign out"><LogOut size={17} /></button></div>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar"><div className="breadcrumb">Workspace <span>/</span> <strong>My files</strong></div><div className="top-actions"><span className="connection"><span /> Connected</span><button className="avatar-small">{username?.[0]?.toUpperCase() || 'U'}</button></div></header>
        <div className="page-wrap">
          <section className="welcome-row"><div><div className="eyebrow dark-eyebrow"><span className="eyebrow-line" /> YOUR PERSONAL WORKSPACE</div><h1>My files<span className="title-period">.</span></h1><p>Everything you need, neatly in one place.</p></div><button className="primary-btn upload-top" onClick={() => inputRef.current?.click()} disabled={uploading}><Plus size={17} /> Upload files</button></section>

          <section className="stats-row">
            <div className="stat-card"><div className="stat-icon"><File size={18} /></div><div><small>Total files</small><strong>{files.length}</strong><span>In your workspace</span></div></div>
            <div className="stat-card"><div className="stat-icon"><HardDrive size={18} /></div><div><small>Storage used</small><strong>{formatBytes(totalBytes)}</strong><span>Across all files</span></div></div>
            <div className="stat-card"><div className="stat-icon"><ShieldCheck size={18} /></div><div><small>File access</small><strong>Private</strong><span>Account protected</span></div></div>
          </section>

          <section className={`dropzone ${dragging ? 'dragging' : ''} ${uploading ? 'is-uploading' : ''}`}
            onDragOver={e => { e.preventDefault(); setDragging(true) }}
            onDragLeave={e => { if (!e.currentTarget.contains(e.relatedTarget)) setDragging(false) }}
            onDrop={e => { e.preventDefault(); setDragging(false); uploadFiles(e.dataTransfer.files) }}>
            <div className="drop-icon"><UploadCloud size={23} /></div>
            <div className="drop-copy"><strong>{uploading ? 'Uploading your files…' : 'Drop files here to upload'}</strong><span>{uploading ? 'Please keep this page open until the upload finishes.' : 'Or browse from your device · Up to 100 MB per file'}</span></div>
            {uploading ? <strong className="progress-value">{uploadProgress}%</strong> : <button className="outline-btn" onClick={() => inputRef.current?.click()}>Browse files</button>}
            {uploading && <div className="progress-track"><span style={{ width: `${uploadProgress}%` }} /></div>}
          </section>
          {error && <div className="inline-alert"><span>{error}</span><button onClick={() => setError('')}><X size={15} /></button></div>}
          {notice && <div className="inline-notice"><Check size={15} />{notice}<button onClick={() => setNotice('')}><X size={14} /></button></div>}

          <section className="files-section">
            <div className="files-heading"><div><h2>All files</h2><span>{files.length} {files.length === 1 ? 'item' : 'items'}</span></div><div className="file-controls"><div className="search-box"><Search size={16} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="Search files…" /></div><div className="view-toggle"><button className={view === 'grid' ? 'selected' : ''} onClick={() => setView('grid')} aria-label="Grid view"><LayoutGrid size={16} /></button><button className={view === 'list' ? 'selected' : ''} onClick={() => setView('list')} aria-label="List view"><List size={17} /></button></div></div></div>

            {loading ? <div className="empty-state"><div className="loader" /><strong>Loading your files</strong><span>Fetching your workspace…</span></div>
              : filteredFiles.length === 0 ? <div className="empty-state"><div className="empty-icon"><Cloud size={28} /></div><strong>{query ? 'No matching files' : 'Your workspace is ready'}</strong><span>{query ? 'Try another search term.' : 'Upload your first file to see it here.'}</span>{!query && <button className="text-btn" onClick={() => inputRef.current?.click()}>Upload your first file <ArrowUpRight size={15} /></button>}</div>
              : <div className={view === 'grid' ? 'file-grid' : 'file-list'}>
                {filteredFiles.map(file => { const Icon = fileIcon(file.contentType); return (
                  <article className={view === 'grid' ? 'file-card' : 'file-row'} key={file.id}>
                    <div className="file-type-icon"><Icon size={21} /></div>
                    <div className="file-info"><strong title={file.originalName}>{file.originalName}</strong><span>{formatBytes(file.size)} <i /> {formatDate(file.uploadedAt)}</span></div>
                    <div className="file-actions"><button className="icon-btn" onClick={() => downloadFile(file)} title="Download"><ArrowDownToLine size={17} /></button><div className="menu-wrap"><button className="icon-btn" onClick={() => setActiveMenu(activeMenu === file.id ? null : file.id)} title="More actions"><MoreHorizontal size={18} /></button>{activeMenu === file.id && <div className="action-menu"><button onClick={() => downloadFile(file)}><ArrowDownToLine size={15} /> Download</button><button className="danger-action" onClick={() => deleteFile(file)}><Trash2 size={15} /> Delete</button></div>}</div></div>
                  </article>
                )})}
              </div>}
          </section>
          <footer className="page-footer"><span>VAULT CLOUD STORAGE</span><span><LockKeyhole size={12} /> Files are associated with your account</span></footer>
        </div>
      </main>
      <input ref={inputRef} type="file" multiple hidden onChange={e => uploadFiles(e.target.files)} />
    </div>
  )
}

export default App
