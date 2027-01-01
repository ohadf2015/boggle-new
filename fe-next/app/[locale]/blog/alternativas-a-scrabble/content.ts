// Spanish-first article — Ohad Fisher persona
// Native Spanish, NOT translated. TM-safe framing ("el juego clásico de letras" not "Scrabble de Hasbro").
// Non-ES locales fall back + noindex.

export type LocaleContent = {
  title: string;
  subtitle: string;
  category: string;
  readTime: string;
  authorName: string;
  authorBio: string;
  sections: Array<{
    title?: string;
    content: string;
  }>;
  backToBlog: string;
  playDaily: string;
  startPracticing: string;
  compareApalabrados: string;
};

export const contentByLocale: Record<string, LocaleContent> = {
  es: {
    title: 'Alternativas a Scrabble: 4 Juegos de Palabras que Realmente Valen la Pena (2026)',
    subtitle: 'El clásico juego de letras en tablero es bueno, pero no es el único. Aquí tienes cuatro alternativas y el momento en que encaja cada una.',
    category: 'Comparativa',
    readTime: '11 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Desarrollo LexiClash, un juego de palabras que incluye varios de los formatos que describo aquí.',
    sections: [
      {
        content: `El juego clásico de letras en tablero, ese con las casillas de doble palabra y los puntos en cada ficha, es uno de los mejores juegos de palabras que existen. Lleva más de 75 años en el mercado por una razón.

Pero también es lento. Una partida puede durar una hora o más, y hay que reunir a la gente alrededor de una mesa al mismo tiempo.

Este artículo trata de qué probar cuando no tienes una hora, cuando no hay nadie más en casa o cuando simplemente te apetece algo nuevo. Son cuatro formatos distintos para momentos distintos. Una aclaración antes de empezar: yo desarrollo LexiClash, y varios de los ejemplos salen de ahí porque es lo que mejor conozco. Los formatos existen también en otros juegos.`,
      },
      {
        title: 'Por qué buscar una alternativa',
        content: `Quien busca "alternativas a Scrabble" muchas veces no tiene nada contra Scrabble. Lo que le falta es la tarde libre.

Piensa en una partida normal. Alguien duda un buen rato entre poner OREJA o JOROBA, otro va a la cocina, y la hora se convierte en hora y media. Eso es parte de la gracia un domingo. Un martes, con diez minutos en el metro, no sirve. Tampoco sirve si la persona con la que quieres jugar vive en otro país.

Las alternativas que funcionan conservan el corazón del juego, que es encontrar palabras, y cambian lo demás: partidas más cortas, pantallas más pequeñas o rivales que están lejos.

Aquí hay cuatro. Cada una resuelve un problema distinto y ninguna pretende sustituir al tablero.

Si lo que echas de menos es jugar con amigos que están lejos, la alternativa que casi todo el mundo conoce es Apalabrados: es por turnos y cada partida puede durar días. Al final del artículo tienes el enlace a nuestra comparativa de LexiClash y Apalabrados punto por punto.`,
      },
      {
        title: 'Velocidad pura: como el Boggle, pero con la Rueda de palabras',
        content: `Imagina que en lugar de turnos todos juegan al mismo tiempo, y que la partida dura unos minutos. Eso es Boggle, y es la idea de la que salen casi todos los juegos de velocidad.

La Rueda de palabras es una versión más compacta. Tienes unas pocas letras en círculo y una en el centro. Hay que formar todas las palabras que puedas, y todas deben llevar la letra central. Con esa única regla el juego cambia bastante, porque la búsqueda siempre parte del mismo sitio.

Lo bueno: se explica en diez segundos y se juega mientras esperas el café. También es una buena forma de practicar familias de palabras. Si encuentras "canto", enseguida buscas "cantor" o "encanto".

Lo malo: no es para todo el mundo. Si lo que te gusta del tablero es pensar cada jugada, guardar una ficha y bloquear una casilla, aquí vas a echar de menos la estrategia. Lo que cuenta es ver palabras rápido.

Un consejo para empezar: busca primero las terminaciones. En español, con una R a mano suele haber infinitivos, y con una S, plurales.`,
      },
      {
        title: 'Caza de palabras objetivo: cuando el caos es demasiado',
        content: `El problema de las cuadrículas libres es la parálisis. Miras 16 letras, hay decenas de palabras posibles y no se te ocurre ninguna. Le pasa a casi todo el mundo.

La caza de palabras objetivo lo resuelve dándote una meta. En algún lugar del tablero hay una palabra oculta y tienes que dar con ella. Ya no miras las letras sin rumbo, porque estás buscando algo concreto.

En el reto diario de LexiClash funciona así. Cada intento te dice qué letras encajan en la palabra oculta, con los colores que popularizó Wordle. Mientras tanto hay una barra de vida que baja, y las palabras que encuentras por el camino te ayudan con vida y con pistas. Tienes diez intentos.

Para quién es: gente que se frustra con una cuadrícula abierta pero quiere algo más rápido que el tablero. Es un punto medio. Hay estructura, y aun así la respuesta la encuentras tú.

Una nota sobre el español: en la mayoría de los juegos de letras la Ñ es una letra propia y las tildes no cuentan, de modo que AVION vale por "avión". Si un juego usa otra regla, debería decírtelo antes de empezar.`,
      },
      {
        title: 'Duelos en línea en tiempo real',
        content: `Los duelos en tiempo real son lo más parecido a sentarse frente a alguien. Los dos están conectados ahora, los dos ven el mismo reloj, y cuando termina, termina. No queda una partida abierta tres días esperando respuesta.

Conviene fijarse en contra quién juegas. Algunos juegos usan bots para que siempre haya rival, y no todos lo indican con claridad. Un bot sirve para practicar. Lo que molesta es no saberlo.

¿Cómo saberlo? Busca si el juego etiqueta a los bots o lo explica en su ayuda. La solución más segura es la sala privada: creas una, mandas el código a un amigo y ya sabes quién está al otro lado.

También ayuda que el juego empareje por nivel. Perder siempre contra alguien mucho mejor cansa pronto, y ganar siempre también.

Este formato va muy bien para amigos en otros países. Supón que tienes una prima en Madrid y tú vives en Ciudad de México. Con quedar a una hora y jugar tres rondas mientras hablan por teléfono ya tienen un plan. Solo hay que acordarse de la diferencia horaria.`,
      },
      {
        title: 'Connections en español: la categoría como mecánica',
        content: `Este es el más distinto de los cuatro. Aquí las palabras ya están escritas y tu trabajo es agruparlas.

El formato se hizo popular con Connections, que [el New York Times lanzó en junio de 2023](https://en.wikipedia.org/wiki/The_New_York_Times_Connections): 16 palabras que hay que repartir en cuatro grupos de cuatro, y cada grupo comparte un tema. Algo como "tipos de café" o "palabras que riman con SOL". La dificultad está en las trampas, porque algunas palabras parecen encajar en dos grupos a la vez.

El placer está en el momento en que lo ves. Por ejemplo, ESCALERA, AVENIDA, CALLEJÓN y PARQUE no parecen tener mucho en común hasta que piensas en sitios por los que se puede caminar.

Para quién es: para quien disfruta los crucigramas pero los encuentra largos. También funciona bien en familia, porque importa más la asociación de ideas que saber palabras raras, y se puede resolver entre varios mirando la misma pantalla.

El español da mucho juego aquí, porque tiene muchas palabras con más de un sentido. Un "banco" puede ser un asiento o una institución financiera. Una "llama" puede ser fuego o un animal andino. Y una "araña" puede ser un bicho o una lámpara de techo.`,
      },
      {
        title: 'Qué mirar antes de elegir una aplicación',
        content: `Elijas el formato que elijas, hay cinco cosas que conviene mirar antes de quedarte con una aplicación.

Primero: cuánto te deja jugar. Algunos juegos usan un sistema de energía que te obliga a esperar o a pagar para seguir. Si quieres jugar a tu ritmo, busca uno que no lo tenga.

Segundo: cómo trata el español. La Ñ debería ser una letra propia, y la regla sobre las tildes debería estar clara. Prueba también con una palabra de tu país.

Tercero: qué se puede comprar. Quitar anuncios o cambiar el aspecto no afecta a la partida. Comprar ayuda en un duelo contra otra persona sí.

Cuarto: si hay un modo diario. Una partida nueva cada día, la misma para todos, es una forma cómoda de probar un juego sin comprometerse.

Quinto: si funciona en el navegador. Así lo pruebas sin instalar nada, y si no te convence, cierras la pestaña.

Ningún juego tiene por qué cumplir las cinco. Decide cuáles te importan y empieza por ahí.`,
      },
      {
        title: 'Entonces, ¿cuál elegir?',
        content: `Depende de qué echas de menos cuando no puedes sacar el tablero.

Si tienes prisa y quieres algo rápido: la Rueda de palabras u otro juego de velocidad.
Si te bloqueas delante de una cuadrícula llena de letras: la caza de palabras objetivo.
Si tienes amigos lejos y quieres jugar con ellos: un duelo en línea en una sala privada.
Si te gustan los crucigramas pero no tienes media hora: el formato de agrupación tipo Connections.

Una forma sencilla de decidir es elegir uno y jugar su modo diario durante una semana. Son unos minutos al día. Si al final de la semana lo sigues abriendo, ya tienes respuesta. Si no, prueba el siguiente de la lista.

Y el tablero no se va a ninguna parte. Hay tardes que piden una partida larga, con fichas de verdad y alguien discutiendo si una palabra existe. Para todo lo demás están estas cuatro.`,
      },
    ],
    backToBlog: 'Volver al blog',
    playDaily: 'Prueba el reto diario',
    startPracticing: 'Juega en multijugador',
    compareApalabrados: 'LexiClash vs Apalabrados',
  },
};
