import { useState } from 'react';
import { Check, Copy, X } from 'lucide-react';
import { SAMPLE_GOOGLE_SHEET_CSV } from '../data/demoBusinesses';
import { BOOTSTRAPPED_ADMIN_EMAIL } from '../lib/firebase';

interface SetupGuideModalProps {
  open: boolean;
  onClose: () => void;
}

export function SetupGuideModal({ open, onClose }: SetupGuideModalProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  if (!open) return null;

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text).then(() => {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 1800);
    }).catch(() => {});
  };

  const storageRulesSnippet = `rules_version = '2';
service firebase.storage {
  match /b/{bucket}/o {
    match /businesses/{businessId}/{assetType}/{fileName} {
      allow read: if true;
      allow write: if request.auth != null &&
        request.auth.token.email_verified == true &&
        (
          request.auth.token.email.lower() in ['kumaranshivam57@gmail.com', 'enggific@gmail.com'] ||
          firestore.exists(/databases/(default)/documents/admins/$(request.auth.uid))
        ) &&
        request.resource.size < 5 * 1024 * 1024 &&
        request.resource.contentType.matches('image/.*');
    }
  }
}`;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="setup-guide-title"
    >
      <div className="max-h-[88vh] w-full max-w-3xl overflow-y-auto border border-[#E5E0D8] bg-[#FAF8F5] text-[#18181B]">
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#E5E0D8] bg-[#FAF8F5] px-6 py-4">
          <div>
            <h2
              id="setup-guide-title"
              className="text-xl font-semibold"
              style={{ fontFamily: 'var(--font-display)' }}
            >
              Directory & Google Sheets Setup Guide
            </h2>
            <p className="mt-0.5 text-xs text-[#52525B]">
              Firebase Auth, Firestore & Storage rules, and per-business Google Sheet publishing
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close setup guide"
            className="flex h-10 w-10 items-center justify-center border border-[#E5E0D8] bg-white text-[#18181B] hover:bg-[#F2EFE9]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="space-y-8 p-6 text-sm leading-relaxed">
          <section className="space-y-2">
            <h3 className="text-base font-semibold">1. Connecting a Shop Owner&apos;s Google Sheet</h3>
            <p className="text-[#52525B]">
              Each business maintains its own spreadsheet so shopkeepers never see or touch another store&apos;s data.
            </p>
            <ol className="list-decimal space-y-1.5 pl-5 text-[#27272A]">
              <li>Create a Google Sheet with exact header columns in Row 1: <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Section_Type</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Title</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Description</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Price</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Image_URL</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Category</code>, <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">In_Stock</code>.</li>
              <li>Set <code className="bg-[#F2EFE9] px-1.5 py-0.5 font-mono text-xs">Section_Type</code> to <code className="font-mono text-xs">INFO</code>, <code className="font-mono text-xs">OFFER</code>, or <code className="font-mono text-xs">PRODUCT</code>.</li>
              <li>Click <strong>Share</strong> → <strong>Anyone with the link</strong> (Viewer) or <strong>File → Share → Publish to web</strong>.</li>
              <li>Copy the Sheet ID from the URL (<code className="font-mono text-xs">docs.google.com/spreadsheets/d/SHEET_ID/edit</code>) and paste it into the Admin Dashboard along with an optional Tab Name, then click <strong>Verify Sheet</strong>.</li>
            </ol>

            <div className="mt-3 border border-[#E5E0D8] bg-white p-4">
              <div className="mb-2 flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wide text-[#52525B]">
                  Sample CSV Template
                </span>
                <button
                  type="button"
                  onClick={() => copyText('csv', SAMPLE_GOOGLE_SHEET_CSV)}
                  className="inline-flex items-center gap-1.5 border border-[#E5E0D8] px-3 py-1.5 text-xs font-medium hover:bg-[#F2EFE9]"
                >
                  {copiedId === 'csv' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                  <span>{copiedId === 'csv' ? 'Copied CSV' : 'Copy Template'}</span>
                </button>
              </div>
              <pre className="overflow-x-auto font-mono text-xs leading-relaxed text-[#27272A]">
                {SAMPLE_GOOGLE_SHEET_CSV}
              </pre>
            </div>
          </section>

          <section className="space-y-2 border-t border-[#E5E0D8] pt-6">
            <h3 className="text-base font-semibold">2. Firebase Authentication & Firestore Security</h3>
            <p className="text-[#52525B]">
              Firestore and Google Sign-In are pre-configured in <code className="font-mono text-xs">firestore.rules</code>. Public visitors can read published stores (<code className="font-mono text-xs">isPublished == true</code>), while writes are strictly limited to verified Admin accounts (<code className="font-mono text-xs">{BOOTSTRAPPED_ADMIN_EMAIL}</code> or UIDs registered in <code className="font-mono text-xs">/admins</code>).
            </p>
          </section>

          <section className="space-y-2 border-t border-[#E5E0D8] pt-6">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">3. Firebase Storage Rules (Admin Uploads)</h3>
              <button
                type="button"
                onClick={() => copyText('storage', storageRulesSnippet)}
                className="inline-flex items-center gap-1.5 border border-[#E5E0D8] bg-white px-3 py-1.5 text-xs font-medium hover:bg-[#F2EFE9]"
              >
                {copiedId === 'storage' ? <Check className="h-3.5 w-3.5 text-[#16A34A]" /> : <Copy className="h-3.5 w-3.5" />}
                <span>{copiedId === 'storage' ? 'Copied Rules' : 'Copy storage.rules'}</span>
              </button>
            </div>
            <p className="text-[#52525B]">
              Enable Firebase Storage in your Firebase Console and paste these rules (also saved in <code className="font-mono text-xs">storage.rules</code>). If Storage is not enabled yet, the Admin Console automatically provides a direct Image URL input fallback.
            </p>
            <pre className="overflow-x-auto border border-[#E5E0D8] bg-white p-4 font-mono text-xs leading-relaxed text-[#27272A]">
              {storageRulesSnippet}
            </pre>
          </section>
        </div>
      </div>
    </div>
  );
}
