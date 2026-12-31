/* ============================================================
   NIVELES DE FAROLÓGICA
   Para añadir un nivel, copia un bloque { id, nombre, ... } al
   final de la lista. El mapa crece solo. El «id» no debe
   cambiarse nunca: con él se guardan las estrellas.

   isla:  dibujo del mapa. Vale: palmera, caracola, balsa, muelle,
          coral, pinos, volcan, columnas, hielo, corona,
          puente, espejo, reloj, tentaculo, luna
   Cada prueba: { tipo, titulo, texto, pistas: [..], explica, ...datos }
   Los tipos disponibles están en js/pruebas.js y js/pruebas-mar.js
   Opcionales del nivel: final (título al acabarlo) y alAcabar (frase)
   ============================================================ */
const NIVELES = (() => {
  const g = FIG.grupo, t = FIG.trazos;

  /* Matriz del nivel 4: forma por diagonal, cantidad por columna, relleno por fila */
  const formas = [0, 3, 4];
  const m4 = [...Array(9)].map((_, i) => {
    const f = Math.floor(i / 3), c = i % 3;
    return i === 8 ? null : g(formas[(f + c) % 3], c + 1, f);
  });

  /* Matriz del nivel 8: la tercera es lo que NO se repite en las otras dos */
  const a = 'tld', b = 'lbe', c = 'rdv', d = 'rbv';
  const filas8 = [[a, b], [c, d], [FIG.xor(a, c), FIG.xor(b, d)]];
  const m8 = filas8.flatMap(([x, y]) => [x, y, FIG.xor(x, y)]);
  const sol8 = m8[8];

  return [
    {
      id: 'primera-luz', nombre: 'Primera Luz', isla: 'palmera', arena: '#ffdf9e', monte: '#5bbf6a',
      frase: 'Aguas tranquilas para calentar.',
      pruebas: [
        {
          tipo: 'respuesta', titulo: 'La fila de boyas', modo: 'num', valor: ['10'],
          texto: '¿Qué número va en la última boya?', serie: ['2', '4', '6', '8', '?'],
          pistas: ['Fíjate en cuánto crece cada número respecto al anterior.'],
          explica: 'Cada boya suma 2 a la anterior: 8 + 2 = 10.'
        },
        {
          tipo: 'opcion', titulo: 'Acertijo del farero',
          texto: 'Cuanto más le quitas, más grande se hace. ¿Qué es?',
          opciones: ['Un agujero', 'Una vela encendida', 'Un río', 'Una red de pesca'], correcta: 0,
          pistas: ['Piensa en una pala y en la arena de la playa.'],
          explica: 'Un agujero: cuanta más arena le quitas, más grande es.'
        },
        {
          tipo: 'luces', titulo: 'Encender los faroles', n: 3, pulsos: [0, 8],
          texto: 'Al tocar un farol cambian él y sus vecinos de arriba, abajo, izquierda y derecha. Déjalos todos encendidos.',
          pistas: ['Se resuelve con solo dos toques.', 'Mira las esquinas: hay dos que lo arreglan todo.'],
          explica: 'Bastaba tocar dos esquinas opuestas. Tocar dos veces el mismo farol lo deja como estaba, así que nunca hace falta repetir.'
        }
      ]
    },
    {
      id: 'cala-caracola', nombre: 'Cala Caracola', isla: 'caracola', arena: '#ffd2b0', monte: '#f08a7a',
      frase: 'Aquí conviene leer despacio.',
      pruebas: [
        {
          tipo: 'opcion', titulo: 'El intruso', figuras: true,
          texto: 'Todas las figuras menos una cumplen la misma norma. ¿Cuál es la intrusa?',
          opciones: [FIG.conPuntos(3, 3), FIG.conPuntos(4, 4), FIG.conPuntos(5, 5), FIG.conPuntos(6, 5)], correcta: 3,
          nombres: ['Triángulo con 3 puntos', 'Cuadrado con 4 puntos', 'Pentágono con 5 puntos', 'Hexágono con 5 puntos'],
          pistas: ['Cuenta los puntos y cuenta los lados.'],
          explica: 'Cada figura lleva tantos puntos como lados. El hexágono tiene 6 lados y solo 5 puntos.'
        },
        {
          tipo: 'opcion', titulo: 'Las hijas de la farera',
          texto: 'La madre de Marina tiene cinco hijas. Cuatro se llaman Lala, Lele, Lili y Lolo. ¿Cómo se llama la quinta?',
          opciones: ['Lulu', 'Marina', 'Luna', 'No se puede saber'], correcta: 1,
          pistas: ['Vuelve a leer las cinco primeras palabras.'],
          explica: 'La quinta es Marina. El enunciado ya lo decía al hablar de «la madre de Marina».'
        },
        {
          tipo: 'ordenar', titulo: 'La regata',
          texto: 'Coloca los barcos en su orden de llegada.',
          extremos: ['Primero', 'Último'], dibujo: 'barco',
          items: [
            { id: 'M', nombre: 'Amarillo', color: '#ffc93c' }, { id: 'V', nombre: 'Verde', color: '#3fa85b' },
            { id: 'A', nombre: 'Azul', color: '#2f6fde' }, { id: 'R', nombre: 'Rojo', color: '#e8412f' }
          ],
          solucion: 'RAMV',
          claves: ['El rojo llegó antes que el azul.', 'El verde llegó el último.', 'El amarillo llegó justo después del azul.'],
          pistas: ['Empieza por colocar el verde, que es seguro.', 'Azul y amarillo van pegados, en ese orden.'],
          explica: 'El verde cierra. Azul y amarillo van seguidos y el rojo va delante: rojo, azul, amarillo, verde.'
        },
        {
          tipo: 'trazo', titulo: 'De un solo trazo',
          texto: 'Recorre todas las líneas sin pasar dos veces por la misma. Toca o arrastra de punto en punto.',
          nodos: [[60, 60], [240, 60], [240, 240], [60, 240]], lineas: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
          pistas: ['No vale empezar en cualquier punto.', 'Empieza en una de las dos puntas de la diagonal.'],
          explica: 'Hay que empezar y acabar donde se junta un número impar de líneas: las dos puntas de la diagonal.'
        }
      ]
    },
    {
      id: 'islote-naufrago', nombre: 'Islote del Náufrago', isla: 'balsa', arena: '#f7d488', monte: '#8fb84e',
      frase: 'Poco sitio y mucho que pensar.',
      pruebas: [
        {
          tipo: 'rio', titulo: 'La barca pequeña',
          texto: 'Lleva todo a la otra orilla. En la barca solo cabes tú y una cosa más. Sin ti delante, el zorro se come a la gallina y la gallina se come el maíz.',
          cosas: [{ id: 'zorro', nombre: 'Zorro' }, { id: 'gallina', nombre: 'Gallina' }, { id: 'maiz', nombre: 'Maíz' }],
          peligros: [['zorro', 'gallina', 'El zorro se ha comido a la gallina.'], ['gallina', 'maiz', 'La gallina se ha comido el maíz.']],
          pistas: ['El primer viaje solo puede ser con la gallina.', 'También se puede traer algo de vuelta.'],
          explica: 'La clave es llevar la gallina, y traerla de vuelta al dejar la segunda cosa. Se hace en 7 viajes.'
        },
        {
          tipo: 'respuesta', titulo: 'El caracol y el pozo', modo: 'num', valor: ['8'], unidad: 'días',
          texto: 'Un caracol está en el fondo de un pozo de 10 metros. Cada día sube 3 metros y cada noche resbala 2. ¿En qué día llega al borde?',
          pistas: ['No es 10. ¿Qué pasa el día en que toca el borde?', 'Mira a qué altura está al amanecer del octavo día.'],
          explica: 'Avanza 1 metro por día completo, así que tras 7 días está a 7 metros. El día 8 sube 3, llega al borde y ya no resbala.'
        },
        {
          tipo: 'respuesta', titulo: 'Las huellas en la arena', modo: 'num', valor: ['13'],
          texto: '¿Qué número sigue?', serie: ['1', '1', '2', '3', '5', '8', '?'],
          pistas: ['Esta vez no se suma siempre lo mismo.', 'Mira cada número junto a los dos que tiene detrás.'],
          explica: 'Cada número es la suma de los dos anteriores: 5 + 8 = 13. Es la sucesión de Fibonacci.'
        },
        {
          tipo: 'sudoku', titulo: 'Sudoku de cuatro', n: 4, alto: 2, ancho: 2,
          texto: 'Pon del 1 al 4 sin repetir en ninguna fila, columna ni bloque.',
          inicio: '0300200301404000', solucion: '1324241331424231',
          pistas: ['En la tercera fila solo faltan el 2 y el 3.', 'La primera columna ya tiene un 2, así que la tercera fila empieza por 3.'],
          explica: 'Un sudoku se resuelve descartando: en cada hueco solo cabe lo que no está en su fila, su columna ni su bloque.'
        }
      ]
    },
    {
      id: 'puerto-nudo', nombre: 'Puerto Nudo', isla: 'muelle', arena: '#e9c79a', monte: '#c98a5a',
      frase: 'Todo el mundo quiere salir a la vez.',
      pruebas: [
        {
          tipo: 'atasco', titulo: 'Atasco en el puerto',
          texto: 'Saca el barco rojo por la salida de la derecha. Cada barco solo se mueve hacia delante o hacia atrás: arrástralos.',
          tablero: '.F.....FC.D.AAC.DE..C..E.GGBBE.HHH..', minimo: 9,
          pistas: ['Mira qué barcos cortan el paso al rojo y qué les estorba a ellos.', 'Los dos barcos verticales de tres casillas solo dejan libre la fila del rojo si bajan del todo.'],
          explica: 'En estos atascos se piensa hacia atrás: qué bloquea la salida, qué bloquea a ese, y así hasta uno que sí se mueve.'
        },
        {
          tipo: 'opcion', titulo: 'Los tres cofres',
          texto: 'Solo una de las tres inscripciones dice la verdad. ¿Dónde está el tesoro?',
          carteles: [['Cofre rojo', 'El tesoro está aquí.'], ['Cofre azul', 'El tesoro no está aquí.'], ['Cofre verde', 'El tesoro no está en el rojo.']],
          opciones: ['En el rojo', 'En el azul', 'En el verde'], correcta: 1, fijo: true,
          pistas: ['Supón que está en el rojo y cuenta cuántas inscripciones serían verdad.', 'Haz lo mismo con los otros dos. Solo uno da una única verdad.'],
          explica: 'En el rojo habría dos verdades; en el verde, también dos. En el azul solo acierta el cofre verde.'
        },
        {
          tipo: 'opcion', titulo: 'La vidriera rota', figuras: true, grafico: FIG.matriz(m4),
          texto: '¿Qué pieza completa la vidriera?',
          opciones: [[3, 3, 2], [3, 2, 2], [4, 3, 2], [3, 3, 1], [0, 3, 2], [4, 3, 1]].map(o => FIG.svg(g(...o))), correcta: 0,
          nombres: ['Tres triángulos llenos', 'Dos triángulos llenos', 'Tres cuadrados llenos', 'Tres triángulos rayados', 'Tres círculos llenos', 'Tres cuadrados rayados'],
          pistas: ['Mira por separado la cantidad, el relleno y la forma.', 'La cantidad cambia por columnas y el relleno por filas.'],
          explica: 'En la tercera columna hay tres figuras, en la tercera fila van llenas y la forma que falta en esa fila es el triángulo.'
        },
        {
          tipo: 'jarras', titulo: 'Cuatro litros justos', capacidades: [3, 5], inicio: [0, 0], meta: [null, 4], fuente: true,
          texto: 'Tienes una jarra de 3 litros, otra de 5 y una fuente. Deja exactamente 4 litros en la grande.',
          pistas: ['Empieza llenando la grande.', 'Si pasas de la grande a la pequeña, en la grande quedan 2.'],
          explica: 'Llena la de 5 y pasa a la de 3: quedan 2. Vacía la pequeña, guarda ahí esos 2, llena la grande y completa la pequeña con 1. Quedan 4.'
        }
      ]
    },
    {
      id: 'arrecife-espejo', nombre: 'Arrecife Espejo', isla: 'coral', arena: '#ffc6bd', monte: '#e8628c',
      frase: 'Memoria, trazos y agua que corre.',
      pruebas: [
        {
          tipo: 'memoria', titulo: 'Señales entre boyas', desde: 3, hasta: 6,
          texto: 'Mira el orden en que se encienden las boyas y repítelo. Cada ronda añade una señal.',
          pistas: ['Ponle un nombre corto a cada boya y repite la secuencia en voz baja.'],
          explica: 'Agrupar las señales de dos en dos o de tres en tres ayuda a recordar secuencias más largas.'
        },
        {
          tipo: 'canales', titulo: 'Los canales', n: 4,
          texto: 'Gira las piezas para que el agua del manantial llegue a todas.',
          pistas: ['Empieza por los bordes y las esquinas: tienen menos posturas posibles.', 'Ninguna boca puede dar a la pared.'],
          explica: 'Las piezas del borde casi se colocan solas, y ellas obligan a las de dentro.'
        },
        {
          tipo: 'respuesta', titulo: 'Apretones de manos', modo: 'num', valor: ['15'], unidad: 'apretones',
          texto: 'Seis marineros se encuentran en el puerto. Cada uno da la mano una sola vez a todos los demás. ¿Cuántos apretones hay?',
          pistas: ['No es 30: un apretón es cosa de dos.', 'El primero da 5, el segundo ya solo tiene 4 nuevos…'],
          explica: '5 + 4 + 3 + 2 + 1 = 15. O 6 × 5 y a la mitad, porque cada apretón se cuenta dos veces.'
        },
        {
          tipo: 'trazo', titulo: 'El sobre abierto',
          texto: 'Recorre las ocho líneas sin repetir ninguna.',
          nodos: [[70, 255], [230, 255], [230, 115], [70, 115], [150, 40]],
          lineas: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]],
          pistas: ['Cuenta cuántas líneas salen de cada punto.', 'Hay que empezar en una de las dos esquinas de abajo.'],
          explica: 'Solo las esquinas de abajo tienen un número impar de líneas (3), así que se empieza en una y se acaba en la otra.'
        },
        {
          tipo: 'luces', titulo: 'Más faroles', n: 4, pulsos: [1, 6, 8, 15],
          texto: 'La misma norma de antes, con más faroles. Enciéndelos todos.',
          pistas: ['Se puede hacer con cuatro toques.', 'Trabaja fila a fila: arregla cada una tocando los faroles de la fila de abajo.'],
          explica: 'El orden de los toques da igual. Solo importa qué faroles tocas.'
        }
      ]
    },
    {
      id: 'bosque-flotante', nombre: 'Bosque Flotante', isla: 'pinos', arena: '#d9cf95', monte: '#2f8f5b',
      frase: 'Entre los árboles se esconde el orden.',
      pruebas: [
        {
          tipo: 'nonograma', titulo: 'El dibujo escondido', dibujo: ['..#..', '..##.', '..#..', '#####', '.###.'],
          texto: 'Los números dicen cuántas casillas seguidas van pintadas en cada fila y columna, en orden.',
          pistas: ['Hay una fila que se pinta entera.', 'La columna del centro también va completa.'],
          explica: 'Era un barquito de vela. Se empieza siempre por las líneas que solo admiten una colocación.'
        },
        {
          tipo: 'balanza', titulo: 'La moneda falsa', n: 8, pesadas: 2,
          texto: 'Hay ocho monedas y una pesa más que las demás. Encuéntrala con solo dos pesadas.',
          pistas: ['No pongas cuatro contra cuatro.', 'Pesa tres contra tres y deja dos fuera.'],
          explica: 'Tres contra tres deja como mucho tres sospechosas. Pesa una contra otra: si se equilibran, es la tercera.'
        },
        {
          tipo: 'ordenar', titulo: 'La fila de fareros',
          texto: 'Cinco fareros están en fila. Colócalos de izquierda a derecha.',
          extremos: ['Izquierda', 'Derecha'], dibujo: 'farero',
          items: [
            { id: 'A', nombre: 'Ada', color: '#e8412f' }, { id: 'B', nombre: 'Bruno', color: '#2f6fde' }, { id: 'C', nombre: 'Carla', color: '#ffc93c' },
            { id: 'D', nombre: 'Dani', color: '#3fa85b' }, { id: 'E', nombre: 'Eva', color: '#9b59d0' }
          ],
          solucion: 'DAEBC',
          claves: ['Entre Ada y Bruno hay exactamente una persona.', 'Dani está en un extremo.', 'Eva está justo a la derecha de Ada.', 'Carla está más a la derecha que Eva.', 'Dani y Carla no están juntos.'],
          pistas: ['Ada y Eva forman un bloque. ¿Dónde puede ir Bruno?', 'Ada, Eva y Bruno van seguidos.'],
          explica: 'Ada, Eva y Bruno van seguidos. Carla va detrás y, como Dani no puede tocarla, Dani abre la fila.'
        },
        {
          tipo: 'respuesta', titulo: 'La serie que habla', modo: 'num', valor: ['111221'],
          texto: '¿Qué número sigue?', serie: ['1', '11', '21', '1211', '?'],
          pistas: ['No hay que hacer cuentas. Prueba a leer cada número en voz alta.', '«21» se lee: un 2 y un 1. Es decir, 12 11.'],
          explica: 'Cada número describe al anterior. 1211 es «un 1, un 2, dos 1»: 11 12 21, o sea 111221.'
        }
      ]
    },
    {
      id: 'monte-brasa', nombre: 'Monte Brasa', isla: 'volcan', arena: '#c9a58c', monte: '#7d4a4a',
      frase: 'Sube la temperatura.',
      pruebas: [
        {
          tipo: 'hanoi', titulo: 'La torre de piedra', discos: 4,
          texto: 'Lleva la torre entera al poste de la derecha. Se mueve una piedra cada vez y nunca una grande sobre una pequeña.',
          pistas: ['Para mover la piedra grande, las otras tres tienen que estar en el poste del centro.', 'Con cuatro piedras, el primer movimiento es al centro.'],
          explica: 'Para mover 4 piedras hay que mover 3, luego la grande y otra vez las 3. Por eso el mínimo es 15.'
        },
        {
          tipo: 'respuesta', titulo: 'El candado', modo: 'num', valor: ['407'],
          texto: 'La clave tiene tres cifras distintas. Descúbrela con estos cinco intentos fallidos.',
          intentos: [['065', 'Una cifra es correcta, pero está mal colocada'], ['237', 'Una cifra es correcta y está en su sitio'], ['806', 'Una cifra es correcta y está en su sitio'], ['965', 'Ninguna cifra es correcta'], ['157', 'Una cifra es correcta y está en su sitio']],
          pistas: ['Empieza por 965: esas tres cifras quedan descartadas.', 'Compara ahora 065 y 806: queda clara una cifra y su sitio.'],
          explica: '965 descarta el 9, el 6 y el 5, así que 065 deja el 0. De 237 y 157 sale el 7 al final. En 806 el 0 va en el centro y el 8 no está. Falta la primera: ni 1, ni 2, ni 3, ni 8. Solo queda el 4.'
        },
        {
          tipo: 'opcion', titulo: 'Dos guardianes',
          texto: 'Hay dos puertas y dos guardianes: uno siempre miente y otro siempre dice la verdad, pero no sabes cuál es cuál. Le preguntas a uno: «¿Qué puerta diría tu compañero que lleva a la salida?». Te señala la izquierda. ¿Cuál abres?',
          opciones: ['La izquierda', 'La derecha', 'No se puede saber'], correcta: 1, fijo: true,
          pistas: ['Resuélvelo dos veces: una suponiendo que hablas con el sincero y otra con el mentiroso.'],
          explica: 'El sincero cuenta fielmente la mentira del otro; el mentiroso falsea la verdad del otro. En los dos casos te señalan la puerta mala, así que abres la contraria.'
        },
        {
          tipo: 'deslizante', titulo: 'Losas de lava', n: 3,
          texto: 'Desliza las losas hasta ordenarlas del 1 al 8, con el hueco al final.',
          pistas: ['Coloca primero la fila de arriba y no la toques más.', 'Después coloca la columna izquierda (4 y 7) y gira las que quedan.'],
          explica: 'Fijar primero una fila y luego una columna reduce el problema a girar tres losas alrededor del hueco.'
        }
      ]
    },
    {
      id: 'ruinas-hundidas', nombre: 'Ruinas Hundidas', isla: 'columnas', arena: '#cfd6c0', monte: '#7fa08a',
      frase: 'Quien vivió aquí dejó mensajes.',
      pruebas: [
        {
          tipo: 'respuesta', titulo: 'La inscripción cifrada', modo: 'txt', valor: ['PUERTO'],
          texto: 'En el muro, EDUFD significa BARCA. ¿Qué significa la palabra de la puerta?', serie: ['S', 'X', 'H', 'U', 'W', 'R'],
          pistas: ['Compara la B con la E, y la A con la D.', 'Cada letra está adelantada tres puestos en el abecedario. Retrocede tres.'],
          explica: 'Cada letra se ha adelantado tres puestos. Al retroceder, SXHUWR es PUERTO. Es el cifrado César.'
        },
        {
          tipo: 'reinas', titulo: 'Faros que no se ven', n: 6, fijas: [1],
          texto: 'Coloca seis faros. Ninguno puede compartir fila, columna ni diagonal con otro. El primero ya está puesto.',
          pistas: ['Hay exactamente un faro en cada fila.', 'En la segunda fila, prueba en la cuarta casilla.'],
          explica: 'Avanzas fila a fila y, si te quedas sin sitio, vuelves atrás y cambias la anterior. Así lo resuelve también un ordenador.'
        },
        {
          tipo: 'opcion', titulo: 'El mosaico', figuras: true, grafico: FIG.matriz(m8.map((x, i) => i === 8 ? null : t(x))),
          texto: '¿Qué pieza completa el mosaico?',
          opciones: [sol8, 'tlerv', 'lrv', 'tb', 'eh', 'tde'].map(x => FIG.svg(t(x))), correcta: 0,
          nombres: ['Línea superior y diagonal', 'Cinco líneas', 'Laterales y línea central', 'Líneas superior e inferior', 'Diagonal y línea horizontal', 'Línea superior y dos diagonales'],
          pistas: ['Superpón mentalmente las dos primeras piezas de cada fila.', '¿Qué pasa con las líneas que aparecen en las dos?'],
          explica: 'La tercera pieza junta las otras dos, pero borra las líneas que se repiten. Funciona por filas y por columnas.'
        },
        {
          tipo: 'respuesta', titulo: 'El puente y el farol', modo: 'num', valor: ['17'], unidad: 'minutos',
          texto: 'Cuatro marineros cruzan un puente de noche con un solo farol. Pasan como mucho dos a la vez, siempre con el farol. Tardan 1, 2, 5 y 10 minutos, y en pareja van al paso del más lento. ¿Cuál es el tiempo mínimo para que crucen todos?',
          pistas: ['Se puede bajar de 19. Los dos lentos deberían cruzar juntos.', 'Antes tiene que haber alguien rápido esperando al otro lado para traer el farol.'],
          explica: 'Cruzan 1 y 2 (2), vuelve 1 (1), cruzan 5 y 10 (10), vuelve 2 (2), cruzan 1 y 2 (2). En total, 17.'
        },
        {
          tipo: 'atasco', titulo: 'Flota encallada',
          texto: 'Otro atasco, bastante más enredado. Saca el barco rojo.',
          tablero: 'J.KKD.J.F.DGAAFI.GCC.I....EBBB..E.HH', minimo: 14,
          pistas: ['Empieza haciendo sitio en la esquina de arriba a la derecha.', 'El barco rojo tendrá que avanzar una casilla y, más tarde, volver atrás.'],
          explica: 'A veces hay que retroceder para avanzar: el rojo se aparta, deja pasar a otro barco y vuelve a su sitio antes de salir.'
        }
      ]
    },
    {
      id: 'cabo-escarcha', nombre: 'Cabo Escarcha', isla: 'hielo', arena: '#eef7fb', monte: '#a9d4e8',
      frase: 'Cabeza fría. Muy fría.',
      pruebas: [
        {
          tipo: 'sudoku', titulo: 'Sudoku de seis', n: 6, alto: 2, ancho: 3,
          texto: 'Pon del 1 al 6 sin repetir en ninguna fila, columna ni bloque de 3 × 2.',
          inicio: '004003030105040510000000012600000001', solucion: '154263236145643512521436312654465321',
          pistas: ['Las filas segunda, tercera y quinta son las que más datos tienen.', 'Busca dónde puede ir el 1 en cada bloque.'],
          explica: 'Con pocas pistas funciona mejor preguntarse «¿dónde cabe el 1 en este bloque?» que «¿qué cabe en este hueco?».'
        },
        {
          tipo: 'respuesta', titulo: 'Las tres hijas', modo: 'num', valor: ['9'], unidad: 'años',
          texto: 'Una farera tiene tres hijas. Un marinero quiere adivinar sus edades, en años enteros, y ella le da dos datos:\n\n1. Si multiplicas las tres edades, el resultado es 36.\n2. Si las sumas, el resultado es el número de mi casa.\n\nEl marinero mira el número de la casa, hace cuentas y dice: «Con eso no me basta, aún hay dos posibilidades».\n\nElla añade: «Solo una de mis hijas es la mayor». Y entonces él lo averigua.\n\nTú no ves el número de la casa, pero puedes deducirlo. ¿Cuántos años tiene la mayor?',
          pistas: ['Busca grupos de tres números que multiplicados den 36, como 1, 4 y 9 o 2, 3 y 6. Suma cada grupo.', 'El marinero ve la suma y aun así duda. Eso solo pasa si dos grupos distintos suman lo mismo. ¿Cuáles son?', 'Los dos grupos que suman 13 son 1, 6, 6 y 2, 2, 9. ¿En cuál hay una sola hija mayor?'],
          explica: 'Solo dos grupos suman lo mismo: 1 + 6 + 6 = 13 y 2 + 2 + 9 = 13. Por eso dudaba el marinero. En el primero habría dos mayores de 6 años, así que es el segundo: la mayor tiene 9.'
        },
        {
          tipo: 'ordenar', titulo: 'Los seis muelles',
          texto: 'Coloca cada barco en su muelle, del 1 al 6.',
          extremos: ['Muelle 1', 'Muelle 6'], dibujo: 'barco',
          items: [
            { id: 'A', nombre: 'Albatros', color: '#e8412f' }, { id: 'B', nombre: 'Brisa', color: '#2f6fde' }, { id: 'C', nombre: 'Coral', color: '#ff8a3c' },
            { id: 'D', nombre: 'Delfín', color: '#3fa85b' }, { id: 'E', nombre: 'Estela', color: '#ffc93c' }, { id: 'F', nombre: 'Fortuna', color: '#9b59d0' }
          ],
          solucion: 'ECFADB',
          claves: ['Entre Fortuna y Delfín hay exactamente un barco, y Fortuna tiene el número más bajo de los dos.', 'El número de Albatros es el doble que el de Coral.', 'Estela tiene un número impar.', 'Coral y Estela son vecinos.', 'Brisa no está en el muelle siguiente al de Albatros.'],
          pistas: ['Albatros y Coral solo pueden ser 2 y 1, 4 y 2, o 6 y 3.', 'Coral está en el muelle 2.'],
          explica: 'Al probar las tres parejas de Albatros y Coral, solo 4 y 2 deja sitio a los demás: Estela, Coral, Fortuna, Albatros, Delfín, Brisa.'
        },
        {
          tipo: 'luces', titulo: 'Faroles helados', n: 5, pulsos: [0, 3, 7, 11, 13, 19, 22],
          texto: 'Veinticinco faroles. Enciéndelos todos.',
          pistas: ['Baja fila a fila: toca justo debajo de cada farol apagado.', 'Si al final queda algo apagado abajo, toca algún farol de la primera fila y vuelve a bajar.'],
          explica: 'Con el método de «perseguir las luces» hacia abajo, todo depende de qué tocas en la primera fila.'
        },
        {
          tipo: 'nonograma', titulo: 'Dibujo bajo el hielo',
          dibujo: ['...##...', '..####..', '..#..#..', '..####..', '...##...', '..####..', '..####..', '.######.'],
          texto: 'Mismas normas que en el Bosque Flotante, en grande.',
          pistas: ['Empieza por la fila de abajo y las columnas con números más altos.', 'El dibujo es simétrico.'],
          explica: 'Un faro, claro.'
        }
      ]
    },
    {
      id: 'gran-faro', nombre: 'El Gran Faro', isla: 'corona', arena: '#ffe7a8', monte: '#4aa58a',
      frase: 'La luz más alta de la primera travesía.',
      final: '¡El Gran Faro está encendido!', alAcabar: 'Su luz llega más lejos que ninguna: han aparecido cinco islas nuevas.',
      pruebas: [
        {
          tipo: 'senales', titulo: 'El código de banderas', largo: 4, intentos: 8,
          texto: 'Adivina las cuatro banderas y su orden. No se repite ninguna. Tras cada intento sabrás cuántas están en su sitio y cuántas están pero en otro.',
          pistas: ['Usa los primeros intentos para saber qué banderas están, sin preocuparte del orden.', 'Antes de cada intento, comprueba que cuadra con todas las respuestas anteriores.'],
          explica: 'Lo más eficaz es probar solo combinaciones que serían posibles según todas las respuestas anteriores.'
        },
        {
          tipo: 'jarras', titulo: 'Reparto sin medidas', capacidades: [12, 8, 5], inicio: [12, 0, 0], meta: [6, 6, 0], fuente: false,
          texto: 'La jarra de 12 litros está llena. Con otra de 8 y otra de 5, y sin tirar nada, deja 6 litros en cada una de las dos grandes.',
          pistas: ['Empieza llenando la de 8, y de ella la de 5.', 'Devuelve siempre la de 5 a la grande y guarda lo que quede en la de 8.'],
          explica: 'Una manera, en litros: 12-0-0, 4-8-0, 4-3-5, 9-3-0, 9-0-3, 1-8-3, 1-6-5, 6-6-0. Siete trasvases.'
        },
        {
          tipo: 'tabla', titulo: 'Cuatro faros, cuatro fareros', columnas: 4,
          texto: 'Descubre el color, el farero y el animal de cada faro, de izquierda a derecha.',
          filas: [
            { nombre: 'Color', valores: ['Azul', 'Blanco', 'Rojo', 'Verde'], solucion: ['Verde', 'Blanco', 'Rojo', 'Azul'] },
            { nombre: 'Farero', valores: ['Iván', 'Nuria', 'Olga', 'Telmo'], solucion: ['Nuria', 'Telmo', 'Olga', 'Iván'] },
            { nombre: 'Animal', valores: ['Gato', 'Loro', 'Perro', 'Tortuga'], solucion: ['Loro', 'Gato', 'Tortuga', 'Perro'] }
          ],
          claves: ['Olga vive en el faro rojo.', 'El faro blanco está justo a la izquierda del rojo.', 'El perro vive en un extremo.', 'Nuria tiene el loro.', 'El gato vive al lado del loro.', 'Iván vive en el faro azul.', 'El loro está más a la izquierda que la tortuga.', 'El faro verde y el azul no son vecinos.', 'Nuria no vive en el faro blanco.'],
          pistas: ['El blanco y el rojo van pegados. ¿Dónde caben si el verde y el azul no son vecinos?', 'El blanco es el segundo y el rojo el tercero.'],
          explica: 'Verde y azul no son vecinos, así que ocupan los extremos, con blanco y rojo en medio. Olga e Iván salen por el color, Nuria no puede estar en el blanco y va al verde con su loro.'
        },
        {
          tipo: 'balanza', titulo: 'Doce monedas', n: 12, pesadas: 3, desconocido: true,
          texto: 'De doce monedas, una es falsa, y no sabes si pesa más o menos. Averigua cuál es y qué le pasa con tres pesadas.',
          pistas: ['Empieza con cuatro contra cuatro.', 'Si se desequilibra, en la segunda pesada cambia alguna moneda de plato y mete alguna que ya sepas buena.', 'Con 1 2 3 4 a la izquierda y 5 6 7 8 a la derecha desequilibradas, prueba 1 2 5 contra 3 4 6.'],
          explica: 'Cada pesada tiene tres resultados, así que tres pesadas distinguen hasta 27 casos. Aquí hay 24: hay que repartirlos bien cada vez.'
        },
        {
          tipo: 'respuesta', titulo: 'La última puerta', modo: 'num', valor: ['4718'],
          texto: 'Cada letra es una cifra distinta y ninguna palabra empieza por cero. ¿Qué número es OLAS?', suma: ['SOL', 'ISLA', 'OLAS'],
          pistas: ['O es justo una más que I. Eso obliga a que haya acarreo.', 'La A vale 1.', 'La L vale 7.'],
          explica: 'SOL es 847 e ISLA es 3871. 847 + 3871 = 4718, que es OLAS. Has encendido el Gran Faro.'
        }
      ]
    },
    {
      id: 'istmo-puentes', nombre: 'Istmo de los Puentes', isla: 'puente', arena: '#f2cf93', monte: '#6fae5c',
      frase: 'Empieza la segunda travesía. Todo está por unir.',
      pruebas: [
        {
          tipo: 'puentes', titulo: 'Islotes comunicados',
          texto: 'Une los islotes con puentes. Cada número dice cuántos puentes salen de ahí. Entre dos islotes caben dos como mucho, no se pueden cruzar y al final todos deben quedar comunicados.',
          islas: [[2, 2, 7], [0, 2, 5], [2, 4, 4], [0, 0, 2], [0, 4, 2], [4, 4, 4], [4, 2, 3], [2, 0, 3]],
          pistas: ['El islote del centro necesita 7 y solo tiene cuatro vecinos: casi todos sus puentes son dobles.', 'El 4 de la esquina de abajo a la derecha solo tiene dos vecinos: dobles con los dos.'],
          explica: 'Se empieza por los islotes que casi no tienen elección: un 4 con dos vecinos o un 7 con cuatro.'
        },
        {
          tipo: 'respuesta', titulo: 'El viajero de papel', modo: 'txt', valor: ['MAPA', 'UN MAPA', 'EL MAPA', 'UN PLANO', 'PLANO'],
          texto: 'Tengo ríos sin agua, bosques sin árboles y ciudades sin casas. ¿Qué soy?',
          pistas: ['Un capitán no zarpa sin mí.', 'Se me puede doblar y guardar en un cajón.'],
          explica: 'Un mapa: ahí los ríos, los bosques y las ciudades son solo dibujos.'
        },
        {
          tipo: 'imagen', titulo: 'La postal rota', n: 4,
          texto: 'Recompón la postal. Las piezas están cambiadas de sitio y algunas también giradas.',
          pistas: ['Empieza por el faro: su torre ocupa varias piezas de la derecha.', 'La luna va arriba a la izquierda. El fondo del mar, con su pez y su pulpo, abajo.'],
          explica: 'Como en cualquier rompecabezas, conviene empezar por lo que más se reconoce y dejar el cielo y el mar para el final.'
        },
        {
          tipo: 'laberinto', titulo: 'Canales de piedra',
          texto: 'Lleva el barco desde la esquina de arriba hasta el faro.',
          plano: ['###################', '#S#...#.....#.....#', '#.#.#.###.#.#.###.#', '#.#.#.....#.#.#...#', '#.#.#######.###.#.#', '#...#.......#...#.#', '#####.#######.###.#', '#...#.#.......#...#', '#.#.#.###.#####.###', '#.#...#...#...#...#', '#.#####.###.#.###.#', '#.....#.#...#...#.#', '###.#.#.#.#####.#.#', '#...#.#.#.....#...#', '#.###.#.###.#.#####', '#.#...#...#.#...#.#', '#.#.#.###.#.#.#.#.#', '#.........#...#..M#', '###################'],
          pistas: ['Prueba a buscar el camino al revés, desde el faro.', 'Desde el faro se sale hacia la izquierda y enseguida hacia arriba.'],
          explica: 'Muchos laberintos se ven más claros empezando por el final: suele haber menos desvíos.'
        },
        {
          tipo: 'respuesta', titulo: 'Las letras del ancla', modo: 'txt', valor: ['D', 'DIEZ'], ejemplo: 'Letra',
          texto: '¿Qué letra va después?', serie: ['U', 'D', 'T', 'C', 'C', 'S', 'S', 'O', 'N', '?'],
          pistas: ['No es una clave secreta: la recitas desde pequeño.', 'Cada letra es la inicial de una palabra. La primera es «uno».'],
          explica: 'Son las iniciales de uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve… y diez.'
        },
        {
          tipo: 'atasco', titulo: 'El gran embotellamiento',
          texto: 'El atasco más largo hasta ahora. Saca el barco rojo.',
          tablero: 'CC...G..EEEGAAIK.G..IK..J.FFBBJDDDHH', minimo: 19,
          pistas: ['Empieza por los barcos de abajo: los horizontales tienen que apartarse hacia la izquierda.', 'El barco vertical largo de la derecha tiene que acabar abajo del todo.'],
          explica: 'Cuando un atasco es tan largo, ayuda fijarse metas pequeñas: primero liberar una fila, luego una columna.'
        }
      ]
    },
    {
      id: 'bahia-espejos', nombre: 'Bahía de los Espejos', isla: 'espejo', arena: '#f6dcc0', monte: '#58b7c4',
      frase: 'Nada está donde parece.',
      pruebas: [
        {
          tipo: 'espejos', titulo: 'La luz que dobla', entrada: 3, espejos: 4,
          texto: 'Coloca cuatro espejos para que la luz del faro pase por todos los barcos. La luz atraviesa los barcos, pero las rocas la paran.',
          tablero: ['#....', '...B.', '.B.#B', '..#..', '.B...'], sol: '6/ 9\\ 16/ 24/',
          pistas: ['El primer espejo va en la fila del faro, en la segunda casilla, y manda la luz hacia arriba.', 'Desde ahí la luz da una vuelta: arriba, derecha, abajo e izquierda.'],
          explica: 'La luz sube, va a la derecha, baja y vuelve por la última fila: cuatro giros y cuatro espejos.'
        },
        {
          tipo: 'respuesta', titulo: 'El reloj del espejo', modo: 'txt', valor: ['7:25', '7 25', '07:25', '0725', '19:25', '1925', '7,25'], ejemplo: 'Ejemplo: 3:40', grafico: FIG.reloj(4, 35),
          texto: 'Así se ve un reloj de pared reflejado en un espejo. ¿Qué hora es de verdad?',
          pistas: ['El espejo cambia la derecha por la izquierda, pero no lo de arriba por lo de abajo.', 'La aguja larga parece estar en las 7; en realidad está en las 5.'],
          explica: 'Reflejado marca las 4:35. La hora real y la reflejada siempre suman 12: 12:00 menos 4:35 son las 7:25.'
        },
        {
          tipo: 'escollos', titulo: 'Escollos bajo el agua', escollos: 8,
          texto: 'Cada número dice cuántos escollos hay en las ocho casillas que lo rodean. Marca los ocho. En las casillas con número no hay ninguno.',
          tablero: ['0.....', '.2...0', '.12.2.', '..0...', '..13..', '.0...3'],
          pistas: ['Alrededor de un 0 todo es agua libre: márcala primero.', 'El 3 de la esquina de abajo a la derecha solo tiene tres vecinas.'],
          explica: 'Los ceros y las esquinas dan las primeras certezas, y cada una de ellas abre la siguiente.'
        },
        {
          tipo: 'opcion', titulo: 'El dibujo imposible', figuras: true,
          texto: 'Tres de estos dibujos se pueden hacer sin levantar el lápiz ni repetir línea. ¿Cuál es imposible?',
          opciones: [
            FIG.red([[15, 15], [85, 15], [85, 85], [15, 85], [50, 50]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]),
            FIG.red([[18, 88], [82, 88], [82, 40], [18, 40], [50, 12]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]]),
            FIG.red([[50, 10], [90, 40], [75, 88], [25, 88], [10, 40]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]),
            FIG.red([[50, 12], [90, 84], [10, 84], [70, 48], [50, 84], [30, 48]], [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0], [3, 4], [4, 5], [5, 3]])
          ], correcta: 0,
          nombres: ['Cuadrado con sus dos diagonales, que se unen en un punto central', 'Sobre abierto', 'Pentágono con una estrella dentro', 'Triángulo con otro triángulo dentro'],
          pistas: ['Cuenta cuántas líneas llegan a cada punto.', 'Solo puede haber dos puntos con un número impar de líneas: el de salida y el de llegada.'],
          explica: 'En el cuadrado, a las cuatro esquinas llegan tres líneas. Con más de dos puntos impares no hay manera.'
        },
        {
          tipo: 'ordenar', titulo: 'Las guardias de la noche',
          texto: 'Seis fareros se reparten la noche. Ponlos en el orden en que hacen guardia.',
          extremos: ['Primera guardia', 'Última'], dibujo: 'farero',
          items: [
            { id: 'G', nombre: 'Gael', color: '#e8412f' }, { id: 'H', nombre: 'Hugo', color: '#2f6fde' }, { id: 'I', nombre: 'Inés', color: '#ffc93c' },
            { id: 'J', nombre: 'Jana', color: '#3fa85b' }, { id: 'L', nombre: 'Lía', color: '#9b59d0' }, { id: 'M', nombre: 'Marco', color: '#ff8a3c' }
          ],
          solucion: 'IJGLMH',
          claves: ['Lía hace la guardia entre Gael y Marco: uno va justo antes que ella y el otro, justo después.', 'Entre Jana y Hugo hay tantos fareros como entre Inés y Marco.', 'Hugo va después que Gael, pero no justo después.', 'Jana va antes que Marco.'],
          pistas: ['Gael, Lía y Marco van seguidos, en ese orden o al revés.', 'Hugo hace la última guardia.', 'Inés hace la primera.'],
          explica: 'Gael, Lía y Marco forman un bloque. Al probar sus sitios, la segunda clave solo cuadra con Inés, Jana, Gael, Lía, Marco y Hugo.'
        },
        {
          tipo: 'memoria', titulo: 'Reflejos en la bahía', desde: 5, hasta: 8,
          texto: 'Las boyas vuelven, con secuencias más largas. Repite cada una.',
          pistas: ['Parte la secuencia en grupos de tres y ponles ritmo, como a un número de teléfono.'],
          explica: 'La memoria inmediata guarda unos siete elementos. Al agruparlos caben más.'
        }
      ]
    },
    {
      id: 'isla-relojero', nombre: 'Isla del Relojero', isla: 'reloj', arena: '#ecc99a', monte: '#a77fc0',
      frase: 'Cada pieza tiene su sitio y su hora.',
      pruebas: [
        {
          tipo: 'encaja', titulo: 'La caja del relojero',
          texto: 'Coloca las ocho piezas para llenar la caja sin dejar huecos. En las casillas oscuras no va nada.',
          dibujo: ['abbccc', 'abbcdd', 'aeefdd', 'aeefdg', '#heffg', 'hhef#g'],
          pistas: ['La pieza cuadrada va arriba, y a su izquierda hay una barra de pie.', 'La barra de cuatro va de pie en la primera columna, desde la esquina de arriba.'],
          explica: 'Los rincones y los huecos estrechos mandan: solo unas pocas piezas llegan hasta ellos.'
        },
        {
          tipo: 'opcion', titulo: 'Las esferas', figuras: true, grafico: FIG.matriz([2, 3, 5, 4, 6, 10, 6, 9, null].map(h => h && FIG.esfera(h))),
          texto: '¿Qué esfera completa el cuadro?',
          opciones: [3, 12, 9, 5, 1, 6].map(h => FIG.svg(FIG.esfera(h))), correcta: 0,
          nombres: ['Aguja a las 3', 'Aguja a las 12', 'Aguja a las 9', 'Aguja a las 5', 'Aguja a la 1', 'Aguja a las 6'],
          pistas: ['Escribe la hora que marca cada esfera y mira las filas.', 'La tercera es la suma de las otras dos. ¿Y qué hace un reloj al pasar de las 12?'],
          explica: 'La tercera esfera suma las otras dos: 2 + 3 = 5 y 4 + 6 = 10. En la última, 6 + 9 = 15, que en un reloj son las 3.'
        },
        {
          tipo: 'nonograma', titulo: 'El grabado de la tapa',
          dibujo: ['....##....', '...#..#...', '....##....', '..######..', '....##....', '#...##...#', '##..##..##', '.##.##.##.', '..######..', '....##....'],
          texto: 'Diez por diez. Los números dicen cuántas casillas seguidas van pintadas en cada fila y columna.',
          pistas: ['El dibujo es simétrico: lo que deduzcas a un lado vale para el otro.', 'En las filas con «2 2 2» o con un 6 hay casillas centrales seguras.'],
          explica: 'Era un ancla. La simetría permite trabajar solo la mitad.'
        },
        {
          tipo: 'respuesta', titulo: 'Agujas que se encuentran', modo: 'num', valor: ['22'], unidad: 'veces',
          texto: '¿Cuántas veces al día, en 24 horas, coinciden exactamente una encima de la otra la aguja de las horas y la de los minutos?',
          pistas: ['No son 24. ¿Qué pasa entre las 11 y la 1?', 'Entre las 11 y la 1 solo coinciden una vez: a las 12 en punto.'],
          explica: 'Cada 12 horas coinciden 11 veces, porque entre las 11 y la 1 solo hay un encuentro. En un día, 22.'
        },
        {
          tipo: 'laberinto', titulo: 'Las dos llaves',
          texto: 'Hay dos puertas cerradas. Recoge la llave de cada una, con su mismo número, y llega al faro.',
          plano: ['###################', '#S#.........#..b#.#', '#.#.#.#####.#.#.#.#', '#...#...#.....#.#.#', '#.#####.#######.#.#', '#...#...#.....#.#.#', '#.###.#.#.###.#.#.#', '#.#...#.#.#.#.#...#', '#.#.###.#.#.#.###A#', '#.#.#...#...#.#.#.#', '###.#.#####.#.#.#.#', '#...#.....#.#.#...#', '#.###.#####.#.###.#', '#...#.#...#.#..a#.#', '#.#.###B#.#.###.#.#', '#.#...#.#...#.#.#.#', '#.###.#.#####.###.#', '#...#...#........M#', '###################'],
          pistas: ['Una de las llaves está detrás de la puerta de la otra. Averigua cuál puedes alcanzar ahora.', 'Ve primero a por la llave 2, arriba a la derecha.'],
          explica: 'La llave 2 abre el paso hacia la 1, y la 1 abre el pasillo del faro. El orden lo decide el mapa.'
        },
        {
          tipo: 'hanoi', titulo: 'Engranajes apilados', discos: 5,
          texto: 'Cinco piezas, tres postes. Lleva la torre al de la derecha sin poner nunca una grande sobre una pequeña.',
          pistas: ['Con un número impar de piezas, el primer movimiento es al poste de la derecha.', 'Mueve la más pequeña en uno de cada dos turnos, siempre dando la vuelta en el mismo sentido.'],
          explica: 'Cada pieza de más duplica el trabajo y suma uno: con 4 eran 15 movimientos y con 5 son 31.'
        }
      ]
    },
    {
      id: 'fosa-abisal', nombre: 'Fosa Abisal', isla: 'tentaculo', arena: '#b9b3cf', monte: '#5b4b8a',
      frase: 'Aquí abajo casi no llega la luz.',
      pruebas: [
        {
          tipo: 'laberinto', titulo: 'Laberinto en la niebla', niebla: true,
          texto: 'Solo ves lo que tienes cerca. Encuentra el faro.',
          plano: ['#################', '#S......#.....#.#', '###.###.#.#.#.#.#', '#...#.#.#...#...#', '#####.#.###.###.#', '#.......#...#...#', '#.#######.###.###', '#...#.....#.#...#', '###.#.#####.###.#', '#...#.#.....#...#', '#.#.#.#.#.###.###', '#...#.#.#.....#.#', '#.###.#.#######.#', '#.#...#.#.......#', '#.#.###.###.#.#.#', '#...#.........#M#', '#################'],
          pistas: ['La niebla que despejas ya no vuelve: explora sin miedo.', 'El faro está en la esquina de abajo a la derecha.'],
          explica: 'Seguir siempre la misma pared ayuda a no dar vueltas, aunque no siempre lleva por el camino más corto.'
        },
        {
          tipo: 'respuesta', titulo: 'Lo que rompe una palabra', modo: 'txt', valor: ['SILENCIO', 'EL SILENCIO'],
          texto: 'En el fondo del mar reino yo. Si alguien dice mi nombre, desaparezco. ¿Quién soy?',
          pistas: ['Para que yo exista, nadie puede hablar.'],
          explica: 'El silencio: al nombrarlo ya se ha roto.'
        },
        {
          tipo: 'escollos', titulo: 'Campo de escollos', escollos: 14,
          texto: 'Más mar y menos números. Marca los catorce escollos.',
          tablero: ['1...02..', '...22..2', '1....3..', '..3...2.', '3.......', '3.2..00.', '.3....0.', '..2..0..'],
          pistas: ['Empieza por los ceros: alrededor de ellos se despeja mucha agua.', 'El 3 de la quinta fila y el de la sexta comparten dos vecinas: compáralos.'],
          explica: 'Cuando un número suelto no basta, se comparan dos vecinos: lo que uno exige limita al otro.'
        },
        {
          tipo: 'opcion', titulo: 'Los cuatro pulpos',
          texto: 'Los pulpos de esta fosa tienen seis, siete u ocho brazos. Los de siete siempre mienten; los de seis y los de ocho siempre dicen la verdad. Se juntan cuatro y hablan del total de brazos que suman entre todos. ¿Quién dice la verdad?',
          carteles: [['Pulpo azul', 'Entre todos sumamos 28.'], ['Pulpo verde', 'Entre todos sumamos 27.'], ['Pulpo amarillo', 'Entre todos sumamos 26.'], ['Pulpo rojo', 'Entre todos sumamos 25.']],
          opciones: ['El azul', 'El verde', 'El amarillo', 'El rojo', 'Ninguno'], correcta: 1, fijo: true,
          pistas: ['Los cuatro dicen cosas distintas: como mucho uno acierta.', 'Si mintieran todos, tendrían siete brazos cada uno. ¿Cuánto sumarían?'],
          explica: 'Si mintieran los cuatro sumarían 28 y el azul habría dicho la verdad: imposible. Miente todo el grupo menos uno: 7 + 7 + 7 y 6 u 8, que da 27 o 29. Acierta el verde, que tiene seis brazos.'
        },
        {
          tipo: 'puentes', titulo: 'Quince islotes',
          texto: 'Mismas normas que en el Istmo, con quince islotes. Todos deben quedar comunicados.',
          islas: [[4, 2, 5], [6, 2, 3], [2, 2, 5], [0, 2, 6], [2, 4, 6], [4, 4, 5], [6, 6, 3], [2, 6, 5], [4, 0, 6], [2, 0, 4], [0, 0, 4], [0, 4, 5], [0, 6, 4], [4, 6, 6], [6, 0, 3]],
          pistas: ['Un 4 en una esquina lleva dobles hacia sus dos vecinos. Hay dos así.', 'Un 6 con tres vecinos lleva dobles hacia los tres.'],
          explica: 'Esquinas y bordes dan los primeros puentes seguros, y cada puente colocado resta opciones a los demás.'
        },
        {
          tipo: 'respuesta', titulo: 'La voz del fondo', modo: 'txt', valor: ['FAROL'],
          texto: 'En este mensaje, NCU significa MAR. Usa el abecedario sin la Ñ. ¿Qué palabra se esconde aquí?', serie: ['G', 'C', 'U', 'S', 'Q'],
          pistas: ['Esta vez no todas las letras avanzan lo mismo.', 'De M a N hay un paso; de A a C, dos; de R a U, tres.'],
          explica: 'La primera letra avanza un puesto, la segunda dos, la tercera tres… Al deshacerlo, GCUSQ es FAROL.'
        }
      ]
    },
    {
      id: 'fin-del-mundo', nombre: 'Fin del Mundo', isla: 'luna', arena: '#d6d2ea', monte: '#39508f',
      frase: 'Más allá no hay cartas de navegación.',
      final: '¡El faro del Fin del Mundo está encendido!',
      pruebas: [
        {
          tipo: 'espejos', titulo: 'Cinco reflejos', entrada: 1, espejos: 5,
          texto: 'Cinco barcos y cinco espejos. La luz tiene que pasar por todos los barcos.',
          tablero: ['..##..', '..B...', '......', '.B....', '#.B.B.', '##B...'], sol: '11\\ 13/ 14\\ 25\\ 29/',
          pistas: ['El primer espejo va en la fila del faro, en la última casilla, y manda la luz hacia abajo.', 'La luz puede cruzarse con su propio camino.', 'Hay dos espejos juntos en la tercera fila.'],
          explica: 'La luz baja por la derecha, vuelve por la quinta fila, sube y cae otra vez por la tercera columna hasta el último barco.'
        },
        {
          tipo: 'tabla', titulo: 'Los cuatro últimos fareros', columnas: 4,
          texto: 'Descubre el color, el farero, el animal y el aviso de cada faro, de izquierda a derecha. Ninguna pista te da un dato directo.',
          filas: [
            { nombre: 'Color', valores: ['Azul', 'Blanco', 'Rojo', 'Verde'], solucion: ['Rojo', 'Verde', 'Azul', 'Blanco'] },
            { nombre: 'Farero', valores: ['Abel', 'Berta', 'Ciro', 'Dora'], solucion: ['Dora', 'Abel', 'Ciro', 'Berta'] },
            { nombre: 'Animal', valores: ['Búho', 'Foca', 'Gaviota', 'Zorro'], solucion: ['Gaviota', 'Zorro', 'Búho', 'Foca'] },
            { nombre: 'Aviso', valores: ['Bengala', 'Bocina', 'Espejo', 'Sirena'], solucion: ['Espejo', 'Bengala', 'Bocina', 'Sirena'] }
          ],
          claves: ['El faro rojo está justo a la izquierda del verde.', 'El faro de la bocina está justo a la izquierda del de Berta.', 'El faro de la bengala y el del espejo son vecinos.', 'El zorro vive en un faro vecino del rojo.', 'Entre el faro de Abel y el de la sirena hay exactamente un faro.', 'Entre el faro del búho y el del espejo hay exactamente un faro.', 'El faro de la bocina está justo a la izquierda del de la foca.', 'Dora no tiene el búho.', 'Abel vive justo a la izquierda del faro azul.'],
          pistas: ['Berta y la foca están en el mismo faro: el que sigue al de la bocina.', 'La bocina está en el tercer faro.', 'La sirena está en el cuarto, así que Abel vive en el segundo.'],
          explica: 'La bocina va justo antes de Berta y su foca. Al probar su sitio, solo el tercero deja encajar a la sirena, a Abel y a la pareja de bengala y espejo.'
        },
        {
          tipo: 'laberinto', titulo: 'La gran corriente', corriente: true, minimo: 15,
          texto: 'Aquí la corriente manda: el barco no se detiene hasta chocar con algo. Consigue que se pare justo en el faro; si pasa de largo, no vale.',
          plano: ['###########', '#..#...#..#', '##.##.....#', '#..#...S..#', '#...#.#.#.#', '#.#..##...#', '#....#.#..#', '#........##', '#M..#.....#', '#..#...#..#', '###########'],
          pistas: ['Piensa hacia atrás: ¿desde qué casillas se llega al faro y te paras en él?', 'Los primeros movimientos son derecha, abajo, izquierda, abajo y derecha.', 'Los cinco últimos son derecha, abajo, derecha, abajo e izquierda.'],
          explica: 'Cada parada es un cruce y cada deslizamiento, un camino. Al dibujarlo así, vuelve a ser un laberinto normal.'
        },
        {
          tipo: 'encaja', titulo: 'El mosaico del firmamento', gira: true,
          texto: 'Siete piezas y un hueco prohibido. Esta vez puedes, y debes, girarlas.',
          dibujo: ['aaaabb', 'cccabd', 'eecadd', 'eecfdd', 'eeff#d', 'gggfff'],
          pistas: ['Empieza por las casillas que rodean el hueco oscuro.', 'La pieza rectangular de seis casillas va de pie, pegada al borde izquierdo.', 'La pieza recta de tres va tumbada en la esquina de abajo a la izquierda.'],
          explica: 'Con giros hay muchas más posibilidades, así que conviene colocar antes las piezas grandes y dejar para el final las pequeñas.'
        },
        {
          tipo: 'sudoku', titulo: 'Sudoku de nueve', n: 9, alto: 3, ancho: 3,
          texto: 'El clásico completo: del 1 al 9 sin repetir en ninguna fila, columna ni bloque.',
          inicio: '078000000090720100400300097900200805002106400503009002120005006009072080000000920', solucion: '278591643396724158415368297941237865782156439563849712124985376639472581857613924',
          pistas: ['Coge un número que ya salga mucho y busca en qué bloques falta.', 'Se puede resolver entero sin probar al azar: siempre hay una casilla segura.'],
          explica: 'Todo sudoku bien hecho tiene una sola solución, y a este se llega con lógica, sin adivinar.'
        },
        {
          tipo: 'respuesta', titulo: 'La última suma', modo: 'num', valor: ['10760'],
          texto: 'Cada letra es una cifra distinta y ninguna palabra empieza por cero. ¿Qué número es OESTE?', suma: ['LUNA', 'OLAS', 'OESTE'],
          pistas: ['La suma tiene una cifra más: la O solo puede valer 1.', 'La E vale 0.', 'La L vale 8 y la S vale 7.'],
          explica: 'LUNA es 8923 y OLAS es 1837. 8923 + 1837 = 10760, que es OESTE. Allí se pone el sol, y allí has encendido la última luz.'
        }
      ]
    }
  ];
})();
if (typeof module !== 'undefined') module.exports = { NIVELES };
