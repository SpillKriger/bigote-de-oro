// Contenido del juego: terrenos, colores, modos, cartas de ronda y misiones. Todo el texto es original.
const REC=['madera','ladrillo','lana','trigo','mineral'];
const TER={bosque:['madera','Bosque'],colina:['ladrillo','Colina'],pasto:['lana','Pasto'],campo:['trigo','Campo'],monte:['mineral','Montaña'],desierto:[null,'Desierto'],oro:['oro','Oro'],mar:[null,'Mar']};
const COL={rojo:'#b3261e',azul:'#2a5fa8',blanco:'#ece5d3',naranja:'#d9781c',verde:'#2f8a4a',cafe:'#8a5a30',morado:'#7a45b0',negro:'#3a3a42'};
// Cada modo tiene nombre e imagen para Catan base y para Navegantes; las reglas son las mismas en los dos.
const MODOS={
augurio:{base:'Presagios',nav:'Mareas',lema:['El cielo cambia las reglas en cada ronda.','El mar cambia las reglas en cada ronda.'],suma:'Una carta nueva por ronda',
 pasos:n=>[['Se revela',`Desde la ronda 2, la app abre una carta de ${n?'marea':'presagio'} al empezar cada ronda.`],['Se cumple','Si dice "Ahora", todos la resuelven en ese momento. Si dice "Toda la ronda", vale hasta que todos jueguen su turno.'],['Se va','Al empezar la siguiente ronda llega otra carta y la anterior ya no cuenta.']],
 nota:'Si una carta te pide algo que no tienes, no pagas nada.',ronda:n=>`Se abre una carta de ${n?'marea':'presagio'} y todos la cumplen.`},
secreto:{base:'Juramentos',nav:'Código pirata',lema:['Dos promesas secretas que valen puntos.','Dos pactos secretos que valen puntos.'],suma:'Hasta 4 puntos por jugador',
 pasos:n=>[['Elige en secreto',`Antes de empezar, cada quien ve 3 ${n?'pactos':'juramentos'} en su celular y se queda con 2. Quien no tenga celular los ve en la pantalla principal, sin que nadie más mire.`],['Cúmplelos','Son metas en el tablero, como tener 3 ciudades. Nadie sabe cuáles tienes.'],['Cóbralos','En tu turno, después de los dados, enseña en la mesa que lo cumpliste y cóbralo en tu celular o en la pantalla principal. Ganas sus puntos y 1 recurso a tu elección.']],
 nota:'Basta con cumplirlo en ese momento. Si después lo pierdes, conservas los puntos.',turno:n=>`Cobrar ${n?'un pacto':'un juramento'} si ya lo cumpliste.`},
tesoro:{base:'La reliquia perdida',nav:'Mapa del tesoro',lema:['Tres reliquias enterradas bajo el tablero.','Tres cofres enterrados en el archipiélago.'],suma:'4 puntos en juego',
 pasos:n=>[['Paga y excava',`Una vez por turno, paga 1 carta cualquiera y toca en el mapa de la app una loseta que toque alguna de tus piezas: poblado, ciudad, carretera${n?' o barco':''}.`],['Sigue la pista',`La app dice a cuántas losetas está ${n?'el cofre':'la reliquia'}. Todos lo ven, y las losetas descartadas se oscurecen.`],['Encuéntrala primero',`Si excavas en el lugar exacto, ganas los puntos y 2 recursos a tu elección. Después empieza la búsqueda de la siguiente.`]],
 nota:n=>`Son 3, una tras otra. Las dos primeras valen 1 punto y la última, 2.${n?' La primera está en la isla grande y las demás, en las islas pequeñas.':''} Si quedas a 1 loseta, tomas 1 recurso de consuelo.`,turno:()=>'Excavar una loseta por 1 carta.'},
bestia:{base:'El dragón',nav:'El kraken',lema:['Un dragón se posa en tu mejor loseta.','Un kraken atrapa tu mejor loseta.'],suma:'3 puntos en juego',
 pasos:n=>[[`Llega ${n?'el kraken':'el dragón'}`,'Desde la ronda 2 cae sobre una loseta con número. Esa loseta no produce mientras siga ahí. En cada ronda se mueve a otra cercana.'],['Atácalo','Una vez por turno, paga de 1 a 3 cartas cualesquiera. Cada carta es un dado, y si tienes una pieza tocando su loseta, tiras 1 dado más gratis. Con 4, 5 o 6 aciertas un golpe.'],['Derríbalo','Al caer, quien le dio más golpes gana 2 puntos y quien dio el último gana 1. Todos los que lo hirieron toman 1 recurso.']],
 nota:n=>`Aguanta 3 golpes por cada persona que juega. A media vida se enfurece y tapa también una loseta vecina. Puede ser la misma persona quien gane los 3 puntos.`,ronda:n=>`${n?'El kraken':'El dragón'} se mueve y tapa una loseta: no produce.`,turno:n=>`Atacar ${n?'al kraken':'al dragón'} por 1 a 3 cartas.`}
};
const ORDEN=['augurio','secreto','tesoro','bestia'];

// Cartas de ronda: [nombre base, nombre Navegantes, efecto, ya (se resuelve ahora), caja (1: solo Navegantes), marca]
// {n}: número al azar. {r}: recurso al azar.
const CARTAS=[
['Luna de cosecha','Marea viva','Cada vez que salga el {n}, sus losetas producen el doble.',0,0,'doble'],
['Año de abundancia','Viento de fortuna','Cada jugador toma 1 recurso de su elección.',1],
['Doble destino','Doble oleaje','En cada turno se tiran los dados dos veces y se cobra con las dos tiradas.',0,0,'dos'],
['Los últimos serán primeros','Botín para el rezagado','Quien tenga menos puntos toma 2 recursos de su elección. Si hay empate, cada uno toma 1.',1],
['Tributo al trono','La parte del capitán','Quien tenga más puntos le da 1 carta a quien tenga menos. Si hay empate, decide quien tiene el turno.',1],
['Duelo de honor','Duelo en cubierta','Quien tiene el turno reta a alguien. Cada uno tira un dado: el más alto le roba al otro 1 carta al azar. Si empatan, no pasa nada.',1],
['La caravana','El trueque','Cada jugador elige 1 de sus cartas y se la pasa a quien tiene a su izquierda. Todos al mismo tiempo.',1],
['Subasta en la corte','Subasta en el muelle','Se subasta 1 carta de desarrollo. Cada quien esconde en el puño cuántos recursos paga y todos enseñan a la vez. Gana la oferta más alta y la paga al banco; si hay empate, nadie.',1],
['La suerte está echada','Apuesta de taberna','Todos apuestan a la vez con la mano: puño cerrado es par y mano abierta es impar. Quien tiene el turno tira un dado, y quienes acertaron toman 1 recurso de su elección.',1],
['Caminos del rey','Rutas marcadas','Tu primera carretera de este turno cuesta solo 1 carta: madera o ladrillo.'],
['Maestros canteros','Carpinteros de ribera','Convertir un poblado en ciudad cuesta 1 mineral menos.'],
['Pueblo en marcha','Desembarco','Construir un poblado no cuesta lana.'],
['Gran mercado','Puerto franco','Todos cambian con el banco 3 cartas iguales por 1 recurso cualquiera.'],
['Bendición de {r}','Contrabando de {r}','Una vez en tu turno puedes usar 1 carta de {r} como si fuera cualquier otro recurso.'],
['Tregua','Bandera blanca','Nadie saca 7: si sale, se vuelve a tirar.',0,0,'tregua'],
['Noche de ladrones','Noche de saqueo','Con un 7, quien mueve al ladrón le roba 2 cartas a la misma persona, en lugar de 1.'],
['Archivos abiertos','Bitácora abierta','Las cartas de desarrollo cuestan 2 recursos distintos, los que quieras.'],
['Recaudador','Aduana','Quien tenga más de 7 cartas descarta hasta quedarse con 7.',1],
['','Viento en popa','En tu turno puedes mover 2 barcos en lugar de 1.',0,1],
['','Astillero en fiesta','Tu primer barco de este turno cuesta solo 1 carta: madera o lana.',0,1],
['','Fiebre del oro','Cuando una loseta de oro produzca, cada poblado toma 2 recursos y cada ciudad, 3.',0,1],
['','Rescate en altamar','Quien tenga más barcos en el tablero toma 1 recurso de su elección. Si hay empate, cada uno toma 1. Si nadie tiene barcos, no pasa nada.',1,1],
['','Mar de tormenta','Nadie puede mover barcos. Construirlos sí se puede.',0,1],
['','Patente de corso','Quien tenga un poblado o ciudad en una isla pequeña toma 1 recurso de su elección.',1,1]
].map(([b,v,d,ya,nav,m])=>({b,v,d,ya:!!ya,nav:!!nav,m}));

// [texto, puntos, caja (1: solo Navegantes), modo que necesita, familia]. A nadie le tocan dos de la misma familia.
const MISIONES=[
['Ten 3 ciudades en el tablero.',1,0,0,'ciudad'],
['Ten poblados o ciudades en 2 puertos distintos.',1,0,0,'puerto'],
['Toca con tus poblados y ciudades los 5 recursos.',1,0,0,'toca'],
['Ten un poblado y una ciudad tuyos tocando la misma loseta.',1,0,0,'junto'],
['Ten 2 caballeros jugados.',1,0,0,'caballero'],
['Ten 4 poblados al mismo tiempo. Las ciudades no cuentan.',1,0,0,'poblado'],
['Toca con tus poblados y ciudades un 6 y un 8.',1,0,0,'numero'],
['Ten en la mano 5 cartas del mismo recurso durante tu turno.',1,0,0,'mano'],
['Ten en la mano al menos 1 carta de cada recurso durante tu turno.',1,0,0,'mano'],
['Ten una ruta continua de 6 tramos.',1,0,0,'ruta'],
['Toca con tus poblados y ciudades un 2 y un 12.',2,0,0,'numero'],
['Ten 4 ciudades en el tablero.',2,0,0,'ciudad'],
['Ten 4 caballeros jugados.',2,0,0,'caballero'],
['Ten una ruta continua de 9 tramos.',2,0,0,'ruta'],
['Toca con tus poblados y ciudades 8 números distintos.',2,0,0,'numero'],
['Ten al mismo tiempo la ruta más larga y el ejército más grande.',2,0,0,'titulo'],
[['Encuentra al menos 1 de las reliquias perdidas.','Encuentra al menos 1 de los cofres enterrados.'],1,0,'tesoro','tesoro'],
[['Dale 3 golpes al dragón en toda la partida.','Dale 3 golpes al kraken en toda la partida.'],1,0,'bestia','bestia'],
['Ten 5 barcos en el tablero.',1,1,0,'barco'],
['Ten un poblado o ciudad en una isla pequeña.',1,1,0,'isla'],
['Une dos de tus poblados o ciudades solo con barcos.',1,1,0,'barco'],
['Ten un poblado o ciudad tocando una loseta de oro.',1,1,0,'oro'],
['Ten poblados o ciudades en 2 islas pequeñas distintas.',2,1,0,'isla']
].map(([t,p,nav,con,f])=>({t,p,nav:!!nav,con:con||null,f}));
// El texto de una misión, con las palabras de la caja que se juega.
const misionT=(i,nav)=>{const t=MISIONES[i].t;return Array.isArray(t)?t[nav?1:0]:t};

const DURA={rapida:{n:'Rápida',m:30,d:'Unos 30 minutos'},normal:{n:'Normal',m:45,d:'Unos 45 minutos'},clasica:{n:'Sin reloj',m:0,d:'Con las reglas de siempre'}};
const META={base:{rapida:8,normal:10,clasica:10},nav:{rapida:10,normal:12,clasica:12}};
