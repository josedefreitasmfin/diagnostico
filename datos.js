// Diagnóstico patrimonial · José de Freitas, MFin
// Las 20 preguntas, sus respuestas y cómo se lee cada una. Lo usan la página (app.js) y el PDF.
"use strict";
// Estados de cada respuesta: claro · revisar (por revisar) · decidir (por decidir).
// En las preguntas espejo: sano · vigilar · decidir.
// pendiente:false → la pregunta describe un hecho, no una decisión: nunca sale en «preguntas pendientes».
// clave → la usa la nota de coherencia del bloque Riesgo (app.js).
var BLOQUES = [
  {nombre:"Objetivo", lema:"¿Para qué es este dinero?", qs:[
    {t:"¿Podrías decir para qué es cada parte de tu dinero: vivir de él, un proyecto, la familia o el largo plazo?",
     ops:[["Sí, cada parte tiene su para qué","claro"],["Más o menos","revisar"],["No lo he pensado así","decidir"]]},
    {t:"¿Sabes cuándo vas a necesitar cada parte?",
     ops:[["Sí, con fechas aproximadas","claro"],["Solo de algunas","revisar"],["No","decidir"]]},
    {t:"Si mañana no pudieras ocuparte, ¿alguien de tu confianza sabría qué tienes y para qué es?",
     ops:[["Sí","claro"],["Solo en parte","revisar"],["No","decidir"]]},
    {espejo:true, t:"Cuando piensas en tu dinero, ¿qué te viene antes a la cabeza?",
     ops:[["Para qué sirve","sano"],["Cuánto rinde","vigilar"],["Depende del día","decidir"]],
     habito:"Pensar primero en cuánto rinde lleva a comparar cada inversión con la mejor del momento, y no con lo que tiene que cubrir."}
  ]},
  {nombre:"Límites", lema:"¿Qué no puede fallar?", qs:[
    {t:"¿Cuántos meses de gastos podrías cubrir sin vender nada que haya podido bajar?",
     ops:[["Más de 12","claro"],["Entre 6 y 12","revisar"],["Menos de 6, o no lo sé","decidir"]]},
    {t:"¿Tienes identificados los pagos importantes de los próximos tres años: impuestos, estudios, una compra o una deuda?",
     ops:[["Sí, con importes","claro"],["Algunos","revisar"],["No","decidir"]]},
    {t:"¿Sabes qué parte de tu patrimonio podrías convertir en dinero en un mes sin perder valor?",
     ops:[["Sí","claro"],["Aproximadamente","revisar"],["No","decidir"]]},
    {espejo:true, t:"¿Tienes dinero parado «por si acaso» sin una cifra pensada?",
     ops:[["No: sé cuánto necesito tener a mano","sano"],["Sí","vigilar"],["No lo sé","decidir"]],
     habito:"Sin una cifra pensada, el colchón suele ser demasiado pequeño cuando hace falta o demasiado grande el resto del tiempo, y lo que sobra pierde poder de compra."}
  ]},
  {nombre:"Riesgo", lema:"¿Qué podrías perder sin tener que cambiar de plan?", qs:[
    {clave:"caida30", t:"Si tus inversiones cayeran un 30 % en un año, ¿qué harías?",
     ops:[["Seguir con el plan","claro"],["Vender una parte","revisar"],["No lo sé","decidir"]]},
    {clave:"caidaVivida", pendiente:false, t:"¿Has vivido una caída fuerte con dinero invertido?",
     ops:[["Sí, y sé cómo reaccioné","claro"],["Sí, pero no lo recuerdo bien","revisar"],["No","revisar"]]},
    {t:"¿Sabes cuánto llegó a caer tu cartera en el peor momento de los últimos cinco años?",
     ops:[["Sí","claro"],["Aproximadamente","revisar"],["No","decidir"]]},
    {espejo:true, t:"¿Has vendido alguna vez después de una caída y vuelto a entrar más caro?",
     ops:[["No","sano"],["Sí","vigilar"],["No lo sé","decidir"]],
     habito:"Vender tras una caída obliga a acertar dos veces: al salir y al volver."}
  ]},
  {nombre:"Cartera", lema:"¿Para qué sirve cada inversión?", qs:[
    {t:"¿Podrías explicar en una frase para qué tienes cada inversión?",
     ops:[["Sí, todas","claro"],["Algunas","revisar"],["No","decidir"]]},
    {t:"¿Sabes cuánto pagas en total al año, sumando comisiones de fondos, de gestión o de asesoramiento y custodia?",
     ops:[["Sí, en euros","claro"],["Aproximadamente","revisar"],["No","decidir"]]},
    {t:"¿Sabes qué parte de tu patrimonio depende de un solo país, una sola empresa (también la tuya) o un solo inmueble?",
     ops:[["Sí","claro"],["Aproximadamente","revisar"],["No","decidir"]]},
    {espejo:true, t:"¿Mantienes alguna inversión porque venderla sería reconocer una pérdida?",
     ops:[["No","sano"],["Sí","vigilar"],["No lo sé","decidir"]],
     habito:"Una inversión no sabe a qué precio la compraste. La pregunta útil es si hoy la volverías a comprar."}
  ]},
  {nombre:"Seguimiento", lema:"¿Qué haría cambiar esta decisión?", qs:[
    {t:"¿Cada cuánto revisas tu patrimonio en conjunto, no solo el saldo?",
     ops:[["Al menos una vez al año, con calma","claro"],["Solo cuando pasa algo","revisar"],["Nunca lo he hecho","decidir"]]},
    {t:"¿Tienes escrito qué te haría cambiar de plan?",
     ops:[["Sí","claro"],["Lo tengo en la cabeza","revisar"],["No","decidir"]]},
    {t:"¿Ha cambiado algo importante en tu vida en los últimos dos años (trabajo, familia, una venta, una herencia) sin que revisaras tus inversiones?",
     ops:[["Sí, y lo revisé","claro"],["Sí, y no lo revisé","revisar"],["No ha cambiado nada","claro"]]},
    {espejo:true, t:"¿Miras más tu cartera cuando el mercado cae que cuando sube?",
     ops:[["No, la miro igual","sano"],["Sí","vigilar"],["No lo sé","decidir"]],
     habito:"Mirar la cartera sobre todo en las caídas hace que pesen más en la memoria y empuja a decidir con miedo."}
  ]}
];
var PRIORIDAD = ["Límites","Riesgo","Objetivo","Cartera","Seguimiento"];
// Parte 1 · Tu foto. Las notas solo salen si el reparto suma 100 %.
var ACTIVOS = [
  {nombre:"Cuentas y depósitos", color:"#0F4D3A",
   masDeLaMitad:"Más de la mitad de tu patrimonio está en cuentas y depósitos. Es lo más estable a corto plazo y lo que menos crece a largo.",
   menosDe5:"Menos de un 5 % está en cuentas y depósitos. ¿Sabes de dónde saldría un gasto imprevisto sin tener que vender nada?"},
  {nombre:"Fondos, acciones y bonos", color:"#5B0015"},
  {nombre:"Inmuebles (sin tu vivienda)", color:"#80AEE8",
   masDeLaMitad:"Más de la mitad de tu patrimonio está en inmuebles. Tienen valor, pero no siempre se pueden convertir en dinero cuando hace falta."},
  {nombre:"Tu empresa", color:"#2D120D",
   masDeLaMitad:"Más de la mitad de tu patrimonio está en tu empresa. Si también vives de ella, tu patrimonio y tus ingresos dependen de lo mismo."},
  {nombre:"Otros", color:"#C9B98F"}
];

// Bloque Riesgo: quien seguiría con el plan pero nunca ha vivido una caída.
var NOTA_RIESGO = "Dices que seguirías con el plan si tus inversiones cayeran un 30 %, pero todavía no has vivido una caída fuerte con dinero invertido. Es una respuesta que solo se comprueba cuando llega la caída.";
