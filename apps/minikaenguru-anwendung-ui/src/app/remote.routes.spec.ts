import { BRANDING_CONTEXT } from '@matheportal/shared-components-model';
import { AppComponent } from './app.component';
import { remoteRoutes } from './remote.routes';

describe('remoteRoutes', () => {
    it('should provide the minikaenguru branding context on the application route', () => {
        const applicationRoute = remoteRoutes.find(route => route.path === '' && route.component === AppComponent);

        expect(applicationRoute).toBeDefined();
        expect(applicationRoute?.providers).toEqual(
            expect.arrayContaining([
                {
                    provide: BRANDING_CONTEXT,
                    useValue: { context: 'minikaenguru' },
                },
            ])
        );
    });
});
