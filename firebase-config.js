
// =============================================
// NOVA STEP - CONFIGURACION CENTRAL DE FIREBASE
// =============================================

const firebaseConfig = {
  apiKey: "AIzaSyBRiwMJXARmUwZqbqYNo6ZxUKpUsPUIZrw",
  authDomain: "novastep-9d70a.firebaseapp.com",
  projectId: "novastep-9d70a",
  storageBucket: "novastep-9d70a.firebasestorage.app",
  messagingSenderId: "517930053628",
  appId: "1:517930053628:web:5665320fc70779963f8c79"
};

// Inicializar Firebase
if (!firebase.apps.length) {
  firebase.initializeApp(firebaseConfig);
}

// Servicios
const db = firebase.firestore();
const auth = firebase.auth();
