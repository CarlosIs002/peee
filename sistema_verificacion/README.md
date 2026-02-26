# SP Scan Pesado — Estructura Modular

## 📁 Estructura del Proyecto

```
sistema_verificacion/
├── index.html           # Documento principal (HTML sin estilos ni scripts)
├── css/
│   └── styles.css       # Todos los estilos CSS
├── js/
│   ├── main.js          # Inicialización y funciones generales
│   ├── navigation.js    # Navegación entre vistas y cambio de roles
│   ├── modals.js        # Manejo de modales y acciones en lote
│   ├── validators.js    # Validadores PSI, mm, rangos
│   └── wizard.js        # Lógica del wizard de 7 pasos + llantas SVG
└── README.md           # Este archivo

```

## 🎯 Módulos de JavaScript

### `main.js` 
**Funciones generales**: 
- `toast(msg)` - Notificación temporal
- `resetFiltros()` - Limpia filtros de reportes
- **Inicialización** - Configura el login al cargar

### `navigation.js`
**Gestión de vistas y roles**:
- `go(v)` - Navega entre vistas
- `togSb()` - Alterna colapso del sidebar
- `loginAs(r)` - Cambia de rol (admin/tecnico)
- `switchRole()` - Alterna entre roles

### `modals.js`
**Modales y acciones en tablas**:
- `om(id)` / `cm(id)` - Abre/cierra modales
- `mc(e,id)` - Cierra modal con click fuera
- `th(id)` - Alterna historial de fila
- `confirmDel()` - Confirmación de eliminación
- **Multi-select**: `updTb(p)`, `togAll(p)`, `desel(p)`, `mkPaid(p)`, `del(p)`

### `validators.js`
**Validaciones de campos**:
- `chkPsi(inp,vid)` - PSI ≥80
- `chkMm(inp,vid,min)` - Profundidad mínima
- `chkRango(inp,vid,min,max)` - Rango PSI 70-120
- `chkMax(inp,vid,max)` - Máximo permitido

### `wizard.js`
**Wizard de evaluación (7 pasos)**:
- `buildTire(containerId)` - Genera SVG de llanta
- `toggleBolt(tid,i,el)` - Marca birlos faltantes
- `updateTireCounter(tid)` - Actualiza contador
- `wzNav(dir)` - Navega entre pasos
- `resetWizard()` - Reinicia formulario
- `finishWizard()` - Guarda evaluación

## 🎨 CSS

**Estructura**:
- Variables CSS (colores, espacios)
- Sidebar + navegación
- Main content area
- Componentes (botones, badges, tables, cards)
- Modales
- Wizard
- Responsive design
- Print styles

## 🔄 Flujo de Carga

1. **HTML carga**: index.html se abre
2. **CSS importado**: `<link>` a css/styles.css
3. **Scripts cargan**: En orden:
   - main.js (inicialización)
   - navigation.js (navegación)
   - modals.js (modales)
   - validators.js (validadores)
   - wizard.js (wizard + llantas)
4. **DOMContentLoaded**: Se ejecuta main.js
   - Muestra login
   - Oculta sidebar

## 🚀 Ventajas de esta Estructura

✅ **Modular** - Cada archivo tiene responsabilidad única  
✅ **Mantenible** - Fácil encontrar y editar funciones  
✅ **Escalable** - Agregar nuevos módulos es sencillo  
✅ **Cacheable** - Navegadores cachean archivos JS/CSS por separado  
✅ **Reutilizable** - Importar módulos en otros proyectos  
✅ **Documentado** - Comentarios claros en cada función  

## 📝 Notas de Desarrollo

- Todos los modales usan `id` prefijados con `m-` (ej: `#m-usr`, `#m-eval`)
- Las vistas usan `id` prefijados con `view-` (ej: `#view-dashboard`)
- Multi-select usa prefijos como `trans`, `ped` para tablas
- Wizard usa IDs: `wp{n}` (panels), `ws{n}` (steps), `wz-{elementos}`

## 🔧 Correcciones Implementadas

1. ✅ **PSI Validation** - Rango inclusivo (70-120), no exclusivo
2. ✅ **Tirecounter** - Cuenta birlos Y tuercas por separado
3. ✅ **Login Display** - CSS fixed: `display:none` por defecto, `.active` muestra
4. ✅ **Initialization** - Login visible al cargar, sidebar oculto

---
**Generado**: 24 de Febrero de 2026  
**Proyecto**: SP Scan Pesado — Sistema de Verificación Vehicular
