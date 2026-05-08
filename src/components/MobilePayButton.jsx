import { useState } from 'react';
import { useTranslation } from '../i18n/useTranslation';

/**
 * MobilePay launcher.
 *
 * Opens MobilePay app via bare mobilepay:// scheme and copies
 * amount + phone number to clipboard for manual pasting.
 *
 * NOTE: The old mobilepay://send?amount=X&phone=YYY parameterized
 * deep link no longer works in the current Finnish MobilePay app (2026).
 * The app opens but interprets the URL as a QR code scan, showing
 * "Tuntematon QR-koodi" error. The bare scheme successfully launches
 * the app, and we pre-copy the data for the user.
 *
 * @param {number} amount - Amount in euros
 * @param {string} phone - Recipient phone number (from Users sheet column D)
 * @param {string} childName - Child name for label
 */
export default function MobilePayButton({ amount, phone, childName }) {
  const { t } = useTranslation();
  const [showGuide, setShowGuide] = useState(false);

  if (!phone || !amount) return null;

  const amountFormatted = amount.toFixed(2);

  async function handleClick(e) {
    // Copy amount + phone to clipboard before app switch
    const clipboardText = `${phone} ${amountFormatted}€`;
    try {
      await navigator.clipboard.writeText(clipboardText);
    } catch {
      // Clipboard API may fail in insecure contexts — still proceed
    }

    // Show guide after a short delay (triggers if user returns to PWA)
    // The app switch should clear the timer if successful, but in PWA
    // context we show it when the user comes back
    setTimeout(() => setShowGuide(true), 2000);

    // The <a> href="mobilepay://" handles the actual app launch from user gesture
  }

  return (
    <>
      <a
        href="mobilepay://"
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-600 rounded-lg text-white text-xs font-medium transition-colors no-underline"
        aria-label={t('ui.mobilepay.pay', { amount: amountFormatted, name: childName })}
      >
        <span className="text-base">📱</span>
        <span>{t('ui.dashboard.payWithMobilepay')}</span>
      </a>

      {/* Guide overlay: shown when user returns (or tap to open manually) */}
      {showGuide && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-gray-800 p-6 shadow-xl space-y-4">
            <div className="flex items-center gap-2 text-blue-400">
              <span className="text-xl">📋</span>
              <p className="text-sm font-medium text-white">{t('ui.mobilepay.clipboardTitle')}</p>
            </div>

            <div className="bg-gray-900 rounded-lg p-3 font-mono text-sm text-gray-300">
              <p>📞 <span className="text-white font-semibold">{phone}</span></p>
              <p>💰 <span className="text-white font-semibold">{amountFormatted} €</span></p>
            </div>

            <p className="text-xs text-gray-400">
              {t('ui.mobilepay.instruction')}
            </p>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => setShowGuide(false)}
                className="rounded-lg bg-blue-600 px-4 py-2 text-sm font-semibold text-white hover:bg-blue-500"
              >
                OK
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
