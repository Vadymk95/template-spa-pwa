import { screen } from '@testing-library/react';
import { createMemoryRouter, RouterProvider } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { renderWithProviders } from '@/test/test-utils';

import { App } from './App';

vi.mock('virtual:pwa-register/react', () => ({
    useRegisterSW: () => ({ needRefresh: [true], updateServiceWorker: vi.fn() })
}));

const Bomb = (): never => {
    throw new Error('Boom');
};

describe('App', () => {
    // React and the logger print the caught error.
    beforeEach(() => {
        vi.spyOn(console, 'error').mockImplementation(() => undefined);
    });
    afterEach(() => {
        vi.restoreAllMocks();
    });

    // Moving the toast inside the boundary would hide the only way to apply an update behind a render error.
    it('keeps the update toast when a page throws', () => {
        const router = createMemoryRouter(
            [{ path: '/', element: <App />, children: [{ index: true, element: <Bomb /> }] }],
            { initialEntries: ['/'] }
        );

        renderWithProviders(<RouterProvider router={router} />);

        expect(screen.getByRole('alert')).toBeInTheDocument();
        expect(screen.getByRole('status')).toHaveTextContent('A new version is available.');
    });
});
