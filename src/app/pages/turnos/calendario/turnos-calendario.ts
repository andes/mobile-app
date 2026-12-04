import { Component, OnInit } from '@angular/core';
import { StorageService } from 'src/providers/storage-provider.service';
// providers
import { AgendasProvider } from 'src/providers/agendas';
import { ToastProvider } from 'src/providers/toast';
import { AuthProvider } from 'src/providers/auth/auth';
import { PacienteProvider } from 'src/providers/paciente';
import { ErrorReporterProvider } from 'src/providers/library-services/errorReporter';
import { Router } from '@angular/router';
import * as moment from 'moment/moment';

@Component({
    selector: 'app-turnos-calendario',
    templateUrl: 'turnos-calendario.html'
})

export class TurnosCalendarioPage implements OnInit {
    public efector: any;
    private prestacion: any;
    user: any;
    familiar = false;
    telefono = '';
    pacienteSave: any;
    editarPhone = false;

    public agendas: any;
    public confirmado = false;
    public turnoToShow = null;
    public showConfirmationSplash = false;
    constructor(
        private agendasProvider: AgendasProvider,
        private authService: AuthProvider,
        private pacienteProvider: PacienteProvider,
        private toast: ToastProvider,
        private reporter: ErrorReporterProvider,
        private storage: StorageService,
        private router: Router
    ) {
    }

    ngOnInit() {

        this.storage.get('familiar').then((value) => {
            let pacienteId = null;
            if (value) {
                pacienteId = value.id;
                this.familiar = true;
            } else {
                if (this.authService.user.pacientes && this.authService.user.pacientes[0]) {
                    pacienteId = this.authService.user.pacientes[0].id;
                }
            }
            this.pacienteProvider.get(pacienteId).then((paciente: any) => {
                const phoneData = paciente.contacto.find(item => item.tipo === 'celular');
                if (phoneData) {
                    this.telefono = phoneData.valor;
                }

            });
        });
    }

    ionViewDidEnter() {
        this.confirmado = false;
        this.editarPhone = false;
        this.showConfirmationSplash = false;
        this.storage.get('familiar').then((value) => {
            if (value) {
                this.user = value;
                this.familiar = true;
            } else if (this.authService.user?.pacientes?.[0]) {
                this.user = this.authService.user.pacientes[0];
            }
        });
        this.storage.get('calendario').then((calendario: any) => {
            this.prestacion = calendario.prestacion;
            this.efector = calendario.efector;
            this.agendas = this.efector.agendas.filter((agenda: any) => {
                return agenda.tipoPrestaciones.some(item => item._id === calendario.prestacion._id);
            });
            this.refreshAgendas();
        });

    }

    agruparTurnosPorSegmento(turnos) {
        const turnosGrouped: any = [];
        turnos.forEach(turno => {
            if (!this.findObjectByKey(turnosGrouped, 'horaInicio', turno.horaInicio) && turno.estado === 'disponible') {
                turnosGrouped.push(turno);
            }
        });
        return turnosGrouped;
    }

    mostrarEfector(agenda) {
        return agenda.organizacion;
    }

    mostrarProfesionales(profesionales) {
        if (profesionales.length > 0) {
            return (profesionales[0].apellido + ' ' + profesionales[0].nombre);
        } else {
            return 'Sin profesional';
        }
    }

    disponible(turno) {
        return turno.estado === 'disponible';
    }

    async confirmar(agenda, bloque, turno) {
        if (this.confirmado) {
            return;
        }
        if (!agenda || !bloque || !turno || !this.prestacion) {
            this.toast.danger('No se pudo confirmar el turno, intente nuevamente');
            return;
        }
        this.confirmado = true;
        const prestacion = this.prestacion;
        try {
            const pacienteId = await this.obtenerPacienteId();
            if (!pacienteId) {
                this.confirmado = false;
                this.toast.danger('No se pudieron obtener los datos del paciente, vuelva a iniciar sesión');
                return;
            }
            const paciente: any = await this.pacienteProvider.get(pacienteId);
            const esHoy = moment(agenda.horaInicio).isSame(moment(), 'day');

            // Datos del paciente
            this.pacienteSave = {
                id: paciente.id,
                documento: paciente.documento,
                apellido: paciente.apellido,
                nombre: paciente.nombre,
                alias: paciente.alias,
                fechaNacimiento: paciente.fechaNacimiento,
                sexo: paciente.sexo,
                telefono: this.telefono,
                carpetaEfectores: paciente.carpetaEfectores
            };
            // Datos del Turno
            const datosTurno = {
                idAgenda: agenda._id,
                idTurno: turno._id,
                idBloque: bloque._id,
                link: agenda.link,
                paciente: this.pacienteSave,
                tipoPrestacion: prestacion,
                tipoTurno: esHoy ? 'delDia' : 'programado',
                emitidoPor: 'appMobile',
                nota: 'Turno pedido desde app móvil',
                motivoConsulta: ''
            };

            const request = this.agendasProvider.save(datosTurno, { showError: false });
            if (!request) {
                this.confirmado = false;
                this.toast.danger('El turno ya no está disponible, seleccione otro turno.');
                this.refreshAgendas();
                return;
            }

            request.subscribe(() => {
                this.toast.success('Turno asignado correctamente');
                this.router.navigate(['/home/paciente']);

            }, (error) => {
                if (error?.message === 'La agenda ya no está disponible') {
                    this.toast.danger(error.message, 800);
                    this.confirmado = false;
                    // this.navCtrl.push(TurnosPage);
                } else {
                    this.toast.danger('El turno ya no está disponible, seleccione otro turno.', 800);
                    this.refreshAgendas();
                    this.confirmado = false;
                }
            });
        } catch (err) {
            this.toast.danger('Error en la confirmación del turno, intente nuevamente');
            this.confirmado = false;
        }
    }

    private async obtenerPacienteId() {
        if (this.user && this.user.id) {
            return this.user.id;
        }
        const familiar = await this.storage.get('familiar');
        if (familiar && familiar.id) {
            this.user = familiar;
            this.familiar = true;
            return familiar.id;
        }
        const paciente = this.authService.user?.pacientes?.[0];
        if (paciente && paciente.id) {
            this.user = paciente;
            return paciente.id;
        }
        const storedUser = await this.storage.get('user');
        const pacienteGuardado = storedUser?.pacientes?.[0];
        if (pacienteGuardado && pacienteGuardado.id) {
            this.user = pacienteGuardado;
            return pacienteGuardado.id;
        }
        return null;
    }

    verificarTelefono() {
        const RegEx_Mobile = /^[1-9]{3}[0-9]{6,7}$/;
        const RegEx_Numero = /^(\d)+$/;
        return (RegEx_Mobile.test(this.telefono) && RegEx_Numero.test(this.telefono));
    }

    editarTelefono() {
        if (!this.editarPhone) {
            this.editarPhone = true;
            this.confirmado = true;
        } else {
            this.editarPhone = false;
            this.confirmado = false;
        }
    }

    cancelar() {
        this.confirmado = false;
        this.editarPhone = false;
        this.showConfirmationSplash = false;
        this.refreshAgendas();
    }

    async refreshAgendas() {
        this.showConfirmationSplash = false;

        const idPaciente = await this.obtenerPacienteId();
        if (!this.prestacion || !this.efector || !idPaciente) {
            return;
        }

        const userLocation = await this.storage.get('Geolocation');
        const query: any = { ...this.prestacion, idPaciente };
        if (userLocation) {
            query.userLocation = JSON.stringify(userLocation);
        }

        this.agendasProvider.getAgendasDisponibles(query).subscribe((efectores: any[]) => {
            const efectorId = this.efector.id || this.efector._id;
            const efectorActualizado = (efectores || []).find((efector: any) => {
                return String(efector.id || efector._id) === String(efectorId);
            });

            if (efectorActualizado) {
                this.efector = efectorActualizado;
                this.agendas = (efectorActualizado.agendas || []).filter((agenda: any) => {
                    return agenda.tipoPrestaciones.some(item => item._id === this.prestacion._id);
                });
            }

            this.agendas.sort((agendaA, agendaB) => {
                return new Date(agendaA.horaInicio).getTime() - new Date(agendaB.horaInicio).getTime();
            });
        }, () => {
            this.showConfirmationSplash = false;
        });
    }

    confirmationSplash(agenda, bloque, turno) {
        this.confirmado = false;
        this.editarPhone = false;
        this.turnoToShow = {
            fecha: turno.horaInicio,
            prestacion: this.prestacion.term,
            profesional: this.mostrarProfesionales(agenda.profesionales),
            efector: agenda.organizacion.nombre,
            nota: 'Si Ud. no puede concurrir al turno por favor recuerde cancelarlo a través de esta aplicación móvil, o comunicándose telefónicamente al Centro de Salud, para que otro paciente pueda tomarlo. ¡Muchas gracias!',
            a: agenda,
            b: bloque,
            t: turno
        };
        this.showConfirmationSplash = true;
    }

    turnosDisponibles(agenda) {
        let hayDisponibles = false;
        agenda.bloques.forEach(bloque => {
            bloque.turnos.forEach(turno => {
                if (turno.estado === 'disponible') {
                    return hayDisponibles = true;
                }
            });
        });
        return hayDisponibles;
    }

    findObjectByKey(array, key, value) {
        for (const item of array) {
            if (item[key] === value) {
                return item;
            }
        }
        return null;
    }

    onBugReport() {
        this.reporter.report();
    }

    incluyePrestacion(bloque) {
        const arr = bloque.tipoPrestaciones.find(item => item.conceptId === this.prestacion.conceptId);
        if (arr) {
            return true;
        } else {
            return false;
        }
    }

    public esBloqueValido(bloque: any, agenda: any) {
        return (
            (bloque.restantesProgramados > 0 || bloque.restantesDelDia > 0) &&
            (bloque.restantesMobile > 0 || agenda.cumpleRegla) &&
            this.incluyePrestacion(bloque)
        );
    }

}
