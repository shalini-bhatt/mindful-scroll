import { Download, ExternalLink } from 'lucide-react'
import { Link } from 'react-router-dom'
import { extensionInstallConfig } from '../lib/extension-onboarding'
import { Button } from './ui'

type Props = {
  compact?: boolean
}

export function ExtensionInstallActions({ compact = false }: Props) {
  const { chromeWebStoreUrl, betaZipUrl } = extensionInstallConfig
  return (
    <div className={compact ? 'space-y-2' : 'space-y-3'}>
      {chromeWebStoreUrl ? (
        <a
          className="journal-button journal-button-primary inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#705991] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5f4c7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender"
          href={chromeWebStoreUrl}
          rel="noopener noreferrer"
          target="_blank"
        >
          Install Chrome Extension <ExternalLink size={15} aria-hidden="true" />
        </a>
      ) : betaZipUrl ? (
        <a
          className="journal-button journal-button-primary inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#705991] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5f4c7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender"
          href={betaZipUrl}
          download
        >
          <Download size={15} aria-hidden="true" /> Download Mind Scroll for Chrome
        </a>
      ) : (
        <Button disabled type="button">
          <Download size={15} aria-hidden="true" /> Install Chrome Extension
        </Button>
      )}
      <p className="text-xs leading-5 text-muted">
        {chromeWebStoreUrl
          ? 'The Chrome Web Store listing opens in a new tab.'
          : betaZipUrl
            ? 'Beta ZIP for desktop Chrome. Developer mode installation is required until the store release.'
            : 'Chrome Web Store listing coming soon. The beta package is not available.'}
      </p>
      <Link className="inline-block text-sm font-medium text-accent underline decoration-[#c9b8f0] underline-offset-4 hover:text-ink" to="/install">
        How to install
      </Link>
    </div>
  )
}