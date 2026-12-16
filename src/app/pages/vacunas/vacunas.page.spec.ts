import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { StorageService } from 'src/providers/storage-provider.service';
import { VacunasProvider } from 'src/providers/vacunas/vacunas';
import { AuthProvider } from 'src/providers/auth/auth';
import { ErrorReporterProvider } from 'src/providers/library-services/errorReporter';
import { VacunasPage } from './vacunas.page';

describe('VacunasPage', () => {
    let component: VacunasPage;
    let fixture: ComponentFixture<VacunasPage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [VacunasPage],
            imports: [IonicModule.forRoot(), RouterTestingModule],
            providers: [
                { provide: StorageService, useValue: { get: () => Promise.resolve({ id: 'familiar', documento: null }) } },
                { provide: VacunasProvider, useValue: {} },
                { provide: AuthProvider, useValue: {} },
                { provide: ErrorReporterProvider, useValue: {} },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(VacunasPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
