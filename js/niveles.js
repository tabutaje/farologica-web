/* ============================================================
   NIVELES DE FAROLÓGICA
   Para añadir un nivel, copia un bloque { id, nombre, ... } al
   final de la lista. El mapa crece solo. El «id» no debe
   cambiarse nunca: con él se guardan las estrellas.

   isla:  dibujo del mapa. Vale: palmera, caracola, balsa, muelle,
          coral, pinos, volcan, columnas, hielo, corona,
          puente, espejo, reloj, tentaculo, luna,
          toldo, grua, caballo, cupula, rayo
   Cada prueba: { tipo, titulo, texto, pistas: [..], explica, ...datos }
   Los tipos disponibles están en js/pruebas.js, js/pruebas-mar.js y js/pruebas-tormenta.js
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
          texto: '¿Qué número falta en la última boya?', serie: ['2', '4', '6', '8', '?'],
          pistas: ['¿Cuánto hay que sumar para pasar de un número al siguiente?'],
          explica: 'Cada boya tiene 2 más que la anterior: 8 + 2 = 10.'
        },
        {
          tipo: 'opcion', titulo: 'Acertijo del farero',
          texto: 'Cuanto más le quitas, más grande es. ¿Qué es?',
          opciones: ['Un agujero', 'Una vela encendida', 'Un río', 'Una red de pesca'], correcta: 0,
          pistas: ['Piensa en una pala y en la arena de la playa.'],
          explica: 'Un agujero: cuanta más arena le quitas, más grande es.'
        },
        {
          tipo: 'luces', titulo: 'Encender los faroles', n: 3, pulsos: [0, 8],
          texto: 'Tienes que encender todos los faroles.\n\nSi tocas un farol, cambia él y también los que tiene pegados arriba, abajo y a los lados: el que estaba encendido se apaga y el que estaba apagado se enciende.',
          pistas: ['Se puede hacer con solo dos toques.', 'Mira las esquinas: hay dos que lo arreglan todo.'],
          explica: 'Bastaba con tocar dos esquinas opuestas. Si tocas dos veces el mismo farol, se queda como estaba, así que nunca hace falta repetir.'
        }
      ]
    },
    {
      id: 'cala-caracola', nombre: 'Cala Caracola', isla: 'caracola', arena: '#ffd2b0', monte: '#f08a7a',
      frase: 'Aquí conviene leer despacio.',
      pruebas: [
        {
          tipo: 'opcion', titulo: 'El intruso', figuras: true,
          texto: 'Todas las figuras tienen algo en común, menos una. ¿Cuál sobra?',
          opciones: [FIG.conPuntos(3, 3), FIG.conPuntos(4, 4), FIG.conPuntos(5, 5), FIG.conPuntos(6, 5)], correcta: 3,
          nombres: ['Triángulo con 3 puntos', 'Cuadrado con 4 puntos', 'Pentágono con 5 puntos', 'Hexágono con 5 puntos'],
          pistas: ['Cuenta los lados de cada figura y los puntos que lleva dentro.'],
          explica: 'Cada figura lleva tantos puntos como lados. El hexágono tiene 6 lados y solo 5 puntos.'
        },
        {
          tipo: 'opcion', titulo: 'Las hijas de la farera',
          texto: 'La madre de Marina tiene cinco hijas. Cuatro se llaman Lala, Lele, Lili y Lolo. ¿Cómo se llama la quinta?',
          opciones: ['Lulu', 'Marina', 'Luna', 'No se puede saber'], correcta: 1,
          pistas: ['Vuelve a leer despacio las primeras palabras.'],
          explica: 'La quinta es Marina. Lo decía al principio: «la madre de Marina».'
        },
        {
          tipo: 'ordenar', titulo: 'La regata',
          texto: '¿En qué orden llegaron los barcos? Lee las pistas y colócalos.',
          extremos: ['Primero', 'Último'], dibujo: 'barco',
          items: [
            { id: 'M', nombre: 'Amarillo', color: '#ffc93c' }, { id: 'V', nombre: 'Verde', color: '#3fa85b' },
            { id: 'A', nombre: 'Azul', color: '#2f6fde' }, { id: 'R', nombre: 'Rojo', color: '#e8412f' }
          ],
          solucion: 'RAMV',
          claves: ['El rojo llegó antes que el azul.', 'El verde llegó el último.', 'El amarillo llegó justo después del azul.'],
          pistas: ['Empieza por el verde, que ya sabes dónde va.', 'Azul y amarillo van pegados, en ese orden.'],
          explica: 'El verde va el último. El azul y el amarillo van seguidos, y el rojo delante de ellos: rojo, azul, amarillo y verde.'
        },
        {
          tipo: 'trazo', titulo: 'De un solo trazo',
          texto: 'Repasa todas las líneas sin pasar dos veces por la misma. Ve tocando los puntos o arrastra el dedo de uno a otro.',
          nodos: [[60, 60], [240, 60], [240, 240], [60, 240]], lineas: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2]],
          pistas: ['No vale empezar en cualquier punto.', 'Empieza en una de las dos puntas de la diagonal.'],
          explica: 'Hay que empezar y acabar en los puntos donde se juntan tres líneas: las dos puntas de la diagonal.'
        }
      ]
    },
    {
      id: 'islote-naufrago', nombre: 'Islote del Náufrago', isla: 'balsa', arena: '#f7d488', monte: '#8fb84e',
      frase: 'Poco sitio y mucho que pensar.',
      pruebas: [
        {
          tipo: 'rio', titulo: 'La barca pequeña',
          texto: 'Tienes que pasar al otro lado del río un zorro, una gallina y un saco de maíz. En la barca solo cabes tú y una cosa más.\n\nOjo con lo que dejas solo: si no estás delante, el zorro se come a la gallina y la gallina se come el maíz.',
          cosas: [{ id: 'zorro', nombre: 'Zorro' }, { id: 'gallina', nombre: 'Gallina' }, { id: 'maiz', nombre: 'Maíz' }],
          peligros: [['zorro', 'gallina', 'El zorro se ha comido a la gallina.'], ['gallina', 'maiz', 'La gallina se ha comido el maíz.']],
          pistas: ['En el primer viaje tienes que llevarte la gallina.', 'También se puede traer algo de vuelta.'],
          explica: 'El truco es traerte la gallina de vuelta cuando dejas la segunda cosa. Se hace en 7 viajes.'
        },
        {
          tipo: 'respuesta', titulo: 'El caracol y el pozo', modo: 'num', valor: ['8'], unidad: 'días',
          texto: 'Un caracol está en el fondo de un pozo de 10 metros. Cada día sube 3 metros, pero cada noche se duerme y resbala 2.\n\n¿Qué día llega arriba?',
          pistas: ['No es el día 10. Piensa: cuando llega arriba, ¿vuelve a resbalar?', '¿A qué altura está cuando empieza el octavo día?'],
          explica: 'Entre lo que sube de día y lo que resbala de noche, gana 1 metro. Así que en 7 días está a 7 metros. El día 8 sube 3, llega arriba y ya no resbala.'
        },
        {
          tipo: 'respuesta', titulo: 'Las huellas en la arena', modo: 'num', valor: ['13'],
          texto: '¿Qué número viene después?', serie: ['1', '1', '2', '3', '5', '8', '?'],
          pistas: ['Esta vez no siempre se suma lo mismo.', 'Prueba a sumar dos números seguidos y mira el siguiente.'],
          explica: 'Cada número es la suma de los dos anteriores: 5 + 8 = 13. Es una serie muy famosa: la de Fibonacci.'
        },
        {
          tipo: 'sudoku', titulo: 'Sudoku de cuatro', n: 4, alto: 2, ancho: 2,
          texto: 'Rellena los huecos con números del 1 al 4, sin repetir ninguno en la misma fila, en la misma columna ni en el mismo recuadro de 2 × 2.',
          inicio: '0300200301404000', solucion: '1324241331424231',
          pistas: ['En la tercera fila solo faltan el 2 y el 3.', 'La primera columna ya tiene un 2, así que la tercera fila empieza por 3.'],
          explica: 'Los sudokus se hacen descartando: en cada hueco solo cabe un número que no esté ya en su fila, en su columna ni en su recuadro.'
        }
      ]
    },
    {
      id: 'puerto-nudo', nombre: 'Puerto Nudo', isla: 'muelle', arena: '#e9c79a', monte: '#c98a5a',
      frase: 'Todo el mundo quiere salir a la vez.',
      pruebas: [
        {
          tipo: 'atasco', titulo: 'Atasco en el puerto',
          texto: 'Saca el barco rojo por la derecha.\n\nArrastra los barcos para hacerle sitio. Cada uno solo va hacia delante o hacia atrás, no puede girar.',
          tablero: '.F.....FC.D.AAC.DE..C..E.GGBBE.HHH..', minimo: 9,
          pistas: ['Mira qué barcos le cortan el paso al rojo y qué les impide moverse a ellos.', 'Los dos barcos de tres casillas que están de pie tienen que bajar del todo para dejar pasar al rojo.'],
          explica: 'En estos atascos va bien pensar al revés: quién tapa la salida, quién le estorba a ese, y así hasta dar con uno que sí se pueda mover.'
        },
        {
          tipo: 'opcion', titulo: 'Los tres cofres',
          texto: 'En uno de estos cofres hay un tesoro. Cada cofre lleva un cartel, pero solo uno dice la verdad. Los otros dos mienten.\n\n¿Dónde está el tesoro?',
          carteles: [['Cofre rojo', 'El tesoro está aquí.'], ['Cofre azul', 'El tesoro no está aquí.'], ['Cofre verde', 'El tesoro no está en el rojo.']],
          opciones: ['En el rojo', 'En el azul', 'En el verde'], correcta: 1, fijo: true,
          pistas: ['Imagina que está en el rojo. ¿Cuántos carteles dirían la verdad?', 'Haz lo mismo con los otros dos cofres. Solo en un caso hay un único cartel que dice la verdad.'],
          explica: 'Si estuviera en el rojo o en el verde, habría dos carteles que dicen la verdad. Si está en el azul, solo la dice el cofre verde.'
        },
        {
          tipo: 'opcion', titulo: 'La vidriera rota', figuras: true, grafico: FIG.matriz(m4),
          texto: 'Fíjate en cómo cambian las piezas en cada fila y en cada columna. ¿Cuál falta?',
          opciones: [[3, 3, 2], [3, 2, 2], [4, 3, 2], [3, 3, 1], [0, 3, 2], [4, 3, 1]].map(o => FIG.svg(g(...o))), correcta: 0,
          nombres: ['Tres triángulos llenos', 'Dos triángulos llenos', 'Tres cuadrados llenos', 'Tres triángulos rayados', 'Tres círculos llenos', 'Tres cuadrados rayados'],
          pistas: ['Fíjate en tres cosas por separado: cuántas figuras hay, cómo están rellenas y qué forma tienen.', 'En cada columna hay siempre la misma cantidad de figuras, y en cada fila, el mismo relleno.'],
          explica: 'En la tercera columna siempre hay tres figuras, en la tercera fila van rellenas y la única forma que falta ahí es el triángulo.'
        },
        {
          tipo: 'jarras', titulo: 'Cuatro litros justos', capacidades: [3, 5], inicio: [0, 0], meta: [null, 4], fuente: true,
          texto: 'Tienes una jarra de 3 litros, otra de 5 y una fuente para llenarlas. ¿Cómo dejas justo 4 litros en la grande?',
          pistas: ['Empieza llenando la grande.', 'Si llenas la pequeña con el agua de la grande, en la grande quedan 2.'],
          explica: 'Llena la de 5 y echa agua en la de 3: en la grande quedan 2. Vacía la pequeña y pasa ahí esos 2. Vuelve a llenar la grande y termina de llenar la pequeña, que solo admite 1 más. En la grande quedan 4.'
        }
      ]
    },
    {
      id: 'arrecife-espejo', nombre: 'Arrecife Espejo', isla: 'coral', arena: '#ffc6bd', monte: '#e8628c',
      frase: 'Memoria, trazos y agua que corre.',
      pruebas: [
        {
          tipo: 'memoria', titulo: 'Señales entre boyas', desde: 3, hasta: 6,
          texto: 'Fíjate en qué orden se encienden las boyas y repítelo. En cada ronda hay una más.',
          pistas: ['Ponle un nombre corto a cada boya y ve repitiéndolos en voz baja.'],
          explica: 'Si las agrupas de dos en dos o de tres en tres, te acuerdas mejor cuando hay muchas.'
        },
        {
          tipo: 'canales', titulo: 'Los canales', n: 4,
          texto: 'Toca las piezas para girarlas. El agua sale del círculo blanco y tiene que llegar a todas.',
          pistas: ['Empieza por los bordes y las esquinas: ahí las piezas se pueden poner de menos maneras.', 'Ningún canal puede acabar contra la pared.'],
          explica: 'Las piezas del borde casi se colocan solas, y con ellas ya sabes cómo van las de dentro.'
        },
        {
          tipo: 'respuesta', titulo: 'Apretones de manos', modo: 'num', valor: ['15'], unidad: 'apretones',
          texto: 'Se juntan seis marineros en el puerto y todos se dan la mano, una vez cada pareja.\n\n¿Cuántos apretones de manos hay en total?',
          pistas: ['No es 30: cuando dos se dan la mano, es un solo apretón.', 'El primero le da la mano a 5. Al segundo ya solo le quedan 4…'],
          explica: '5 + 4 + 3 + 2 + 1 = 15. También puedes hacer 6 × 5 = 30 y quedarte con la mitad, porque así cuentas cada apretón dos veces.'
        },
        {
          tipo: 'trazo', titulo: 'El sobre abierto',
          texto: 'Repasa todas las líneas sin pasar dos veces por la misma. Ve tocando los puntos o arrastra el dedo de uno a otro.',
          nodos: [[70, 255], [230, 255], [230, 115], [70, 115], [150, 40]],
          lineas: [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]],
          pistas: ['Cuenta cuántas líneas salen de cada punto.', 'Hay que empezar en una de las dos esquinas de abajo.'],
          explica: 'Las esquinas de abajo son las únicas donde se junta un número impar de líneas: tres. Por eso se empieza en una y se acaba en la otra.'
        },
        {
          tipo: 'luces', titulo: 'Más faroles', n: 4, pulsos: [1, 6, 8, 15],
          texto: 'Ahora son dieciséis faroles. Enciéndelos todos.\n\nSi tocas un farol, cambia él y también los que tiene pegados arriba, abajo y a los lados: el que estaba encendido se apaga y el que estaba apagado se enciende.',
          pistas: ['Se puede hacer con cuatro toques.', 'Ve fila a fila: arregla cada una tocando los faroles de la fila de abajo.'],
          explica: 'Da igual en qué orden los toques. Lo único que importa es cuáles tocas.'
        }
      ]
    },
    {
      id: 'bosque-flotante', nombre: 'Bosque Flotante', isla: 'pinos', arena: '#d9cf95', monte: '#2f8f5b',
      frase: 'Entre los árboles se esconde el orden.',
      pruebas: [
        {
          tipo: 'nonograma', titulo: 'El dibujo escondido', dibujo: ['..#..', '..##.', '..#..', '#####', '.###.'],
          texto: 'Pinta las casillas que toca y saldrá un dibujo.\n\nLos números te dicen cuántas casillas van pintadas seguidas en esa fila o columna. Si pone «2 1», hay dos seguidas, luego al menos un hueco, y luego una suelta.',
          pistas: ['Hay una fila que va pintada entera.', 'La columna del centro también va completa.'],
          explica: 'Era un barquito de vela. Lo mejor es empezar por las líneas que solo se pueden pintar de una manera.'
        },
        {
          tipo: 'balanza', titulo: 'La moneda falsa', n: 8, pesadas: 2,
          texto: 'Tienes ocho monedas que parecen iguales, pero una es falsa y pesa un poco más.\n\nEncuéntrala usando la balanza solo dos veces.',
          pistas: ['No pongas cuatro contra cuatro.', 'Pesa tres contra tres y deja dos fuera.'],
          explica: 'Pesa tres contra tres. Si un plato baja, la falsa está ahí: pesa dos de esas tres, y si pesan lo mismo, es la otra. Si no baja ninguno, pesa las dos que dejaste fuera.'
        },
        {
          tipo: 'ordenar', titulo: 'La fila de fareros',
          texto: 'Hay cinco fareros en fila. Colócalos de izquierda a derecha con ayuda de las pistas. La izquierda y la derecha son las tuyas, según miras la pantalla.',
          extremos: ['Izquierda', 'Derecha'], dibujo: 'farero',
          items: [
            { id: 'A', nombre: 'Ada', color: '#e8412f' }, { id: 'B', nombre: 'Bruno', color: '#2f6fde' }, { id: 'C', nombre: 'Carla', color: '#ffc93c' },
            { id: 'D', nombre: 'Dani', color: '#3fa85b' }, { id: 'E', nombre: 'Eva', color: '#9b59d0' }
          ],
          solucion: 'DAEBC',
          claves: ['Entre Ada y Bruno hay una sola persona.', 'Dani está en una punta.', 'Eva está justo a la derecha de Ada.', 'Carla está más a la derecha que Eva.', 'Dani y Carla no están juntos.'],
          pistas: ['Ada y Eva van pegadas. ¿Dónde puede ir Bruno?', 'Ada, Eva y Bruno van seguidos.'],
          explica: 'Ada, Eva y Bruno van seguidos, y Carla va después. Como Dani no puede estar al lado de Carla, tiene que ser el primero de la fila.'
        },
        {
          tipo: 'respuesta', titulo: 'La serie que habla', modo: 'num', valor: ['111221'],
          texto: '¿Qué número viene después?', serie: ['1', '11', '21', '1211', '?'],
          pistas: ['No hay que hacer cuentas. Prueba a leer cada número en voz alta.', 'En «21» hay un 2 y un 1. Si lo escribes con números, «un 2, un 1» es 1211.'],
          explica: 'Cada número cuenta lo que hay en el anterior. En 1211 hay «un 1, un 2 y dos 1»: 11, 12 y 21. Todo junto, 111221.'
        }
      ]
    },
    {
      id: 'monte-brasa', nombre: 'Monte Brasa', isla: 'volcan', arena: '#c9a58c', monte: '#7d4a4a',
      frase: 'Sube la temperatura.',
      pruebas: [
        {
          tipo: 'hanoi', titulo: 'La torre de piedra', discos: 4,
          texto: 'Lleva toda la torre al poste de la derecha.\n\nMueve las piedras de una en una y nunca pongas una grande encima de una pequeña.',
          pistas: ['Para mover la piedra grande, las otras tres tienen que estar en el poste del centro.', 'Con cuatro piedras, el primer movimiento es al centro.'],
          explica: 'Para mover las 4 piedras, primero mueves 3 (son 7 movimientos), luego la grande (1) y otra vez las 3 (otros 7). En total, 15 como mínimo.'
        },
        {
          tipo: 'respuesta', titulo: 'El candado', modo: 'num', valor: ['407'],
          texto: 'Hay que adivinar un número de tres cifras, todas distintas. Alguien ya ha probado estos cinco y ha fallado, pero al lado pone en qué acertó. Las cifras que no se mencionan no están.\n\n¿Cuál es el número?',
          intentos: [['065', 'Una cifra es correcta, pero está mal colocada'], ['237', 'Una cifra es correcta y está en su sitio'], ['806', 'Una cifra es correcta y está en su sitio'], ['965', 'Ninguna cifra es correcta'], ['157', 'Una cifra es correcta y está en su sitio']],
          pistas: ['Empieza por 965: ya sabes que esas tres cifras no están.', 'Mira ahora 065 y 806: con los dos ya sabes una cifra y su sitio.'],
          explica: 'Por 965 sabes que no hay ni 9, ni 6, ni 5. Entonces, en 065 la cifra buena es el 0, y en 806 ves que va en el centro y que no hay 8. En 157 y en 237 la buena es el 7, que va al final. Falta la primera, que no puede ser 1, 2, 3 ni 8. Solo queda el 4: 407.'
        },
        {
          tipo: 'opcion', titulo: 'Dos guardianes',
          texto: 'Tienes delante dos puertas, la izquierda y la derecha. Solo una lleva a la salida.\n\nHay dos guardianes que saben cuál es. Uno siempre dice la verdad y el otro siempre miente, pero tú no sabes quién es quién. Ellos sí se conocen.\n\nLe preguntas a uno: «Si le pregunto a tu compañero cuál es la salida, ¿qué me va a decir?». Y te contesta: «Que la izquierda».\n\n¿Qué puerta abres?',
          opciones: ['La izquierda', 'La derecha', 'No se puede saber'], correcta: 1, fijo: true,
          pistas: ['Piénsalo dos veces: primero, como si hablaras con el que dice la verdad; luego, como si hablaras con el mentiroso.'],
          explica: 'Si hablas con el que dice la verdad, te cuenta la mentira que diría el otro. Si hablas con el mentiroso, te cambia lo que diría el otro. En los dos casos te señalan la puerta mala, así que abres la derecha.'
        },
        {
          tipo: 'deslizante', titulo: 'Losas de lava', n: 3,
          texto: 'Ordena las losas del 1 al 8 y deja el hueco al final. Toca una losa que esté al lado del hueco para moverla.',
          pistas: ['Coloca primero la fila de arriba y luego intenta no tocarla.', 'Después coloca el 4 y el 7, a la izquierda, y ve dando vueltas a las que quedan.'],
          explica: 'Si colocas primero una fila y luego una columna, al final solo te queda dar vueltas a tres losas.'
        }
      ]
    },
    {
      id: 'ruinas-hundidas', nombre: 'Ruinas Hundidas', isla: 'columnas', arena: '#cfd6c0', monte: '#7fa08a',
      frase: 'Quien vivió aquí dejó mensajes.',
      pruebas: [
        {
          tipo: 'respuesta', titulo: 'La inscripción cifrada', modo: 'txt', valor: ['PUERTO'],
          texto: 'En un muro pone EDUFD, pero en realidad quiere decir BARCA. Lo de la puerta está escrito con el mismo truco.\n\n¿Qué pone en la puerta?', serie: ['S', 'X', 'H', 'U', 'W', 'R'],
          pistas: ['Compara la B con la E, y la A con la D.', 'Han cambiado cada letra por la que va tres puestos después en el abecedario. Ve tres hacia atrás.'],
          explica: 'Han cambiado cada letra por la que va tres puestos después. Si vas tres hacia atrás, SXHUWR es PUERTO. Dicen que Julio César ya usaba este truco.'
        },
        {
          tipo: 'reinas', titulo: 'Faros que no se ven', n: 6, fijas: [1],
          texto: 'Coloca los faros hasta que haya seis, sin que coincidan dos en la misma fila, en la misma columna ni en la misma diagonal. El primero ya está puesto.',
          pistas: ['Va un faro en cada fila, ni más ni menos.', 'En la segunda fila, prueba en la cuarta casilla.'],
          explica: 'Lo mejor es ir fila a fila. Si en una no te cabe el faro, vuelves atrás y cambias el anterior. Un ordenador haría lo mismo.'
        },
        {
          tipo: 'opcion', titulo: 'El mosaico', figuras: true, grafico: FIG.matriz(m8.map((x, i) => i === 8 ? null : t(x))),
          texto: 'En cada fila, la tercera pieza sale de juntar las dos primeras de una forma especial. Descubre cuál es el truco. ¿Qué pieza falta?',
          opciones: [sol8, 'tlerv', 'lrv', 'tb', 'eh', 'tde'].map(x => FIG.svg(t(x))), correcta: 0,
          nombres: ['Línea superior y diagonal', 'Cinco líneas', 'Laterales y línea central', 'Líneas superior e inferior', 'Diagonal y línea horizontal', 'Línea superior y dos diagonales'],
          pistas: ['Imagina que pones la primera pieza encima de la segunda.', '¿Qué pasa con las líneas que aparecen en las dos?'],
          explica: 'La tercera pieza junta las otras dos, pero las líneas que salen en ambas se borran. Pasa lo mismo en las columnas.'
        },
        {
          tipo: 'respuesta', titulo: 'El puente y el farol', modo: 'num', valor: ['17'], unidad: 'minutos',
          texto: 'Cuatro marineros tienen que cruzar un puente de noche y solo tienen un farol.\n\n- Uno tarda 1 minuto en cruzar, otro 2, otro 5 y otro 10.\n- Como mucho pueden cruzar dos a la vez, y van al paso del más lento.\n- Sin farol no se puede cruzar, así que alguien tiene que volver con él.\n\n¿Cuál es el menor tiempo en el que pueden pasar todos?',
          pistas: ['Se puede hacer en menos de 19. Los dos más lentos tienen que cruzar juntos.', 'Antes de que crucen los lentos, tiene que haber alguien rápido al otro lado para volver con el farol.'],
          explica: 'Llamamos a cada uno por lo que tarda. Cruzan el 1 y el 2: 2 minutos. Vuelve el 1: 1 minuto. Cruzan el 5 y el 10: 10 minutos. Vuelve el 2: 2 minutos. Cruzan otra vez el 1 y el 2: 2 minutos. En total, 17.'
        },
        {
          tipo: 'atasco', titulo: 'Flota encallada',
          texto: 'Saca el barco rojo por la derecha.\n\nArrastra los barcos para hacerle sitio. Cada uno solo va hacia delante o hacia atrás, no puede girar. Este está bastante más liado.',
          tablero: 'J.KKD.J.F.DGAAFI.GCC.I....EBBB..E.HH', minimo: 14,
          pistas: ['Empieza haciendo sitio en la esquina de arriba a la derecha.', 'El barco rojo tiene que avanzar una casilla y, más tarde, volver atrás.'],
          explica: 'A veces hay que ir hacia atrás para poder salir: el rojo se aparta, deja pasar a otro barco y ya luego sale.'
        }
      ]
    },
    {
      id: 'cabo-escarcha', nombre: 'Cabo Escarcha', isla: 'hielo', arena: '#eef7fb', monte: '#a9d4e8',
      frase: 'Cabeza fría. Muy fría.',
      pruebas: [
        {
          tipo: 'sudoku', titulo: 'Sudoku de seis', n: 6, alto: 2, ancho: 3,
          texto: 'Rellena los huecos con números del 1 al 6, sin repetir ninguno en la misma fila, en la misma columna ni en el mismo recuadro de 3 × 2.',
          inicio: '004003030105040510000000012600000001', solucion: '154263236145643512521436312654465321',
          pistas: ['Empieza por las filas segunda, tercera y quinta, que son las que tienen más números puestos.', 'Busca dónde puede ir el 1 en cada recuadro.'],
          explica: 'Cuando hay pocos números puestos, va mejor pensar «¿dónde cabe el 1 en este recuadro?» que «¿qué número va en este hueco?».'
        },
        {
          tipo: 'respuesta', titulo: 'Las tres hijas', modo: 'num', valor: ['9'], unidad: 'años',
          texto: 'Una farera tiene tres hijas y un marinero quiere adivinar cuántos años tiene cada una. Ella le da dos pistas:\n\n1. Si multiplicas las tres edades, da 36.\n2. Si las sumas, da el número de mi casa.\n\nEl marinero mira el número de la casa, hace cuentas y dice: «Me falta algo, todavía me salen dos opciones».\n\nElla le dice: «Solo una de mis hijas es la mayor». Y él lo acierta.\n\nTú no ves el número de la casa, pero no te hace falta. ¿Cuántos años tiene la mayor?',
          pistas: ['Busca grupos de tres números que, al multiplicarlos, den 36, como 1, 4 y 9 o 2, 3 y 6. Suma cada grupo.', 'El marinero ve la suma y aun así duda. Eso solo pasa si dos grupos distintos suman lo mismo. ¿Cuáles son?', 'Los dos grupos que suman 13 son 1, 6, 6 y 2, 2, 9. ¿En cuál hay una sola hija mayor?'],
          explica: 'Solo dos grupos suman lo mismo: 1 + 6 + 6 = 13 y 2 + 2 + 9 = 13. Por eso dudaba el marinero. En el primero habría dos mayores de 6 años, así que es el segundo: la mayor tiene 9.'
        },
        {
          tipo: 'ordenar', titulo: 'Los seis muelles',
          texto: 'Hay seis barcos y seis muelles, del 1 al 6. Coloca cada barco en su muelle con ayuda de las pistas.',
          extremos: ['Muelle 1', 'Muelle 6'], dibujo: 'barco',
          items: [
            { id: 'A', nombre: 'Albatros', color: '#e8412f' }, { id: 'B', nombre: 'Brisa', color: '#2f6fde' }, { id: 'C', nombre: 'Coral', color: '#ff8a3c' },
            { id: 'D', nombre: 'Delfín', color: '#3fa85b' }, { id: 'E', nombre: 'Estela', color: '#ffc93c' }, { id: 'F', nombre: 'Fortuna', color: '#9b59d0' }
          ],
          solucion: 'ECFADB',
          claves: ['Entre Fortuna y Delfín hay un solo barco, y el número de Fortuna es más bajo que el de Delfín.', 'El número de Albatros es el doble que el de Coral.', 'Estela tiene un número impar.', 'Coral y Estela están uno al lado del otro.', 'Brisa no está justo después de Albatros.'],
          pistas: ['Albatros y Coral solo pueden ser 2 y 1, 4 y 2, o 6 y 3.', 'Coral está en el muelle 2.'],
          explica: 'Si pruebas las tres opciones de Albatros y Coral, los demás solo caben con 4 y 2. El orden es Estela, Coral, Fortuna, Albatros, Delfín, Brisa.'
        },
        {
          tipo: 'luces', titulo: 'Faroles helados', n: 5, pulsos: [0, 3, 7, 11, 13, 19, 22],
          texto: 'Ahora son veinticinco faroles. Enciéndelos todos.\n\nSi tocas un farol, cambia él y también los que tiene pegados arriba, abajo y a los lados: el que estaba encendido se apaga y el que estaba apagado se enciende.',
          pistas: ['Ve bajando fila a fila: toca justo debajo de cada farol apagado.', 'Si al final queda algo apagado abajo, toca algún farol de la primera fila y vuelve a bajar.'],
          explica: 'Si vas arreglando fila a fila hacia abajo, todo depende de lo que tocas en la primera.'
        },
        {
          tipo: 'nonograma', titulo: 'Dibujo bajo el hielo',
          dibujo: ['...##...', '..####..', '..#..#..', '..####..', '...##...', '..####..', '..####..', '.######.'],
          texto: 'Pinta las casillas que toca y saldrá un dibujo.\n\nLos números te dicen cuántas casillas van pintadas seguidas en esa fila o columna. Si pone «2 1», hay dos seguidas, luego al menos un hueco, y luego una suelta.',
          pistas: ['Empieza por la fila de abajo y por las columnas con los números más altos.', 'El dibujo es igual por los dos lados.'],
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
          texto: 'Adivina cuatro banderas, todas distintas, y en qué orden van. Tienes ocho intentos.\n\nDespués de cada intento te decimos cuántas has puesto en su sitio y cuántas están en el código, pero en otro sitio.',
          pistas: ['En los primeros intentos, preocúpate de saber qué banderas están. Ya las ordenarás.', 'Antes de cada intento, mira si lo que vas a poner cuadra con lo que ya sabes.'],
          explica: 'Lo mejor es probar solo combinaciones que cuadren con todo lo que te han dicho antes.'
        },
        {
          tipo: 'jarras', titulo: 'Reparto sin medidas', capacidades: [12, 8, 5], inicio: [12, 0, 0], meta: [6, 6, 0], fuente: false,
          texto: 'Tienes tres jarras, de 12, 8 y 5 litros. La de 12 está llena y las otras dos, vacías.\n\nVe pasando agua de una a otra hasta que queden 6 litros en la de 12 y otros 6 en la de 8. Cada vez que echas agua, no puedes parar a medias: echas hasta que una se vacía o la otra se llena.',
          pistas: ['Llena primero la de 8 y, con esa agua, la de 5.', 'Cada vez que se llene la de 5, échala en la grande. Luego pasa a la de 5 lo que quede en la de 8.'],
          explica: 'Así se hace en siete pasos. Los litros de cada jarra van quedando así: 12-0-0, 4-8-0, 4-3-5, 9-3-0, 9-0-3, 1-8-3, 1-6-5 y 6-6-0.'
        },
        {
          tipo: 'tabla', titulo: 'Cuatro faros, cuatro fareros', columnas: 4,
          texto: 'Hay cuatro faros en fila. Cada uno es de un color y en cada uno vive un farero con su animal. No se repite nada.\n\nCon las pistas, averigua qué hay en cada faro, de izquierda a derecha.',
          filas: [
            { nombre: 'Color', valores: ['Azul', 'Blanco', 'Rojo', 'Verde'], solucion: ['Verde', 'Blanco', 'Rojo', 'Azul'] },
            { nombre: 'Farero', valores: ['Iván', 'Nuria', 'Olga', 'Telmo'], solucion: ['Nuria', 'Telmo', 'Olga', 'Iván'] },
            { nombre: 'Animal', valores: ['Gato', 'Loro', 'Perro', 'Tortuga'], solucion: ['Loro', 'Gato', 'Tortuga', 'Perro'] }
          ],
          claves: ['Olga vive en el faro rojo.', 'El faro blanco está justo a la izquierda del rojo.', 'El perro vive en una de las dos puntas.', 'Nuria tiene el loro.', 'El gato vive al lado del loro.', 'Iván vive en el faro azul.', 'El loro está más a la izquierda que la tortuga.', 'El faro verde y el azul no están juntos.', 'Nuria no vive en el faro blanco.'],
          pistas: ['El blanco y el rojo van pegados. ¿Dónde caben si el verde y el azul no están juntos?', 'El blanco es el segundo y el rojo el tercero.'],
          explica: 'El verde y el azul no están juntos, así que van en las puntas, con el blanco y el rojo en medio. De Olga e Iván ya sabes el color. Nuria no está en el blanco, así que le queda el verde, con su loro.'
        },
        {
          tipo: 'balanza', titulo: 'Doce monedas', n: 12, pesadas: 3, desconocido: true,
          texto: 'Tienes doce monedas que parecen iguales, pero una es falsa. No sabes si pesa más o menos que las otras.\n\nUsa la balanza solo tres veces y di cuál es y si pesa más o menos.',
          pistas: ['Empieza con cuatro contra cuatro.', 'Si un plato baja, en la segunda pesada cambia alguna moneda de plato y quita otras.', 'Si has pesado 1, 2, 3 y 4 contra 5, 6, 7 y 8 y un plato baja, prueba ahora 1, 2 y 5 contra 3, 4 y 6.'],
          explica: 'En cada pesada pueden pasar tres cosas: baja un plato, baja el otro o se quedan igual. Con tres pesadas hay 27 resultados distintos, y aquí solo hay 24 posibilidades. Por eso da justo, si las repartes bien.'
        },
        {
          tipo: 'respuesta', titulo: 'La última puerta', modo: 'num', valor: ['4718'],
          texto: 'Esto es una suma, pero han cambiado los números por letras. Cada letra es siempre el mismo número, del 0 al 9, y dos letras distintas no pueden valer lo mismo. Ninguna palabra empieza por 0.\n\n¿Qué número es OLAS?', suma: ['SOL', 'ISLA', 'OLAS'],
          pistas: ['La O vale justo uno más que la I, porque en la suma te llevas una.', 'La A vale 1.', 'La L vale 7.'],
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
          texto: 'Une los islotes con puentes.\n\nPara poner un puente, toca la línea de puntos que hay entre dos islotes. Si la tocas otra vez, pones dos, y a la tercera los quitas.\n\n- El número del islote dice cuántos puentes le tienen que llegar en total, por todos los lados. Por ejemplo, un 3 puede tener dos por un lado y uno por otro.\n- Se pone verde cuando tiene los justos y rojo cuando le sobran.\n- Al acabar, tienes que poder ir andando de un islote a cualquier otro.',
          islas: [[2, 2, 7], [0, 2, 5], [2, 4, 4], [0, 0, 2], [0, 4, 2], [4, 4, 4], [4, 2, 3], [2, 0, 3]],
          pistas: ['Del islote del centro salen 7 puentes y solo puede unirse a cuatro islotes. Casi todos sus puentes son dobles.', 'El 4 de la esquina de abajo a la derecha solo puede unirse a dos islotes: pon dos puentes con cada uno.'],
          explica: 'Lo mejor es empezar por los islotes que casi no tienen opciones, como un 4 que solo puede unirse a otros dos.'
        },
        {
          tipo: 'respuesta', titulo: 'El viajero de papel', modo: 'txt', valor: ['MAPA', 'UN MAPA', 'EL MAPA', 'UN PLANO', 'PLANO'],
          texto: 'Tengo ríos sin agua, bosques sin árboles y ciudades sin casas. ¿Qué soy?',
          pistas: ['Un capitán no zarpa sin mí.', 'Se me puede doblar y guardar en un cajón.'],
          explica: 'Un mapa: ahí los ríos, los bosques y las ciudades son solo dibujos.'
        },
        {
          tipo: 'imagen', titulo: 'La postal rota', n: 4,
          texto: 'Arregla la postal. Las piezas están descolocadas y algunas también están giradas.',
          pistas: ['Empieza por el faro: su torre ocupa varias piezas de la derecha.', 'La luna va arriba a la izquierda. El fondo del mar, con su pez y su pulpo, abajo.'],
          explica: 'Como en cualquier puzle, lo mejor es empezar por lo que se reconoce fácil y dejar el cielo y el mar para el final.'
        },
        {
          tipo: 'laberinto', titulo: 'Canales de piedra',
          texto: 'Lleva el barco desde la esquina de arriba hasta el faro.',
          plano: ['###################', '#S#...#.....#.....#', '#.#.#.###.#.#.###.#', '#.#.#.....#.#.#...#', '#.#.#######.###.#.#', '#...#.......#...#.#', '#####.#######.###.#', '#...#.#.......#...#', '#.#.#.###.#####.###', '#.#...#...#...#...#', '#.#####.###.#.###.#', '#.....#.#...#...#.#', '###.#.#.#.#####.#.#', '#...#.#.#.....#...#', '#.###.#.###.#.#####', '#.#...#...#.#...#.#', '#.#.#.###.#.#.#.#.#', '#.........#...#..M#', '###################'],
          pistas: ['Prueba a buscar el camino al revés, desde el faro.', 'Desde el faro, el camino va a la izquierda y enseguida hacia arriba.'],
          explica: 'Muchos laberintos salen mejor si empiezas por el final, porque suele haber menos caminos que despistan.'
        },
        {
          tipo: 'respuesta', titulo: 'Las letras del ancla', modo: 'txt', valor: ['D', 'DIEZ'], ejemplo: 'Letra',
          texto: '¿Qué letra viene después?', serie: ['U', 'D', 'T', 'C', 'C', 'S', 'S', 'O', 'N', '?'],
          pistas: ['No es una clave secreta: la recitas desde pequeño.', 'Cada letra es la primera de una palabra. Empieza por «uno».'],
          explica: 'Son las primeras letras de uno, dos, tres, cuatro, cinco, seis, siete, ocho, nueve… y diez.'
        },
        {
          tipo: 'atasco', titulo: 'El gran embotellamiento',
          texto: 'Saca el barco rojo por la derecha.\n\nArrastra los barcos para hacerle sitio. Cada uno solo va hacia delante o hacia atrás, no puede girar. Este es el más largo de los tres.',
          tablero: 'CC...G..EEEGAAIK.G..IK..J.FFBBJDDDHH', minimo: 19,
          pistas: ['Empieza por los barcos de abajo: los que están tumbados tienen que irse a la izquierda.', 'El barco largo de la derecha, el que está de pie, tiene que acabar abajo del todo.'],
          explica: 'Cuando un atasco es tan largo, ayuda ir por partes: primero dejas libre una fila, luego una columna, y así.'
        }
      ]
    },
    {
      id: 'bahia-espejos', nombre: 'Bahía de los Espejos', isla: 'espejo', arena: '#f6dcc0', monte: '#58b7c4',
      frase: 'Nada está donde parece.',
      pruebas: [
        {
          tipo: 'espejos', titulo: 'La luz que dobla', entrada: 3, espejos: 4,
          texto: 'Coloca cuatro espejos para que la luz del faro pase por todos los barcos.\n\nLa luz sale del faro en línea recta y gira cuando da en un espejo. Los barcos los atraviesa, pero las rocas la paran.',
          tablero: ['#....', '...B.', '.B.#B', '..#..', '.B...'], sol: '6/ 9\\ 16/ 24/',
          pistas: ['El primer espejo va en la fila del faro, en la segunda casilla, y manda la luz hacia arriba.', 'Desde ahí la luz da una vuelta: arriba, derecha, abajo e izquierda.'],
          explica: 'La luz sube, va a la derecha, baja y vuelve por la última fila: cuatro giros y cuatro espejos.'
        },
        {
          tipo: 'respuesta', titulo: 'El reloj del espejo', modo: 'txt', valor: ['7:25', '7 25', '07:25', '0725', '19:25', '1925', '7,25'], ejemplo: 'Ejemplo: 3:40', grafico: FIG.reloj(4, 35),
          texto: 'Esto es un reloj visto en un espejo, así que lo ves al revés. ¿Qué hora es de verdad?',
          pistas: ['El espejo cambia la derecha por la izquierda, pero lo de arriba sigue arriba y lo de abajo, abajo.', 'La aguja larga parece que está en el 7, pero en realidad está en el 5.'],
          explica: 'En el espejo parecen las 4:35. Hay un truco: la hora de verdad y la del espejo siempre suman 12. Si a 12:00 le quitas 4:35, salen las 7:25.'
        },
        {
          tipo: 'escollos', titulo: 'Escollos bajo el agua', escollos: 8,
          texto: 'Hay ocho rocas escondidas bajo el agua. Encuéntralas.\n\nCada número te dice cuántas rocas hay en las casillas de alrededor, contando las diagonales. Debajo de los números nunca hay rocas.',
          tablero: ['0.....', '.2...0', '.12.2.', '..0...', '..13..', '.0...3'],
          pistas: ['Alrededor de un 0 no hay ninguna roca: márcalo primero como agua.', 'El 3 de la esquina de abajo a la derecha solo toca tres casillas, así que las tres son rocas.'],
          explica: 'Empieza por los ceros y las esquinas: es lo más seguro, y de ahí va saliendo lo demás.'
        },
        {
          tipo: 'opcion', titulo: 'El dibujo imposible', figuras: true,
          texto: 'Tres de estos dibujos se pueden hacer sin levantar el lápiz y sin repasar ninguna línea. Con el otro no hay manera. ¿Cuál es?',
          opciones: [
            FIG.red([[15, 15], [85, 15], [85, 85], [15, 85], [50, 50]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 4], [1, 4], [2, 4], [3, 4]]),
            FIG.red([[18, 88], [82, 88], [82, 40], [18, 40], [50, 12]], [[0, 1], [1, 2], [2, 3], [3, 0], [0, 2], [1, 3], [3, 4], [4, 2]]),
            FIG.red([[50, 10], [90, 40], [75, 88], [25, 88], [10, 40]], [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [0, 2], [2, 4], [4, 1], [1, 3], [3, 0]]),
            FIG.red([[50, 12], [90, 84], [10, 84], [70, 48], [50, 84], [30, 48]], [[0, 3], [3, 1], [1, 4], [4, 2], [2, 5], [5, 0], [3, 4], [4, 5], [5, 3]])
          ], correcta: 0,
          nombres: ['Cuadrado con sus dos diagonales, que se unen en un punto central', 'Sobre abierto', 'Pentágono con una estrella dentro', 'Triángulo con otro triángulo dentro'],
          pistas: ['Cuenta cuántas líneas llegan a cada punto.', 'Los puntos donde se junta un número impar de líneas solo sirven para empezar o para acabar. Como mucho puede haber dos.'],
          explica: 'En el cuadrado, a cada una de las cuatro esquinas llegan tres líneas. Solo podría haber dos puntos así: uno para empezar y otro para acabar.'
        },
        {
          tipo: 'ordenar', titulo: 'Las guardias de la noche',
          texto: 'Seis fareros se turnan para vigilar por la noche, uno detrás de otro. Ponlos en orden con ayuda de las pistas.',
          extremos: ['Primera guardia', 'Última'], dibujo: 'farero',
          items: [
            { id: 'G', nombre: 'Gael', color: '#e8412f' }, { id: 'H', nombre: 'Hugo', color: '#2f6fde' }, { id: 'I', nombre: 'Inés', color: '#ffc93c' },
            { id: 'J', nombre: 'Jana', color: '#3fa85b' }, { id: 'L', nombre: 'Lía', color: '#9b59d0' }, { id: 'M', nombre: 'Marco', color: '#ff8a3c' }
          ],
          solucion: 'IJGLMH',
          claves: ['Lía va justo entre Gael y Marco, pero no sabemos cuál de los dos va antes.', 'Si cuentas los fareros que hay entre Jana y Hugo, son los mismos que hay entre Inés y Marco.', 'Hugo va después que Gael, pero no justo después.', 'Jana va antes que Marco.'],
          pistas: ['Gael, Lía y Marco van seguidos, en ese orden o al revés.', 'Hugo hace la última guardia.', 'Inés hace la primera.'],
          explica: 'Gael, Lía y Marco van juntos. Si los vas probando en cada sitio, solo cuadran todas las pistas con Inés, Jana, Gael, Lía, Marco y Hugo.'
        },
        {
          tipo: 'memoria', titulo: 'Reflejos en la bahía', desde: 5, hasta: 8,
          texto: 'Fíjate en qué orden se encienden las boyas y repítelo. En cada ronda hay una más, y esta vez empiezas con cinco.',
          pistas: ['Agrúpalas de tres en tres y dilas con ritmo, como un número de teléfono.'],
          explica: 'De golpe solo recordamos unas siete cosas. Si las agrupas, te caben más.'
        }
      ]
    },
    {
      id: 'isla-relojero', nombre: 'Isla del Relojero', isla: 'reloj', arena: '#ecc99a', monte: '#a77fc0',
      frase: 'Cada pieza tiene su sitio y su hora.',
      pruebas: [
        {
          tipo: 'encaja', titulo: 'La caja del relojero',
          texto: 'Mete las ocho piezas en la caja sin dejar huecos. En las casillas oscuras no va nada.',
          dibujo: ['abbccc', 'abbcdd', 'aeefdd', 'aeefdg', '#heffg', 'hhef#g'],
          pistas: ['La pieza cuadrada va arriba, y a su izquierda hay una pieza alargada de pie.', 'La pieza alargada de cuatro casillas va de pie en la primera columna, empezando en la esquina de arriba.'],
          explica: 'Lo mejor es empezar por los rincones y los huecos estrechos, porque ahí caben pocas piezas.'
        },
        {
          tipo: 'opcion', titulo: 'Las esferas', figuras: true, grafico: FIG.matriz([2, 3, 5, 4, 6, 10, 6, 9, null].map(h => h && FIG.esfera(h))),
          texto: 'En cada fila, el tercer reloj sale de los dos primeros. Descubre el truco. ¿Qué reloj falta?',
          opciones: [3, 12, 9, 5, 1, 6].map(h => FIG.svg(FIG.esfera(h))), correcta: 0,
          nombres: ['Aguja a las 3', 'Aguja a las 12', 'Aguja a las 9', 'Aguja a las 5', 'Aguja a la 1', 'Aguja a las 6'],
          pistas: ['Apunta la hora que marca cada reloj y mira las filas.', 'El tercer reloj es la suma de los otros dos. ¿Y qué pasa en un reloj después de las 12?'],
          explica: 'El tercer reloj suma los otros dos: 2 + 3 = 5 y 4 + 6 = 10. En la última, 6 + 9 = 15, que en un reloj son las 3.'
        },
        {
          tipo: 'nonograma', titulo: 'El grabado de la tapa',
          dibujo: ['....##....', '...#..#...', '....##....', '..######..', '....##....', '#...##...#', '##..##..##', '.##.##.##.', '..######..', '....##....'],
          texto: 'Pinta las casillas que toca y saldrá un dibujo.\n\nLos números te dicen cuántas casillas van pintadas seguidas en esa fila o columna. Si pone «2 1», hay dos seguidas, luego al menos un hueco, y luego una suelta.',
          pistas: ['El dibujo es igual por los dos lados: lo que saques en uno vale para el otro.', 'En las filas con «2 2 2» o con un 6, las casillas del centro van pintadas seguro.'],
          explica: 'Era un ancla. Como es igual por los dos lados, solo tenías que pensar la mitad.'
        },
        {
          tipo: 'respuesta', titulo: 'Agujas que se encuentran', modo: 'num', valor: ['22'], unidad: 'veces',
          texto: 'En un reloj de agujas, de vez en cuando la larga pilla a la corta y quedan una justo encima de la otra.\n\n¿Cuántas veces pasa eso en un día entero, de 24 horas?',
          pistas: ['No son 24. ¿Qué pasa entre las 11 y la 1?', 'Entre las 11 y la 1 solo se juntan una vez: a las 12 en punto.'],
          explica: 'Se juntan una vez por hora, menos entre las 11 y la 1, que en dos horas solo se juntan una vez. Son 11 veces cada 12 horas, así que en un día entero son 22.'
        },
        {
          tipo: 'laberinto', titulo: 'Las dos llaves',
          texto: 'Lleva el barco hasta el faro. Por el camino hay dos puertas cerradas: cada una se abre con la llave que tiene su mismo número.',
          plano: ['###################', '#S#.........#..b#.#', '#.#.#.#####.#.#.#.#', '#...#...#.....#.#.#', '#.#####.#######.#.#', '#...#...#.....#.#.#', '#.###.#.#.###.#.#.#', '#.#...#.#.#.#.#...#', '#.#.###.#.#.#.###A#', '#.#.#...#...#.#.#.#', '###.#.#####.#.#.#.#', '#...#.....#.#.#...#', '#.###.#####.#.###.#', '#...#.#...#.#..a#.#', '#.#.###B#.#.###.#.#', '#.#...#.#...#.#.#.#', '#.###.#.#####.###.#', '#...#...#........M#', '###################'],
          pistas: ['Una de las llaves está detrás de la puerta que abre la otra. Mira a cuál puedes llegar ahora.', 'Ve primero a por la llave 2, arriba a la derecha.'],
          explica: 'Con la llave 2 llegas a la 1, y con la 1 abres el camino al faro.'
        },
        {
          tipo: 'hanoi', titulo: 'Engranajes apilados', discos: 5,
          texto: 'Ahora son cinco piezas. Lleva toda la torre al poste de la derecha.\n\nMuévelas de una en una y nunca pongas una grande encima de una pequeña.',
          pistas: ['Mueve la primera pieza al poste de la derecha.', 'Mueve la pequeña una vez sí y otra no, siempre en este orden: del poste de la izquierda al de la derecha, de ahí al del centro, y vuelta a empezar.'],
          explica: 'Con cada pieza más, haces el doble de movimientos y uno más: con 4 eran 15 y con 5 son 31.'
        }
      ]
    },
    {
      id: 'fosa-abisal', nombre: 'Fosa Abisal', isla: 'tentaculo', arena: '#b9b3cf', monte: '#5b4b8a',
      frase: 'Aquí abajo casi no llega la luz.',
      pruebas: [
        {
          tipo: 'laberinto', titulo: 'Laberinto en la niebla', niebla: true,
          texto: 'Lleva el barco hasta el faro. Hay niebla y solo ves lo que tienes cerca, pero lo que vayas descubriendo ya se queda a la vista.',
          plano: ['#################', '#S......#.....#.#', '###.###.#.#.#.#.#', '#...#.#.#...#...#', '#####.#.###.###.#', '#.......#...#...#', '#.#######.###.###', '#...#.....#.#...#', '###.#.#####.###.#', '#...#.#.....#...#', '#.#.#.#.#.###.###', '#...#.#.#.....#.#', '#.###.#.#######.#', '#.#...#.#.......#', '#.#.###.###.#.#.#', '#...#.........#M#', '#################'],
          pistas: ['Lo que descubres ya no se vuelve a tapar: explora sin miedo.', 'El faro está en la esquina de abajo a la derecha.'],
          explica: 'Si vas siempre pegado a la misma pared, no te lías dando vueltas, aunque no siempre es el camino más corto.'
        },
        {
          tipo: 'respuesta', titulo: 'Lo que rompe una palabra', modo: 'txt', valor: ['SILENCIO', 'EL SILENCIO'],
          texto: 'En el fondo del mar mando yo. Pero si alguien dice mi nombre, desaparezco. ¿Quién soy?',
          pistas: ['Solo existo si nadie habla.'],
          explica: 'El silencio: en cuanto lo nombras, ya lo has roto.'
        },
        {
          tipo: 'escollos', titulo: 'Campo de escollos', escollos: 14,
          texto: 'Ahora hay catorce rocas escondidas bajo el agua. Encuéntralas.\n\nCada número te dice cuántas rocas hay en las casillas de alrededor, contando las diagonales. Debajo de los números nunca hay rocas.',
          tablero: ['1...02..', '...22..2', '1....3..', '..3...2.', '3.......', '3.2..00.', '.3....0.', '..2..0..'],
          pistas: ['Empieza por los ceros: a su alrededor todo es agua.', 'El 3 de la quinta fila y el de la sexta tocan dos casillas en común: compáralos.'],
          explica: 'Cuando con un número no te basta, compáralo con el de al lado: entre los dos te dan más pistas.'
        },
        {
          tipo: 'opcion', titulo: 'Los cuatro pulpos',
          texto: 'En esta fosa hay pulpos con seis, siete u ocho brazos.\n\n- Los que tienen siete siempre mienten.\n- Los que tienen seis u ocho siempre dicen la verdad.\n\nSe juntan cuatro pulpos, cuentan los brazos que tienen entre todos y cada uno dice una cosa. ¿Quién dice la verdad?',
          carteles: [['Pulpo azul', 'Entre todos sumamos 28.'], ['Pulpo verde', 'Entre todos sumamos 27.'], ['Pulpo amarillo', 'Entre todos sumamos 26.'], ['Pulpo rojo', 'Entre todos sumamos 25.']],
          opciones: ['El azul', 'El verde', 'El amarillo', 'El rojo', 'Ninguno'], correcta: 1, fijo: true,
          pistas: ['Los cuatro dicen cosas distintas, así que como mucho uno dice la verdad.', 'Si mintieran todos, tendrían siete brazos cada uno. ¿Cuánto sumarían?'],
          explica: 'Si mintieran los cuatro sumarían 28 y el azul habría dicho la verdad: imposible. Así que mienten tres y uno dice la verdad: 7 + 7 + 7 y 6 u 8, que da 27 o 29. El 27 lo ha dicho el verde, que tiene seis brazos.'
        },
        {
          tipo: 'puentes', titulo: 'Quince islotes',
          texto: 'Ahora son quince islotes. Únelos con puentes.\n\nPara poner un puente, toca la línea de puntos que hay entre dos islotes. Si la tocas otra vez, pones dos, y a la tercera los quitas.\n\n- El número del islote dice cuántos puentes le tienen que llegar en total, por todos los lados. Por ejemplo, un 3 puede tener dos por un lado y uno por otro.\n- Se pone verde cuando tiene los justos y rojo cuando le sobran.\n- Los puentes no se pueden cruzar.\n- Al acabar, tienes que poder ir andando de un islote a cualquier otro.',
          islas: [[4, 2, 5], [6, 2, 3], [2, 2, 5], [0, 2, 6], [2, 4, 6], [4, 4, 5], [6, 6, 3], [2, 6, 5], [4, 0, 6], [2, 0, 4], [0, 0, 4], [0, 4, 5], [0, 6, 4], [4, 6, 6], [6, 0, 3]],
          pistas: ['Un 4 en una esquina solo puede unirse a dos islotes, así que lleva dos puentes a cada uno. Hay dos así.', 'Un 6 que solo puede unirse a tres islotes lleva dos puentes a cada uno.'],
          explica: 'Empieza por las esquinas y los bordes. Cada puente que pones deja más claro dónde van los demás.'
        },
        {
          tipo: 'respuesta', titulo: 'La voz del fondo', modo: 'txt', valor: ['FAROL'],
          texto: 'Este mensaje está en clave. Con el mismo truco, MAR se escribe NCU. Ojo: aquí el abecedario no tiene la Ñ.\n\n¿Qué palabra es?', serie: ['G', 'C', 'U', 'S', 'Q'],
          pistas: ['Esta vez no todas las letras se han movido lo mismo.', 'De la M a la N hay un paso. De la A a la C, dos. De la R a la U, tres.'],
          explica: 'La primera letra se mueve un puesto, la segunda dos, la tercera tres… Si lo haces al revés, GCUSQ es FAROL.'
        }
      ]
    },
    {
      id: 'fin-del-mundo', nombre: 'Fin del Mundo', isla: 'luna', arena: '#d6d2ea', monte: '#39508f',
      frase: 'Más allá no hay cartas de navegación.',
      final: '¡El faro del Fin del Mundo está encendido!', alAcabar: 'Resulta que el mundo no acababa aquí: detrás de la niebla hay cinco islas más, con juegos nuevos.',
      pruebas: [
        {
          tipo: 'espejos', titulo: 'Cinco reflejos', entrada: 1, espejos: 5,
          texto: 'Coloca cinco espejos para que la luz del faro pase por los cinco barcos.\n\nLa luz sale del faro en línea recta y gira cuando da en un espejo. Los barcos los atraviesa, pero las rocas la paran.',
          tablero: ['..##..', '..B...', '......', '.B....', '#.B.B.', '##B...'], sol: '11\\ 13/ 14\\ 25\\ 29/',
          pistas: ['El primer espejo va en la fila del faro, en la última casilla, y manda la luz hacia abajo.', 'La luz puede cruzarse con su propio camino.', 'Hay dos espejos juntos en la tercera fila.'],
          explica: 'La luz baja por la derecha, vuelve por la quinta fila, sube y cae otra vez por la tercera columna hasta el último barco.'
        },
        {
          tipo: 'tabla', titulo: 'Los cuatro últimos fareros', columnas: 4,
          texto: 'Hay cuatro faros en fila. Cada uno es de un color, y en cada uno vive un farero con su animal y su manera de avisar a los barcos. No se repite nada.\n\nCon las pistas, averigua qué hay en cada faro, de izquierda a derecha.',
          filas: [
            { nombre: 'Color', valores: ['Azul', 'Blanco', 'Rojo', 'Verde'], solucion: ['Rojo', 'Verde', 'Azul', 'Blanco'] },
            { nombre: 'Farero', valores: ['Abel', 'Berta', 'Ciro', 'Dora'], solucion: ['Dora', 'Abel', 'Ciro', 'Berta'] },
            { nombre: 'Animal', valores: ['Búho', 'Foca', 'Gaviota', 'Zorro'], solucion: ['Gaviota', 'Zorro', 'Búho', 'Foca'] },
            { nombre: 'Aviso', valores: ['Bengala', 'Bocina', 'Espejo', 'Sirena'], solucion: ['Espejo', 'Bengala', 'Bocina', 'Sirena'] }
          ],
          claves: ['El faro rojo está justo a la izquierda del verde.', 'El faro de la bocina está justo a la izquierda del de Berta.', 'El faro de la bengala y el del espejo están juntos.', 'El zorro vive justo al lado del faro rojo.', 'Entre el faro de Abel y el de la sirena hay un solo faro.', 'Entre el faro del búho y el del espejo hay un solo faro.', 'El faro de la bocina está justo a la izquierda del de la foca.', 'Dora no tiene el búho.', 'Abel vive justo a la izquierda del faro azul.'],
          pistas: ['Berta y la foca están en el mismo faro: el que sigue al de la bocina.', 'La bocina está en el tercer faro.', 'La sirena está en el cuarto, así que Abel vive en el segundo.'],
          explica: 'La bocina va justo antes de Berta y su foca. Si pruebas dónde ponerla, solo cuadra todo cuando está en el tercer faro.'
        },
        {
          tipo: 'laberinto', titulo: 'La gran corriente', corriente: true, minimo: 15,
          texto: 'Aquí hay mucha corriente: cuando el barco sale hacia un lado, no para hasta que choca con algo.\n\nTiene que quedarse parado justo en el faro. Si pasa por encima y sigue, no vale.',
          plano: ['###########', '#..#...#..#', '##.##.....#', '#..#...S..#', '#...#.#.#.#', '#.#..##...#', '#....#.#..#', '#........##', '#M..#.....#', '#..#...#..#', '###########'],
          pistas: ['Piénsalo al revés: ¿desde qué casillas puedes salir para quedarte parado en el faro?', 'Los primeros movimientos son derecha, abajo, izquierda, abajo y derecha.', 'Los cinco últimos son derecha, abajo, derecha, abajo e izquierda.'],
          explica: 'Lo que cuenta son los sitios donde el barco se para. Si solo te fijas en esos, es un laberinto normal.'
        },
        {
          tipo: 'encaja', titulo: 'El mosaico del firmamento', gira: true,
          texto: 'Llena el tablero con las siete piezas, sin dejar huecos. En la casilla oscura no va nada. Si tocas una pieza, gira.',
          dibujo: ['aaaabb', 'cccabd', 'eecadd', 'eecfdd', 'eeff#d', 'gggfff'],
          pistas: ['Empieza por las casillas que rodean el hueco oscuro.', 'El rectángulo de seis casillas va de pie, pegado al borde izquierdo.', 'La pieza recta de tres va tumbada en la esquina de abajo a la izquierda.'],
          explica: 'Como las piezas giran, hay muchas más opciones. Lo mejor es colocar antes las grandes y dejar las pequeñas para el final.'
        },
        {
          tipo: 'sudoku', titulo: 'Sudoku de nueve', n: 9, alto: 3, ancho: 3,
          texto: 'Rellena los huecos con números del 1 al 9, sin repetir ninguno en la misma fila, en la misma columna ni en el mismo recuadro de 3 × 3.',
          inicio: '078000000090720100400300097900200805002106400503009002120005006009072080000000920', solucion: '278591643396724158415368297941237865782156439563849712124985376639472581857613924',
          pistas: ['Coge un número que ya salga mucho y busca en qué recuadros falta.', 'Se puede hacer entero sin probar a ver qué pasa: siempre hay alguna casilla segura.'],
          explica: 'Un sudoku bien hecho solo tiene una solución, y este sale pensando, sin tener que adivinar.'
        },
        {
          tipo: 'respuesta', titulo: 'La última suma', modo: 'num', valor: ['10760'],
          texto: 'Esto es una suma, pero han cambiado los números por letras. Cada letra es siempre el mismo número, del 0 al 9, y dos letras distintas no pueden valer lo mismo. Ninguna palabra empieza por 0.\n\n¿Qué número es OESTE?', suma: ['LUNA', 'OLAS', 'OESTE'],
          pistas: ['El resultado tiene una cifra más que los otros dos números, así que la O de OESTE solo puede ser 1.', 'La E vale 0.', 'La L vale 8 y la S vale 7.'],
          explica: 'LUNA es 8923 y OLAS es 1837. 8923 + 1837 = 10760, que es OESTE. Allí se pone el sol, y hacia allí sigue el viaje.'
        }
      ]
    },
    {
      id: 'mercado-flotante', nombre: 'Mercado Flotante', isla: 'toldo', arena: '#f4d79a', monte: '#e59a4e',
      frase: 'Tercera travesía: juegos que no has visto en ninguna otra isla.',
      pruebas: [
        {
          tipo: 'vasos', titulo: 'Tintes revueltos',
          texto: 'Se han mezclado los tintes del mercado. Sepáralos para que en cada tubo quede un solo color.\n\n- Toca un tubo para coger el color de arriba y luego toca el tubo donde quieras echarlo.\n- Solo puedes echarlo encima del mismo color o en un tubo vacío.\n- En cada tubo caben cuatro partes.',
          tubos: ['edcb', 'ecba', 'aeda', 'cebd', 'cbda', '', ''],
          pistas: ['Los tubos vacíos valen oro: no los llenes sin pensar para qué te va a servir.', 'El color 1 está arriba en tres tubos: el segundo, el tercero y el quinto.', 'Puedes empezar así: del tubo 1 al 6, del 1 al 7, del 4 al 1, del 6 al 4 y del 2 al 6.'],
          explica: 'Cada vez que juntas dos partes del mismo color, te queda menos lío. El truco es volver a tener pronto un tubo vacío.'
        },
        {
          tipo: 'cerillas', titulo: 'La cuenta mal hecha', igualdad: '5+7=2', mueve: 1,
          texto: 'Esta cuenta está mal. Arréglala cambiando de sitio una sola cerilla.\n\nNo vale quitarla: tienes que ponerla en otro hueco. El signo igual no se toca.',
          pistas: ['La cerilla que hay que mover no está en ninguna de las cifras.', 'Del signo más puedes sacar un signo menos.', 'La cerilla que le quitas al signo más va al 5.'],
          explica: 'La cerilla de pie del signo más se va al 5, que se convierte en un 9: 9 − 7 = 2.'
        },
        {
          tipo: 'solyluna', titulo: 'Soles y lunas', inicio: '........S...LL.....L.......SS.......',
          texto: 'Llena el tablero de soles y lunas.\n\n- En cada fila y en cada columna van tres soles y tres lunas.\n- No puede haber tres soles seguidos ni tres lunas seguidas.',
          pistas: ['Si hay dos soles juntos, a cada lado va una luna. Y si hay dos lunas, a cada lado va un sol.', 'Si entre dos soles queda un hueco, ahí va una luna. Y al revés, igual.', 'La primera fila es sol, sol, luna, sol, luna, luna.'],
          explica: 'Solo tenías que hacer dos cosas: no poner tres iguales seguidos y contar cuántos faltan en cada fila y en cada columna.'
        },
        {
          tipo: 'opcion', titulo: 'Las cuatro cartas', fijo: true,
          texto: 'Hay cuatro cartas en la mesa. Todas tienen un dibujo por un lado y un número por el otro. Tú ves un barco, un faro, un 4 y un 7.\n\nEl vendedor te dice: «Si por un lado hay un barco, por el otro hay un número par».\n\nQuieres pillarle si miente, pero girando solo las cartas que hagan falta. ¿Cuáles giras?',
          opciones: ['Solo la del barco', 'La del barco y la del 4', 'La del barco y la del 7', 'La del 4 y la del 7', 'Las cuatro'], correcta: 2,
          pistas: ['Piensa qué carta podría pillar al vendedor en una mentira.', 'No ha dicho nada de los faros. Tampoco ha dicho que detrás de un número par tenga que haber un barco.'],
          explica: 'Solo miente si hay un barco con un número impar. Por eso tienes que girar el barco y el 7. El 4 no hace falta: detrás puede haber cualquier cosa.'
        },
        {
          tipo: 'cifras', titulo: 'El precio exacto', numeros: [3, 4, 7, 10, 25], meta: 332,
          texto: 'Tienes que llegar al número amarillo usando los naranjas.\n\n- Puedes sumar, restar, multiplicar y dividir.\n- Cada vez que haces una cuenta, se gastan esos dos números y te quedas con el resultado para seguir.\n- No hace falta gastarlos todos.',
          pistas: ['332 está cerca de 320, que es 32 × 10.', '25 + 7 son 32.', 'Lo que te falta hasta 332 sale de multiplicar el 3 por el 4.'],
          explica: '25 + 7 = 32, 32 × 10 = 320, 4 × 3 = 12 y 320 + 12 = 332.'
        },
        {
          tipo: 'enlaces', titulo: 'Cabos sin cruzar', tablero: ['......', '.baed.', '...b..', 'a..c..', 'c.....', 'd..e..'],
          texto: 'Cada número sale dos veces. Une cada uno con su pareja.\n\n- Las líneas no se pueden cruzar ni ir en diagonal.\n- Tienes que llenar todo el tablero, sin dejar ninguna casilla libre.',
          pistas: ['Empieza por los números pegados al borde, que tienen menos caminos.', 'La línea del 1 pasa por la esquina de arriba a la izquierda.', 'La línea del 5 sale hacia arriba y baja por todo el borde derecho.'],
          explica: 'Fíjate siempre en las esquinas: hay que llenarlas, y ahí la línea solo puede entrar por un lado y salir por el otro.'
        }
      ]
    },
    {
      id: 'viejo-astillero', nombre: 'Viejo Astillero', isla: 'grua', arena: '#d9c7a8', monte: '#8b8f6a',
      frase: 'Mucho trasto y poco sitio para moverlo.',
      pruebas: [
        {
          tipo: 'ranas', titulo: 'Ranas en el charco', cada: 4,
          texto: 'Las ranas quieren cambiarse de lado: las verdes tienen que acabar a la derecha y las naranjas, a la izquierda.\n\n- Cada rana solo va hacia delante, nunca hacia atrás.\n- Puede pasar a la piedra de al lado si está vacía.\n- También puede saltar por encima de una rana del otro color, si detrás hay una piedra vacía.',
          pistas: ['No dejes dos ranas del mismo color juntas en medio, porque se atascan.', 'Intenta que los colores se vayan turnando: verde, naranja, verde, naranja…', 'Empieza moviendo una verde. Luego haz dos movimientos con las naranjas, tres con las verdes, cuatro con las naranjas, y así.'],
          explica: 'Con cuatro ranas a cada lado siempre son 24 movimientos: 16 saltos, porque cada verde se cruza con las cuatro naranjas, y 8 pasos a la piedra de al lado.'
        },
        {
          tipo: 'cajas', titulo: 'El almacén', plano: ['#######', '## #@ #', '#  $$ #', '#  #  #', '#x    #', '#  x###', '#######'],
          texto: 'Tú eres quien lleva el gorro rojo. Empuja las dos cajas hasta las cruces rojas. Da igual cuál pongas en cada una.\n\n- Puedes empujarlas, pero no tirar de ellas.\n- Solo puedes con una a la vez.\n- Ojo: si metes una en un rincón, ya no sale.',
          pistas: ['Para empujar hacia la izquierda tienes que ponerte a la derecha de la caja.', 'Piénsalo al revés: ¿desde dónde tendrías que empujar la caja para que llegue a la cruz?', 'Puedes empezar así: abajo, abajo, derecha, abajo, izquierda, izquierda.'],
          explica: 'En estos juegos casi siempre importa más dónde te pones tú que dónde está la caja.'
        },
        {
          tipo: 'parcelas', titulo: 'Reparto de cubierta', tablero: [[0, 8, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0], [8, 0, 0, 0, 0, 0], [0, 0, 0, 8, 6, 0], [0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 6]],
          texto: 'Divide el tablero en trozos rectangulares o cuadrados.\n\nEn cada trozo tiene que haber un solo número, que dice cuántas casillas tiene ese trozo. Por ejemplo, el de un 6 puede ser de 2 × 3 o de 1 × 6.\n\nNo puede sobrar ninguna casilla.',
          pistas: ['Piensa qué formas puede tener cada número: un 8 puede ser 1 × 8 o 2 × 4.', 'Los dos trozos del 6 van de pie, uno al lado del otro, en el borde derecho.', 'El 8 de la primera fila ocupa la esquina de arriba a la izquierda: dos filas de cuatro.'],
          explica: 'Los números grandes caben de pocas maneras, así que lo mejor es empezar por ellos.'
        },
        {
          tipo: 'respuesta', titulo: 'Cien farolas apagadas', modo: 'num', valor: ['10'],
          texto: 'Hay cien farolas en fila, del 1 al 100, todas apagadas. Van pasando cien fareros y cada uno le da al interruptor de unas cuantas. Si la farola está apagada, se enciende; si está encendida, se apaga.\n\n- El primero les da a todas.\n- El segundo, a la 2, la 4, la 6, la 8…\n- El tercero, a la 3, la 6, la 9, la 12…\n- Y así hasta el último, que solo le da a la 100.\n\n¿Cuántas farolas se quedan encendidas al final?',
          pistas: ['Prueba con diez farolas y diez fareros, y mira cuáles quedan encendidas.', 'La farola 12 la tocan los fareros 1, 2, 3, 4, 6 y 12. Son seis toques, así que acaba apagada. Solo se quedan encendidas las que se tocan un número impar de veces.', 'Las primeras que se quedan encendidas son la 1, la 4, la 9 y la 16. ¿Ves cómo siguen?'],
          explica: 'Los fareros que tocan una farola van por parejas. La 12, por ejemplo: el 1 con el 12, el 2 con el 6 y el 3 con el 4. Por eso casi todas acaban apagadas. Solo se libran las que salen de multiplicar un número por sí mismo, como 3 × 3 = 9, porque ahí hay uno sin pareja. Son diez: 1, 4, 9, 16, 25, 36, 49, 64, 81 y 100.'
        },
        {
          tipo: 'flota', titulo: 'La flota escondida', filas: [2, 2, 2, 2, 2, 2, 1], columnas: [4, 0, 4, 0, 2, 2, 1], barcos: [4, 3, 2, 2, 1, 1], dados: '.......................B..B......................',
          texto: 'Hay seis barcos escondidos. Encuéntralos. Arriba del tablero ves cómo es de largo cada uno.\n\n- Los números de los lados dicen cuántas casillas con barco hay en esa fila o columna.\n- Los barcos van rectos, tumbados o de pie.\n- Dos barcos nunca se tocan, ni siquiera por la esquina.\n- Las casillas con borde amarillo ya te las damos hechas.',
          pistas: ['Marca como agua las columnas con un 0.', 'El barco de cuatro solo cabe en una columna con un 4.', 'El barco de cuatro va en la tercera columna, de la tercera fila a la sexta.'],
          explica: 'Marcar el agua ayuda tanto como encontrar barcos: cuantas más casillas descartas, menos sitios quedan.'
        },
        {
          tipo: 'sopa', titulo: 'Lo que sobra', valor: 'HORIZONTE', tablero: ['ALUJURBGH', 'COMAREAAR', 'OITIMONVV', 'RDELFINIE', 'SZCORALOL', 'ATNEMROTE', 'RBALLENAR', 'IONANCLAO', 'OTFAROLAE'],
          palabras: ['ANCLA', 'BALLENA', 'BRUJULA', 'CORAL', 'CORSARIO', 'DELFIN', 'FAROLA', 'GAVIOTA', 'MAREA', 'TIMON', 'TORMENTA', 'VELERO'],
          texto: 'Busca las doce palabras de la lista. Pueden estar tumbadas o de pie, y algunas están escritas del revés. Van sin tildes.\n\nCuando las tengas todas, las letras que sobran se pondrán rojas. Léelas de izquierda a derecha, empezando por arriba. ¿Qué palabra sale?',
          pistas: ['«Brújula» está en la primera fila, escrita al revés.', '«Tormenta» también va al revés, en la sexta fila.', 'La palabra escondida es algo que ves a lo lejos en el mar y nunca alcanzas.'],
          explica: 'Las nueve letras que sobran forman HORIZONTE.'
        }
      ]
    },
    {
      id: 'isla-ajedrecista', nombre: 'Isla del Ajedrecista', isla: 'caballo', arena: '#efe3c8', monte: '#6d7f97',
      frase: 'Piensa tres jugadas por delante.',
      pruebas: [
        {
          tipo: 'numeros', titulo: 'Paso a paso hasta 36', tablero: [[0, 0, 36, 0, 4, 0], [0, 34, 0, 0, 1, 0], [0, 0, 0, 0, 0, 9], [0, 0, 0, 16, 0, 0], [0, 21, 20, 0, 0, 0], [0, 0, 0, 0, 0, 0]],
          texto: 'Rellena las casillas que faltan para poder ir contando del 1 al 36 sin saltos.\n\nCada número tiene que estar pegado al siguiente: arriba, abajo o a un lado. En diagonal no vale.',
          pistas: ['Empieza por donde falten pocos números: entre el 1 y el 4 solo faltan dos.', 'El 2 está justo debajo de la esquina de arriba a la derecha, que es el 3.', 'La fila de abajo empieza por 23, 22, 19 y 18.'],
          explica: 'Es un solo camino que pasa por todo el tablero. Si un hueco se queda aislado, es que te has equivocado antes.'
        },
        {
          tipo: 'caballo', titulo: 'La vuelta del caballo', n: 5, salida: 12,
          texto: 'Pasa con el caballo por las 25 casillas sin pisar ninguna dos veces.\n\nEl caballo se mueve como en el ajedrez: dos casillas rectas y una hacia un lado. Los puntos amarillos te dicen dónde puede caer.',
          pistas: ['A cada esquina solo se llega desde dos casillas. Si las gastas antes, ya no podrás entrar.', 'Salta siempre a la casilla que luego tenga menos sitios a los que ir.', 'Puedes empezar así: primero, cuarta fila y quinta columna. Luego, quinta fila y tercera columna. Después, cuarta fila y primera columna.'],
          explica: 'El truco de ir siempre a la casilla con menos salidas tiene unos doscientos años, y suele salir a la primera.'
        },
        {
          tipo: 'opcion', titulo: 'Tres gorros', fijo: true,
          texto: 'Hay tres gorros rojos y dos azules. Tres marineros se ponen uno cada uno, a oscuras, y los otros dos se guardan. Los tres saben qué gorros había.\n\nSe ponen en fila, uno detrás de otro, mirando hacia delante. El de atrás ve los gorros de los otros dos. El de en medio solo ve uno: el del que tiene delante. El de delante no ve ninguno.\n\nLes preguntan de qué color es su propio gorro, y todos oyen lo que se dice:\n- El de atrás: «Ni idea».\n- El de en medio: «Yo tampoco lo sé».\n- El de delante: «¡Pues yo sí!».\n\n¿De qué color es el gorro del marinero que está delante?',
          opciones: ['Rojo', 'Azul', 'No se puede saber'], correcta: 0,
          pistas: ['Solo hay dos gorros azules. ¿Qué tendría que ver el de atrás para estar seguro de su color?', 'El de atrás no ha visto dos gorros azules, y el de en medio lo sabe. Si el de en medio viera uno azul delante, ¿de qué color sería el suyo?'],
          explica: 'Solo hay dos gorros azules. Si el de atrás viera los dos, sabría que el suyo es rojo. Como no lo sabe, ha visto al menos uno rojo. El de en medio se da cuenta: si viera uno azul delante, sabría que el rojo es el suyo. Como tampoco lo sabe, es que lo ve rojo.'
        },
        {
          tipo: 'cerillas', titulo: 'Dos cerillas', igualdad: '5+6=7', mueve: 2,
          texto: 'Esta cuenta también está mal. Ahora tienes que cambiar de sitio dos cerillas.\n\nNo vale quitarlas: tienes que ponerlas en otros huecos. El signo igual no se toca.',
          pistas: ['El signo más va a cambiar.', 'Una cerilla la quitas del signo más y la otra, del último número.', 'El resultado de la cuenta es 1.'],
          explica: 'Quitas una cerilla del signo más y otra del 7. Con ellas, el 5 se convierte en un 9 y el 6 en un 8: 9 − 8 = 1.'
        },
        {
          tipo: 'solyluna', titulo: 'Eclipse', inicio: '......LL.SS....SS..........S...L..SS..S.........................',
          texto: 'Llena el tablero de soles y lunas.\n\n- En cada fila y en cada columna van cuatro soles y cuatro lunas.\n- No puede haber tres soles seguidos ni tres lunas seguidas.',
          pistas: ['Busca primero dos soles o dos lunas que estén juntos: a cada lado va el otro dibujo.', 'Si en una fila o columna ya hay cuatro soles, lo que falta son lunas. Y al revés, igual.', 'La primera fila es sol, sol, luna, sol, luna, sol, luna, luna.'],
          explica: 'Solo te dábamos once casillas y, aun así, solo se podía hacer de una manera.'
        },
        {
          tipo: 'saltos', titulo: 'Que solo quede una', final: 24, tablero: ['  o.o  ', '  o.o  ', '..ooo..', '.o.o.o.', '.o...o.', '  ...  ', '  ...  '],
          texto: 'Tienes que ir quitando boyas hasta que solo quede una, y que esté en el centro, en la casilla del borde amarillo.\n\nPara quitar una boya, salta por encima de ella con otra que esté a su lado. Tiene que haber un hueco justo detrás para caer. En diagonal no vale.',
          pistas: ['No dejes boyas sueltas en los bordes, que luego cuesta mucho traerlas.', 'Empieza por la tercera columna: la boya de la segunda fila salta hacia abajo.', 'Después, en la tercera fila, la boya de la quinta columna salta hacia la izquierda.'],
          explica: 'Había doce boyas y en cada salto se quita una, así que siempre son once saltos.'
        }
      ]
    },
    {
      id: 'ciudad-sumergida', nombre: 'Ciudad Sumergida', isla: 'cupula', arena: '#b9d3c4', monte: '#3f8f8f',
      frase: 'Sus calles siguen ahí, esperando a quien sepa leerlas.',
      pruebas: [
        {
          tipo: 'enlaces', titulo: 'Las tuberías de la ciudad', tablero: ['...c.b.', '.e.d.c.', '.......', '.......', '.....e.', '.b.a.d.', '.a.....'],
          texto: 'Cada número sale dos veces. Une cada uno con su pareja.\n\n- Las líneas no se pueden cruzar ni ir en diagonal.\n- Tienes que llenar todo el tablero, sin dejar ninguna casilla libre.',
          pistas: ['Hay pocas parejas y mucho tablero que llenar, así que las líneas dan muchas vueltas.', 'La línea del 2 baja por el borde derecho y recorre la fila de abajo.', 'La línea del 4 pasa por la esquina de arriba a la izquierda y baja hasta la cuarta fila.'],
          explica: 'Aquí el camino más corto casi nunca sirve, porque hay que llenar la ciudad entera.'
        },
        {
          tipo: 'cifras', titulo: 'El número del portal', numeros: [3, 5, 8, 9, 50], meta: 587,
          texto: 'Tienes que llegar al número amarillo usando los naranjas.\n\n- Puedes sumar, restar, multiplicar y dividir.\n- Cada vez que haces una cuenta, se gastan esos dos números y te quedas con el resultado para seguir.\n- No hace falta gastarlos todos.',
          pistas: ['587 está cerca de 600.', '600 es 50 × 12.', 'A 600 le sobran 13 para ser 587, y 13 es 8 + 5.'],
          explica: '9 + 3 = 12, 50 × 12 = 600, 8 + 5 = 13 y 600 − 13 = 587.'
        },
        {
          tipo: 'parcelas', titulo: 'El plano de los barrios', tablero: [[0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 10, 12, 0, 0], [0, 0, 0, 8, 0, 0, 0, 0], [0, 0, 12, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 0, 0, 0, 0], [0, 0, 0, 0, 10, 12, 0, 0]],
          texto: 'Divide la ciudad en trozos rectangulares o cuadrados.\n\nEn cada trozo tiene que haber un solo número, que dice cuántas casillas tiene ese trozo. Por ejemplo, el de un 6 puede ser de 2 × 3 o de 1 × 6.\n\nNo puede sobrar ninguna casilla.',
          pistas: ['Los dos trozos del 10 tienen que ser de 2 × 5: de otra forma no caben en el tablero.', 'El 10 de arriba ocupa la esquina de arriba a la izquierda, y el de abajo, la de abajo a la izquierda.', 'El 8 es un rectángulo de dos columnas y cuatro filas, en el centro.'],
          explica: 'Había solo seis números para 64 casillas. Con trozos tan grandes, lo mejor es empezar por los que caben de menos maneras.'
        },
        {
          tipo: 'laberinto', titulo: 'Calles inundadas', niebla: true, plano: ['#####################', '#S#.....#...#.....#.#', '#.#.#.###.#.###.#.#.#', '#...#.#...#....b#.A.#', '#####.#############.#', '#.......#.......#...#', '#.#######.#.#####.###', '#.#.......#.....#.#.#', '#.#.###########.#.#.#', '#.#.....#.....#.#.#.#', '#.#####.#.###.#.#.#.#', '#.......#...#.#...#.#', '#.#########.#######.#', '#.#.#a....#.........#', '#.#.#.#.#.#.#.#####.#', '#.#...#.#.#.#...#...#', '#.#####.#.###.#.#B###', '#.......#...#.#.#.#.#', '###########.###.#.#.#', '#...............#..M#', '#####################'],
          texto: 'Lleva el barco hasta el faro. Esta vez hay niebla y, además, dos puertas cerradas.\n\nSolo ves lo que tienes cerca, pero lo que vayas descubriendo ya se queda a la vista. Cada puerta se abre con la llave que tiene su mismo número.',
          pistas: ['Fíjate en por dónde has pasado, que lo que descubres ya no se vuelve a tapar.', 'La llave 1 está abajo, hacia la izquierda.', 'La llave 2 está arriba, a la derecha. Su puerta es la que da paso al faro, abajo a la derecha.'],
          explica: 'Cuando no ves el mapa, lo mejor es ir con orden: sigue siempre la misma pared y vuelve atrás solo cuando se acabe el camino.'
        },
        {
          tipo: 'respuesta', titulo: 'Cuatro pesas', modo: 'num', valor: ['27'], unidad: 'kilos',
          texto: 'Un vendedor tiene una balanza de dos platos y solo cuatro pesas. Con ellas puede pesar cualquier cosa de 1, 2, 3… y así hasta 40 kilos.\n\n¿El truco? Puede poner pesas en los dos platos. Por ejemplo, para pesar 2 kilos de pescado, pone una pesa de 3 en un plato, y en el otro el pescado con una pesa de 1.\n\n¿Cuántos kilos pesa la más grande de las cuatro?',
          pistas: ['Con una pesa de 1 y otra de 3 ya se puede pesar 1, 2, 3 y 4 kilos. ¿Cuál añadirías para poder seguir con el 5, el 6, el 7… y llegar lo más lejos posible?', 'Entre las cuatro suman 40 kilos.', 'La tercera pesa es de 9 kilos.'],
          explica: 'Las pesas son de 1, 3, 9 y 27 kilos: cada una es el triple de la anterior. Como cada una puede ir en un plato, en el otro o quedarse fuera, salen todos los pesos del 1 al 40.'
        },
        {
          tipo: 'vasos', titulo: 'El laboratorio hundido',
          texto: 'Ahora son ocho colores y solo tienes dos tubos vacíos. Sepáralos para que en cada tubo quede un solo color.\n\n- Toca un tubo para coger el color de arriba y luego toca el tubo donde quieras echarlo.\n- Solo puedes echarlo encima del mismo color o en un tubo vacío.\n- En cada tubo caben cuatro partes.',
          tubos: ['fbha', 'dgcg', 'gbgh', 'dehc', 'cead', 'beaf', 'ebcf', 'hdaf', '', ''],
          pistas: ['Mira qué color sale más veces arriba del todo: ese es el que te interesa juntar primero.', 'El color 6 está arriba en tres tubos.', 'Echa en un tubo vacío el color 6 que hay arriba en los tubos 6, 7 y 8.'],
          explica: 'Con tantos colores, lo mejor es ir a por uno, terminarlo y luego seguir con los demás.'
        }
      ]
    },
    {
      id: 'ojo-tormenta', nombre: 'Ojo de la Tormenta', isla: 'rayo', arena: '#c3c6d8', monte: '#4a4f78',
      frase: 'Lo más difícil del viaje está en el centro.',
      final: '¡La tormenta se ha rendido!', alAcabar: 'El viento se calma y, por primera vez, se ven encendidos los veinte faros a la vez.',
      pruebas: [
        {
          tipo: 'numeros', titulo: 'Paso a paso hasta 49', tablero: [[0, 0, 0, 46, 0, 48, 49], [0, 1, 44, 0, 0, 0, 0], [0, 0, 0, 42, 0, 0, 0], [0, 0, 0, 0, 0, 29, 36], [0, 0, 0, 0, 0, 0, 35], [10, 0, 14, 0, 0, 0, 0], [0, 0, 13, 0, 0, 32, 0]],
          texto: 'Rellena las casillas que faltan para poder ir contando del 1 al 49 sin saltos.\n\nCada número tiene que estar pegado al siguiente: arriba, abajo o a un lado. En diagonal no vale.',
          pistas: ['Entre el 46 y el 48 solo falta uno. Empieza por ahí.', 'La esquina de arriba a la izquierda es el 3.', 'La primera columna, de arriba abajo, es 3, 4, 5, 8, 9, 10 y 11.'],
          explica: 'Si rellenas primero donde faltan pocos números, el resto se va viendo más claro.'
        },
        {
          tipo: 'flota', titulo: 'La flota en la tormenta', filas: [0, 3, 3, 2, 1, 4, 1, 4], columnas: [3, 2, 2, 3, 2, 2, 3, 1], barcos: [4, 3, 3, 2, 2, 2, 1, 1], dados: '.........................................B.............~........',
          texto: 'Ahora hay ocho barcos escondidos. Encuéntralos. Arriba del tablero ves cómo es de largo cada uno.\n\n- Los números de los lados dicen cuántas casillas con barco hay en esa fila o columna.\n- Los barcos van rectos, tumbados o de pie.\n- Dos barcos nunca se tocan, ni siquiera por la esquina.\n- Las casillas con borde amarillo ya te las damos hechas.',
          pistas: ['Ninguna columna llega a cuatro. ¿Dónde puede ir el barco de cuatro?', 'El barco de cuatro va en la última fila, de la segunda columna a la quinta.', 'Los dos barcos de tres van de pie: uno en la primera columna y otro en la séptima.'],
          explica: 'Cuando colocas el barco grande, todo lo que lo rodea es agua, y el resto ya va encajando.'
        },
        {
          tipo: 'opcion', titulo: 'La fecha secreta', fijo: true,
          texto: 'Una capitana estrenó su barco uno de estos días:\n- 4, 5 o 9 de marzo\n- 7 u 8 de abril\n- 3 o 5 de junio\n- 3, 4 o 7 de octubre\n\nNora y Teo tienen la lista. A Nora le dicen solo el mes y a Teo solo el número, y los dos saben que es así. Entonces hablan:\n\n1. Nora: «No sé qué día es, pero seguro que tú tampoco».\n2. Teo: «Antes no lo sabía, pero ahora que lo dices, ya lo sé».\n3. Nora: «Pues entonces yo también».\n\n¿Qué día fue?',
          opciones: ['9 de marzo', '8 de abril', '3 de junio', '5 de junio', '4 de octubre', '7 de octubre'], correcta: 3,
          pistas: ['Hay dos números que salen una sola vez en la lista: el 8 y el 9. Si a Teo le hubieran dicho uno de esos, sabría la fecha al momento.', 'Nora está segura de que Teo no la sabe. Entonces su mes no es marzo, que tiene el 9, ni abril, que tiene el 8.', 'Quedan junio y octubre. Teo ya lo sabe, así que su número no es el 3, que está en los dos meses.'],
          explica: 'Con lo que dicen los dos, solo quedan tres días: el 5 de junio, el 4 de octubre y el 7 de octubre. Si fuera en octubre, Nora seguiría dudando entre dos. Como ya lo sabe, es el 5 de junio.'
        },
        {
          tipo: 'enlaces', titulo: 'Rayos sin tocarse', tablero: ['........', 'ab......', '..de....', '....fe..', '.f......', '..cb.dc.', 'a.......', '........'],
          texto: 'Cada número sale dos veces. Une cada uno con su pareja.\n\n- Las líneas no se pueden cruzar ni ir en diagonal.\n- Tienes que llenar todo el tablero, sin dejar ninguna casilla libre.',
          pistas: ['Una de las líneas recorre casi todo el borde del tablero.', 'Es la del 1: sale hacia arriba y da la vuelta entera hasta la esquina de abajo a la izquierda.', 'La línea del 4 va por dentro, pegada a la del 1, por arriba y por la derecha.'],
          explica: 'Cuando ya tienes el borde, es como si el tablero fuera más pequeño, y puedes volver a hacer lo mismo por dentro.'
        },
        {
          tipo: 'cajas', titulo: 'La bodega', plano: ['########', '# ##   #', '#      #', '# # @$$#', '#x  #$x#', '#     ##', '#x # ###', '########'],
          texto: 'Tú eres quien lleva el gorro rojo. Empuja las tres cajas hasta las cruces rojas. Da igual cuál pongas en cada una.\n\n- Puedes empujarlas, pero no tirar de ellas.\n- Solo puedes con una a la vez.\n- Ojo: si metes una en un rincón, ya no sale.',
          pistas: ['No metas ninguna caja en un rincón que no tenga cruz.', 'No hace falta terminar con una caja antes de tocar otra. A veces basta con apartarla un poco.', 'Puedes empezar así: arriba, derecha, derecha, abajo, izquierda, arriba.'],
          explica: 'El orden lo es todo: si colocas una caja demasiado pronto, puede cerrar el paso a las demás.'
        },
        {
          tipo: 'caballo', titulo: 'El último viaje', n: 6, salida: 0,
          texto: 'Pasa con el caballo por las 36 casillas sin pisar ninguna dos veces.\n\nEl caballo se mueve como en el ajedrez: dos casillas rectas y una hacia un lado. Los puntos amarillos te dicen dónde puede caer.',
          pistas: ['Ve primero por los bordes y las esquinas, y deja el centro para el final.', 'Antes de saltar, cuenta a cuántos sitios podrías ir luego desde cada casilla, y elige la que tenga menos.', 'Puedes empezar así: primero, segunda fila y tercera columna. Luego, primera fila y quinta columna. Después, tercera fila y sexta columna.'],
          explica: 'Hay muchísimas maneras de hacerlo y tú has encontrado una. Con ella se enciende el faro del centro de la tormenta.'
        }
      ]
    }
  ];
})();
if (typeof module !== 'undefined') module.exports = { NIVELES };
