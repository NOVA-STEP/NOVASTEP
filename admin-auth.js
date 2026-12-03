
// =============================================
// NOVA STEP - AUTENTICACION ADMINISTRATIVA
// =============================================

// Administradores autorizados
const NOVA_ADMIN_UIDS = [
  "5lUaf5oBOBgjRfF19Jv5ChDi9xg1",
  "1wUaEdGOenXCs7tWYMx7Zut1x6i2"
];

// Verificar si un usuario es administrador
function esAdministrador(usuario) {
  return usuario != null &&
    NOVA_ADMIN_UIDS.includes(usuario.uid);
}

// Obtener el administrador de la sesion actual
function obtenerAdministradorActual() {
  const usuario = auth.currentUser;

  return esAdministrador(usuario) ? usuario : null;
}

// Cerrar sesion administrativa
async function cerrarSesionAdmin() {
  await auth.signOut();
  window.location.href = "admin.html";
}
