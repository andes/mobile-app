import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { StorageService } from 'src/providers/storage-provider.service';
import { AuthProvider } from 'src/providers/auth/auth';
import { ToastProvider } from 'src/providers/toast';

import { ProfileAccountPage } from './profile-account';

describe('ProfileAccountPage', () => {
    let component: ProfileAccountPage;
    let fixture: ComponentFixture<ProfileAccountPage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ProfileAccountPage],
            imports: [IonicModule.forRoot(), RouterTestingModule],
            providers: [
                { provide: StorageService, useValue: {} },
                { provide: AuthProvider, useValue: { user: { email: '', telefono: '' } } },
                { provide: ToastProvider, useValue: {} },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(ProfileAccountPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
