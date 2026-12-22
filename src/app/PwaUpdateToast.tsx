import { useState, type FunctionComponent } from 'react';
import { useTranslation } from 'react-i18next';
import { useRegisterSW } from 'virtual:pwa-register/react';

import { Button } from '@/shared/ui/button';

// Per tab session. Bump the suffix when the meaning changes, or installed clients keep the old flag.
const DISMISSED_KEY = 'pwa-update-dismissed-v1';

// The only way to apply a waiting service worker (`registerType: 'prompt'`).
export const PwaUpdateToast: FunctionComponent = () => {
    const { t } = useTranslation('common');
    const {
        needRefresh: [needRefresh],
        updateServiceWorker
    } = useRegisterSW();
    const [dismissed, setDismissed] = useState(() => sessionStorage.getItem(DISMISSED_KEY) === '1');

    if (!needRefresh || dismissed) return null;

    return (
        <div
            role="status"
            aria-live="polite"
            className="fixed inset-x-4 bottom-4 z-50 flex items-center justify-between gap-3 rounded-lg border border-border bg-background p-4 shadow-lg md:right-4 md:left-auto md:w-80"
        >
            <p className="text-sm text-foreground">{t('pwa.updateAvailable')}</p>
            <div className="flex shrink-0 gap-2">
                <Button
                    size="sm"
                    onClick={() => {
                        void updateServiceWorker(true);
                    }}
                >
                    {t('pwa.refresh')}
                </Button>
                <Button
                    size="sm"
                    variant="ghost"
                    aria-label={t('pwa.dismiss')}
                    onClick={() => {
                        sessionStorage.setItem(DISMISSED_KEY, '1');
                        setDismissed(true);
                    }}
                >
                    ×
                </Button>
            </div>
        </div>
    );
};
