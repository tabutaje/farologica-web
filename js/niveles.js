/* ============================================================
   NIVELES DE FAROLÓGICA
   Para añadir un nivel, copia un bloque { id, nombre, ... } al
   final de la lista. El mapa crece solo. El «id» no debe
   cambiarse nunca: con él se guardan las estrellas.

   isla:  dibujo del mapa. Vale: palmera, caracola, balsa, muelle,
          coral, pinos, volcan, columnas, hielo, corona
   Cada prueba: { tipo, titulo, texto, pistas: [..], explica, ...datos }
   Los tipos disponibles están en js/pruebas.js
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
          texto: '—El producto de las edades de mis tres hijas es 36, y la suma es el número de esa casa. —Me falta un dato —responde el visitante, que ve el número. —Es verdad: la mayor toca el piano. ¿Cuántos años tiene la mayor?',
          pistas: ['Escribe todas las ternas que multiplicadas dan 36, con su suma.', 'Si al visitante le falta un dato es porque dos ternas dan la misma suma.'],
          explica: 'Solo se repite la suma 13: 9, 2, 2 y 6, 6, 1. Como hay una única hija mayor, es la primera: tiene 9.'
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
      frase: 'La última luz de esta travesía.',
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
    }
  ];
})();
if (typeof module !== 'undefined') module.exports = { NIVELES };
