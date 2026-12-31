# Los juegos de SpillKriger

Doce juegos galácticos para jugar en grupo desde el celular, con o sin tele. Son originales; el estilo se inspira en los concursos de estrategia de la televisión.

- **Toda la familia:** Punto Medio, Mina Estelar, Aduana, Apagón, Aterrizaje, Eco, Panal Estelar, Fauna Estelar.
- **Jóvenes:** Apagón, Mina Estelar, Aduana, Hiperreflejos, Eco, Panal Estelar, Cepa Cero.
- **Adultos:** Aduana, Punto Medio, Mina Estelar, La Bóveda, Cepa Cero, Uno o Veinte, Fauna Estelar, Panal Estelar.

El aparato que abre la sala guarda la partida y le manda a cada celular solo lo que esa persona puede ver, cifrado con el código de la sala.

Los juegos suman a un marcador general: 10, 7, 5 y 3 puntos por lugar, y 1 a los demás. Quien modera (también desde su celular, y puede jugar) ajusta puntos, los oculta, prepara el siguiente juego, guarda un premio secreto y revela al ganador.

| Archivo | Qué hace |
| --- | --- |
| `base.js` | Piezas comunes, eliminación y puestos |
| `cepa.js` … `boveda.js`, `medio.js`, `mina.js`, `aduana.js`, `apagon.js` | Las reglas de cada juego, sin pantalla |
| `vistas.js` | Reglamento y pantallas de cada juego |
| `tutorial.js` | Los videos de cómo se juega (escenas, tiempos y subtítulos) |
| `app.js` | Entrada, salas, alarma y repaso de cada partida |
| `red.js`, `sonido.js`, `arte.js` | Conexión, audio y dibujos |

Pruebas de reglas: `node pruebas/reglas.js`
