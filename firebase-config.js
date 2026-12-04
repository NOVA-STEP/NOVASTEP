// Configuración web pública del proyecto NOVASTEP. Las reglas protegen los datos.
const firebaseConfig = {
  apiKey: "AIzaSyBRiwMJXARmUwZqbqYNo6ZxUKpUsPUIZrw",
  authDomain: "novastep-9d70a.firebaseapp.com",
  projectId: "novastep-9d70a",
  storageBucket: "novastep-9d70a.firebasestorage.app",
  messagingSenderId: "517930053628",
  appId: "1:517930053628:web:5665320fc70779963f8c79"
};
if (!firebase.apps.length) firebase.initializeApp(firebaseConfig);
const db = firebase.firestore();
const auth = firebase.auth();
