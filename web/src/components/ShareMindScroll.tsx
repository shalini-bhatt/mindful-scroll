import { useState } from 'react'
import { Check, Copy, Share2 } from 'lucide-react'
import { Button } from './ui'
import { publicSharePayload, sharePublicSite } from '../lib/sharing'

export function ShareMindScroll() {
  const [feedback, setFeedback] = useState('')

  async function share() {
    setFeedback('')
    const payload = publicSharePayload(window.location.origin)
    const nativeShare = typeof navigator.share === 'function'
      ? (value: typeof payload) => navigator.share(value)
      : undefined
    try {
      const result = await sharePublicSite(payload, nativeShare, (url) => navigator.clipboard.writeText(url))
      setFeedback(result === 'shared' ? 'Mind Scroll shared.' : result === 'copied' ? 'Mind Scroll link copied.' : 'Sharing cancelled.')
    } catch {
      setFeedback('Could not share the link. Use Copy link instead.')
    }
  }

  async function copyLink() {
    setFeedback('')
    try {
      await navigator.clipboard.writeText(publicSharePayload(window.location.origin).url)
      setFeedback('Mind Scroll link copied.')
    } catch {
      setFeedback('Could not copy the link. Check clipboard permissions and try again.')
    }
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button onClick={() => void share()} type="button" variant="secondary">
        <Share2 size={15} aria-hidden="true" /> Share Mind Scroll
      </Button>
      <Button onClick={() => void copyLink()} type="button" variant="ghost">
        <Copy size={15} aria-hidden="true" /> Copy link
      </Button>
      {feedback ? (
        <span aria-live="polite" className="inline-flex items-center gap-1 text-xs text-muted" role="status">
          {feedback === 'Mind Scroll link copied.' || feedback === 'Mind Scroll shared.' ? <Check size={14} aria-hidden="true" /> : null}
          {feedback}
        </span>
      ) : null}
    </div>
  )
}