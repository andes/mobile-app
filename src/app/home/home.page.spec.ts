import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';
import { AuthProvider } from 'src/providers/auth/auth';
import { StorageService } from 'src/providers/storage-provider.service';
import { ErrorReporterProvider } from 'src/providers/library-services/errorReporter';
import { ProfesionalProvider } from 'src/providers/profesional';
import { PacienteProvider } from 'src/providers/paciente';
import { HomePage } from './home-page';

describe('HomePage', () => {
    let component: HomePage;
    let fixture: ComponentFixture<HomePage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [HomePage],
            imports: [IonicModule.forRoot(), RouterTestingModule],
            providers: [
                { provide: AuthProvider, useValue: {} },
                { provide: StorageService, useValue: {} },
                { provide: ErrorReporterProvider, useValue: {} },
                { provide: ProfesionalProvider, useValue: {} },
                { provide: PacienteProvider, useValue: {} },
            ]
        }).compileComponents();

        fixture = TestBed.createComponent(HomePage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
