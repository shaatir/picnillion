import { useEffect, useState } from 'react'
import { downloadBlob, renderInviteImage } from '../lib/share'

export function SpecialInvite() {
  const [inviteUrl, setInviteUrl] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    let url: string | null = null
    let cancelled = false
    renderInviteImage()
      .then((blob) => {
        if (cancelled) return
        url = URL.createObjectURL(blob)
        setInviteUrl(url)
      })
      .catch(() => {
        if (!cancelled) setInviteUrl(null)
      })
    return () => {
      cancelled = true
      if (url) URL.revokeObjectURL(url)
    }
  }, [])

  async function downloadInvite() {
    setSaving(true)
    try {
      const blob = await renderInviteImage()
      downloadBlob(blob, 'picnillion-invite.png')
    } finally {
      setSaving(false)
    }
  }

  return (
    <section className="panel mt-4 px-4 py-5" id="special-invite">
      <p className="kicker">special invite</p>
      <h3 className="pixel-title mt-3 text-[16px] leading-6">for sf office / workplace managers</h3>
      <p className="mt-3 text-[16px] leading-6 text-[var(--body)]">
        a picnic invite you can save and send.
      </p>
      {inviteUrl ? (
        <img src={inviteUrl} alt="picnillion special invite for sf office and workplace managers" className="keepsake-preview mt-3" />
      ) : (
        <div className="mt-3 border-2 border-[var(--cyan)] bg-[#101820] px-4 py-5 text-center">
          <p className="logo-mark">PICNILLION</p>
          <p className="kicker mt-3">special invite</p>
          <p className="mt-3 text-[16px] text-[var(--body)]">for sf office / workplace managers</p>
        </div>
      )}
      <button type="button" className="primary-btn mt-3" disabled={saving} onClick={downloadInvite}>
        {saving ? 'saving invite…' : 'download invite'}
      </button>
    </section>
  )
}
