// =====================================================================
//  NO MIRES ATRÁS — js/docs.js
//  Los 18 documentos coleccionables (texto original en español).
//  Cada uno: { id, title, meta, paras[] }. Algunos contienen pistas.
//  Pistas de los códigos: farmacia = mes 03, día 12 -> 0312 (d01, d02);
//  candado de ruedas = 4, 7, 1 -> 471 (d15, d16, d17).
// =====================================================================

export const DOCS = [
  {
    id: 'd01', title: 'Parte de ingreso — Paciente 43', meta: 'Residencia Vallehondo · Servicio de Admisión · 12 de marzo de 1989',
    paras: [
      'PACIENTE: 43. NOMBRE: Daniel Varela. EDAD: 34 años. PROCEDENCIA: celador de esta residencia desde 1985.',
      'Motivo de ingreso: hallado en el patio a las 00:40, consciente, con quemaduras de segundo grado en ambas manos. No presenta documentación. No recuerda cómo llegó. No recuerda nada de la noche del 12 de marzo.',
      'Observaciones: el paciente repite que él «no encendió nada». Nadie se lo ha preguntado.',
      'Fecha de ingreso: mes 03, día 12. Lo anoto aquí y en el margen, por si algún día hace falta recordarlo. — Hna. M. Solís',
    ],
  },
  {
    id: 'd02', title: 'Sala de curas — hoja de constantes', meta: 'Turno de noche · Hna. Marta Solís',
    paras: [
      'Paciente 43. Sedado a las 01:15. Vuelve a dormirse cada vez que se le pregunta por el aula infantil.',
      'No es la primera vez que ingresa. El 43 no es un hombre: es un número. Le he visto firmar el parte de un compañero con esa misma letra.',
      'Orden del Dr. Sanz: no hablarle del ala este, no darle la llave dorada y, si pregunta por el ala prohibida, cambiar de tema.',
      'He dejado la puerta de la farmacia con el código de siempre: la fecha de ingreso, mes primero y día después. Mes 03, día 12. Si lo olvidas, está en el parte de admisión.',
    ],
  },
  {
    id: 'd03', title: 'Página arrancada de un diario', meta: 'Habitación 3 · letra de Marta',
    paras: [
      '11 de marzo. El Dr. Sanz me ha pedido que cierre la farmacia con llave y que la llave del ala este «se pierda» en el almacén.',
      'La llave del ala este cuelga del gancho del almacén, detrás de las cajas. La del sótano sigue en la farmacia, en el tercer cajón.',
      'Lo que no entiendo es por qué el paciente 43 no está en la planta con los demás. Anoche lo vi de pie en el pasillo, mirando la puerta del ala este como quien mira algo que dejó a medias.',
      'Si alguien lee esto: la llave del ala este está en el almacén. No dejes que te vea dudar.',
    ],
  },
  {
    id: 'd04', title: 'Carta sin enviar', meta: 'Habitación 41 · Hna. Marta Solís',
    paras: [
      'Mamá: llevo tres noches oyendo a un niño llorar en la habitación 43. La habitación está vacía. Lo he comprobado con la linterna, dos veces.',
      'El Dr. Sanz dice que es el edificio asentándose. Los edificios no llaman a nadie por su nombre. Anoche me llamó por el mío.',
      'El paciente 43 no dejará de mirar la puerta del ala este. Cuando le pregunté qué había detrás, me dijo: «Yo cerré esa puerta». Luego se disculpó y dijo que no recordaba nada.',
      'No sé si cree que es un paciente. Nadie se atreve a decirle lo contrario.',
    ],
  },
  {
    id: 'd05', title: 'Normas de la residencia (fragmento)', meta: 'Ejemplar para el personal · Dirección',
    paras: [
      '1. No hable a los pacientes del brote de marzo. No existe un brote de marzo.',
      '2. El ala este permanece cerrada desde el 13 de marzo de 1989. El ala prohibida permanece cerrada desde esa misma fecha. La coincidencia es intencionada.',
      '3. Si oye pasos detrás de usted, no se vuelva. Los pasos son suyos.',
      '4. Si una habitación no está como la dejó, no lo comente con la dirección. No es la habitación la que ha cambiado.',
      'Fdo. Dr. E. Sanz, director médico.',
    ],
  },
  {
    id: 'd06', title: 'Dibujo a ceras', meta: 'Habitación 43 · Iván, 7 años · aula infantil',
    paras: [
      'Un niño alto con una casa ardiendo a sus espaldas. Tres figuras pequeñas en la puerta. Encima de la puerta, una raya negra: una llave.',
      'El sol está tachado. Donde debería estar el sol hay una puerta y, detrás de la puerta, un hombre alto que no tiene cara.',
      'Al dorso, con letra de adulto: «Iván, 7 años, aula infantil. Dicta: el hombre de atrás me cuida».',
      'En una esquina, con ceras más blandas, alguien ha añadido un osito sin una oreja.',
    ],
  },
  {
    id: 'd07', title: 'Receta caducada', meta: 'Farmacia · 12/03/1989',
    paras: [
      'Paciente 43. Clorpromazina 25 mg. «Para que no sueñe con el humo», escribe el Dr. Sanz.',
      'Indicación al personal: si el paciente pregunta por la llave del sótano, decirle que se perdió. Si insiste, sedarlo.',
      'La llave del sótano está en el cajón de la farmacia, con la etiqueta de cartón. No debe usarla nadie que no sea del turno de noche.',
      'Anotación a lápiz: «¿Por qué el 43 tiene quemaduras si el incendio fue en el ala oeste?».',
    ],
  },
  {
    id: 'd08', title: 'Orden de clausura del aula infantil', meta: 'Dirección médica · 13 de marzo de 1989',
    paras: [
      'Se cierra el aula infantil hasta nueva orden. El expediente completo se traslada al Archivo del sótano.',
      'Los tres fusibles de la caja del sótano quedan retirados y repartidos entre la lavandería, el depósito y la farmacia. Sin corriente, el Archivo no se abre, y lo que hay dentro no se lee.',
      'Que nadie pregunte por los niños. Que nadie pregunte por el 43. El 43 es ahora un paciente, y los pacientes no declaran.',
      'Dr. E. Sanz.',
    ],
  },
  {
    id: 'd09', title: 'Cuaderno del vigilante — turno de noche', meta: 'Tomás Ríos · 12 de marzo de 1989',
    paras: [
      '22:10. Ronda normal. El aula infantil está cerrada, como siempre. El 43 sube con una llave dorada que no debería tener.',
      '23:40. El 43 está dentro del aula. No hay ruido. Los niños deberían estar dormidos en la enfermería infantil, pero he oído a Iván toser detrás de la puerta.',
      '23:55. Le he visto cerrar la puerta desde fuera. Con la llave. Dos vueltas. Le he preguntado qué hacía y me ha dicho: «Era lo que había que hacer».',
      '00:05. Ha salido humo por debajo. Le he pedido la llave. Me ha mirado como si no me conociera y ha corrido al patio. No había alarma. La alarma la habían apagado a las diez.',
      'Escribo esto aquí porque mañana declararé lo que el doctor me diga que declare.',
    ],
  },
  {
    id: 'd10', title: 'Informe de incendio (borrador)', meta: 'Bomberos de la comarca · 13 de marzo de 1989',
    paras: [
      'Foco: aula infantil, ala oeste de la Residencia Vallehondo. Aviso recibido a las 00:15 desde un teléfono del patio. No consta activación de la alarma interior.',
      'La puerta del aula se encontraba cerrada con llave desde el exterior. Los bomberos accedieron por la ventana a las 00:52.',
      'Víctimas: tres menores. Iván G., 7 años. Los otros dos, menores de diez. El aula tenía capacidad para doce.',
      'Hallado en el patio: Daniel Varela, celador, quemaduras en ambas manos, en estado de shock. Repite: «no encendí nada». El informe de bomberos no sostiene un origen accidental: no había enchufes en esa pared.',
      'Borrador no remitido a la autoridad judicial. Instrucción de la dirección: reescribir como accidente eléctrico.',
    ],
  },
  {
    id: 'd11', title: 'Expediente del paciente 43', meta: 'Archivo del sótano · carpeta «Varela, D.»',
    paras: [
      'Daniel Varela, 34 años, celador desde 1985. Turno de noche. Sin antecedentes. Dos hijos, ninguno. Vive en la residencia.',
      'Ingresado el 12/03/1989 como paciente 43, horas después del incendio. Diagnóstico: amnesia disociativa. El paciente no recuerda el aula, ni la llave, ni a los niños.',
      'Se le ha dicho que fue un accidente y que él no tuvo la culpa. Lo que no se le ha dicho es que fue él quien pidió ser ingresado. «Que no me dejen recordar», escribió en la ficha.',
      'La llave dorada del aula se guarda en este archivo. No abrir la puerta del ala prohibida sin orden médica.',
    ],
  },
  {
    id: 'd12', title: 'Ficha del aula infantil', meta: 'Ala prohibida · Aula infantil · expediente 7',
    paras: [
      'Aula para doce niños. Tres camas supletorias. Un armario, una mesa baja y un osito de trapo que no era de la residencia: lo trajo un niño y no quiere soltarlo.',
      'El 12 de marzo, a las 22:10, el aula tenía tres ocupantes que no constan en el parte nocturno. Iván G. (7), Lucía H. (8) y Marco P. (9).',
      'Anotación al margen, con prisa: «La puerta se cerró desde fuera. El cerrojo es de llave, no de pestillo. Nadie lo abrió desde dentro porque nadie tenía la llave».',
    ],
  },
  {
    id: 'd13', title: 'Informe de la enfermería infantil', meta: 'Ala prohibida · Enfermería · expediente 7',
    paras: [
      'Los tres niños del aula infantil pasaron la noche en la enfermería por «fiebre y tos». A las 21:30 la enfermera de guardia cerró y se marchó a su planta.',
      'Los partes de las 22:00 no existen. Los de las 23:00 tampoco. El primero que falta es el de las 22:10: el turno del celador Daniel Varela.',
      'El celador entró con la llave dorada, la del aula. No estaba en sus funciones. No existe orden escrita que se la diera.',
    ],
  },
  {
    id: 'd14', title: 'Memorándum del director', meta: 'Ala prohibida · Despacho del Dr. Sanz',
    paras: [
      'A la atención del consejo: el incendio del aula infantil es un asunto de responsabilidad civil, no penal. El celador actuó solo.',
      'He dispuesto que el celador sea ingresado como paciente 43. Su testimonio será el de un enfermo, no el de un empleado. Si se le pregunta, no recuerda nada, y lo que no se recuerda no se declara.',
      'El ala oeste quedará clausurada. Que la llamen «ala prohibida»: los nombres de miedo se respetan mejor que las órdenes.',
      'Que la guarden. Sea lo que sea lo que el 43 dice que empezó esa noche en el aula, que lo guarden con llave.',
    ],
  },
  {
    id: 'd15', title: 'Pista uno — «Lo que el aula esconde»', meta: 'Ala prohibida · Aula infantil (después)',
    paras: [
      'La habitación no es la misma. La mesa está donde no estaba. En el rincón, un osito de trapo sin una oreja mira hacia la puerta.',
      'En la pared, escrito con tiza de niño: «4 niños vinieron a jugar». La monja de la marina que viene al aula le contestó al pequeño: «el primero es el cuatro».',
      'Debajo, la letra de un adulto: «La cerradura de la Sala de espejos tiene tres ruedas, no tiene llave. La primera cifra es 4».',
      'Si llevas el osito al espejo, Iván sabrá que le crees.',
    ],
  },
  {
    id: 'd16', title: 'Pista dos — «Lo que la enfermería recuerda»', meta: 'Ala prohibida · Enfermería infantil (después)',
    paras: [
      'La camilla está arrimada a la pared contraria. La enfermería huele a yodo y a lluvia.',
      'En la pizarra de turnos, alguien ha escrito: «Hoy 7 de marzo de 1989». Al lado, tachado: «no, hoy». Y debajo, con letra temblorosa: «la segunda cifra es 7».',
      'En la cama de la esquina hay una pila de linterna y un dibujo con tres figuras bajo una manta.',
      'Alguien ha apagado la luz. La luz estaba apagada cuando entraste. La luz de la enfermería se apagó el 13 de marzo y no ha vuelto a encenderse.',
    ],
  },
  {
    id: 'd17', title: 'Pista tres — «Lo que el director no pudo quemar»', meta: 'Ala prohibida · Despacho del director (después)',
    paras: [
      'El escritorio está girado hacia la ventana. Sobre él, un marco boca abajo y un cenicero lleno.',
      'En la pared, la fría inscripción: «un día, un mes, una vida». La señora de la portería, que todo lo sabía, dijo: «uno solo, y el último: el primero de marzo de 1989». En la esquina de la lámina: «la tercera cifra es 1».',
      'Un cajón entreabierto: «La combinación de la Sala de espejos no está escrita en ninguna parte. Que la recuerden los niños».',
      'Los niños han escrito: 4, 7, 1. De arriba abajo. Como quería el doctor.',
    ],
  },
  {
    id: 'd18', title: 'Confesión', meta: 'Sala de espejos · sobre el atril',
    paras: [
      'Yo cerré la puerta. Con la llave dorada. Dos vueltas. Lo hice porque creía que así el humo no llegaría a la enfermería, donde estaban los otros nueve. Lo hice porque alguien tenía que decidir y esa noche el doctor no estaba.',
      'No sé quién encendió el fuego. Sé que yo lo encerré. Sé que Iván me llamó por mi nombre y que yo bajé la mirada y me fui.',
      'Después pedí que me borraran. Que me ingresaran. Que me dijeran que había sido un accidente. Y me lo creí, como me lo sigo creyendo cada noche que despierto en este pasillo.',
      'La cosa que me persigue no es un fantasma. Tiene mis hombros y mis ojos. Solo avanza cuando no la miro, porque mirarla es reconocer que soy yo. Eso es lo único que no puedo hacer: mirar atrás.',
      'Si has llegado hasta aquí, ya lo sabes. El espejo no devuelve la mirada: la espera.',
    ],
  },
];

export const DOC_TOTAL = DOCS.length;
export const DOC_BY_ID = Object.fromEntries(DOCS.map((d) => [d.id, d]));
