import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { ActivatedRoute } from '@angular/router';
import { of } from 'rxjs';
import { AuthProvider } from 'src/providers/auth/auth';
import { ToastProvider } from 'src/providers/toast';
import { DeviceProvider } from 'src/providers/auth/device';

import { LoginPage } from './login.page';

describe('LoginPage', () => {
    let component: LoginPage;
    let fixture: ComponentFixture<LoginPage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [LoginPage],
            imports: [IonicModule.forRoot(), RouterTestingModule],
            providers: [
                { provide: AuthProvider, useValue: {} },
                { provide: ToastProvider, useValue: {} },
                { provide: DeviceProvider, useValue: {} },
                { provide: ActivatedRoute, useValue: { params: of({}) } },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(LoginPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
