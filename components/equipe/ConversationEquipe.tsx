'use client'

import { useEffect, useState } from 'react'
import { Lightbulb, Loader2, MessageSquareText, UserRound } from 'lucide-react'
import { prenomDe, type Membre } from '@/lib/equipe'

/**
 * Bandeau « équipe » d'une conversation de la boîte mail : qui répond, une
 * note interne invisible du client, et la transformation en idée pour la
 * boîte à idées. Utilisé par /admin/emails (ThreadView) et les tickets.
 */
export default function ConversationEquipe({
  threadId,
  emailId,
  ticketId,
  assignedTo,
}: {
  threadId?: string
  emailId?: string
  ticketId?: string
  assignedTo?: string | null
}) {
  const [membres, setMembres] = useState<Membre[]>([])
  const [responsable, setResponsable] = useState<string | null>(assignedTo ?? null)
  const [notes, setNotes] = useState<any[]>([])
  const [note, setNote] = useState('')
  const [ouvert, setOuvert] = useState(false)
  const [occupe, setOccupe] = useState<string | null>(null)
  const [message, setMessage] = useState<string | null>(null)

  useEffect(() => setResponsable(assignedTo ?? null), [assignedTo, threadId])

  useEffect(() => {
    fetch('/api/equipe/membres')
      .then((r) => (r.ok ? r.json() : { membres: [] }))
      .then((d) => setMembres(d.membres || []))
      .catch(() => {})
  }, [])

  useEffect(() => {
    if (!threadId) return
    setNotes([])
    fetch(`/api/equipe/commentaires?type=conversation&id=${threadId}`)
      .then((r) => (r.ok ? r.json() : { commentaires: [] }))
      .then((d) => {
        setNotes(d.commentaires || [])
        if ((d.commentaires || []).length) setOuvert(true)
      })
      .catch(() => {})
  }, [threadId])

  async function attribuer(id: string | null) {
    if (!threadId) return
    setOccupe('attribution')
    const avant = responsable
    setResponsable(id)
    const r = await fetch('/api/admin/inbox', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ threadIds: [threadId], patch: { assigned_to: id } }),
    })
    if (!r.ok) setResponsable(avant)
    setOccupe(null)
  }

  async function enIdee() {
    setOccupe('idee')
    const r = await fetch('/api/equipe/depuis-retour', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email_id: emailId, ticket_id: ticketId }),
    })
    const d = await r.json().catch(() => ({}))
    setOccupe(null)
    setMessage(r.ok ? 'Idée créée dans la boîte à idées.' : d.error || 'Impossible de créer l’idée.')
    if (r.ok && d.idee_id) setTimeout(() => setMessage(null), 4000)
  }

  async function ajouterNote() {
    if (!note.trim() || !threadId) return
    setOccupe('note')
    const r = await fetch('/api/equipe/commentaires', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entity_type: 'conversation', entity_id: threadId, body: note }),
    })
    const d = await r.json().catch(() => ({}))
    if (r.ok) {
      setNotes((n) => [...n, d.commentaire])
      setNote('')
    }
    setOccupe(null)
  }

  return (
    <div className="mt-3 flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        {threadId && membres.length > 0 && (
          <label className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600">
            <UserRound className="h-3.5 w-3.5" />
            Qui répond :
            <select
              value={responsable || ''}
              onChange={(e) => attribuer(e.target.value || null)}
              disabled={occupe === 'attribution'}
              className="bg-transparent font-medium text-slate-900 outline-none cursor-pointer"
            >
              <option value="">Personne</option>
              {membres.map((m) => (
                <option key={m.id} value={m.id}>
                  {prenomDe(m)}
                </option>
              ))}
            </select>
          </label>
        )}
        {(emailId || ticketId) && (
          <button
            type="button"
            onClick={enIdee}
            disabled={occupe === 'idee'}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-amber-50 text-amber-800 hover:bg-amber-100"
            title="Créer une idée dans la boîte à idées, avec le lien vers ce message"
          >
            {occupe === 'idee' ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Lightbulb className="h-3.5 w-3.5" />}
            En faire une idée
          </button>
        )}
        {threadId && (
          <button
            type="button"
            onClick={() => setOuvert((o) => !o)}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-slate-100 text-slate-600 hover:bg-slate-200"
          >
            <MessageSquareText className="h-3.5 w-3.5" />
            Notes internes{notes.length ? ` (${notes.length})` : ''}
          </button>
        )}
        {message && <span className="text-emerald-700">{message}</span>}
      </div>

      {ouvert && threadId && (
        <div className="rounded-xl border border-amber-200 bg-amber-50/60 p-3 text-xs space-y-2">
          <p className="text-amber-800">Visible par l’équipe uniquement, jamais envoyé au client.</p>
          {notes.map((n) => (
            <div key={n.id}>
              <span className="font-semibold text-slate-800">{prenomDe(n.auteur)}</span>{' '}
              <span className="text-slate-400">{new Date(n.created_at).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' })}</span>
              <p className="text-slate-700 whitespace-pre-wrap">{n.body}</p>
            </div>
          ))}
          <div className="flex gap-2">
            <input
              value={note}
              onChange={(e) => setNote(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && ajouterNote()}
              placeholder="Ajouter une note pour l’équipe"
              className="flex-1 rounded-lg border border-amber-200 bg-white px-2 py-1.5 outline-none focus:ring-2 focus:ring-amber-300"
            />
            <button type="button" onClick={ajouterNote} disabled={occupe === 'note'} className="px-3 rounded-lg bg-amber-600 text-white font-medium">
              Noter
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
