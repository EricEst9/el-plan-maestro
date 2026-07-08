# El Plan Maestro - Duelo de Mazmorras

Un juego de mesa táctico y competitivo para 2 jugadores de ritmo rápido, diseñado como una aplicación web interactiva (Single Page Application) autocontenida para pruebas, balance y jugabilidad. 

Los jugadores asumen el rol de Líderes de Gremio rivales. Cada uno debe diseñar una mazmorra llena de peligros para su oponente y, a la vez, superar el calabozo diseñado por su rival en el menor número de turnos posible.

---

## 🎮 Mecánicas de Juego

El juego se desarrolla en tres fases principales:

### 1. Fase 1: Creación del Calabozo (Draft Solitario)
Cada jugador, de forma consecutiva, juega una campaña rápida en solitario de 5 rondas de eventos:
* Comienzas con **5 Puntos de Infamia (💀)**.
* Cada ronda presenta un evento narrativo con dos opciones de coste o beneficio.
* Draft de **Esbirros** (Duende, Orco, Espectro o Troll) y **Trampas** (Foso de Lava, Ballestas o Runas del Caos).
* **¡Variabilidad Total!** Los 5 eventos se eligen y barajan al azar de un pool de 12 eventos únicos en cada partida.

### 2. Fase 1.5: Distribución de la Mazmorra
Los jugadores arrastran y asignan estratégicamente los monstruos y trampas de su inventario a las **3 salas** de su calabozo.
* *Nota:* Tu mazmorra será la que intente asaltar tu oponente. ¡Distribúyela para causarle el mayor retraso y daño posible!

### 3. Fase 2: Incursión Cruzada (La Arena de Combate)
¡Los jugadores se intercambian las mazmorras! El combate se resuelve de forma simultánea y alternada por turnos choque a choque:
* **El Gremio A** ataca la *Mazmorra B* y el **Gremio B** ataca la *Mazmorra A*.
* Los monstruos son controlados por una **IA temática** según su personalidad (por ejemplo, el Orco prefiere ataques de fuerza bruta (Rojo), mientras que el Duende prefiere tácticas ágiles (Verde)).
* Los jugadores eligen en secreto su carta de acción:
  * ⚔️ **Asalto (Rojo)** vence a 🔮 Canalizar (Azul)
  * 🔮 **Canalizar (Azul)** vence a 🛡️ Táctica (Verde)
  * 🛡️ **Táctica (Verde)** vence a ⚔️ Asalto (Rojo)

---

## 💥 Habilidades de Clases y Sinergias (PPT con Condición)
El juego se decide por las condiciones que se activan según el color jugado y el resultado del choque:

* 🪓 **Bárbaro (Guerrero):** Si juega **Rojo** y gana, inflige **+2 de daño** (daño masivo).
* 🔮 **Mago Rúnico (Mago):** Si juega **Azul** y empata, hace **1 de daño** de rebote y carga su runa para el siguiente ataque (+1 de daño).
* 🗡️ **Sombra Silenciosa (Pícaro):** Si juega **Verde** y pierde contra magia (Azul), desvía el golpe y solo recibe **1 de daño**.
* ☀️ **Clérigo del Alba (Clérigo):** Si gana jugando **Rojo o Azul**, sana **2 HP** a su aliado más herido.
* 🧪 **Alquimista Errante (Alquimista):** Si pierde cualquier choque, arroja ácido causando **2 de daño** automático al enemigo.

---

## 🏆 Criterios de Victoria (Eficiencia Táctica)
La partida finaliza cuando ambos jugadores terminan su incursión (ya sea superando las 3 salas o cayendo derrotados). El ganador se calcula siguiendo esta jerarquía:
1. **Supervivencia:** El que complete más salas de la mazmorra enemiga.
2. **Eficiencia por Rondas (Menos es Mejor):** Si empatan en salas, **gana el que haya completado el calabozo en menos turnos de choque totales**.
3. **Salud Restante:** Desempate por mayor cantidad de HP restante del equipo.

---

## 🚀 Cómo Ejecutar el Prototipo

El proyecto está diseñado con tecnologías web estándar sin dependencias externas (sin frameworks), por lo que se ejecuta al instante.

### Opción A: Abrir Directamente (Sin Servidor)
Simplemente haz doble clic en el archivo **`index.html`** para abrirlo en cualquier navegador moderno.

### Opción B: Ejecutar Servidor Web Local (Recomendado)
Si tienes Python instalado, ejecuta en la terminal desde el directorio del proyecto:
```bash
python3 -m http.server 8000
```
Luego navega en tu explorador a: **[http://localhost:8000](http://localhost:8000)**.

---

## 📂 Estructura de Archivos
* `index.html`: Estructura semántica de pantallas, interfaces y modal del manual de reglas.
* `style.css`: Estilo estético premium (Glassmorphism oscuro, auras de gremio de color y transiciones adaptativas).
* `app.js`: Motor lógico, estado de juego alternado, barajado de eventos y cálculo del ganador.
