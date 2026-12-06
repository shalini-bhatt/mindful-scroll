import { ArrowLeft } from 'lucide-react'
import { Link } from 'react-router-dom'
import { extensionInstallConfig } from '../lib/extension-onboarding'
import { ExtensionInstallActions } from './ExtensionInstallActions'
import { Banner, Card, Logo, PageHeader } from './ui'

export function InstallGuide() {
  const storeAvailable = Boolean(extensionInstallConfig.chromeWebStoreUrl)
  return (
    <div className="journal-auth min-h-screen px-5 py-8 text-ink sm:px-8 sm:py-12">
      <div className="mx-auto max-w-3xl">
        <Logo to="/login" />
        <main className="mt-10">
          <PageHeader eyebrow="Browser setup" title="Install Mind Scroll for Chrome." text="The extension records YouTube active time and playback separately on this device. Optional account pairing syncs those records to your dashboard; it does not measure attention." />
          <div className="mb-5">
            <ExtensionInstallActions />
          </div>
          <div className="mb-5">
            <Banner>
              Requires desktop Chrome. {storeAvailable
                ? 'Install through the official Chrome Web Store listing above.'
                : 'Developer mode installation is temporary beta distribution; it is not the final Chrome Web Store installation.'}
            </Banner>
          </div>
          <Card>
            {storeAvailable ? (
              <ol className="space-y-5 text-sm leading-6 text-muted">
                <li><span className="font-semibold text-ink">1. Install from the Chrome Web Store.</span> Use the official listing button above and follow Chrome's prompts.</li>
                <li><span className="font-semibold text-ink">2. Pin Mind Scroll.</span> Open Chrome's Extensions puzzle-piece menu and pin Mind Scroll so its popup is easy to reach.</li>
              </ol>
            ) : (
              <>
                <ol className="space-y-5 text-sm leading-6 text-muted">
                  <li><span className="font-semibold text-ink">1. Download the beta ZIP.</span> Use the download button above; it serves the official package from this website.</li>
                  <li><span className="font-semibold text-ink">2. Extract the ZIP.</span> Keep the extracted folder somewhere you can find again; select the folder containing <code className="rounded bg-sand px-1.5 py-0.5 text-xs text-ink">manifest.json</code>.</li>
                  <li><span className="font-semibold text-ink">3. Open Chrome extensions.</span> Enter <code className="rounded bg-sand px-1.5 py-0.5 text-xs text-ink">chrome://extensions</code> in Chrome's address bar.</li>
                  <li><span className="font-semibold text-ink">4. Enable Developer mode.</span> Turn on the switch near the top-right of the extensions page.</li>
                  <li><span className="font-semibold text-ink">5. Load the extension.</span> Choose <span className="font-medium text-ink">Load unpacked</span>, then select the extracted extension folder.</li>
                  <li><span className="font-semibold text-ink">6. Pin Mind Scroll.</span> Open Chrome's Extensions puzzle-piece menu and pin Mind Scroll so its popup is easy to reach.</li>
                </ol>
                <p className="mt-6 border-t border-line pt-4 text-xs leading-5 text-muted">
                  Developer mode and Load unpacked are temporary beta distribution steps. They are not the final public Chrome Web Store installation process.
                </p>
              </>
            )}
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