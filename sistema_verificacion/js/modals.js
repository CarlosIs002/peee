// ═══════════════════════════════════════════════════════════════
// MODALS.JS - Manejo de modales y acciones
// ═══════════════════════════════════════════════════════════════

/**
 * Abre un modal
 * @param {string} id - ID del modal
 */
function om(id){
  document.getElementById(id).classList.add('on');
}

/**
 * Cierra un modal
 * @param {string} id - ID del modal
 */
function cm(id){
  document.getElementById(id).classList.remove('on');
}

/**
 * Cierra un modal si se hace clic fuera de él
 * @param {Event} e - Evento del click
 * @param {string} id - ID del modal
 */
function mc(e,id){
  if(e.target.id===id) cm(id);
}

/**
 * Alterna la visibilidad del historial de una fila
 * @param {string} id - ID del historial
 */
function th(id){
  document.getElementById('hr-'+id).classList.toggle('on');
}

/**
 * Confirma y elimina un registro
 */
function confirmDel(){
  if(confirm('⚠️ ¿Estás seguro de que deseas eliminar este registro? Esta acción no se puede deshacer.'))
    toast('🗑️ Registro eliminado (borrado lógico)');
}

// ─────────────────────────────────────────────────────────────
// MULTI-SELECT
// ─────────────────────────────────────────────────────────────

/**
 * Actualiza el contador y visibilidad de la barra de herramientas múltiple
 * @param {string} p - Prefijo de tabla ('trans', 'ped', etc)
 */
function updTb(p){
  const n=[...document.querySelectorAll('.ck-'+p)].filter(c=>c.checked).length;
  document.getElementById(p+'-ct').textContent=n+' seleccionado'+(n!==1?'s':'');
  n>0?document.getElementById(p+'-tb').classList.add('on'):document.getElementById(p+'-tb').classList.remove('on');
  const a=document.getElementById('ca-'+p);
  if(a&&!n) a.checked=false;
}

/**
 * Alterna todos los checkboxes de una tabla
 * @param {string} p - Prefijo de tabla
 */
function togAll(p){
  const a=document.getElementById('ca-'+p).checked;
  document.querySelectorAll('.ck-'+p).forEach(c=>c.checked=a);
  updTb(p);
}

/**
 * Deselecciona todos los registros de una tabla
 * @param {string} p - Prefijo de tabla
 */
function desel(p){
  document.querySelectorAll('.ck-'+p).forEach(c=>c.checked=false);
  const a=document.getElementById('ca-'+p);
  if(a) a.checked=false;
  document.getElementById(p+'-tb').classList.remove('on');
}

/**
 * Marca registros seleccionados como pagados
 * @param {string} p - Prefijo de tabla
 */
function mkPaid(p){
  const idx=p==='trans'?14:7;
  document.querySelectorAll('.ck-'+p+':checked').forEach(c=>{
    const tds=c.closest('tr').querySelectorAll('td');
    if(tds[idx]) tds[idx].innerHTML='<span class="b bg">✔ Sí</span>';
  });
  desel(p);
  toast('✔ Registros marcados como pagados');
}

/**
 * Elimina registros seleccionados
 * @param {string} p - Prefijo de tabla
 */
function del(p){
  const sel=[...document.querySelectorAll('.ck-'+p+':checked')];
  if(!sel.length) return;
  if(!confirm('⚠️ ¿Eliminar '+sel.length+' registro(s) seleccionados?')) return;
  sel.forEach(c=>c.closest('tr').remove());
  desel(p);
  toast('🗑️ '+sel.length+' registro(s) eliminado(s)');
}
