// Diagnóstico patrimonial · José de Freitas, MFin
// Todo ocurre en el navegador: no se envía, no se guarda y no se mide nada.
"use strict";

const PASO_RESULTADO = 7; // 0 portada · 1 tu foto · 2–6 los cinco bloques · 7 resultado
const respuestas = {};
const reparto = ACTIVOS.map(() => 0);
const $ = s => document.querySelector(s);
const suma = () => reparto.reduce((a, b) => a + b, 0);
const ETIQUETAS = {claro: "claro", revisar: "por revisar", decidir: "por decidir"};

// Parte 1 · Tu foto: cinco deslizadores en porcentaje
$("#reparto").innerHTML = ACTIVOS.map((a, i) =>
  `<div><label for="a${i}">${a.nombre}</label><div class="fila">
   <input type="range" id="a${i}" min="0" max="100" step="5" value="0">
   <output id="o${i}" for="a${i}">0 %</output></div></div>`).join("");

function pintarSuma() {
  const s = suma(), el = $("#suma");
  el.textContent = s === 100 ? "Suma: 100 %" : `Suma: ${s} %` + (s > 100 ? ` · sobra ${s - 100}` : ` · falta ${100 - s}`);
  el.classList.toggle("ok", s === 100);
  $("#suma-aviso").hidden = s === 0 || s === 100;
}
ACTIVOS.forEach((_, i) => {
  $("#a" + i).addEventListener("input", e => {
    reparto[i] = +e.target.value;
    $("#o" + i).textContent = reparto[i] + " %";
    pintarSuma();
  });
});
$("#saltar-foto").addEventListener("click", () => ir(2));

// Partes 2 a 6 · Las cinco preguntas del método
let n = 0;
$("#bloques").innerHTML = BLOQUES.map((b, bi) => {
  const qs = b.qs.map((q, qi) => {
    n++; q.n = n; q.bloque = b.nombre; q.id = `q${bi}_${qi}`;
    const ops = q.ops.map(([txt], oi) =>
      `<div class="opcion"><input type="radio" name="${q.id}" id="${q.id}_${oi}" value="${oi}">
       <label for="${q.id}_${oi}">${txt}</label></div>`).join("");
    return `<fieldset class="pregunta${q.espejo ? " espejo" : ""}" id="f_${q.id}">
      ${q.espejo ? '<span class="etiqueta">Pregunta espejo</span>' : ""}
      <legend><b>${n}.</b>${q.t}</legend><div class="opciones">${ops}</div></fieldset>`;
  }).join("");
  const ultimo = bi === BLOQUES.length - 1;
  return `<section class="paso" id="paso-${bi + 2}" data-bloque="${bi}">
    <header><span class="etiqueta">Parte ${bi + 2} de 6 · ${b.nombre}</span>
    <h2>${b.lema}</h2></header>${qs}
    <p class="falta" role="alert" hidden></p>
    <div class="acciones"><button class="boton" data-ir="${bi + 3}">${ultimo ? "Ver mi resultado" : "Siguiente"}</button>
    <button class="enlace" data-ir="${bi + 1}" data-atras>Atrás</button></div></section>`;
}).join("");

document.addEventListener("change", e => {
  if (e.target.type !== "radio") return;
  respuestas[e.target.name] = +e.target.value;
  const f = e.target.closest("fieldset");
  f.classList.remove("sin-responder");
  const paso = f.closest(".paso"), falta = paso.querySelector(".falta");
  if (falta && !paso.querySelector(".sin-responder")) falta.hidden = true;
});
document.addEventListener("click", e => {
  const d = e.target.closest("[data-ir]");
  if (!d) return;
  const actual = d.closest(".paso");
  // Para avanzar, cada pregunta del bloque tiene que estar respondida.
  if (actual && actual.dataset.bloque !== undefined && !("atras" in d.dataset)) {
    const sin = BLOQUES[+actual.dataset.bloque].qs.filter(q => respuestas[q.id] === undefined);
    if (sin.length) {
      sin.forEach(q => $("#f_" + q.id).classList.add("sin-responder"));
      const falta = actual.querySelector(".falta");
      falta.textContent = sin.length === 1
        ? `Te falta responder la pregunta ${sin[0].n}.`
        : `Te faltan por responder las preguntas ${sin.map(q => q.n).join(", ").replace(/, (\d+)$/, " y $1")}.`;
      falta.hidden = false;
      $("#f_" + sin[0].id).scrollIntoView({block: "center"});
      return;
    }
  }
  ir(+d.dataset.ir);
});

function ir(p) {
  document.querySelectorAll(".paso").forEach(s => s.classList.remove("activo"));
  $("#paso-" + p).classList.add("activo");
  document.body.classList.toggle("en-portada", p === 0);
  $("#progreso").hidden = p === 0 || p === PASO_RESULTADO;
  if (p >= 1 && p < PASO_RESULTADO) {
    $("#progreso-parte").textContent = p === 1 ? "Tu foto" : BLOQUES[p - 2].nombre;
    $("#progreso-num").textContent = `Parte ${p} de 6`;
    $("#progreso-barra").style.width = ((p - 1) / 6 * 100) + "%";
  }
  if (p === PASO_RESULTADO) resultado();
  window.scrollTo(0, 0);
}

const pregunta = clave => BLOQUES.flatMap(b => b.qs).find(q => q.clave === clave);
const respuesta = q => q.ops[respuestas[q.id]];

// Quien seguiría con el plan pero nunca ha vivido una caída fuerte: su «claro» aún no está comprobado.
function riesgoSinComprobar() {
  return respuestas[pregunta("caida30").id] === 0 && respuesta(pregunta("caidaVivida"))[0] === "No";
}

function estado(q) {
  if (q.clave === "caida30" && riesgoSinComprobar()) return "revisar";
  const e = respuesta(q)[1];
  return e === "sano" ? "claro" : e === "vigilar" ? "revisar" : e;
}

function resultado() {
  $("#fecha").textContent = "Respondido el " +
    new Date().toLocaleDateString("es-ES", {day: "numeric", month: "long", year: "numeric"});

  // Mapa: cada bloque, sus cuatro respuestas
  $("#mapa").innerHTML = BLOQUES.map(b => {
    const est = b.qs.map(estado);
    const cuenta = k => est.filter(x => x === k).length;
    const partes = [];
    if (cuenta("claro")) partes.push(cuenta("claro") + (cuenta("claro") === 1 ? " clara" : " claras"));
    if (cuenta("revisar")) partes.push(cuenta("revisar") + " por revisar");
    if (cuenta("decidir")) partes.push(cuenta("decidir") + " por decidir");
    return `<div class="fila"><div class="nombre"><span class="etiqueta">${b.nombre}</span><i>${b.lema}</i></div>
      <div class="puntos" role="img" aria-label="${partes.join(", ")}">${est.map(x => `<i class="punto ${x}" title="${ETIQUETAS[x]}"></i>`).join("")}</div>
      <div class="resumen">${partes.join(" · ")}</div></div>`;
  }).join("");

  // Nota de coherencia del bloque Riesgo
  const notaRiesgo = riesgoSinComprobar();
  $("#sec-nota").hidden = !notaRiesgo;
  $("#nota-riesgo").textContent = notaRiesgo ? NOTA_RIESGO : "";

  // Tu foto: solo si suma 100 %
  const completa = suma() === 100;
  $("#sec-foto").hidden = !completa;
  if (completa) {
    const barra = $("#foto"), leyenda = $("#foto-leyenda");
    barra.innerHTML = ""; leyenda.innerHTML = "";
    ACTIVOS.forEach((a, i) => {
      if (!reparto[i]) return;
      const tramo = document.createElement("i");
      tramo.style.width = reparto[i] + "%"; tramo.style.background = a.color;
      barra.appendChild(tramo);
      const item = document.createElement("span"), color = document.createElement("b");
      color.style.background = a.color;
      item.append(color, `${a.nombre} · ${reparto[i]} %`);
      leyenda.appendChild(item);
    });
    const notas = [];
    ACTIVOS.forEach((a, i) => {
      if (a.masDeLaMitad && reparto[i] > 50) notas.push(a.masDeLaMitad);
      if (a.menosDe5 && reparto[i] < 5) notas.push(a.menosDe5);
    });
    $("#foto-avisos").innerHTML = notas.map(t => `<li>${t}</li>`).join("");
  }

  // Hábitos: preguntas espejo con respuesta «a vigilar»
  const habitos = BLOQUES.flatMap(b => b.qs.filter(q => q.espejo && respuesta(q)[1] === "vigilar"));
  $("#habitos").innerHTML = habitos.length
    ? habitos.map(q => `<li><span class="etiqueta">${q.bloque}</span>${q.t}<em>${q.habito}</em></li>`).join("")
    : "<li>Ninguna de tus respuestas apunta a un hábito a vigilar.</li>";

  // Pendientes: como mucho una por bloque (primero «por decidir», si no «por revisar»),
  // en el orden de PRIORIDAD, y las tres primeras.
  const pend = PRIORIDAD.map(nombre => {
    const qs = BLOQUES.find(b => b.nombre === nombre).qs.filter(q => !q.espejo && q.pendiente !== false);
    return qs.find(q => estado(q) === "decidir") || qs.find(q => estado(q) === "revisar");
  }).filter(Boolean).slice(0, 3);
  $("#pend-titulo").textContent =
    ["Preguntas pendientes", "Una pregunta pendiente", "Dos preguntas pendientes", "Tres preguntas pendientes"][pend.length];
  $("#pendientes").innerHTML = pend.length
    ? pend.map(q => `<li><span class="etiqueta">${q.bloque} · ${ETIQUETAS[estado(q)]}</span>${q.t}</li>`).join("")
    : "<li>Has respondido con claridad a todas las preguntas del método. Lo que queda es volver a hacértelas cuando cambie algo importante.</li>";
}

$("#imprimir").addEventListener("click", () => window.print());
$("#repetir").addEventListener("click", () => {
  document.querySelectorAll("input[type=radio]").forEach(r => { r.checked = false; });
  document.querySelectorAll(".sin-responder").forEach(f => f.classList.remove("sin-responder"));
  document.querySelectorAll(".falta").forEach(f => { f.hidden = true; });
  for (const k in respuestas) delete respuestas[k];
  ACTIVOS.forEach((_, i) => { $("#a" + i).value = 0; $("#o" + i).textContent = "0 %"; reparto[i] = 0; });
  pintarSuma();
  ir(0);
});
