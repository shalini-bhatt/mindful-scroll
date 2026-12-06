import { ArrowLeft, Download } from 'lucide-react'
import { Link } from 'react-router-dom'
import { extensionInstallConfig } from '../lib/extension-onboarding'
import { Banner, Card, Logo, PageHeader } from './ui'

export function InstallGuide() {
  const { betaZipUrl } = extensionInstallConfig
  return (
    <div className="journal-auth min-h-screen px-5 py-8 text-ink sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Logo to="/login" />
        <main className="mt-10">
          <PageHeader eyebrow="Browser setup" title="Install the beta extension." text="Mind Scroll uses its Chrome extension to record local YouTube viewing activity for your dashboard. You choose whether to pair and sync it." />
          {!betaZipUrl ? (
            <div className="mb-5">
              <Banner tone="warn">
                The official beta extension ZIP is not available yet. Download it only from the Mind Scroll team once a verified package is published. The Chrome Web Store release will replace this temporary beta process.
              </Banner>
            </div>
          ) : (
            <div className="mb-5">
              <a className="journal-button journal-button-primary inline-flex min-h-10 items-center justify-center gap-2 rounded-xl bg-[#705991] px-4 py-2.5 text-sm font-medium text-white transition hover:bg-[#5f4c7a] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-lavender" href={betaZipUrl} rel="noopener noreferrer" target="_blank">
                <Download size={15} aria-hidden="true" /> Download official beta extension ZIP
              </a>
            </div>
          )}
          <Card>
            <ol className="space-y-5 text-sm leading-6 text-muted">
              <li><span className="font-semibold text-ink">1. Download the official beta ZIP.</span> Use the download link above when it is available.</li>
              <li><span className="font-semibold text-ink">2. Extract the ZIP.</span> Keep the extracted folder somewhere you can find again; select the folder containing <code className="rounded bg-sand px-1.5 py-0.5 text-xs text-ink">manifest.json</code>.</li>
              <li><span className="font-semibold text-ink">3. Open Chrome extensions.</span> Enter <code className="rounded bg-sand px-1.5 py-0.5 text-xs text-ink">chrome://extensions</code> in Chrome's address bar.</li>
              <li><span className="font-semibold text-ink">4. Enable Developer mode.</span> Turn on the switch near the top-right of the extensions page.</li>
              <li><span className="font-semibold text-ink">5. Load the extension.</span> Choose <span className="font-medium text-ink">Load unpacked</span>, then select the extracted extension folder.</li>
              <li><span className="font-semibold text-ink">6. Pin Mind Scroll.</span> Open Chrome's Extensions puzzle-piece menu and pin Mind Scroll so its popup is easy to reach.</li>
            </ol>
            <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-muted">
              Developer mode and Load unpacked are temporary beta distribution steps. They are not the final public Chrome Web Store installation process.
            </p>
          </Card>
          <Card className="mt-4">
            <h2 className="font-serif text-xl text-ink">Connect your browser</h2>
            <p className="mt-2 text-sm leading-6 text-muted">After installing, sign in with your Supabase account. In Settings → Account &amp; data, create a one-time pairing code. Open the extension popup, choose Dashboard sync, and enter that code before it expires.</p>
            <p className="mt-2 text-xs leading-5 text-muted">Pairing codes are private and short-lived. Never send one to anyone else.</p>
          </Card>
          <Link className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-accent hover:text-ink" to="/login"><ArrowLeft size={15} aria-hidden="true" /> Back to Mind Scroll</Link>
        </main>
      </div>
    </div>
  )
}