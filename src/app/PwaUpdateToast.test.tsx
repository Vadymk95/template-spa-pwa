import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/test-utils';

import { PwaUpdateToast } from './PwaUpdateToast';

// The virtual module exists only under the PWA plugin's runtime.
const updateServiceWorker = vi.fn();
let needRefresh = false;
vi.mock('virtual:pwa-register/react', () => ({
    useRegisterSW: () => ({ needRefresh: [needRefresh], updateServiceWorker })
}));

describe('PwaUpdateToast', () => {
    beforeEach(() => {
        sessionStorage.clear();
        needRefresh = false;
    });

    it('shows nothing until an update is waiting', () => {
        const { container } = renderWithProviders(<PwaUpdateToast />);

        expect(container).toBeEmptyDOMElement();
    });

    it('applies the waiting update when Refresh is pressed', async () => {
        needRefresh = true;
        renderWithProviders(<PwaUpdateToast />);

        await userEvent.click(screen.getByRole('button', { name: 'Refresh' }));

        expect(updateServiceWorker).toHaveBeenCalledWith(true);
    });

    it('stays dismissed for the rest of the tab session', async () => {
        needRefresh = true;
        const { unmount } = renderWithProviders(<PwaUpdateToast />);

        await userEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
        expect(updateServiceWorker).not.toHaveBeenCalled();

        unmount();
        renderWithProviders(<PwaUpdateToast />);
        expect(screen.queryByRole('status')).not.toBeInTheDocument();
    });
});
