import { AppComponent } from './app.component';

describe('AppComponent', () => {
    it('inicializa la aplicación cuando la plataforma está lista', async () => {
        const platform = {
            backButton: { subscribeWithPriority: jasmine.createSpy('subscribeWithPriority') },
            ready: jasmine.createSpy('ready').and.returnValue(Promise.resolve()),
            is: jasmine.createSpy('is').and.returnValue(false),
        };
        const authProvider = {
            user: null,
            checkAuth: jasmine.createSpy('checkAuth').and.returnValue(Promise.resolve({ user: null, token: null })),
            logout: jasmine.createSpy('logout'),
        };
        const deviceProvider = {
            remove: jasmine.createSpy('remove').and.returnValue(Promise.resolve()),
        };
        const connectivity = { init: jasmine.createSpy('init') };
        const router = { navigate: jasmine.createSpy('navigate') };

        const component = new AppComponent(
            deviceProvider as any, authProvider as any, platform as any,
            {} as any, {} as any, {} as any, connectivity as any,
            {} as any, {} as any, {} as any, router as any, {} as any
        );

        expect(component).toBeTruthy();
        expect(platform.backButton.subscribeWithPriority).toHaveBeenCalled();
        expect(platform.ready).toHaveBeenCalled();
        await platform.ready();
        await Promise.resolve();
        expect(authProvider.checkAuth).toHaveBeenCalled();
        expect(connectivity.init).toHaveBeenCalled();
    });
});
