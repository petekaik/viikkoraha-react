import { useState, useRef, useEffect } from 'react';
import { useTranslation } from '../i18n/useTranslation';

/**
 * MobilePay deep link button.
 *
 * Opens MobilePay app via mobilepay:// deep link on click.
 * Parameters: amount (€) and recipient phone number are passed in the URL.
 *
 * NOTE: This uses an undocumented URL scheme (mobilepay://send).
 * It may work on Finnish MobilePay but is NOT officially supported by Vipps MobilePay.
 * Test on your target device. If it stops working, fallback instructions are shown.
 *
 * @param {number} amount - Amount in euros
 * @param {string} phone - Recipient phone number (from Users sheet column D)
 * @param {string} childName - Child name for label
 */
export default function MobilePayButton({ amount, phone, childName }) {
  const { t } = useTranslation();
  const [fallbackShown, setFallbackShown] = useState(false);
  const buttonRef = useRef(null);

  // Detect if app opened successfully: if after 1.5s the page didn't lose focus, show fallback
  useEffect(() => {
    if (!fallbackShown) return;
    // Don't auto-hide fallback — user must dismiss it
  }, [fallbackShown]);

  if (!phone || !amount) return null;

  const amountFormatted = amount.toFixed(2);
  const deepLink = `mobilepay://send?amount=${amountFormatted}&phone=${phone}`;

  function handleClick(e) {
    // Let the browser handle the deep link directly from <a> href
    // This is critical: the click must come from a real user gesture,
    // not programmatic navigation, or the OS blocks the app-switch.

    // Set a timer to detect if we're still on the page (app didn't open)
    const timer = setTimeout(() => {
      setFallbackShown(true);
    }, 1500);

    // Clean up if we navigate away (app opened)
    window.addEventListener('blur', () => clearTimeout(timer), { once: true });
    // Also clean up on pagehide/visibilitychange (iOS PWA)
    const cleanup = () => clearTimeout(timer);
    window.addEventListener('pagehide', cleanup, { once: true });
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) cleanup();
    }, { once: true });
  }

  return (
    <>
      <a
        ref={buttonRef}
        href={deepLink}
        onClick={handleClick}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-blue-700 hover:bg-blue-600 rounded-lg text-white text-xs font-medium transition-colors no-underline"
        aria-label={t('ui.mobilepay.pay', { amount: amountFormatted, name: childName })}
      >
        <span className="text-base">📱</span>
        <span>{t('ui.dashboard.payWithMobilepay')}</span>
      </a>

      {/* Fallback overlay: shown if app didn't open */}
      {fallbackShown && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm">
          <div className="mx-4 w-full max-w-sm rounded-2xl bg-gray-800 p-6 shadow-xl">
            <p className="text-sm text-gray-300 mb-4">
              {t('ui.mobilepay.fallback', {
                amount: amountFormatted,
                phone: phone,
              })}
            </p>
            <div className="flex justify-end">
              <button
                onClick={() => setFallbackShown(false)}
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
