![ANDES](https://github.com/andes/andes.github.io/raw/master/images/logo.png)

# Mobile

Aplicación Mobile para ANDES desarrollada con Ionic 5, Angular 12.2.x y Cordova. Permite generar aplicaciones Android (APK y AAB) y una versión web.

## Contenido

1. [Requisitos del entorno](#1-requisitos-del-entorno)
2. [Instalación del proyecto](#2-instalación-del-proyecto)
3. [Configuración de ambientes](#3-configuración-de-ambientes)
4. [Desarrollo y depuración](#4-desarrollo-y-depuración)
5. [Generación de APK y AAB](#5-generación-de-apk-y-aab)
6. [Referencia de scripts](#6-referencia-de-scripts)
7. [CI/CD](#7-cicd)
8. [Compatibilidad y consideraciones técnicas](#8-compatibilidad-y-consideraciones-técnicas)
9. [Resolución de problemas](#9-resolución-de-problemas)

---

## 1. Requisitos del entorno

El entorno de referencia para desarrollo Android en Linux utiliza las siguientes versiones. Respetar las versiones del proyecto para evitar incompatibilidades.

| Herramienta | Versión | Instalación |
| --- | --- | --- |
| Node.js | 22.11.0 | NVM (`.nvmrc`) |
| npm | 10.9.0 | Incluido con Node.js 22.11.0 |
| Java | 17 | Sistema |
| Gradle | 8.7 (validado localmente) | Sistema |
| Android SDK | 37 (`android-37.0`) | Android SDK CLI |
| Android Build Tools | 37.0.0 | Android SDK CLI |
| Ionic CLI | 6.12.4 | `npm ci` |
| Cordova CLI | 10.0.0 | `npm ci` |
| Cordova Android | 15.1.0 | `npm ci` |
| Gradle Wrapper | 8.14.2 | Generado por Cordova |
| Android Gradle Plugin (AGP) | 8.10.1 | Configurado por Cordova |

### Node.js y npm

Con NVM instalado, ejecutar desde la raíz del repositorio:

```bash
nvm install
nvm use
node -v    # v22.11.0
npm -v     # 10.9.0
```

### Android SDK (CLI)

No es necesario instalar Android Studio. Descargar las [Android Command Line Tools para Linux](https://developer.android.com/studio#command-tools) y descomprimirlas con la siguiente estructura:

```bash
mkdir -p "$HOME/Android/Sdk/cmdline-tools"
unzip /ruta/al/archivo_descargado.zip -d "$HOME/Android/Sdk/cmdline-tools"
mv "$HOME/Android/Sdk/cmdline-tools/cmdline-tools" "$HOME/Android/Sdk/cmdline-tools/latest"
```

Agregar al archivo `~/.bashrc` o `~/.zshrc`:

```bash
export ANDROID_SDK_ROOT="$HOME/Android/Sdk"
export ANDROID_HOME="$ANDROID_SDK_ROOT"
export PATH="$PATH:$ANDROID_SDK_ROOT/platform-tools:$ANDROID_SDK_ROOT/cmdline-tools/latest/bin"
```

Abrir una nueva terminal o recargar la configuración del shell. Aceptar las licencias e instalar los componentes:

```bash
sdkmanager --licenses
sdkmanager --install "platform-tools" "platforms;android-37.0" "build-tools;37.0.0"
```

La plataforma instalada se identifica como `android-37.0`, aunque Target SDK y Compile SDK sean 37. La versión mínima de Android configurada es API 26.

### Java y Gradle

En Ubuntu/Debian:

```bash
sudo apt update
sudo apt install openjdk-17-jdk
java -version
```

Instalar también [Gradle](https://gradle.org/install/) y comprobar su disponibilidad con `gradle -v`. Cordova utiliza el Gradle del sistema para inicializar su wrapper. Se comprobó localmente Gradle 8.7; el wrapper generado utiliza 8.14.2, versión que también se aprovisiona en GitHub Actions. No confundir ambas instalaciones ni utilizar versiones antiguas de Gradle sin comprobar su compatibilidad.

---

## 2. Instalación del proyecto

### Instalación rápida

Una vez instalado el entorno del sistema, clonado el repositorio y preparados `src/environments/environment.ts` y `google-services.json` según la sección siguiente, ejecutar desde la raíz de `mobile-app`:

```bash
nvm install
nvm use
npm ci
npm run android:dev
```

El último comando configura y reconstruye la plataforma Android para desarrollo. No es necesario repetirlo en cada compilación.

`npm ci` instala las dependencias según `package-lock.json`. Ionic CLI, Cordova CLI y las demás herramientas npm se instalan localmente, por lo que no requieren instalaciones globales. Al ejecutar comandos desde la terminal, utilizar `npx` para priorizar las versiones instaladas en el proyecto. Los scripts de `package.json` resuelven automáticamente los ejecutables locales.

### Verificación de herramientas

```bash
node -v
npm -v
npx ionic --version
npx cordova --version
npm run lint
```

No se requiere `NODE_OPTIONS=--openssl-legacy-provider`.

---

## 3. Configuración de ambientes

El proyecto dispone de tres ambientes. Sólo se versiona la plantilla `src/environments/environment.ts.example` dentro del directorio de environments.

```bash
cp src/environments/environment.ts.example src/environments/environment.ts
```

Completar los archivos con los valores proporcionados por el equipo. Preparar los archivos de demo y producción cuando corresponda y disponer de los tres archivos Firebase en la raíz del proyecto con los nombres indicados:

| Ambiente | Configuración Angular | Firebase en la raíz | ID Android |
| --- | --- | --- | --- |
| Desarrollo | `src/environments/environment.ts` | `google-services.json` | `org.andesDev.mobile` |
| Demo | `src/environments/environment.demo.ts` | `google-services-demo.json` | `org.andesDev.mobile` |
| Producción | `src/environments/environment.prod.ts` | `google-services-prod.json` | `org.andes.mobile` |

### Ambiente Angular y plataforma Android

Son configuraciones diferentes:

- **Angular:** utiliza `environment.ts` por defecto. Las configuraciones `demo` y `production` de `angular.json` reemplazan ese archivo por el correspondiente. `environment.dev.ts` no es el archivo seleccionado para desarrollo.
- **Android:** el ID, los recursos gráficos y Firebase se configuran mediante los scripts del proyecto. Firebase se copia automáticamente a `platforms/android/app/google-services.json` una vez instalada la plataforma.

### Cambiar de ambiente

| Ambiente de destino | Comando |
| --- | --- |
| Desarrollo | `npm run android:dev` |
| Demo | `npm run android:demo` |
| Producción | `npm run android:prod` |

Estos comandos ajustan el ID, generan los recursos, eliminan y reinstalan `platforms/android` y copian el Firebase correspondiente.

**Utilizarlos al preparar Android por primera vez, cambiar de ambiente o reconstruir la plataforma.** Para compilaciones sucesivas del mismo ambiente no es necesario reinstalarla. Cambiar únicamente el ID en `config.xml` no actualiza necesariamente los metadatos nativos de una plataforma existente.

No incorporar nuevas credenciales ni configuraciones sensibles al repositorio.

---

## 4. Desarrollo y depuración

### Compilar para desarrollo

Con la plataforma preparada mediante `npm run android:dev`:

```bash
npx ionic cordova build android
```

Para trabajar desde el navegador:

```bash
npx ionic serve
```

### Ejecutar en un dispositivo físico

Habilitar la depuración USB, conectar el dispositivo con un cable de datos y autorizar el equipo. Comprobar la conexión y ejecutar:

```bash
adb devices
npx ionic cordova run android --device
```

**Acceso a una API local:** a partir de Android 17, es necesario habilitar manualmente el permiso de **Dispositivos cercanos** desde Ajustes → Aplicaciones → Andes Neuquén → Permisos.

No es necesario agregar la IP del servidor a `network_security_config.xml`.

### Live reload

Con el dispositivo y la estación de desarrollo en una red accesible:

```bash
npx ionic cordova run android -l --external --device
```

Live reload permite visualizar cambios y utilizar source maps durante la depuración. Para inspeccionar la aplicación desde Chrome, abrir `chrome://inspect/#devices`.

`native-run` no está declarado directamente en el proyecto. Si Ionic solicita instalarlo, revisar su necesidad y compatibilidad antes de incorporarlo.

### Network Security Config

El archivo `resources/android/xml/network_security_config.xml` se incorpora a Android mediante `config.xml`. Su regla actual permite tráfico HTTP para `ip-api`, no para cualquier IP local. Si live reload o una API local no son accesibles, revisar la conectividad y la configuración de seguridad de red antes de modificarla.

### Uso del entorno desde el código

```typescript
import { ENV } from '@app/env';

const baseUrl = ENV.API_URL;
```

---

## 5. Generación de APK y AAB

### Archivos requeridos

Además de los archivos de ambiente y Firebase, disponer localmente de:

- `andes-key.jks`: almacén de claves original utilizado para firmar la aplicación.
- `build-andes.json`: configuración de firma con el formato esperado por los scripts.

El alias utilizado es `andes-release`. Conservar la clave original y no imprimir, versionar ni compartir contraseñas o material de firma.

### Demo

```bash
# Preparar Android si se cambia de ambiente o no existe la plataforma
npm run android:demo

# Generar APK
npm run build:demo:android:apk

# Generar AAB
npm run build:demo:android:aab
```

### Producción

```bash
# Preparar Android si se cambia de ambiente o no existe la plataforma
npm run android:prod

# Generar APK
npm run build:prod:android:apk

# Generar AAB
npm run build:prod:android:aab
```

Los scripts `build:*` configuran el ambiente, preparan recursos, compilan, firman y verifican. No reconstruyen Android: omitir el comando `android:*` únicamente si la plataforma ya está preparada para el ambiente elegido. No reinstalar entre APK y AAB del mismo ambiente.

Para regresar a desarrollo, ejecutar `npm run android:dev`.

### Artefactos y versionado

Los archivos finales se generan en la raíz del proyecto:

| Ambiente | APK | AAB |
| --- | --- | --- |
| Demo | `andesDemo-v{X.Y.Z}.apk` | `andesDemo-v{X.Y.Z}.aab` |
| Producción | `andesProd-v{X.Y.Z}.apk` | `andesProd-v{X.Y.Z}.aab` |

Los nombres utilizan la versión de `ionic.config.json`. La versión de aplicación y el código de versión de Android se configuran en `config.xml`; la versión de `package.json` corresponde al paquete npm. No asumir que las tres deben coincidir ni cambiar la versión Android sólo para renombrar un artefacto.

### Proceso de firma de APK

1. Cordova genera `platforms/android/app/build/outputs/apk/release/app-release-unsigned.apk`.
2. `zipalign -P 16` alinea el APK antes de firmarlo y genera `app-release-aligned.apk` en el mismo directorio.
3. `apksigner` firma un archivo temporal mediante los esquemas v2 y v3.
4. Se verifican automáticamente ambos esquemas y la alineación.
5. Sólo después de una verificación exitosa se reemplaza el APK final.

### Proceso de firma de AAB

Cordova genera `platforms/android/app/build/outputs/bundle/release/app-release.aab`. Se firma una copia temporal mediante `jarsigner`, utilizando `SHA256withRSA` y digest `SHA-256`. Se verifica la firma antes de reemplazar el AAB final. No se aplica `zipalign` a un AAB.

Ambos procesos muestran el resultado de la verificación y preservan el artefacto final anterior si falla la firma o verificación (o la alineación en el caso del APK).

### Verificar artefactos existentes

No es necesario volver a compilar ni reconstruir la plataforma:

```bash
npm run verify:demo:apk
npm run verify:demo:aab
npm run verify:prod:apk
npm run verify:prod:aab
```

La verificación de firma no equivale a la validación estructural con bundletool ni garantiza la aceptación por Google Play. La alineación ZIP de 16 KB tampoco certifica por sí sola la compatibilidad de eventuales bibliotecas nativas.

---

## 6. Referencia de scripts

En la siguiente tabla, `{ambiente}` representa `dev`, `demo` o `prod`, según los scripts disponibles en `package.json`. Los scripts de release corresponden a demo y producción.

| Script | Finalidad |
| --- | --- |
| `config:{ambiente}:id` | Ajusta el ID en `config.xml`. |
| `config:{ambiente}:firebase` | Copia Firebase a la plataforma Android existente. |
| `config:{ambiente}` | Ajusta el ID y copia Firebase; no reinstala Android. |
| `prepare:{ambiente}` | Genera recursos gráficos Android; no instala la plataforma. |
| `android:reinstall` | Elimina y vuelve a agregar Android; no selecciona Firebase ni recursos. |
| `android:{ambiente}` | Configura ID, recursos, reinstala Android y copia Firebase. |
| `compile:{ambiente}:android` | Compila el APK release con la configuración Angular correspondiente. |
| `bundle:{ambiente}:android` | Genera el AAB release. |
| `build:{ambiente}:android:apk` | Flujo completo de configuración, compilación, alineación, firma y verificación de APK. |
| `build:{ambiente}:android:aab` | Flujo completo de configuración, generación, firma y verificación de AAB. |
| `verify:{ambiente}:apk` / `verify:{ambiente}:aab` | Verifica un artefacto final existente. |
| `build:browser` | Compilación web utilizada por Docker. |
| `lint` | Verificación estática del código. |

### Recursos gráficos

`prepare:dev` genera íconos y splash mediante Ionic/Cordova. `prepare:demo` utiliza las fuentes de `resources/demo` y `prepare:prod` los recursos predeterminados. No es necesario regenerarlos en cada compilación de desarrollo; los scripts integrales de release ya incluyen este paso.

---

## 7. CI/CD

| Mecanismo | Archivo | Finalidad |
| --- | --- | --- |
| GitHub Actions | `.github/workflows/build.yml` | Lint y build Android sin firma. |
| CircleCI | `.circleci/config.yml` | Lint y compilación browser. |
| Docker | `Dockerfile` | Construcción de la versión web de producción. |
| Publicación de imagen | `.github/workflows/docker-image.yml` | Construcción y publicación mediante el workflow compartido. |
| Release manual | `.github/workflows/release.yml` | Publicación mediante semantic-release. |

GitHub Actions utiliza Node desde `.nvmrc`, npm 10.9.0, Java 17, Gradle 8.14.2 y SDK/Build Tools 37. Conserva el trigger de push a `main`.

CircleCI utiliza `cimg/node:22.11.0` y cachés asociadas a esa versión. Docker utiliza Node 22.11.0 sobre Alpine 3.20. Los mecanismos de instalación utilizan `npm ci`.

`.dockerignore` excluye dependencias y resultados locales, material de firma, Firebase y configuraciones de ambiente locales, conservando `environment.ts.example` para el build web.

La publicación de imágenes utiliza `andes/shared-workflows/.github/workflows/docker-image.yml@v1`. El release manual utiliza `semantic-release@24.2.9` con Node de `.nvmrc`.

Las comprobaciones estáticas de estas configuraciones no sustituyen la ejecución de los pipelines. No iniciar publicaciones como prueba de compilación.

---

## 8. Compatibilidad y consideraciones técnicas

- **Angular 12 y Node 22:** Angular 12 no declara soporte oficial para Node 22. Los overrides de `webpack` (5.61.0), `loader-utils@2` (2.0.4) y `babel-loader@8` (8.2.4) resuelven las incompatibilidades observadas con OpenSSL. Revisarlos al actualizar Angular; no utilizar OpenSSL legacy como solución permanente.
- **SDK 37:** `cordova requirements android` puede no reconocer la plataforma `android-37.0` aunque esté instalada correctamente.
- **AGP:** la versión 8.10.1 puede advertir que Compile SDK 37 supera el nivel cuya compatibilidad declara. La advertencia no demuestra por sí sola una falla de compilación.
- **AndroidX:** conservar `cordova-plugin-androidx-adapter`, que convierte referencias Android Support aún presentes en otros plugins.
- **Advertencias heredadas:** pueden aparecer avisos sobre splash, almacenamiento persistente o APIs obsoletas. No modificar configuraciones sólo para ocultarlos.
- **Scripts antiguos:** `sdk:*`, `avd:*`, `build:demo:apks` y `build:demo:apk` no forman parte del flujo recomendado. Sus rutas o procedimientos requieren revisión antes de utilizarlos.

---

## 9. Resolución de problemas

### Android SDK o Build Tools no encontrados

```bash
echo "$ANDROID_SDK_ROOT"
echo "$ANDROID_HOME"
sdkmanager --list
sdkmanager --install "platforms;android-37.0" "build-tools;37.0.0"
```

Consultar la sección de paquetes instalados en la salida de `sdkmanager --list`. Si faltan licencias, ejecutar `sdkmanager --licenses`. Tener presente la diferencia entre `android-37.0` y el nivel de API 37 al interpretar `cordova requirements android`.

### Java o Gradle incompatibles

Comprobar `java -version` y `gradle -v`. Una versión antigua de Gradle puede fallar antes de que Cordova genere el wrapper. Consultar los requisitos del entorno.

### Error después de cambiar el ambiente, plugins o plataforma

Comprobar el ambiente Angular, el ID Android y Firebase. Si aparece un error como `No Java files found that extend CordovaActivity` después de cambiar el ID, reconstruir la plataforma mediante el comando `android:*` correspondiente. Estos comandos eliminan y reinstalan Android; no utilizarlos como paso rutinario de cada build.

### No se reflejan cambios en la aplicación

Utilizar `ionic cordova build` o `ionic cordova run` mediante `npx` para recompilar también el código Angular. Ejecutar solamente Cordova puede reutilizar contenido anterior de `www/`. Para desarrollo interactivo, utilizar live reload.
