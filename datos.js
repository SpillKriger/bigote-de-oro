// OJO: aquí están las respuestas. Si vas a jugar, no sigas leyendo.
// Cada objeto: [nombre, [x,y,ancho,alto] en % de la escena, acertijo]. Se alternan zona A y zona B.
const NIVELES=[
{n:'La oficina del inspector',z:['La oficina','El archivo'],voz:2,mus:'mus1',clave:'LUPA',a:'caja',b:'lista',
 dice:'Primero lo primero: la lista de invitados. La guardé en la caja fuerte, y escondí la combinación tan bien… que ya no sé cuál es.',
 obj:'Junten los datos, abran la caja fuerte y recuperen la lista de invitados.',
 A:[['el globo terráqueo',[1,25,11,32],'Traigo el mundo entero encima y ni así me invitan a viajar. Dame una vuelta.'],
 ['el violín',[73,31,8,24],'Tengo cuerdas y no soy títere. Lloro bonito si me rascan la panza.'],
 ['el gramófono',[79.5,17.5,11,22],'Soy pura boca y no como nada. Si me dan cuerda, canto.'],
 ['el perro',[2,69,21,19],'El único empleado de esta oficina que duerme en horario de trabajo. Y ronca.'],
 ['la tetera roja',[42,43,8,9],'Soy chaparrita, de oreja y de pico. Cuando me enojo, silbo.'],
 ['el reloj cucú',[90,1,7,28],'Vivo en una casita y salgo cada hora a gritar mi nombre. Mis vecinos me odian.'],
 ['el cactus',[94.5,60,5.5,14.5],'Nadie me abraza dos veces.'],
 ['los paraguas',[92,33,5.5,32],'Vivimos amontonados en un bote. Solo nos sacan cuando el día se pone feo.']],
 B:[['la máquina de escribir',[55.5,49.5,10.5,13],'Tengo muchos dientes con letras y hago más ruido que ideas.'],
 ['el microscopio',[74,47,7,19],'Hago enormes las cosas chiquitas. Como tu tía cuando cuenta un chisme.'],
 ['el pato de hule',[7,70,5.5,8.5],'Soy amarillo, no hablo y aun así resuelvo más casos que el inspector.'],
 ['el teléfono',[15,44.5,5,14],'Sueno, te acercas y me hablas en la oreja. Qué confianzas.'],
 ['la pecera',[85,50.5,8.5,14.5],'Aquí vive el único testigo que siempre guarda silencio. O hace burbujas.'],
 ['el alce',[5,0,15.5,30],'Perdí el cuerpo, pero no la elegancia: sigo usando monóculo.'],
 ['el búho',[91.5,21,5.5,15.5],'Llevo la noche entera mirándote sin parpadear. No es personal.']],
 datos:['El 1.º número es par, como mis calcetines cuando encuentro los dos.','El 1.º número es menor que 5.','El 1.º no es ni 0 ni 2. Con esos dos no me hablo.',
 'El 2.º número es mayor que 6.','El 2.º no es 8. El 8 es un cero con cinturón y no me da confianza.','El 2.º es tres más que el 4.º.',
 'El 3.º es el más chiquito de los cinco. Pobre.','El 3.º número es impar.','El 3.º más el 5.º dan justo el 1.º.',
 'El 4.º número es par.','El 4.º número es mayor que 3.','El 4.º se puede leer de cabeza y sigue siendo un número.',
 'El 5.º número es impar.','El 5.º número es menor que 5.','Los cinco números son distintos. Ninguno quiso repetir vestido.'],
 fin:'¡La lista de los seis invitados! Y alguien la dejó oliendo a cera para bigotes.',prueba:'La lista huele a <b>cera para bigotes</b>.'},

{n:'La mansión de la gala',z:['El salón de baile','El invernadero'],voz:3,mus:'mus2',clave:'PAVO',a:'mesa',b:'velas',
 dice:'¡La escena del crimen! Seis invitados cenaron en esta mesa. Averigüen quién se sentó en cada silla. Y no toquen el pastel… el pedazo que falta, ya faltaba.',
 obj:'Descubran quién se sentó en cada silla y enciendan el candelabro.',
 A:[['la armadura',[5.5,9,8,38],'Voy vestido de metal hasta para dormir. Adentro no hay nadie. Creo.'],
 ['el arpa',[18.5,9,9,33],'Tengo más cuerdas que una lancha y me tocan con las dos manos.'],
 ['el pastel',[33.5,17.5,6.5,11.5],'Tengo tres pisos y ningún elevador. Todos quieren verme partido.'],
 ['el pavorreal',[62,23,15.5,20.5],'Vine a la fiesta con cola larga y nadie me pidió que la recogiera. Presumido, yo.'],
 ['el reloj de pie',[75.5,2,6,37],'Estoy de pie toda la noche, muevo la panza y siempre doy la hora aunque nadie la pida.'],
 ['el ponche',[8.5,56,12.5,16],'Soy una alberca chiquita con cucharón. Al final de la fiesta, todos me visitan.'],
 ['el patín',[87,69.5,6.5,12.5],'Soy un zapato con cuatro llantas. Mi pareja se fue rodando.'],
 ['el piano',[82,14,18,48],'Ochenta y ocho dientes, blancos y negros, y nunca he ido al dentista.']],
 B:[['la regadera',[7.5,52.5,12.5,14.5],'Soy roja, tengo trompa y les lloro encima a las flores para que crezcan.'],
 ['el gnomo',[28.5,58.5,6,21.5],'Bajito, barbón y con gorro de punta. Llevo años parado aquí y nadie me ofrece silla.'],
 ['la planta carnívora',[82.5,28.5,9.5,32],'Soy la única planta que contesta: “hoy no agua, gracias; mejor una mosca”.'],
 ['la guacamaya',[25,24.5,5,20],'Traigo traje azul con chaleco amarillo y repito todos los chismes.'],
 ['la carretilla',[74,59.5,26,24],'Una sola llanta, dos patas y dos brazos. Y solo camino si me empujan.'],
 ['el sombrero de paja',[13.5,8,6.5,22],'Soy de paja, uso moño azul y mi trabajo es tapar la cabeza de otro.'],
 ['la fuente',[43.5,19.5,25.5,48],'Me la paso escupiendo agua y todavía me echan monedas.']],
 datos:['El Coronel se sentó en una esquina, para vigilar las salidas. Y los postres.','Lady Pompilia y el Chef quedaron frente a frente.','Zafira no se sentó del lado de las ventanas.',
 'El Profesor quedó junto a Lady Pompilia y le quemó tantito el peinado.','Doña Cleta se sentó junto al Chef: de ahí alcanzaba más cucharas.','Doña Cleta y el Coronel quedaron en lados distintos de la mesa.',
 'El Coronel quedó frente a Zafira. Ella le leyó la mano; él pidió que se la regresara.','En la silla 5 se sentó un hombre.','Bajo la silla 1 había tornillos y olor a experimento.',
 'Lady Pompilia se sentó del lado de las ventanas. Mejor luz para su peinado.','En la silla 2 dejaron un arete.','El Chef y Zafira quedaron juntos. Ella le adivinó la sopa.',
 'El Profesor no quedó frente al Chef.','Doña Cleta no se sentó en la silla 6.','El Coronel no se sentó del lado del pasillo.'],
 fin:'Con las velas prendidas se ve clarito: un caminito de brillantina dorada que sale de la mesa.',prueba:'Hay <b>brillantina dorada</b> por todos lados.'},

{n:'El mercado del puerto',z:['El mercado','El muelle'],voz:4,mus:'mus1',clave:'QUESO',a:'testigo',b:'carritos',
 dice:'Alguien vio al ladrón salir corriendo, y ese testigo se esconde entre la gente del mercado. ¡Encuéntrenlo! Yo lo buscaría, pero llevo diez minutos interrogando a un buzón. ¡Y no suelta nada!',
 obj:'Encuentren al testigo entre 24 personas y háganle paso entre los carritos.',
 A:[['el queso',[2.5,44,13.5,11],'Soy amarillo, huelo fuerte y estoy lleno de hoyos. Los ratones me escriben poemas.'],
 ['el pescado',[30,22,8.5,21],'Me trajeron del agua a la báscula. Oigan, a nadie le gusta que lo pesen en público.'],
 ['la calabaza',[63,44.5,7.5,10],'Soy redonda, naranja, y una vez fui carroza. Ya casi nadie me cree.'],
 ['el acordeón',[62,58.5,10.5,14],'Respiro hondo, me estiran, me aplastan, y sale música de fiesta.'],
 ['la gallina',[34,59.5,6.5,14],'Ando suelta en el mercado y prefiero que nadie mencione el caldo.'],
 ['el poste de la barbería',[89.5,10,3.5,22],'Parezco dulce, pero no me chupen: anuncio cortes de pelo.'],
 ['el buzón',[81,40.5,7.5,34.5],'Soy rojo, gordito, trago cartas todo el día y no suelto ni un chisme.'],
 ['la bicicleta',[70.5,27,9.5,19],'Tengo una rueda de gigante y otra de ratón. Subirse es fácil. Bajarse es una anécdota.']],
 B:[['el ancla',[.5,35,22.5,54],'Mi trabajo es hundirme. Y me sale perfecto.'],
 ['el faro',[67,5.5,4,21],'Alto, flaco, de rayas, y me paso la noche guiñando a los barcos.'],
 ['el bote verde',[59,50.5,20.5,17],'Floto, soy verde y nadie trajo los remos.'],
 ['el cangrejo',[79.5,68,8.5,7],'Camino de lado, aplaudo con pinzas y no le doy la mano a nadie.'],
 ['la gaviota',[50.5,36,6,11],'Estoy en un poste esperando tus papas. No tienes papas. Te juzgo.'],
 ['el telescopio',[33.5,35.5,9,26],'Tres patas y un solo ojo larguísimo. Lo mío es ver lejos y opinar.'],
 ['el salvavidas',[89,52,10,22],'Parezco dona gigante, pero soy el único que te saca del agua.']],
 datos:['No traía sombrero de copa.','No traía gorra de marinero.','Algo traía en la cabeza.','Traía lentes.','No tenía bigote. Lo revisaron dos veces.',
 'Traía bufanda.','Su bufanda no era roja.','Su bufanda no era azul.','No tenía el pelo blanco.','No tenía el pelo negro.',
 'No era güero ni güera.','Traía un animalito en el hombro.','Su animalito no era un perico.','Tenía pecas.','No sonreía: venía de pagar la renta.'],
 fin:'El testigo dice: “Era alto, con abrigo de cuadros. Chocó con un buzón… y le pidió disculpas”.',prueba:'El ladrón trae <b>abrigo de cuadros</b> y le pide disculpas a los buzones.'},

{n:'El gran teatro',z:['El escenario','Los camerinos'],voz:5,mus:'mus2',clave:'TELÓN',a:'melodia',b:'reflector',
 dice:'El testigo habló del teatro. Dice que anoche sonaron las campanas, y que esa melodía abre la bóveda. Yo la escuché, pero tengo oído de artillero.',
 obj:'Descubran la melodía de las campanas y lleven la luz hasta la bóveda.',
 A:[['el tambor',[6,38.5,14.5,21],'Soy redondo, vivo de los golpes y aun así marco el paso.'],
 ['el trono',[35,16,11,29],'Mucho oro, dos leones y cero reyes. Siéntense, que está libre.'],
 ['la luna',[23.5,6,8.5,17.5],'Cuelgo de una cuerda, soy de cartón y siempre ando en cuarto.'],
 ['el trombón',[71.5,51,14,7.5],'Soy dorado y tengo una vara que se estira. El de enfrente siempre se agacha.'],
 ['el cofre del tesoro',[54,38.5,13,19],'Tengo tapa, cerradura y complejo de pirata. Todo lo que brilla es de utilería.'],
 ['el dragón',[74.5,27,11.5,17],'Soy verde, tengo cuernos y muchos dientes. Pero termino la función y me quitan la cabeza.'],
 ['el reflector',[87,29.5,8,40],'Tres patas y un foco. Si te apunto, te toca cantar.'],
 ['las rosas',[66,58.5,13.5,12],'Nos avientan al final si cantas bien. Si cantas mal, avientan jitomates.']],
 B:[['el espejo',[2,7,14.5,42],'Tengo focos alrededor y siempre te doy la razón… al revés.'],
 ['la peluca azul',[20.5,11,9,30],'Soy un peinado enorme sin nadie abajo. Azul, para pasar desapercibida.'],
 ['el sombrero de copa',[34,45.5,7.5,8.5],'Soy alto, negro y elegante. A veces, de mí sale un conejo.'],
 ['la máquina de coser',[80.5,35,12,16],'Tengo una aguja y pedal, pero no pongo inyecciones: hago vestidos.'],
 ['el cocodrilo',[61.5,39,7.5,13],'Mucho diente y poca mordida: si no me meten la mano, ni hablo.'],
 ['las zapatillas',[91,3,6.5,30],'Somos dos, somos rosas y andamos de puntitas.'],
 ['la plancha',[83,58.5,12,18],'Peso mucho, me caliento rápido y no soporto las arrugas.']],
 datos:['La melodía tiene 8 campanadas.','La campana 1 se quedó calladita.','La primera campanada y la segunda son la misma campana.','La cuarta y la quinta son la misma campana.','La melodía empieza en la campana de en medio.',
 'La melodía termina en la campana 2.','La campana 5 sonó dos veces, seguiditas.','La séptima campanada es igual a la primera.','La tercera y la sexta son la misma campana.','Nunca se brincaron campanas: o repetían, o pasaban a la vecina.',
 'La campana 3 sonó tres veces.','La campana 2 sonó una sola vez.','Después de la quinta campanada, todo va de bajada.','La campana 4 sonó dos veces.','La tercera campanada es más aguda que la segunda.'],
 fin:'La bóveda está vacía. Solo hay un bigote café, usado, con dos letras bordadas: C. S.',prueba:'Alguien olvidó un <b>bigote café</b> con las letras <b>C. S.</b>'},

{n:'El tren de los sospechosos',z:['La estación','El vagón comedor'],voz:6,mus:'mus1',clave:'TREN',a:'coartadas',b:'acusado',
 dice:'¡Todos los sospechosos van en este tren! Revisen sus coartadas, una por una. Cuando solo quede uno… ¡ese será el culpable! Así de fácil. Nunca ha sido así de fácil.',
 obj:'Revisen dónde estaba cada sospechoso y acusen a quien se llevó el bigote.',
 A:[['la locomotora',[11,24,19,23],'Echo humo, peso toneladas y jamás me salgo del camino.'],
 ['el reloj de la estación',[39.5,2,9.5,24],'Todos me voltean a ver con angustia. No soy yo: es que van tarde.'],
 ['las maletas',[69.5,34.5,10.5,33],'Somos una torre de cosas que nadie va a usar en el viaje.'],
 ['la campana',[84.5,5,8,24],'Tengo cuerda y badajo. Si me jalan, el tren se va y alguien corre.'],
 ['los pretzels',[.5,42,20,38],'Somos pan con nudo. Nadie sabe quién nos amarró, pero sabemos rico.'],
 ['la escoba',[83.5,42,9.5,51],'Bailo todo el día pegada al piso y las brujas me piden aventón.'],
 ['la paloma',[28.5,60,7,14],'Soy la pasajera más elegante: bombín, plumas y cero boleto.'],
 ['el farol rojo',[61.5,54,6,25.5],'Soy rojo, brillo, y cuando me ven, hasta los trenes se frenan.']],
 B:[['la charola con tapa',[14,60,15.5,17],'Soy un sombrero de plata para la comida. Destápenme con redoble.'],
 ['el samovar',[20,19.5,7.5,21],'Soy una tetera que se creyó trofeo. Doy té por una llavecita.'],
 ['el ajedrez',[34.5,37,10,7],'Tengo dos reyes que llevan siglos peleados y ninguno se ha despeinado.'],
 ['el gorro rojo',[85.5,46.5,7.5,9],'Soy rojo, chato y con borlita. Parezco maceta de cabeza.'],
 ['la piña',[68,15.5,4,11.5],'Tengo corona y no soy reina. Por fuera pico, por dentro soy dulce.'],
 ['el ukelele',[76.5,63,12.5,26.5],'Soy una guitarra que se encogió en la lavadora.'],
 ['el girasol',[91,27,7.5,14.5],'Soy amarillo, alto y fan número uno del sol.']],
 datos:['El que estaba en la bañera salió mojando sus medallas.','A quien se atoró en el montaplatos lo sacaron entre tres. Era una mujer.','Zafira no salió al jardín: “vi venir la lluvia”.',
 'Lady Pompilia no cabe en el montaplatos: el peinado no pasa.','El que roncaba en la biblioteca era un hombre.','Doña Cleta no ronca. Lo juró sobre sus cucharas.',
 'El Chef no se acerca a las bañeras: le recuerdan a la sopa.','El que cantó ópera en el balcón terminó gritando “¡le falta sal!”.','Quien correteó al pavorreal traía aretes.',
 'Doña Cleta no corre. Desde hace cuarenta años.','El Profesor tiene prohibido cantar en seis países.','El Coronel no se acerca al pavorreal: le debe una disculpa.',
 'Debajo de la mesa, contando cucharas, había una mujer.','Lady Pompilia no se mete debajo de ninguna mesa.','Doña Cleta no se sube al montaplatos: le da claustrofobia.'],
 fin:'',prueba:''}];

const GENTE=[['pompilia','Lady Pompilia','Viuda, millonaria y con un peinado de tres pisos.'],['chef','Chef Gaspacho','Cocina riquísimo. Prueba de más.'],['coronel','Coronel Bombardo','Ganó cien batallas. Todas contadas por él.'],['zafira','Madame Zafira','Ve el futuro. Los precios, no.'],['profe','Profesor Matraz','Inventor. Lo que inventa, explota.'],['cleta','Doña Cleta','Tierna, chiquita, y le faltan cucharas a media ciudad.']];
const LUGARES=['En la bañera','Atorado en el montaplatos','Roncando en la biblioteca','Cantando ópera en el balcón','Correteando al pavorreal','Contando cucharas bajo la mesa'];
const COMBO=[4,9,1,6,3];
const SILLAS=[4,0,2,5,1,3];      // silla 1..6 -> persona
const COARTADA=[2,3,4,1,0,5];    // lugar -> persona
const HIMNO=[2,2,3,4,4,3,2,1];   // campanas 0..4

const FRASES={intro:'¡Ajá! ¡Los estaba esperando! O estaba esperando el pan… no veo muy bien. Soy el inspector Casimiro Sospecho, el segundo mejor detective del mundo. Anoche, en plena gala, desapareció el Bigote de Oro. ¡Una joya única! Y se la llevaron justo… debajo de mis narices. ¡Agentes, a investigar!',
 giro:'¿Todos inocentes? ¡Imposible! Entonces el ladrón es alguien que estuvo en todos lados. Alguien que hemos tenido enfrente todo el tiempo. Alguien lleno de brillantina. ¡Ay, qué comezón traigo en el labio!',
 final:'¿Yo? ¡Pero si este es mi bigo…! ¡Este no es mi bigote! ¡Me lo puse a oscuras y sin lentes! ¡Acabo de resolver un robo que yo mismo cometí! Soy un genio. Y un menso. ¡Caso cerrado, agentes! ¡Mejor equipo no he visto! Bueno… casi no veo.',
 bien:['¡Elemental! O secundaria, ya ni sé.','¡Eso mismo iba a decir yo!'],mal:['Mmm… no. Pero qué seguridad para equivocarse.','Esa pista huele raro. Ah, no. Es mi abrigo.'],
 objecion:'¿Yo? ¡Objeción! ¡Protesto! ¡Eso no prueba nada! …¿O sí?'};
const NADA=['Ahí no hay nada. Pero qué bien tocas.','Eso es puro escenario.','El inspector también buscó ahí. Tres veces.','Nada por aquí. Ni polvo. Bueno, polvo sí.','Mmm, no. Lean otra vez el acertijo.','Casi. O no. La verdad, no.'];
const PAPEL=['Escondido en {x} había un dato:','Detrás de {x} encontraste esto:','{X} guardaba un secreto:','Pegado con chicle en {x} venía esto:','{X} ya no aguantaba el chisme:'];
const TITULOS=['Lupa de Oro al ojo más veloz','Mejor cara de “yo ya sabía”','Medalla a la sospecha sin pruebas','Gran Señalador de Cosas Obvias','Maestría en tocar todo','Premio al susurro más escuchado','Rey o reina del “espérenme tantito”','Olfato fino, puntería regular','Detective con más estilo','Honor al que leyó las instrucciones','Copa al comentario innecesario','Doctorado en datos','Memoria de elefante (o de pecera)','Trofeo al que sí ayudó','Corona al “¿y si apretamos esto?”'];

const PISTAS={
caja:['Empiecen por el 1.º: par, menor que 5, y sin 0 ni 2. Solo queda uno.','El 4.º se lee de cabeza: puede ser 6 u 8. Pero el 2.º es tres más y no pasa de 9.','La combinación es 4, 9, 1, 6, 3.'],
lista:['Fíjense en el color del fondo: cada persona tiene el suyo.','Arriba van los fondos turquesa, amarillo y verde. Abajo: morado, naranja y rosa.','Armen primero las esquinas. Toquen una pieza y luego el lugar al que va.'],
mesa:['La silla 1 olía a experimento. Con eso ya tienen al primero, y también a su vecina.','Quien está frente a la silla 2 es el Chef. A sus lados van Doña Cleta y Zafira.','Sillas 1, 2 y 3: Profesor, Lady Pompilia, Coronel. Sillas 4, 5 y 6: Doña Cleta, Chef, Zafira.'],
velas:['Cada vela cambia también a sus vecinas de arriba, abajo y los lados. Tocar dos veces la misma no hace nada.','El orden no importa. Lo que importa es cuáles tocan: bastan cuatro.','@velas'],
testigo:['Vayan de dato en dato: cada uno descarta a alguien.','Busquen boina, lentes y bufanda verde.','Es de pelo rojo, boina, lentes, bufanda verde, gato y pecas. @testigo'],
carritos:['La que quiere salir es la carreta dorada, por la derecha. Muevan primero lo que tiene enfrente.','Los que estorban necesitan espacio: para subir uno, hay que correr los de la fila de arriba.','@carritos'],
melodia:['Empieza en la 3 y se repite. De ahí sube de una en una.','Los tres primeros son 3, 3, 4. Si la tararean, seguro la conocen.','Toquen 3, 3, 4, 5, 5, 4, 3, 2. Es el “Himno a la alegría”.'],
reflector:['Sigan la luz con el dedo desde el foco: en cada espejo dobla. Cada espejo que toquen cambia el rumbo.','La luz tiene que pasar por las tres máscaras antes de llegar a la bóveda.','@reflector'],
coartadas:['Las medallas son del Coronel. Lo de la sal, del Chef.','Doña Cleta no ronca, no corre y no se sube al montaplatos. ¿Dónde pudo estar?','Bañera: Coronel. Montaplatos: Zafira. Biblioteca: Profesor. Balcón: Chef. Pavorreal: Lady Pompilia. Cucharas: Doña Cleta.'],
acusado:['Abrigo de cuadros, cera para bigotes, un bigote café olvidado con las letras C. S.…','No es ninguno de los seis. ¿Quién más ha estado en todos los niveles?','Toquen al inspector Casimiro Sospecho.'],
objecion:['Toquen el botón todos a la vez.','Mientras más manos, más rápido.','No hay truco: ¡sigan tocando!']};

/* ---------- reparto: cuántos objetos busca cada quien y qué dice cada uno ---------- */
const porCabeza=n=>n==1?6:n==2?4:n<=5?3:n<=7?2:1;
const totalObj=n=>Math.min(15,n*porCabeza(n));
const deQuien=(j,n)=>n%2?j%n:(j+(j/n|0))%n;
const zonaDe=j=>j%2,objeto=(s,j)=>NIVELES[s][j%2?'B':'A'][j>>1];
const susDatos=(j,n)=>NIVELES[0].datos.map((_,i)=>i).filter(i=>i%totalObj(n)==j);
const suyos=(d,n)=>Array.from({length:totalObj(n)},(_,j)=>j).filter(j=>deQuien(j,n)==d);
const codigo=(s,j)=>113+((s*15+j)*37%75)*11;
const deCodigo=(s,c)=>{for(let j=0;j<15;j++)if(codigo(s,j)==c)return j;return -1};
