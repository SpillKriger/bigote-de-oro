// OJO: este archivo trae las respuestas. Si vas a jugar, no lo leas.
// Cambios 25 dic 2026: papelitos por persona (NOTAS), retos que se deducen y pausa tras cada error.
// Salas: fondo, música, objetos tocables ([x, y, ancho, alto] en % de la imagen) y galletas doradas escondidas.
const SALAS=[
{n:'La cocina',img:'cocina',mus:'navidad',meta:'puerta',cas:'GAR',obj:'Abran la puerta de jengibre',voz:2,
 dice:'Primera parada: ¡la cocina! Les confieso una cosita: probé algunas galletas. Bueno… las lamí.',
 o:[['horno','Horno',[5,24,16,26]],['charola','Charola',[16,58,27,9]],['alacena','Alacena',[21.5,17,20,37]],['reloj','Reloj',[81.2,29,6,11]],['olla','Olla de ponche',[43,30,18,19]],['ventana','Ventana',[60,11,21,37]],['puerta','Puerta de jengibre',[87,19,12,49]]],oro:[[29.5,85],[92,77]],pap:[[39,90],[64,58],[77,60],[58,80],[97,62],[8,70],[46,66],[70,5],[52,8],[72,90],[20,73],[88,93],[4,92],[32,8],[60,70]]},
{n:'El taller de juguetes',img:'taller',mus:'tesoro',meta:'robot',cas:'QUIE',obj:'Armen al robot Tuercas',voz:3,
 dice:'¡Encontraron el primer cascabel! Y yo que lo escondí debajo de la masa. ¡Qué buenos son! Vámonos al taller de juguetes.',
 o:[['tren','Trenecito',[1,46,20,20]],['repisa','Repisa',[18.5,13,19,48]],['campanas','Campanas',[38,26,23,24]],['robot','Mesa del robot',[62,31,23,26]]],oro:[[74.5,62],[8,89]],pap:[[50,72],[30,72],[92,85],[50,12],[95,56],[6,20],[68,74],[42,60],[87,8],[20,88],[58,90],[78,88],[40,92],[56,60],[27,6]]},
{n:'El correo de Santa',img:'correo',mus:'pistas',meta:'paquete',cas:'JU',obj:'Abran el paquetote',voz:4,
 dice:'¡El segundo! Mi robot ya los quiere más que a mí. Córranle al correo de Santa… ¡pero sin correr, que está recién encerado!',
 o:[['cartas','Casilleros',[1,14,20,56]],['telegrafo','Telégrafo',[23,50,14,20]],['cartel','Cartel en blanco',[36,13,28,37]],['paquete','Paquetote',[62,38,19,43]]],oro:[[30.5,74],[98,72]],pap:[[10,80],[45,64],[45,90],[93,88],[92,26],[26,30],[57,72],[72,22],[84,60],[20,90],[70,92],[39,76],[31,5],[92,8],[6,6]]},
{n:'La loma nevada',img:'nieve',mus:'sintonia',meta:'canelo',cas:'REN',obj:'Lleven a Canelo hasta el granero',voz:5,
 dice:'¡El tercero! Nunca nadie había abierto ese paquete. Bueno… nunca nadie había jugado conmigo. ¡Afuera, a la nieve!',
 o:[['telescopio','Telescopio',[1,14,21,55]],['munecos','Muñecos de nieve',[22,44,43,35]],['canelo','Canelo',[66,28,18.5,53]],['granero','Granero',[85.5,12,13.5,36]]],oro:[[8.5,79],[96,80]],pap:[[40,88],[26,12],[50,22],[60,36],[30,34],[90,60],[76,91],[18,92],[55,93],[47,8],[70,10],[92,92],[5,7],[37,20],[62,85]]},
{n:'El trineo',img:'hangar',mus:'emojis',meta:'porras',obj:'Pongan a volar el trineo',voz:6,
 dice:'¡Los cuatro cascabeles! Canelo camina bien chistoso, ¿verdad? Ya nomás falta el trineo. ¡Vengan, vengan!',
 o:[['carga','Regalos',[79,46,21,48]],['tablero','Tablero',[2,50,21,46]],['estrella','Estrella del piso',[33,74,34,21]],['porras','Trineo',[21,26,55,41]]],oro:[[95,8.5],[28,90]],pap:[[12,12],[88,12],[50,12],[35,18],[64,18],[12,32],[88,32],[72,76],[28,74],[95,40],[5,42],[74,92],[46,5],[4,97],[78,28]]}];

const FRASES={
 intro:'¡Hola, hola! Soy Chiripa, el duende más chiquito del taller. Santa ya se iba… y, ¡ups!, se me ocurrió esconder los cuatro cascabeles del trineo. ¿Los quieren? ¡Pues búsquenlos! Nadie los corretea y nadie los asusta. Nomás usen la cabeza… y compartan galletas.',
 clave:'Ay… sí llegaron hasta acá. Para prender el trineo necesitan mi contraseña. Es una preguntita que llevo trescientos años queriendo hacer.',
 porras:'¡Esa es! ¡Esa es mi pregunta! ¡Y ustedes llevan toda la noche diciéndome que sí! ¡Ahora échenle porras, que el trineo vuela con puro ruido!',
 fin:'¡Voló, voló! Gracias por jugar conmigo. Ustedes creen que salvaron la Navidad… pero el regalo fue mío. Dense un abrazo de mi parte. ¡Y feliz Navidad!',
 mal:['¡Uy! Casi, casi.','¡Esa no era! Pero qué bonito lo intentaron.','Mmm, no. ¿Y si se comen una galleta y prueban otra vez?'],
 bien:['¡Eso! ¡Así mero!','¡Ay! ¿Cómo le hicieron?','¡No puede ser, qué listos!']};

// Pistas de Chiripa: tres por acertijo, de empujoncito a solución.

/* Ocho papelitos por cuarto. Cada quien ve solo los suyos con los lentes; con más de ocho personas, unos salen rotos en dos («|»). */
const NOTAS=[[
 'Del horno: la hilera de la <b>orilla derecha</b> de la charola | se me cayó al piso. Esas galletas <b>tampoco</b> sirven.',
 'Del horno: traigo una <b>luna</b> enterita | guardada en el gorro. <b>Esa sí</b> cuéntenla.',
 'Del ponche: entre la <b>guayaba</b> y la <b>caña</b> | entran exactamente <b>dos</b> cosas. La guayaba va primero.',
 'Del ponche: el <b>piloncillo</b> ya está adentro | cuando llega la <b>caña</b>.',
 'Del ponche: la <b>naranja</b> | nunca va al principio ni al final. Se pone nerviosa.',
 'Del vidrio: los botones los dibujé con el dedo | desde <b>afuera</b>, parado en la nieve.',
 'Del reloj: le moví las manecillas. | Va <b>40 minutos adelantado</b>.',
 'De la alacena: abre con la <b>hora buena</b>, | en cuatro números. Si hace falta, empiecen con cero.'],[
 'Del tren: hay un pasajero esperando | en la estación de la <b>estrella</b>.',
 'Del tren: hay otro pasajero | en la estación del <b>corazón</b>.',
 'Del tren: en la estación de la <b>luna</b> tiré pegamento. | Por ahí <b>no pasen</b>.',
 'De las campanas: la <b>estrella</b> es más aguda que el <b>cuadro</b>, | pero más grave que la <b>luna</b>.',
 'De las campanas: el <b>círculo</b> es la campana | que sigue justo después de la <b>estrella</b>, un pasito más aguda.',
 'De las campanas: el <b>corazón</b> | es más grave que el <b>cuadro</b>.',
 'De Tuercas: denle tantas vueltas a la cuerda | como galletas <b>lamí</b> en la cocina. Todas: hasta las del piso.',
 'De Tuercas: sus antenas, sus botones y sus ruedas | suman <b>siete</b>.'],[
 'De las cartas: el gato de <b>Nico</b> odia el chocolate. | En su sobre no hay ni una mancha.',
 'De las cartas: <b>Vale</b> no usa listones. | Se le enredan.',
 'De las cartas: <b>Tomás</b> | nunca ha visto un gato de cerca.',
 'De las cartas: el timbre de <b>Inés</b> | quedó bien derechito.',
 'De las cartas: sobran <b>dos sobres</b>. | Son de unos duendes que no pidieron nada.',
 'Del paquetote: los sellos se calientan en orden, | del niño <b>más chico</b> al <b>más grande</b>.',
 'De los niños: <b>Vale</b> es mayor que Tomás | y menor que Inés.',
 'De los niños: <b>Nico</b> | ya tiene más años que los otros tres.'],[
 'De los muñecos: solo <b>uno</b> dice mentiras. | Los otros tres dicen la verdad.',
 'De los muñecos: el <b>chocolate</b> | no lo trae Bufi.',
 'De los muñecos: el <b>mentiroso</b> | no trae la zanahoria.',
 'Del granero: primero tírenle | a lo que pidió <b>Inés</b> en su carta.',
 'Del granero: en segundo lugar, a la figura que lamí <b>dos veces</b> | en la charola. No es la estrella.',
 'Del granero: al último, a la <b>segunda</b> figura | que se dibuja con el telescopio.',
 'De Canelo: cada vez que se cae, | el viento <b>cambia</b> el hielo de lugar. Planeen antes de caminar.',
 'De Canelo: cada quien ve con sus lentes | <b>otro pedazo</b> del hielo. Pregúntenles a todos.'],[
 'De la estrella del piso: el <b>corazón</b> vale | las letras de la palabra que abrió el cajón del correo.',
 'De la estrella del piso: el <b>círculo</b> vale | los ingredientes que le echaron al ponche.',
 'De la estrella del piso: la <b>estrella</b> vale | las líneas del regalo que dibujaron en el cielo.',
 'De la estrella del piso: la <b>luna</b> vale | los botones de la panza de Tuercas.',
 'De la estrella del piso: el <b>cuadro</b> vale | los muñecos de nieve que dijeron la verdad.',
 'De los regalos: el regalo más largo | va acostado hasta abajo.',
 'De la contraseña: son <b>dos palabras</b> | y juntas hacen una pregunta.',
 'Del trineo: despega con <b>ritmo</b>. | Si le pican como locos, se frena.']];

// Pistas de Chiripa: tres por acertijo, de empujoncito a solución.
const PISTAS={
alacena:['La alacena quiere una hora. ¿Hay un reloj en la cocina? ¿Le creen?','El reloj marca las 9:15, pero va 40 minutos adelantado. Hay que restar.','Son las 8:35. Escriban 0835.'],
horno:['Cada perilla tiene el dibujo de una galleta. Cuéntenlas en la charola, pero no todas sirven.','No sirven las lamidas (se ven con lentes) ni las de la orilla derecha. Y falta sumar la luna del gorro.','Dos estrellas, cuatro pinos y tres lunas.'],
olla:['La receta tiene un renglón limpio y una mancha que se lee con lentes. Lo demás está en los papelitos.','La caña no va al último y la guayaba va tres lugares antes. Prueben con la guayaba al principio.','Guayaba, canela, piloncillo, caña, naranja y tejocote.'],
puerta:['La puerta quiere flechas. Hace falta lo que salió del horno y lo que salió de la olla.','Cada galleta trae un botón y señala hacia un lado. ¿De qué lado del vidrio se dibujaron los botones? Si fue desde afuera, de este lado se leen al revés.','Izquierda, arriba, abajo, arriba y derecha.'],
tren:['Lo que ya está conectado se ilumina desde la estación. No basta con llegar al túnel: hay que recoger pasajeros.','La vía baja al salir, sube por la orilla, cruza y baja en escalera hasta el fondo. Luego regresa por en medio.','@tren'],
campanas:['La partitura usa figuras. Primero descubran qué campana es cada figura, de la más grave (grande) a la más aguda (chica).','De grave a aguda: el corazón va primero y la luna al último.','De grave a aguda: corazón, cuadro, estrella, círculo, luna. Con eso, toquen la partitura. ¡Es una canción muy conocida!'],
robot:['Junten las notas sobre Tuercas: unas están en los papelitos, otras en lo que trajeron el tren y las campanas, y una se lee con lentes en la repisa.','Ojos cuadrados, botones en número par y menos botones que antenas. Para la cuerda, regresen a la cocina y cuenten con lentes.','Cabeza de ojos cuadrados con 3 antenas, panza de 2 botones, 2 ruedas y 5 vueltas de cuerda.'],
cartas:['Miren timbres, manchas y listones, y crucen lo que dicen las cartas con los papelitos.','Empiecen por Inés: quiere listón, no tiene gato y su timbre está derecho. Solo un sobre cumple. Luego sigan con Tomás.','Nico: gato y listón. Vale: gato y timbre de cabeza. Tomás: chocolate y timbre de cabeza. Inés: chocolate y listón.'],
telegrafo:['Son letras disfrazadas de arbolitos. En este cuarto hay algo demasiado grande para estar en blanco.','Vean el cartel con los lentes: cada quien ve distinto renglón. La punta del arbolito dice el renglón y sus ramas dicen la columna.','El mensaje dice “LA CLAVE ES CHANCLA”. Escriban CHANCLA.'],
paquete:['Hacen falta dos cosas: qué pidió cada niño y quién es menor que quién.','Las cartas dicen lo que pidieron. De menor a mayor: Tomás, Vale, Inés y Nico.','Reno, campana, estrella y bota.'],
telescopio:['No se puede empezar en cualquier estrella. Fíjense en cuántas líneas salen de cada una.','Empiecen en una estrella de donde salgan tres líneas. Las que tienen dos o cuatro son solo de paso.','Regalo: empiecen abajo a la izquierda y sigan arriba izquierda, arriba derecha, punta, arriba izquierda, abajo derecha, arriba derecha, abajo izquierda, abajo derecha. Pino: empiecen donde se juntan las ramas de en medio.'],
munecos:['Fíjense en quiénes se contradicen: entre esos dos está el mentiroso. Los otros dos dicen la verdad.','Ventura y Bufi se contradicen. El chocolate lo trae uno de esos dos, y los papelitos dicen cuál.','Don Frío, guante; Copita, silbato; Ventura, chocolate y es quien miente; Bufi, zanahoria.'],
granero:['Son tres figuras en orden. Las respuestas están en otros cuartos: pueden regresar a verlos.','La carta de Inés está en el correo. Las galletas lamidas, en la cocina. Y el telescopio, aquí mismo.','Estrella, luna y pino. Tírenle un poquito adelante de por donde van.'],
canelo:['Una persona se pone los lentes y dicta el camino. Otra, sin lentes, usa las flechas.','Tomen turnos: que cada quien diga en qué cuadritos ve hielo antes de dar el primer paso.','@canelo'],
carga:['Elijan un regalo, gírenlo y toquen dónde va su esquina. Para quitarlo, tóquenlo.','Pongan los dos cuadrados juntos, uno arriba del otro, pegados al lado izquierdo.','Con los cuadrados a la izquierda, acuesten el largo hasta abajo a la derecha. Encima va la escuadra, y las dos piezas de tres picos llenan lo de arriba.'],
estrella:['Cada figura vale un número, y cada número está en un cuarto donde ya estuvieron. Regresen a mirar.','Correo, cocina, telescopio, taller y muñecos de nieve. Al abrir un reto resuelto se ve cómo quedó.','Corazón 7, círculo 6, estrella 8, luna 2 y cuadro 3.'],
tablero:['Cada cascabel tiene un pedazo grabado. Júntenlos.','Es una pregunta. La que haría alguien que lleva trescientos años sin con quién jugar.','¿QUIE-REN JU-GAR?'],
porras:['Miren el aro que se cierra.','Toquen justo cuando el aro llega a la orilla del botón. Cuenten en voz alta para ir juntos.','Si se desesperan, el trineo baja. Un toque por cada aro, sin prisa.']};

const COSAS={
 alacena:{n:'Perilla del horno',t:'Estaba detrás de la harina. Ahora sí se puede mover el horno.'},
 horno:{n:'Galletas señalonas',t:'Cuatro muñecos de jengibre. Cada uno trae un botón distinto y señala muy seguro hacia algún lado.'},
 tren:{n:'Plano de Tuercas (el tren)',t:'“Rueda. Ni brinca ni camina.”'},
 campanas:{n:'Tarjeta de Tuercas (las campanas)',t:'“Tiene ojos cuadrados.”<br>“Tiene menos botones que antenas.”'},
 cartas:{n:'Vela encendida',t:'Huele a canela. Calienta muy bien lo que está duro.'},
 telegrafo:{n:'Nota del cajón (y una chancla)',t:'“Para abrir el paquetote, calienten solo los sellos de lo que pidieron los cuatro niños. —Chiripa”<br>“P.D. La chancla es de la señora Claus. Devuélvanla.”'},
 telescopio:{n:'Estrella guía',t:'Ya sabe a dónde ir. Flota sobre el granero para que Canelo la siga.'},
 munecos:{n:'Media zanahoria',t:'La otra mitad tiene una mordida helada. Canelo hace lo que sea por ella.'},
 granero:{n:'Arnés de cascabeles',t:'Con esto Canelo camina derechito. Más o menos.'},
 estrella:{n:'Llave de arranque',t:'Es dorada, pesa muchísimo y prende el tablero del trineo.'}};
