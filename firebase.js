import { initializeApp } from "https://www.gstatic.com/firebasejs/11.10.0/firebase-app.js";
import {
  addDoc,
  collection,
  getFirestore,
  onSnapshot,
  serverTimestamp
} from "https://www.gstatic.com/firebasejs/11.10.0/firebase-firestore.js";

// Reemplaza estos valores con la configuración de tu aplicación web de Firebase.
const firebaseConfig = {
  apiKey: "AIzaSyDVPqKJF8YpActtIhjIGe1CrJuWPPLsQCU",
  authDomain: "invitacion-boda-4e54a.firebaseapp.com",
  projectId: "invitacion-boda-4e54a",
  storageBucket: "invitacion-boda-4e54a.firebasestorage.app",
  messagingSenderId: "855726792266",
  appId: "1:855726792266:web:09774be657b552a75c50b3"
};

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

  onSnapshot(mensajesRef, (snapshot) => {
    listaMensajes.replaceChildren();
    estado.textContent = snapshot.empty ? "Aún no hay mensajes. ¡Puedes dejar el primero!" : "";

    const documentos = snapshot.docs.slice().sort((a, b) => {
      const fechaA = a.data().createdAt;
      const fechaB = b.data().createdAt;
      const tiempoA = fechaA && typeof fechaA.toMillis === "function" ? fechaA.toMillis() : 0;
      const tiempoB = fechaB && typeof fechaB.toMillis === "function" ? fechaB.toMillis() : 0;
      return tiempoB - tiempoA;
    });

    documentos.forEach((documento) => {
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
    estado.textContent = `No se pudieron cargar los mensajes (${error.code || "error"}).`;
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
      estado.textContent = `No se pudo guardar tu mensaje (${error.code || "error"}).`;
    } finally {
      botonEnviar.disabled = false;
    }
  });
}
