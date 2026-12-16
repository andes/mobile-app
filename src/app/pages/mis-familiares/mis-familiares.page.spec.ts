import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { StorageService } from 'src/providers/storage-provider.service';
import { PacienteProvider } from 'src/providers/paciente';
import { AuthProvider } from 'src/providers/auth/auth';

import { MisFamiliaresPage } from './mis-familiares.page';

describe('MisFamiliaresPage', () => {
    let component: MisFamiliaresPage;
    let fixture: ComponentFixture<MisFamiliaresPage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [MisFamiliaresPage],
            imports: [IonicModule.forRoot(), RouterTestingModule],
            providers: [
                { provide: StorageService, useValue: { get: () => Promise.resolve({ referencia: 'paciente' }) } },
                { provide: PacienteProvider, useValue: {} },
                { provide: AuthProvider, useValue: { user: {} } },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(MisFamiliaresPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
