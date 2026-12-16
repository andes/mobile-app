import { LaboratoriosPage } from './laboratorios.page';
import { ENV } from '@app/env';

describe('LaboratoriosPage', () => {
    let component: LaboratoriosPage;
    let pacienteProvider: any;
    let descargaProvider: any;
    let alertCtrl: any;
    let reporter: any;
    let toast: any;

    beforeEach(() => {
        pacienteProvider = {
            laboratorios: jasmine.createSpy('laboratorios').and.returnValue(Promise.resolve([])),
            sil2laboratorios: jasmine.createSpy('sil2laboratorios').and.returnValue(Promise.resolve([])),
        };
        descargaProvider = {
            descargarArchivo: jasmine.createSpy('descargarArchivo'),
            abrirArchivoDesdeRuta: jasmine.createSpy('abrirArchivoDesdeRuta'),
        };
        alertCtrl = {
            create: jasmine.createSpy('create').and.returnValue(Promise.resolve({
                present: jasmine.createSpy('present').and.returnValue(Promise.resolve()),
            })),
        };
        reporter = { report: jasmine.createSpy('report') };
        toast = { danger: jasmine.createSpy('danger').and.returnValue(Promise.resolve()) };
        component = new LaboratoriosPage(
            { get: () => Promise.resolve(null) } as any,
            pacienteProvider,
            { user: { pacientes: [{ id: 'pacienteId' }] }, token: 'token' } as any,
            alertCtrl,
            reporter,
            descargaProvider,
            toast
        );
        component.fechaDesde = '2023-01-01';
        component.fechaHasta = '2023-02-01';
    });

    it('crea la página', () => {
        expect(component).toBeTruthy();
    });

    it('consulta ambos servicios y ordena los resultados por fecha', async () => {
        pacienteProvider.laboratorios.and.returnValue(Promise.resolve([
            { fecha: '2023-01-01', prestacion: { snomed: { term: 'Primero' } } },
        ]));
        pacienteProvider.sil2laboratorios.and.returnValue(Promise.resolve([
            { Data: [{ fecha: '2023-01-02', numero: '2' }] },
        ]));

        await component.getCDAS();

        expect(pacienteProvider.laboratorios).toHaveBeenCalledWith('pacienteId', {
            fechaDesde: '2023-01-01', fechaHasta: '2023-02-01',
        });
        expect(pacienteProvider.sil2laboratorios).toHaveBeenCalledWith({
            pacienteId: 'pacienteId', fechaDesde: '20230101', fechaHasta: '20230201',
        });
        expect(component.cdas.length).toBe(2);
        expect(component.cdas[0].prestacion).toBe('Informe de laboratorio: Protocolo 2');
        expect(component.cdas[1].fecha.getDate()).toBe(1);
        expect(component.loading).toBeFalse();
    });

    it('usa el familiar seleccionado', async () => {
        component.familiar = { id: 'familiarId' };
        await component.getCDAS();
        expect(pacienteProvider.laboratorios).toHaveBeenCalledWith('familiarId', jasmine.any(Object));
    });

    it('muestra un error si falla la consulta', async () => {
        pacienteProvider.laboratorios.and.returnValue(Promise.reject(new Error('error')));
        await component.getCDAS();
        expect(toast.danger).toHaveBeenCalledWith('Error al obtener laboratorios del paciente');
        expect(component.loading).toBeFalse();
    });

    it('descarga un CDA no confidencial', async () => {
        await component.downloadFile({
            fecha: new Date(), prestacion: 'Estudio', organizacion: '',
            codigoDeConfidencialidad: 'N', idProtocolo: '', adjuntos: ['file.pdf'],
        });
        expect(descargaProvider.descargarArchivo).toHaveBeenCalledWith(
            ENV.API_URL + 'modules/cda/file.pdf?token=token', 'Estudio.pdf'
        );
    });

    it('muestra una alerta para un CDA confidencial', async () => {
        await component.downloadFile({
            fecha: new Date(), prestacion: 'Estudio', organizacion: '',
            codigoDeConfidencialidad: 'R', idProtocolo: '', adjuntos: ['file.pdf'],
        });
        expect(alertCtrl.create).toHaveBeenCalled();
        expect(descargaProvider.descargarArchivo).not.toHaveBeenCalled();
    });

    it('reporta errores', () => {
        component.onBugReport();
        expect(reporter.report).toHaveBeenCalled();
    });
});
