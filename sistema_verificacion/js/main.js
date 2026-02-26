// ═══════════════════════════════════════════════════════════════
// MAIN.JS - Funciones generales y utilidades
// ═══════════════════════════════════════════════════════════════

/**
 * Muestra un toast (notificación) temporal
 */
function toast(msg){
  const t=document.getElementById('toast');
  t.textContent=msg;
  t.style.display='block';
  clearTimeout(t._t);
  t._t=setTimeout(()=>t.style.display='none',2800);
}

/**
 * Reinicia los filtros de reportes
 */
function resetFiltros(){
  ['rp-nota','rp-cliente','rp-region','rp-dictamen'].forEach(id=>document.getElementById(id).value='');
  toast('↺ Filtros reiniciados');
}

// ─────────────────────────────────────────────────────────────
// LOGIN CON AUTENTICACIÓN REAL
// ─────────────────────────────────────────────────────────────

/**
 * Autentica al usuario contra la base de datos Oracle
 */
async function authenticateUser(email, password) {
  try {
    toast('🔐 Validando credenciales...');
    const user = await apiLogin(email, password);
    console.log('authenticateUser got user', user);
    toast(`✅ Bienvenido, ${user.nombre}!`);
    
    // Pasar al flujo de selección de rol, o directamente al dashboard si solo es admin
    if (user.rol === 'ADMIN') {
      loginAs('admin', user);
    } else if (user.rol === 'TECNICO') {
      loginAs('tecnico', user);
    } else {
      toast('⚠️  Rol desconocido');
    }
  } catch (err) {
    toast(`❌ ${err.message}`);
    console.error('Error de autenticación:', err);
  }
}

// ─────────────────────────────────────────────────────────────
// INICIALIZACIÓN AL CARGAR
// ─────────────────────────────────────────────────────────────

document.addEventListener('DOMContentLoaded',function(){
  // Mostrar solo login al iniciar
  const login=document.getElementById('view-login');
  const sb=document.getElementById('sb');
  const topbar=document.querySelector('.topbar');
  
  // Remover .active de todas las vistas primero
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  
  // Activar solo el login
  login.classList.add('active');
  // add a helper class on body so we can control layout via CSS
  document.body.classList.add('login');
  // note: sidebar/topbar are hidden via CSS when body.login is present
  // clear any leftovers from previous sessions
  sb.style.removeProperty('display');
  topbar.style.removeProperty('display');
  
  // Oculta menú técnico al inicio
  document.getElementById('menu-tec').style.display='none';
  document.getElementById('menu-admin').style.display='block';
  
  // Configura el formulario de login para pasar credenciales reales
  configureLoginForm();
  
  // Establece la fecha en el reporte
  if(document.getElementById('print-date')){
    document.getElementById('print-date').textContent=new Date().toLocaleDateString('es-MX',{
      day:'2-digit',month:'long',year:'numeric'
    });
  }
  
  console.log('✅ Sistema iniciado - Esperando login');
});

/**
 * Configura el formulario de login para usar autenticación real
 */
function configureLoginForm() {
  // Captura botones de rol del formulario de login
  const adminBtn = document.querySelector('#view-login .lr-btn:nth-child(1)');
  const tecBtn   = document.querySelector('#view-login .lr-btn:nth-child(2)');
  
  if (adminBtn) {
    adminBtn.onclick = () => {
      const email = document.querySelector('#view-login input[type="email"]')?.value;
      const password = document.querySelector('#view-login input[type="password"]')?.value;
      
      if (!email || !password) {
        toast('⚠️  Ingresa correo y contraseña');
        return;
      }
      authenticateUser(email, password);
    };
  }
  
  if (tecBtn) {
    tecBtn.onclick = () => {
      const email = document.querySelector('#view-login input[type="email"]')?.value;
      const password = document.querySelector('#view-login input[type="password"]')?.value;
      
      if (!email || !password) {
        toast('⚠️  Ingresa correo y contraseña');
        return;
      }
      authenticateUser(email, password);
    };
  }
}
