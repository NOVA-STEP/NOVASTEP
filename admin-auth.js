// Los permisos reales se aplican en Firestore.
const NOVA_ADMIN_UIDS = ["5lUaf5oBOBgjRfF19Jv5ChDi9xg1", "1wUaEdGOenXCs7tWYMx7Zut1x6i2"];
function esAdministrador(usuario){return usuario!=null&&NOVA_ADMIN_UIDS.includes(usuario.uid);}
function obtenerAdministradorActual(){return esAdministrador(auth.currentUser)?auth.currentUser:null;}
async function cerrarSesionAdmin(){await auth.signOut();window.location.href='admin.html';}
