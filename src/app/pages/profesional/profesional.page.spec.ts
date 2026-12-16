import { async, ComponentFixture, TestBed } from '@angular/core/testing';
import { IonicModule } from '@ionic/angular';
import { RouterTestingModule } from '@angular/router/testing';

import { ProfesionalPage } from './profesional.page';

describe('ProfesionalPage', () => {
    let component: ProfesionalPage;
    let fixture: ComponentFixture<ProfesionalPage>;

    beforeEach(async(() => {
        TestBed.configureTestingModule({
            declarations: [ProfesionalPage],
            imports: [IonicModule.forRoot(), RouterTestingModule]
        }).compileComponents();

        fixture = TestBed.createComponent(ProfesionalPage);
        component = fixture.componentInstance;
        fixture.detectChanges();
    }));

    it('should create', () => {
        expect(component).toBeTruthy();
    });
});
