const CLAVE = "habitosConRumbo_v2";
const CLAVE_ACCESIBILIDAD = "habitosConRumbo_accesibilidad";
let estado = { dias: {}, retos: {} };
let almacenamientoDisponible = true;

function fechaClave(fecha = new Date()) {
  return `${fecha.getFullYear()}-${String(fecha.getMonth() + 1).padStart(2, "0")}-${String(fecha.getDate()).padStart(2, "0")}`;
}

function cargarEstado() {
  try {
    const guardado = JSON.parse(localStorage.getItem(CLAVE) || "null");
    if (guardado && typeof guardado === "object")
      estado = { dias: guardado.dias || {}, retos: guardado.retos || {} };
    migrarDatosAnteriores();
  } catch (error) {
    almacenamientoDisponible = false;
  }
}

function migrarDatosAnteriores() {
  if (Object.keys(estado.dias).length || !localStorage.getItem("habitosConRumbo_v1")) return;
  try {
    const anterior = JSON.parse(localStorage.getItem("habitosConRumbo_v1") || "{}");
    Object.entries(anterior).forEach(([fecha, datos]) => {
      estado.dias[fecha] = {
        agua: Number(datos.agua) || 0,
        alimentacion: datos.alimentacion !== undefined,
        movimiento: datos.ejercicio !== undefined,
        descanso: datos.descanso !== undefined,
        pausa: datos.mental !== undefined,
        prevencion: false,
      };
    });
    guardarEstado();
  } catch (error) {
    // Los datos anteriores se ignoran si no tienen un formato válido.
  }
}

function guardarEstado() {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(estado));
    almacenamientoDisponible = true;
  } catch (error) {
    almacenamientoDisponible = false;
  }
}

function datosHoy() {
  const hoy = fechaClave();
  if (!estado.dias[hoy]) estado.dias[hoy] = { agua: 0 };
  return estado.dias[hoy];
}

function avisar(mensaje) {
  const aviso = document.querySelector("#aviso-habitos");
  aviso.textContent =
    mensaje +
    (almacenamientoDisponible
      ? ""
      : " El almacenamiento local no está disponible en este navegador.");
}

// Navegación y accesibilidad
const botonMenu = document.querySelector("#menu-boton");
const menu = document.querySelector("#menu-principal");
botonMenu.addEventListener("click", () => {
  const abierto = menu.classList.toggle("abierto");
  botonMenu.setAttribute("aria-expanded", String(abierto));
});
menu.querySelectorAll("a").forEach((enlace) =>
  enlace.addEventListener("click", () => {
    menu.classList.remove("abierto");
    botonMenu.setAttribute("aria-expanded", "false");
  }),
);
document.addEventListener("keydown", (evento) => {
  if (evento.key !== "Escape" || !menu.classList.contains("abierto")) return;
  menu.classList.remove("abierto");
  botonMenu.setAttribute("aria-expanded", "false");
  botonMenu.focus();
});

let preferencias = { texto: 16, contraste: false };
try {
  preferencias = {
    ...preferencias,
    ...JSON.parse(localStorage.getItem(CLAVE_ACCESIBILIDAD) || "{}"),
  };
} catch (error) {
  // Se mantienen las preferencias predeterminadas.
}
function aplicarAccesibilidad() {
  document.documentElement.style.setProperty("--texto-base", `${preferencias.texto}px`);
  document.body.classList.toggle("contraste", preferencias.contraste);
  document.querySelector("#contraste").setAttribute("aria-pressed", String(preferencias.contraste));
  try {
    localStorage.setItem(CLAVE_ACCESIBILIDAD, JSON.stringify(preferencias));
  } catch (error) {
    /* Sin persistencia. */
  }
}
document.querySelector("#texto-mayor").addEventListener("click", () => {
  preferencias.texto = Math.min(20, preferencias.texto + 1);
  aplicarAccesibilidad();
});
document.querySelector("#texto-menor").addEventListener("click", () => {
  preferencias.texto = Math.max(14, preferencias.texto - 1);
  aplicarAccesibilidad();
});
document.querySelector("#contraste").addEventListener("click", () => {
  preferencias.contraste = !preferencias.contraste;
  aplicarAccesibilidad();
});
aplicarAccesibilidad();

// Rutinas adaptables por grupo de edad.
const rutinas = {
  jovenes: [
    ["1", "Marcha rápida en el lugar", "2 min"],
    ["2", "Sentadillas cómodas", "1 min"],
    ["3", "Movilidad de hombros y brazos", "2 min"],
    ["4", "Paso lateral suave", "2 min"],
    ["5", "Estiramiento tranquilo", "1 min"],
  ],
  adultos: [
    ["1", "Caminar en el lugar", "2 min"],
    ["2", "Levantarse de una silla", "1 min"],
    ["3", "Movilidad de espalda y hombros", "2 min"],
    ["4", "Elevación alterna de rodillas", "2 min"],
    ["5", "Respirar y estirar", "1 min"],
  ],
  ninos: [
    ["1", "Caminar siguiendo un ritmo", "2 min"],
    ["2", "Juego de imitar movimientos", "2 min"],
    ["3", "Pasos laterales en grupo", "1 min"],
    ["4", "Baile libre", "2 min"],
    ["5", "Estiramiento con una persona adulta", "1 min"],
  ],
  mayores: [
    ["1", "Marcha sentada o con apoyo", "2 min"],
    ["2", "Círculos suaves con hombros", "1 min"],
    ["3", "Extender una pierna sentado", "2 min"],
    ["4", "Abrir y cerrar las manos", "2 min"],
    ["5", "Respiración tranquila", "1 min"],
  ],
};
function mostrarRutina(edad) {
  const contenedor = document.querySelector("#rutina");
  contenedor.replaceChildren();
  rutinas[edad].forEach(([numero, nombre, tiempo]) => {
    const fila = document.createElement("div");
    fila.className = "rutina-item";
    const n = document.createElement("b");
    n.textContent = numero;
    const actividad = document.createElement("span");
    actividad.textContent = nombre;
    const duracion = document.createElement("small");
    duracion.textContent = tiempo;
    fila.append(n, actividad, duracion);
    contenedor.append(fila);
  });
}
document.querySelectorAll(".edad").forEach((boton) =>
  boton.addEventListener("click", () => {
    document.querySelectorAll(".edad").forEach((otro) => {
      otro.classList.remove("activo");
      otro.setAttribute("aria-pressed", "false");
    });
    boton.classList.add("activo");
    boton.setAttribute("aria-pressed", "true");
    mostrarRutina(boton.dataset.edad);
  }),
);
mostrarRutina("jovenes");

// Momento de bienestar: tres prácticas guiadas de un minuto.
const botonRespirar = document.querySelector("#iniciar-respiracion");
const circuloRespirar = document.querySelector("#circulo-respiracion");
const faseRespirar = document.querySelector("#fase-respiracion");
const cuentaRespirar = document.querySelector("#cuenta-respiracion");
const estadoRespirar = document.querySelector("#estado-respiracion");
const opcionesBienestar = document.querySelectorAll("[data-bienestar]");
let temporizadorRespirar = null;
let inicioRespirar = 0;
let ejercicioBienestar = "respiracion";
const instruccionesBienestar = {
  respiracion: {
    inicio: "Inhala y exhala con suavidad, sin contener el aire.",
    completar: "Has dedicado un minuto a respirar con atención.",
  },
  relajacion: {
    inicio: "Suelta la mandíbula y deja caer los hombros.",
    completar: "Terminaste un minuto de relajación consciente.",
  },
  estiramiento: {
    inicio: "Mantén cada movimiento cómodo y sin rebotes.",
    completar: "Terminaste una secuencia suave de estiramientos.",
  },
};
function detenerRespiracion(completada = false) {
  clearInterval(temporizadorRespirar);
  temporizadorRespirar = null;
  circuloRespirar.className = "circulo-respiracion";
  faseRespirar.textContent = completada ? "Ejercicio completo" : "En calma";
  cuentaRespirar.textContent = "1:00";
  botonRespirar.textContent = "Iniciar ejercicio";
  estadoRespirar.textContent = completada
    ? instruccionesBienestar[ejercicioBienestar].completar
    : instruccionesBienestar[ejercicioBienestar].inicio;
}
function actualizarRespiracion() {
  const transcurrido = Math.floor((Date.now() - inicioRespirar) / 1000);
  if (transcurrido >= 60) {
    detenerRespiracion(true);
    return;
  }
  cuentaRespirar.textContent = `0:${String(60 - transcurrido).padStart(2, "0")}`;
  if (ejercicioBienestar === "respiracion") {
    const inhalando = transcurrido % 10 < 4;
    circuloRespirar.className = `circulo-respiracion ${inhalando ? "inhala" : "exhala"}`;
    faseRespirar.textContent = inhalando ? "Inhala" : "Exhala";
    estadoRespirar.textContent = inhalando ? "Toma aire sin forzar." : "Suelta el aire lentamente.";
  } else if (ejercicioBienestar === "relajacion") {
    const pasos = [
      ["Suelta el rostro", "Afloja la frente y la mandíbula."],
      ["Baja los hombros", "Deja que los brazos descansen."],
      ["Relaja las manos", "Abre los dedos sin hacer fuerza."],
    ];
    const paso = pasos[Math.min(2, Math.floor(transcurrido / 20))];
    circuloRespirar.className = "circulo-respiracion relaja";
    faseRespirar.textContent = paso[0];
    estadoRespirar.textContent = paso[1];
  } else {
    const pasos = [
      ["Mueve los hombros", "Haz círculos lentos hacia atrás."],
      ["Estira los brazos", "Lleva los brazos al frente sin forzar."],
      ["Mueve el cuello", "Inclina suavemente la cabeza a cada lado."],
    ];
    const paso = pasos[Math.min(2, Math.floor(transcurrido / 20))];
    circuloRespirar.className = "circulo-respiracion estira";
    faseRespirar.textContent = paso[0];
    estadoRespirar.textContent = paso[1];
  }
}
opcionesBienestar.forEach((opcion) =>
  opcion.addEventListener("click", () => {
    if (temporizadorRespirar) detenerRespiracion();
    ejercicioBienestar = opcion.dataset.bienestar;
    opcionesBienestar.forEach((otra) => {
      otra.classList.toggle("activo", otra === opcion);
      otra.setAttribute("aria-pressed", String(otra === opcion));
    });
    faseRespirar.textContent =
      ejercicioBienestar === "respiracion"
        ? "En calma"
        : ejercicioBienestar === "relajacion"
          ? "Suelta tensión"
          : "Muévete suave";
    estadoRespirar.textContent = instruccionesBienestar[ejercicioBienestar].inicio;
  }),
);
botonRespirar.addEventListener("click", () => {
  if (temporizadorRespirar) {
    detenerRespiracion();
    return;
  }
  inicioRespirar = Date.now();
  botonRespirar.textContent = "Detener ejercicio";
  actualizarRespiracion();
  temporizadorRespirar = setInterval(actualizarRespiracion, 250);
});

// Seguimiento diario y reto semanal.
const camposHabito = document.querySelectorAll("[data-habito]");
function totalAcciones(datos) {
  return (
    (Number(datos.agua) > 0 ? 1 : 0) +
    ["alimentacion", "movimiento", "descanso", "pausa", "prevencion"].filter(
      (clave) => datos[clave],
    ).length
  );
}
function diasActivos(cantidad = 7) {
  let total = 0;
  for (let i = 0; i < cantidad; i += 1) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - i);
    if (totalAcciones(estado.dias[fechaClave(fecha)] || {}) > 0) total += 1;
  }
  return total;
}
function actualizarSemana() {
  const contenedor = document.querySelector("#semana-barras");
  contenedor.replaceChildren();
  let accionesSemana = 0;
  for (let i = 6; i >= 0; i -= 1) {
    const fecha = new Date();
    fecha.setDate(fecha.getDate() - i);
    const acciones = totalAcciones(estado.dias[fechaClave(fecha)] || {});
    accionesSemana += acciones;
    const dia = document.createElement("div");
    dia.className = "semana-dia";
    dia.title = `${fecha.toLocaleDateString("es-EC")}: ${acciones} de 6 acciones`;
    const columna = document.createElement("div");
    columna.className = "semana-columna";
    const relleno = document.createElement("span");
    relleno.style.height = `${Math.max(acciones ? 10 : 0, (acciones / 6) * 100)}%`;
    columna.append(relleno);
    const etiqueta = document.createElement("span");
    etiqueta.textContent =
      i === 0 ? "Hoy" : fecha.toLocaleDateString("es-EC", { weekday: "short" }).replace(".", "");
    dia.append(columna, etiqueta);
    contenedor.append(dia);
  }
  document.querySelector("#resumen-semana").textContent = accionesSemana
    ? `${accionesSemana} ${accionesSemana === 1 ? "acción registrada" : "acciones registradas"} en los últimos 7 días.`
    : "Aún no hay acciones registradas esta semana.";
}
function actualizarHabitos() {
  const datos = datosHoy();
  document.querySelector("#vasos-agua").value = Number(datos.agua) || 0;
  camposHabito.forEach((campo) => {
    campo.checked = Boolean(datos[campo.dataset.habito]);
    campo.closest(".tarjeta-habito").classList.toggle("completo", campo.checked);
  });
  document.querySelector(".agua-card").classList.toggle("completo", Number(datos.agua) > 0);
  const total = totalAcciones(datos);
  const porcentaje = Math.round((total / 6) * 100);
  document.querySelector("#resumen-hoy").textContent = `${total} de 6 acciones`;
  document.querySelector("#barra-hoy").style.width = `${porcentaje}%`;
  document
    .querySelector("#barra-hoy")
    .parentElement.setAttribute("aria-valuenow", String(porcentaje));
  actualizarSemana();
  const activos = diasActivos();
  const progreso = Math.min(5, activos);
  document.querySelector("#racha-numero").textContent = activos;
  document.querySelector("#texto-reto-semanal").textContent =
    `${progreso} de 5 días con al menos una acción`;
  document.querySelector("#barra-semanal").style.width = `${progreso * 20}%`;
  document
    .querySelector("#barra-semanal")
    .parentElement.setAttribute("aria-valuenow", String(progreso));
  document.querySelector("#cifra-semanal").textContent = `${progreso * 20}%`;
  const retoCompleto = Boolean(estado.retos[fechaClave()]);
  const botonReto = document.querySelector("[data-reto='diario']");
  botonReto.classList.toggle("completo", retoCompleto);
  botonReto.textContent = retoCompleto ? "Completado" : "Completar";
  botonReto.setAttribute("aria-pressed", String(retoCompleto));
}
function guardarCambio(mensaje) {
  guardarEstado();
  actualizarHabitos();
  avisar(mensaje);
}
document.querySelector("#sumar-agua").addEventListener("click", () => {
  datosHoy().agua = Math.min(30, (Number(datosHoy().agua) || 0) + 1);
  guardarCambio("Vaso registrado.");
});
document.querySelector("#restar-agua").addEventListener("click", () => {
  datosHoy().agua = Math.max(0, (Number(datosHoy().agua) || 0) - 1);
  guardarCambio("Registro de agua actualizado.");
});
camposHabito.forEach((campo) =>
  campo.addEventListener("change", () => {
    datosHoy()[campo.dataset.habito] = campo.checked;
    guardarCambio(campo.checked ? "Acción marcada como realizada." : "Acción desmarcada.");
  }),
);
document.querySelector("[data-reto='diario']").addEventListener("click", () => {
  const hoy = fechaClave();
  estado.retos[hoy] = !estado.retos[hoy];
  guardarCambio(estado.retos[hoy] ? "Reto diario completado." : "Reto diario pendiente.");
});
document.querySelector("#borrar-datos").addEventListener("click", () => {
  if (
    !window.confirm(
      "¿Quieres borrar todo tu progreso de hábitos y retos guardado en este navegador?",
    )
  )
    return;
  estado = { dias: {}, retos: {} };
  guardarEstado();
  actualizarHabitos();
  avisar("Tu progreso fue eliminado.");
});

// Cuestionario educativo, sin diagnóstico.
const preguntas = [
  {
    texto: "En una semana habitual, ¿con qué frecuencia haces pausas para moverte?",
    opciones: [
      ["Casi nunca", 0],
      ["Uno o dos días", 1],
      ["Varios días", 2],
    ],
  },
  {
    texto: "¿Sueles incluir alimentos variados en tus comidas?",
    opciones: [
      ["Pocas veces", 0],
      ["A veces", 1],
      ["Con frecuencia", 2],
    ],
  },
  {
    texto: "¿Tienes algún momento del día para bajar el ritmo y descansar?",
    opciones: [
      ["Todavía no", 0],
      ["Algunos días", 1],
      ["Sí, habitualmente", 2],
    ],
  },
  {
    texto: "¿Mantienes horarios de sueño relativamente constantes?",
    opciones: [
      ["Pocas veces", 0],
      ["A veces", 1],
      ["La mayoría de días", 2],
    ],
  },
  {
    texto: "Cuando necesitas ayuda, ¿cuentas con alguien o sabes dónde buscar apoyo?",
    opciones: [
      ["No estoy seguro", 0],
      ["Tengo alguna opción", 1],
      ["Sí, tengo una red de apoyo", 2],
    ],
  },
];
let indicePregunta = 0;
let puntajeQuiz = 0;
function mostrarPregunta() {
  const panel = document.querySelector("#quiz-panel");
  panel.replaceChildren();
  document.querySelector("#quiz-paso").textContent =
    `Pregunta ${indicePregunta + 1} de ${preguntas.length}`;
  document.querySelector("#quiz-barra").style.width =
    `${(indicePregunta / preguntas.length) * 100}%`;
  const envoltura = document.createElement("div");
  envoltura.className = "pregunta";
  const titulo = document.createElement("h4");
  titulo.textContent = preguntas[indicePregunta].texto;
  const opciones = document.createElement("div");
  opciones.className = "opciones-quiz";
  preguntas[indicePregunta].opciones.forEach(([texto, puntos]) => {
    const boton = document.createElement("button");
    boton.type = "button";
    boton.className = "opcion-quiz";
    boton.textContent = texto;
    boton.addEventListener("click", () => {
      puntajeQuiz += puntos;
      indicePregunta += 1;
      indicePregunta < preguntas.length ? mostrarPregunta() : mostrarResultado();
    });
    opciones.append(boton);
  });
  envoltura.append(titulo, opciones);
  panel.append(envoltura);
}
function mostrarResultado() {
  document.querySelector("#quiz-paso").textContent = "Reflexión completada";
  document.querySelector("#quiz-barra").style.width = "100%";
  const panel = document.querySelector("#quiz-panel");
  panel.replaceChildren();
  const resultado = document.createElement("div");
  resultado.className = "resultado-quiz";
  const icono = document.createElement("div");
  icono.className = "resultado-icono";
  icono.textContent = "✓";
  const titulo = document.createElement("h4");
  const texto = document.createElement("p");
  if (puntajeQuiz <= 3) {
    titulo.textContent = "Empieza por una acción pequeña";
    texto.textContent =
      "Elige una pausa breve, un vaso de agua o una hora estable para desconectarte. Lo importante es que la acción sea posible para ti.";
  } else if (puntajeQuiz <= 7) {
    titulo.textContent = "Ya tienes una buena base";
    texto.textContent =
      "Reconoce lo que ya haces y elige un hábito que quieras repetir con más constancia. No necesitas cambiarlo todo al mismo tiempo.";
  } else {
    titulo.textContent = "Tus hábitos están bastante presentes";
    texto.textContent =
      "Continúa escuchando tus necesidades y ajustando tus rutinas. También puedes invitar a alguien de tu comunidad a cuidarse contigo.";
  }
  const aviso = document.createElement("p");
  aviso.className = "nota";
  aviso.textContent = "Este resultado es una reflexión educativa y no una evaluación médica.";
  const reiniciar = document.createElement("button");
  reiniciar.type = "button";
  reiniciar.className = "boton";
  reiniciar.textContent = "Volver a responder";
  reiniciar.addEventListener("click", () => {
    indicePregunta = 0;
    puntajeQuiz = 0;
    mostrarPregunta();
  });
  resultado.append(icono, titulo, texto, aviso, reiniciar);
  panel.append(resultado);
}
mostrarPregunta();

// El contacto prepara un texto sin enviar ni almacenar datos.
document.querySelector("#form-contacto").addEventListener("submit", async (evento) => {
  evento.preventDefault();
  const formulario = evento.currentTarget;
  if (!formulario.reportValidity()) return;
  const contenido = `Hábitos con Rumbo — ${formulario.tema.value}\nDe: ${formulario.nombre.value.trim()}\n\n${formulario.mensaje.value.trim()}`;
  const estadoFormulario = document.querySelector("#form-estado");
  try {
    await navigator.clipboard.writeText(contenido);
    estadoFormulario.textContent =
      "Mensaje copiado. Ya puedes pegarlo en el canal institucional de tu preferencia.";
    estadoFormulario.classList.add("exito");
  } catch (error) {
    const area = document.createElement("textarea");
    area.value = contenido;
    area.setAttribute("readonly", "");
    area.style.position = "fixed";
    area.style.opacity = "0";
    document.body.append(area);
    area.select();
    document.execCommand("copy");
    area.remove();
    estadoFormulario.textContent = "Mensaje preparado y copiado para compartir.";
    estadoFormulario.classList.add("exito");
  }
});

// Aparición progresiva discreta, desactivada cuando el sistema pide reducir movimiento.
const elementosAnimados = document.querySelectorAll(
  ".ods-cabecera, .problema-solucion, .encabezado-seccion, .recurso-destacado, .movimiento, .recomendaciones-edad, .mente-grid, .panel-hoy, .semana-habitos, .retos, .aprende-grid, .cuestionario, .impacto-grid, .contacto-grid",
);
if (
  "IntersectionObserver" in window &&
  !window.matchMedia("(prefers-reduced-motion: reduce)").matches
) {
  elementosAnimados.forEach((elemento) => elemento.classList.add("revelar"));
  const observador = new IntersectionObserver(
    (entradas) => {
      entradas.forEach((entrada) => {
        if (!entrada.isIntersecting) return;
        entrada.target.classList.add("visible");
        observador.unobserve(entrada.target);
      });
    },
    { threshold: 0.12 },
  );
  elementosAnimados.forEach((elemento) => observador.observe(elemento));
}

cargarEstado();
document.querySelector("#fecha-actual").textContent = new Date().toLocaleDateString("es-EC", {
  weekday: "long",
  day: "numeric",
  month: "long",
});
actualizarHabitos();
if (!almacenamientoDisponible)
  avisar("Puedes usar las herramientas, pero el navegador no permite guardar el progreso.");
