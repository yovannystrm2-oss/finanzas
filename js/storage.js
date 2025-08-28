// Manejo de almacenamiento local
const Storage = {
    // Cargar datos
    cargarDatos() {
        const datosGuardados = localStorage.getItem('finanzasData');
        if (datosGuardados) {
            try {
                return JSON.parse(datosGuardados);
            } catch (e) {
                console.error('Error parsing data:', e);
                return null;
            }
        }
        return null;
    },

    // Guardar datos
    guardarDatos(datos) {
        try {
            localStorage.setItem('finanzasData', JSON.stringify(datos));
            return true;
        } catch (e) {
            console.error('Error saving data:', e);
            alert('Error al guardar los datos. El almacenamiento puede estar lleno.');
            return false;
        }
    },

    // Limpiar todos los datos
    limpiarDatos() {
        localStorage.removeItem('finanzasData');
    },

    // Verificar espacio disponible
    verificarEspacio() {
        try {
            const testData = 'a'.repeat(1024 * 1024); // 1MB
            localStorage.setItem('test', testData);
            localStorage.removeItem('test');
            return true;
        } catch (e) {
            return false;
        }
    }
};
