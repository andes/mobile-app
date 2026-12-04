const fs = require('fs/promises')
const xml2js = require('xml2js')

// Hook after_prepare: Cordova lo ejecuta en cada prepare para ajustar platforms/android.
// Solo modifica archivos generados; los originales de resources/ quedan intactos.
const REMOVE_PERMISSIONS = [
    'android.permission.REQUEST_INSTALL_PACKAGES'
]
module.exports = async function (context) {
    const root = context.opts.projectRoot

    // 1. Quitar del manifiesto principal los permisos no deseados que agregan los plugins.
    const manifestPath = root + '/platforms/android/app/src/main/AndroidManifest.xml'
    const manifestXml = await fs.readFile(manifestPath)
    const manifest = await xml2js.parseStringPromise(manifestXml)
    const usesPermissions = manifest.manifest['uses-permission']
    if (Array.isArray(usesPermissions)) {
        manifest.manifest['uses-permission'] = usesPermissions.filter(usesPermission => {
            // xml2js guarda los atributos XML en la propiedad $.
            const attrs = usesPermission.$ || {}
            const name = attrs['android:name']
            const version = attrs['android:maxSdkVersion']
            // Conservar declaraciones con maxSdkVersion; quitar solo las no acotadas.
            if (!version && REMOVE_PERMISSIONS.includes(name)) {
                console.log(`Removing permission "${name}" from AndroidManifest.xml`)
                return false
            } else {
                return true
            }
        })
    }
    const newManifest = (new xml2js.Builder()).buildObject(manifest)
    await fs.writeFile(manifestPath, newManifest)

    // 2. Regenerar MainActivity en el paquete indicado por el id de config.xml.
    // Así la ruta Java coincide con el package id aunque cambie entre variantes.

    const path = require('path')

    const configXml = await fs.readFile(root + '/config.xml', 'utf-8')
    // El id del widget determina el package Java de la actividad principal.
    const match = configXml.match(/<widget[^>]*id="([^"]+)"/)

    if (match) {
        const pkg = match[1]
        const pkgPath = pkg.replace(/\./g, '/')

        const javaDir = path.join(
            root,
            'platforms/android/app/src/main/java',
            pkgPath
        )

        await fs.mkdir(javaDir, { recursive: true })

        const activityPath = path.join(javaDir, 'MainActivity.java')

        // Mantener el arranque de Cordova y respetar cdvStartInBackground.
        const content = `
            package ${pkg};

            import android.os.Bundle;
            import org.apache.cordova.*;

            public class MainActivity extends CordovaActivity {
                @Override
                public void onCreate(Bundle savedInstanceState) {
                    super.onCreate(savedInstanceState);

                    Bundle extras = getIntent().getExtras();
                    if (extras != null && extras.getBoolean("cdvStartInBackground", false)) {
                        moveTaskToBack(true);
                    }

                    loadUrl(launchUrl);
                }
            }
        `

        await fs.writeFile(activityPath, content.trim() + '\n')

        console.log(`MainActivity generado en ${activityPath}`)
    }
}

