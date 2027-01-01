// Spanish-first article — Ohad Fisher persona
// "Honest free" angle: how to spot pay-to-win traps in word game apps.
// Non-ES locales fall back + noindex.

export type LocaleContent = {
  title: string;
  heading?: string;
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
};

export const contentByLocale: Record<string, LocaleContent> = {
  es: {
    title: 'Juegos de Palabras Gratis 2026: Cómo Detectar las Trampas en 30 Segundos',
    heading: 'Juegos de palabras gratis: cómo detectar las trampas',
    subtitle: 'No todos los "gratis" son gratis. Una guía para reconocer las trampas de pago y encontrar juegos de palabras que respeten tu tiempo y tu billetera.',
    category: 'Guía',
    readTime: '10 min de lectura',
    authorName: 'Ohad Fisher',
    authorBio: 'Desarrollo LexiClash, un juego de palabras gratuito, así que tengo una opinión interesada. Por eso aquí doy criterios y no una lista de ganadores.',
    sections: [
      {
        content: `Muchos juegos de palabras "gratis" se descargan gratis y se juegan a medias.

La escena típica es esta. Juegas unas cuantas partidas y la aplicación te avisa de que se acabó tu "energía" y toca esperar unas horas. O pagar. En ese momento dejas de tener un juego y pasas a tener una sala de espera con caja registradora.

No todos funcionan así. Hay juegos que se pueden disfrutar completos sin sacar la tarjeta, y suelen dar pistas bastante claras de que son de los buenos. Este artículo reúne esas pistas. No hay enlaces de afiliados ni un "top 10". Sí hay algo que debes saber: yo desarrollo LexiClash, uno de los juegos que menciono, así que aplícale las mismas preguntas que a los demás.`,
      },
      {
        title: 'Las cinco señales de alerta',
        content: `Antes de instalar una aplicación de palabras, hazle estas cinco preguntas. Con la ficha de la tienda y un par de reseñas suele bastar para contestar casi todas.

Primero: ¿tiene sistema de energía? Busca palabras como "vidas", "corazones" o "espera para jugar más". Un sistema así limita cuánto puedes jugar y luego te vende la salida. Si quieres jugar a tu ritmo, es motivo suficiente para buscar otro.

Segundo: ¿se venden ventajas contra otros jugadores? Una pista en solitario no le hace daño a nadie. Otra cosa es pagar para ver la mejor jugada o ganar tiempo extra en una partida contra alguien que no pagó.

Tercero: ¿con qué frecuencia interrumpe con anuncios? Un banner o un anuncio de vez en cuando es el precio normal de un juego gratuito. Un video obligatorio después de cada partida corta ya es demasiado.

Cuarto: ¿tiene un modo diario? Una partida nueva cada día, la misma para todos y terminada en pocos minutos. Es un formato que no necesita retenerte, y por eso suele ser buena señal.

Quinto: ¿entiende el español? Mira si la Ñ existe como letra propia y si el juego explica qué hace con las tildes. Más abajo hay un apartado sobre esto.`,
      },
      {
        title: 'El modelo del juego diario: cinco minutos honestos',
        content: `Uno de los formatos más respetuosos con el jugador es también de los más simples: una partida al día.

Wordle lo hizo famoso a finales de 2021. Una página web, una palabra de cinco letras, seis intentos. Sin aplicación y sin cuenta. Según [los datos que recoge Wikipedia](https://en.wikipedia.org/wiki/Wordle), pasó de 90 jugadores el 1 de noviembre de 2021 a más de 300.000 el 2 de enero de 2022, y a más de dos millones una semana después.

¿Por qué funcionó? En parte, creo, por el límite. No podías jugar más ni pagar para avanzar. Resolvías la misma palabra que tu hermana en Buenos Aires y tu jefe en Madrid, y los cuadrados de colores permitían comparar sin arruinarle la sorpresa a nadie.

Hoy muchos juegos usan ese formato. LexiClash tiene retos diarios en seis idiomas, entre ellos el español, y hay otras opciones parecidas. Lo que comparten es que terminan pronto y te dejan en paz hasta mañana.

Si quieres probar, dale una semana. Si al séptimo día lo sigues abriendo con ganas, ya tienes un pequeño hábito gratis. Si no, perdiste unos minutos al día.`,
      },
      {
        title: 'Multijugador: ¿contra quién juegas?',
        content: `"Multijugador" puede significar varias cosas. A veces juegas contra una persona conectada en ese momento. A veces contra alguien que responderá mañana. Y a veces contra un bot.

Un bot no es malo por sí mismo. Sirve para practicar y para llenar una sala cuando no hay nadie más. El problema aparece cuando el juego lo presenta como una persona y no te lo dice.

Desde fuera es difícil estar seguro, pero hay indicios. El rival aparece al instante a cualquier hora. Responde siempre con el mismo ritmo. Las partidas terminan casi siempre con diferencias parecidas. Una persona, en cambio, duda, se equivoca y tiene días malos. Ninguna de estas señales prueba nada por separado.

Lo más práctico es buscar la información. Mira si la ayuda del juego habla de bots, si los marca con una etiqueta y si puedes crear una sala privada con un código. Esa última es la mejor garantía: si invitas a tu prima, sabes contra quién juegas.

Y si la aplicación cobra por funciones de multijugador, pregunta antes de pagar quién está al otro lado. Jugar contra una persona, aunque sea una desconocida, tiene otra gracia.`,
      },
      {
        title: 'Sin descargar: el navegador es tu amigo',
        content: `Para jugar a las palabras en el celular muchas veces no hace falta instalar nada.

Los juegos web funcionan en el navegador. Abres la página y juegas. Si te gusta, puedes agregarla a la pantalla de inicio y abrirla desde un icono, como cualquier aplicación. Si el sitio está preparado para eso, se le llama Progressive Web App, o PWA. Si no te gusta, cierras la pestaña.

Con una aplicación instalada hay algo más de roce. Puede pedirte permiso para mandarte notificaciones, ocupa espacio y se queda ahí hasta que te acuerdas de borrarla. Nada de eso es grave, pero para probar un juego que quizá no te convenza, la web es más cómoda.

LexiClash se juega en el navegador y se puede agregar a la pantalla de inicio. Otros juegos de palabras también tienen versión web, así que vale la pena buscarla antes de ir a la tienda.

Eso sí: que algo esté en la web no lo hace honesto. Una página también puede estar llena de anuncios o esconder una suscripción. Las cinco preguntas de antes valen igual.`,
      },
      {
        title: 'La diferencia entre "con publicidad" y "pago para ganar"',
        content: `Los juegos gratuitos tienen que pagar sus servidores de alguna manera. Lo que cambia es cómo lo hacen.

Un juego con publicidad muestra anuncios. Puede ser un banner, o un video corto de vez en cuando entre partidas. Algunos ofrecen quitarlos pagando. Es un trato fácil de entender: pones tu atención o pones dinero, y el juego es el mismo.

Un juego de pago para ganar funciona de otra forma. Lo que compras cambia el resultado: más tiempo, mejores letras, la jugada ya resuelta. Si el rival no compró lo mismo, la partida dejó de ser pareja.

Entre los dos extremos hay una zona gris. Ver un anuncio, si quieres, para recibir una pista en un modo en solitario es una opción que puedes ignorar. Si la dificultad está calculada para que no puedas avanzar sin verlo, ya es presión.

Una prueba sencilla: juega unos días sin gastar y sin aceptar ningún anuncio opcional. Si el juego sigue siendo divertido, está bien hecho. Si se vuelve una lista de obstáculos con precio, ya sabes qué te están vendiendo.

Y antes de pagar por quitar la publicidad, mira si es un pago único o una suscripción. Las dos cosas pueden ser razonables, pero conviene saber cuál estás aceptando.`,
      },
      {
        title: 'Recomendaciones específicas para hispanohablantes',
        content: `El español plantea algunas preguntas que el inglés no tiene. Conviene saber cómo las resuelve cada juego.

Tildes: muchos juegos las ignoran y usan la misma ficha para A y Á. Es práctico y no es un error, porque en los juegos de letras es la costumbre. Lo importante es que la regla sea clara y que se aplique siempre igual.

Eñe: aquí no hay discusión. La Ñ es una letra del alfabeto español, y "año" y "ano" son palabras distintas. Un juego que no la tenga como letra propia no está pensado para el español.

Variantes regionales: "computadora" y "ordenador", "carro" y "coche", "papa" y "patata". Un buen diccionario acepta todas. Haz la prueba con dos o tres palabras de tu país que no se usen en otros.

Diccionario: la Real Academia Española publica, junto con las demás academias, el Diccionario de la lengua española, que muchos usan como referencia. Otros juegos tienen listas propias. Ninguna es perfecta. Busca en la ayuda de dónde salen las palabras y si hay una forma de avisar cuando falta una.

Conjugaciones y plurales: pregunta también por esto. Que valgan "cantábamos" o "relojes" cambia mucho la partida, y cada juego decide por su cuenta.`,
      },
      {
        title: 'Por dónde empezar (hoy)',
        content: `Si empiezas desde cero, este orden es cómodo.

Empieza con un juego diario. Son unos minutos al día y no hay que aprender casi nada. Después de una semana sabrás si te apetece seguir.

Luego prueba una partida en tiempo real, mejor con alguien que conozcas. Crear una sala e invitar a un amigo te enseña más sobre un juego que cualquier reseña.

Si en casa hay más gente con ganas, busca un juego con salas para grupos o que se pueda ver en la televisión. Una partida corta después de cenar es una buena manera de saber si funciona para todas las edades.

Y si después de un mes hay un juego que te encanta, piensa si quieres pagar por quitar los anuncios. Es un gasto más sensato que comprar ventajas en un juego que apenas conoces, y además ayuda a que siga existiendo.

Así que: cinco preguntas antes de instalar, una semana de prueba y nada de pagar el primer día. Con eso evitas la mayoría de los disgustos.`,
      },
    ],
    backToBlog: 'Volver al blog',
    playDaily: 'Prueba la palabra del día',
    startPracticing: 'Jugar ahora',
  },
};
