import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Reemplaza estos valores con la configuración de tu aplicación web de Firebase.
// Import the functions you need from the SDKs you need
import { initializeApp } from "firebase/app";
// TODO: Add SDKs for Firebase products that you want to use
// https://firebase.google.com/docs/web/setup#available-libraries

// Your web app's Firebase configuration
const firebaseConfig = {
  apiKey: "AIzaSyDVPqKJF8YpActtIhjIGe1CrJuWPPLsQCU",
  authDomain: "invitacion-boda-4e54a.firebaseapp.com",
  projectId: "invitacion-boda-4e54a",
  storageBucket: "invitacion-boda-4e54a.firebasestorage.app",
  messagingSenderId: "855726792266",
  appId: "1:855726792266:web:09774be657b552a75c50b3"
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

const formulario = document.getElementById("form-mensaje-novios");
const listaMensajes = document.getElementById("mensajes-publicados");
const estado = document.getElementById("estado-mensajes");
const botonEnviar = formulario.querySelector('button[type="submit"]');

if (Object.values(firebaseConfig).some((valor) => valor.startsWith("PEGA_AQUI_"))) {
  estado.textContent = "Agrega la configuración de Firebase en firebase.js para habilitar los mensajes.";
  botonEnviar.disabled = true;
} else {
  const app = initializeApp(firebaseConfig);
  const db = getFirestore(app);
  const mensajesRef = collection(db, "mensajesNovios");
  const mensajesOrdenados = query(mensajesRef, orderBy("createdAt", "desc"));

  onSnapshot(mensajesOrdenados, (snapshot) => {
    listaMensajes.replaceChildren();

    snapshot.forEach((documento) => {
      const datos = documento.data();
      if (typeof datos.nombre !== "string" || typeof datos.texto !== "string") return;

      const tarjeta = document.createElement("article");
      tarjeta.className = "mensaje-publicado";

      const autor = document.createElement("h3");
      autor.textContent = datos.nombre;

      const texto = document.createElement("p");
      texto.textContent = datos.texto;

      tarjeta.append(autor, texto);
      listaMensajes.append(tarjeta);
    });
  }, (error) => {
    console.error("No se pudieron cargar los mensajes de Firestore:", error);
    estado.textContent = "No se pudieron cargar los mensajes. Intenta de nuevo más tarde.";
  });

  formulario.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nombre = document.getElementById("nombre-mensaje-novios").value.trim();
    const texto = document.getElementById("texto-mensaje-novios").value.trim();

    if (!nombre || !texto) {
      const campoInvalido = nombre
        ? document.getElementById("texto-mensaje-novios")
        : document.getElementById("nombre-mensaje-novios");
      campoInvalido.setCustomValidity("Completa este campo antes de dejar el mensaje.");
      campoInvalido.reportValidity();
      campoInvalido.addEventListener("input", () => campoInvalido.setCustomValidity(""), { once: true });
      return;
    }

    botonEnviar.disabled = true;
    estado.textContent = "Enviando tu mensaje...";

    try {
      await addDoc(mensajesRef, {
        nombre,
        texto,
        createdAt: serverTimestamp()
      });
      formulario.reset();
      estado.textContent = "¡Gracias! Tu mensaje quedó guardado para los novios.";
    } catch (error) {
      console.error("No se pudo guardar el mensaje en Firestore:", error);
      estado.textContent = "No se pudo guardar tu mensaje. Intenta de nuevo.";
    } finally {
      botonEnviar.disabled = false;
    }
  });
}
