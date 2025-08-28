// Aplicación principal
const app = {
    // Variables de estado
    transacciones: [],
    categorias: ['Comida', 'Transporte', 'Entretenimiento', 'Servicios', 'Salud', 'Educación'],
    tipoTransaccionActual: '',
    balanceTotal: 0,
    totalIngresos: 0,
    totalGastos: 0,
    metaAhorroMensual: 0,
    paginaActual: 'resumen',
    moneda: 'S/',

    // Inicialización
    inicializar() {
        this.cargarDatos();
        this.configurarEventos();
        this.actualizarSelectCategorias();
        this.actualizarFiltroCategorias();
        console.log('Aplicación iniciada correctamente');
    },

    // Configurar event listeners
    configurarEventos() {
        // Cerrar modal al hacer clic fuera
        window.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                this.cerrarModal();
            }
        });

        // Soporte para gestos táctiles
        const modalContent = document.querySelector('.modal-content');
        if (modalContent) {
            let startY = 0;
            
            modalContent.addEventListener('touchstart', (e) => {
                startY = e.touches[0].clientY;
            });
            
            modalContent.addEventListener('touchmove', (e) => {
                const currentY = e.touches[0].clientY;
                if (currentY - startY > 100) {
                    this.cerrarModal();
                }
            });
        }

        // Prevenir zoom en inputs en iOS
        document.addEventListener('touchstart', (e) => {
            if (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT') {
                document.body.style.zoom = "100%";
            }
        });
    },

    // Navegación
    cambiarPagina(paginaId) {
        this.paginaActual = paginaId;
        
        // Ocultar todas las páginas
        document.querySelectorAll('.page').forEach(pagina => {
            pagina.classList.remove('active');
        });
        
        // Desactivar todos los items de navegación
        document.querySelectorAll('.nav-item').forEach(item => {
            item.classList.remove('active');
        });
        
        // Mostrar página seleccionada
        document.getElementById(`page-${paginaId}`).classList.add('active');
        
        // Activar item de navegación correspondiente
        const paginas = ['resumen', 'estadisticas', 'metas', 'config'];
        const navIndex = paginas.indexOf(paginaId);
        if (navIndex !== -1) {
            document.querySelectorAll('.nav-item')[navIndex].classList.add('active');
        }

        // Si es página de estadísticas, actualizar gráficos
        if (paginaId === 'estadisticas') {
            this.actualizarEstadisticas();
        }
    },

    // Modal functions
    mostrarModal(tipo) {
        this.tipoTransaccionActual = tipo;
        document.getElementById('modal-title').textContent = 
            tipo === 'ingreso' ? 'Agregar Ingreso' : 'Agregar Gasto';
        
        this.actualizarSelectCategorias();
        document.getElementById('modal-transaccion').style.display = 'block';
        
        // Enfocar el primer campo
        setTimeout(() => {
            document.getElementById('monto').focus();
        }, 100);
    },

    mostrarConfig() {
        this.actualizarListaCategorias();
        document.getElementById('input-meta-ahorro').value = this.metaAhorroMensual || '';
        document.getElementById('modal-config').style.display = 'block';
    },

    cerrarModal() {
        document.getElementById('modal-transaccion').style.display = 'none';
        document.getElementById('modal-config').style.display = 'none';
        
        // Limpiar formularios
        document.getElementById('monto').value = '';
        document.getElementById('descripcion').value = '';
        document.getElementById('nueva-categoria').value = '';
    },

    // Gestión de transacciones
    agregarTransaccion() {
        const monto = parseFloat(document.getElementById('monto').value);
        const descripcion = document.getElementById('descripcion').value.trim();
        const categoria = document.getElementById('categoria').value;

        if (!monto || monto <= 0 || !descripcion) {
            alert('Por favor, completa todos los campos correctamente.');
            return;
        }

        const transaccion = {
            id: Date.now(),
            tipo: this.tipoTransaccionActual,
            monto: this.tipoTransaccionActual === 'ingreso' ? monto : -monto,
            descripcion: descripcion,
            categoria: categoria,
            fecha: new Date().toLocaleDateString('es-PE', {
                day: '2-digit',
                month: '2-digit',
                year: 'numeric',
                hour: '2-digit',
                minute: '2-digit'
            })
        };

        this.transacciones.unshift(transaccion);
        this.actualizarVista();
        this.guardarDatos();
        this.cerrarModal();

        alert(`${this.tipoTransaccionActual === 'ingreso' ? 'Ingreso' : 'Gasto'} agregado correctamente!`);
    },

    // Gestión de categorías
    actualizarSelectCategorias() {
        const select = document.getElementById('categoria');
        select.innerHTML = '';
        
        this.categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    },

    actualizarFiltroCategorias() {
        const select = document.getElementById('filtro-categorias');
        if (!select) return;
        
        // Mantener solo la opción "Todas las categorías"
        select.innerHTML = '<option value="">Todas las categorías</option>';
        
        this.categorias.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat;
            option.textContent = cat;
            select.appendChild(option);
        });
    },

    agregarCategoria() {
        const nuevaCat = document.getElementById('nueva-categoria').value.trim();
        
        if (!nuevaCat) {
            alert('Por favor, escribe un nombre para la categoría.');
            return;
        }

        // Validar caracteres especiales
        if (/[^a-zA-ZáéíóúÁÉÍÓÚñÑ\s]/.test(nuevaCat)) {
            alert('La categoría no puede contener caracteres especiales o números.');
            return;
        }

        if (!this.categorias.includes(nuevaCat)) {
            this.categorias.push(nuevaCat);
            this.actualizarListaCategorias();
            this.actualizarSelectCategorias();
            this.actualizarFiltroCategorias();
            this.guardarDatos();
            document.getElementById('nueva-categoria').value = '';
        } else {
            alert('Esta categoría ya existe.');
        }
    },

    eliminarCategoria(categoria) {
        // Verificar si hay transacciones en esta categoría
        const transaccionesEnCategoria = this.transacciones.filter(
            trans => trans.categoria === categoria
        );
        
        if (transaccionesEnCategoria.length > 0) {
            if (!confirm(`Hay ${transaccionesEnCategoria.length} transacciones en "${categoria}". ¿Estás seguro de eliminar la categoría? Las transacciones se eliminarán también.`)) {
                return;
            }
            // Eliminar transacciones de esa categoría
            this.transacciones = this.transacciones.filter(
                trans => trans.categoria !== categoria
            );
        } else {
            if (!confirm(`¿Estás seguro de eliminar la categoría "${categoria}"?`)) {
                return;
            }
        }
        
        this.categorias = this.categorias.filter(cat => cat !== categoria);
        this.actualizarListaCategorias();
        this.actualizarSelectCategorias();
        this.actualizarFiltroCategorias();
        this.actualizarVista();
        this.guardarDatos();
    },

    actualizarListaCategorias() {
        const lista = document.getElementById('lista-categorias');
        lista.innerHTML = '';

        if (this.categorias.length === 0) {
            lista.innerHTML = '<p style="color: #95a5a6; text-align: center;">No hay categorías</p>';
            return;
        }

        this.categorias.forEach(cat => {
            const div = document.createElement('div');
            div.className = 'categoria-item';
            div.innerHTML = `
                <span>${cat}</span>
                <span class="delete-cat" onclick="app.eliminarCategoria('${cat}')">✕</span>
            `;
            lista.appendChild(div);
        });
    },

    // Gestión de metas
    guardarMetaAhorro() {
        const meta = parseFloat(document.getElementById('input-meta-ahorro').value);
        if (meta && meta > 0) {
            this.metaAhorroMensual = meta;
            document.getElementById('meta-ahorro').textContent = `${this.moneda} ${meta.toFixed(2)}`;
            this.guardarDatos();
            alert('Meta de ahorro guardada correctamente!');
        } else if (meta === 0) {
            this.metaAhorroMensual = 0;
            document.getElementById('meta-ahorro').textContent = `${this.moneda} 0.00`;
            this.guardarDatos();
            alert('Meta de ahorro eliminada.');
        }
    },

    // Exportación
    exportarAExcel() {
        if (this.transacciones.length === 0) {
            alert('No hay datos para exportar.');
            return;
        }

        let csv = 'Fecha,Descripción,Categoría,Tipo,Monto\n';
        
        this.transacciones.forEach(trans => {
            csv += `"${trans.fecha}","${trans.descripcion}","${trans.categoria}","${trans.tipo}","${trans.monto}"\n`;
        });
        
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        link.href = URL.createObjectURL(blob);
        link.download = `finanzas-${new Date().toISOString().split('T')[0]}.csv`;
        link.click();
        
        alert('Archivo CSV descargado. Ábrelo con Excel o Google Sheets.');
    },

    // Limpieza de datos
    limpiarDatos() {
        if (confirm('¿ESTÁS SEGURO? Esto eliminará TODOS tus datos permanentemente.')) {
            if (confirm('¿REALMENTE seguro? Esta acción no se puede deshacer.')) {
                Storage.limpiarDatos();
                this.transacciones = [];
                this.categorias = ['Comida', 'Transporte', 'Entretenimiento', 'Servicios', 'Salud', 'Educación'];
                this.metaAhorroMensual = 0;
                this.actualizarVista();
                this.actualizarFiltroCategorias();
                alert('Todos los datos han sido eliminados.');
            }
        }
    },

    // Tema
    toggleTheme() {
        document.body.classList.toggle('dark-mode');
        const icon = document.querySelector('.theme-switch i');
        if (document.body.classList.contains('dark-mode')) {
            icon.className = 'fas fa-sun';
        } else {
            icon.className = 'fas fa-moon';
        }
        this.guardarDatos();
    },

    // Vista
    actualizarVista() {
        // Calcular totales
        this.balanceTotal = this.transacciones.reduce((total, trans) => total + trans.monto, 0);
        this.totalIngresos = this.transacciones
            .filter(trans => trans.tipo === 'ingreso')
            .reduce((total, trans) => total + trans.monto, 0);
        this.totalGastos = this.transacciones
            .filter(trans => trans.tipo === 'gasto')
            .reduce((total, trans) => total + Math.abs(trans.monto), 0);

        // Actualizar UI
        const balanceElement = document.getElementById('balance');
        balanceElement.textContent = `${this.moneda} ${Math.abs(this.balanceTotal).toFixed(2)}`;
        balanceElement.className = `stat-number ${this.balanceTotal >= 0 ? 'positive' : 'negative'}`;

        document.getElementById('total-ingresos').textContent = `${this.moneda} ${this.totalIngresos.toFixed(2)}`;
        document.getElementById('total-gastos').textContent = `${this.moneda} ${this.totalGastos.toFixed(2)}`;
        document.getElementById('meta-ahorro').textContent = `${this.moneda} ${this.metaAhorroMensual.toFixed(2)}`;

        // Actualizar lista de transacciones
        this.actualizarListaTransacciones();
    },

    actualizarListaTransacciones() {
        const transactionList = document.getElementById('transaction-list');
        transactionList.innerHTML = '';

        if (this.transacciones.length === 0) {
            transactionList.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No hay transacciones registradas</p>
                </div>
            `;
            return;
        }

        // Mostrar sólo las últimas 5 transacciones en el resumen
        const transaccionesMostrar = this.transacciones.slice(0, 5);
        
        transaccionesMostrar.forEach(trans => {
            const div = document.createElement('div');
            div.className = `transaction-item transaction-${trans.tipo}`;
            
            div.innerHTML = `
                <div class="transaction-info">
                    <div class="transaction-desc">${trans.descripcion}</div>
                    <div class="transaction-cat">${trans.categoria}</div>
                    <div class="transaction-date">${trans.fecha}</div>
                </div>
                <div class="transaction-amount" style="color: ${trans.monto >= 0 ? 'var(--success-color)' : 'var(--danger-color)'}">
                    ${trans.monto >= 0 ? '+' : '-'} ${this.moneda} ${Math.abs(trans.monto).toFixed(2)}
                </div>
            `;
            
            transactionList.appendChild(div);
        });
        
        if (this.transacciones.length > 5) {
            const verMas = document.createElement('div');
            verMas.style.textAlign = 'center';
            verMas.style.marginTop = '15px';
            verMas.innerHTML = `<button class="btn btn-primary" style="padding: 10px 20px;" onclick="app.cambiarPagina('estadisticas')">
                Ver todas (${this.transacciones.length})
            </button>`;
            transactionList.appendChild(verMas);
        }
    },

    // GRÁFICO CIRCULAR - Distribución por Categorías
    actualizarEstadisticas() {
        const statsContainer = document.getElementById('estadisticas-container');
        if (!statsContainer) return;

        if (this.transacciones.length === 0) {
            statsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-chart-pie"></i>
                    <p>No hay datos para mostrar</p>
                    <p>Agrega algunas transacciones primero</p>
                </div>
            `;
            return;
        }

        // Calcular gastos por categoría
        const gastosPorCategoria = {};
        const colores = [
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0', 
            '#9966FF', '#FF9F40', '#FF6384', '#C9CBCF',
            '#FF6384', '#36A2EB', '#FFCE56', '#4BC0C0'
        ];

        this.transacciones
            .filter(trans => trans.tipo === 'gasto')
            .forEach(trans => {
                const absMonto = Math.abs(trans.monto);
                gastosPorCategoria[trans.categoria] = (gastosPorCategoria[trans.categoria] || 0) + absMonto;
            });

        // Ordenar por monto descendente
        const categoriasOrdenadas = Object.entries(gastosPorCategoria)
            .sort(([,a], [,b]) => b - a);

        if (categoriasOrdenadas.length === 0) {
            statsContainer.innerHTML = `
                <div class="empty-state">
                    <i class="fas fa-receipt"></i>
                    <p>No hay gastos registrados</p>
                    <p>Agrega algunos gastos para ver estadísticas</p>
                </div>
            `;
            return;
        }

        // Crear HTML del gráfico circular
        let html = `
            <div class="chart-container">
                <h3 style="text-align: center; margin-bottom: 20px;">
                    <i class="fas fa-chart-pie"></i> Distribución por Categorías
                </h3>
                <div class="pie-chart">
        `;

        // Calcular porcentajes y crear sectores del gráfico
        const totalGastos = categoriasOrdenadas.reduce((sum, [,monto]) => sum + monto, 0);
        let offset = 0;

        categoriasOrdenadas.forEach(([categoria, monto], index) => {
            const porcentaje = ((monto / totalGastos) * 100).toFixed(1);
            const grados = (monto / totalGastos) * 360;
            const color = colores[index % colores.length];

            html += `
                <div class="pie-sector" style="--offset: ${offset}deg; --grados: ${grados}deg; --color: ${color};">
                    <div class="pie-slice"></div>
                </div>
            `;

            offset += grados;
        });

        // Centro del gráfico
        html += `
            <div class="pie-center">
                ${this.moneda}<br>${totalGastos.toFixed(2)}
            </div>
        `;

        html += `</div>`; // Cerrar pie-chart

        // Leyenda del gráfico
        html += `<div class="chart-legend">`;
        categoriasOrdenadas.forEach(([categoria, monto], index) => {
            const porcentaje = ((monto / totalGastos) * 100).toFixed(1);
            const color = colores[index % colores.length];
            
            html += `
                <div class="legend-item">
                    <span class="legend-color" style="background: ${color}"></span>
                    <span class="legend-label">${categoria}</span>
                    <span class="legend-value">${this.moneda} ${monto.toFixed(2)}</span>
                    <span class="legend-percent">${porcentaje}%</span>
                </div>
            `;
        });

        html += `</div></div>`; // Cerrar chart-legend y chart-container

        statsContainer.innerHTML = html;
    },

    // Persistencia
    cargarDatos() {
        const datos = Storage.cargarDatos();
        if (datos) {
            this.transacciones = datos.transacciones || [];
            this.categorias = datos.categorias || this.categorias;
            this.metaAhorroMensual = datos.metaAhorro || 0;
            this.moneda = datos.moneda || 'S/';
            
            // Actualizar selector de moneda
            document.getElementById('select-moneda').value = this.moneda;
            
            // Cargar tema
            if (datos.theme === 'dark') {
                document.body.classList.add('dark-mode');
                document.querySelector('.theme-switch i').className = 'fas fa-sun';
            }
            
            this.actualizarVista();
            this.actualizarFiltroCategorias();
        }
    },

    guardarDatos() {
        const datos = {
            transacciones: this.transacciones,
            categorias: this.categorias,
            metaAhorro: this.metaAhorroMensual,
            moneda: this.moneda,
            theme: document.body.classList.contains('dark-mode') ? 'dark' : 'light'
        };
        Storage.guardarDatos(datos);
    },

    // Cambiar moneda
    cambiarMoneda(nuevaMoneda) {
        this.moneda = nuevaMoneda;
        this.actualizarVista();
        this.guardarDatos();
        
        // Si está en estadísticas, actualizar el gráfico
        if (this.paginaActual === 'estadisticas') {
            this.actualizarEstadisticas();
        }
    },

    // Filtros
    filtrarPorMes(mes) {
        console.log('Filtrando por mes:', mes);
        // Implementar cuando se agreguen gráficos
    },

    filtrarPorCategoria(categoria) {
        console.log('Filtrando por categoría:', categoria);
        // Implementar cuando se agreguen gráficos
    }
};

// Inicializar la aplicación cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    app.inicializar();
});
