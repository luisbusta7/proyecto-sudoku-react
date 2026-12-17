# Sudoku.for(Alicia) · Proyecto React

Aplicación de Sudoku desarrollada con React, JavaScript y Sass. Permite jugar
tableros de tres dificultades, comprobar conflictos, pausar la partida y
resolver el Sudoku mediante un algoritmo de backtracking.

## Enlaces

- [Aplicación publicada](https://luisbusta7.github.io/proyecto-sudoku-react/)
- [Repositorio en GitHub](https://github.com/luisbusta7/proyecto-sudoku-react)

## Tecnologías

- React 19 y React DOM.
- Vite como servidor de desarrollo y herramienta de compilación.
- Vitest y Testing Library para los tests automatizados.
- Sass, organizado mediante parciales, para los estilos.
- `localStorage` para conservar la partida y las mejores marcas.
- JavaScript con módulos ES.

Para ejecutar el proyecto se necesita Node.js 20.19 o una versión compatible
con Vite 8.

## Funcionalidades

- Selección aleatoria de tableros de nivel fácil, medio y difícil.
- Tableros previamente comprobados y con una única solución, transformados en
  cada partida (dígitos, filas, columnas, bandas y trasposición) para no repetir
  tablero.
- Resolución mediante recursión y backtracking.
- Validación de filas, columnas y bloques 3×3.
- Detección y marcado de las casillas en conflicto.
- Ajuste opcional "Avisar de errores" (desactivado por defecto y guardado en
  `localStorage`): marca al momento los números que no coinciden con la
  solución y cuenta los errores. Una partida con errores no bate récord.
- Filtrado de caracteres distintos de los números del 1 al 9.
- Temporizador con pausa y mejores tiempos por dificultad. La partida se pausa
  sola al cambiar de pestaña o bloquear el móvil.
- Guardado automático y recuperación validada de la partida.
- Confirmación antes de perder el progreso (nuevo tablero, cambio de nivel,
  reiniciar o resolver) cuando hay valores o notas escritos.
- Navegación por el tablero con las flechas del teclado.
- Diseño adaptable a escritorio y dispositivos móviles.

## Estructura del proyecto

```text
src/
├── components/          Componentes visuales de la interfaz
│   ├── Actions.jsx
│   ├── Board.jsx
│   ├── ConfirmDialog.jsx  Confirmación de acciones que borran progreso
│   ├── Footer.jsx
│   ├── Header.jsx
│   └── Topbar.jsx
├── hooks/
│   └── useGameTimer.js  Ciclo de vida del temporizador
├── scss/                Estilos Sass por responsabilidad
├── utils/
│   ├── formatTime.js
│   ├── generator.js    Catálogo y selección de tableros
│   ├── solver.js       Algoritmo de backtracking
│   ├── storage.js      Persistencia y validación de datos
│   └── validator.js    Reglas del Sudoku
├── App.jsx              Estado y coordinación de la partida
└── main.jsx             Punto de entrada de React
```

`App.jsx` mantiene la partida como fuente principal de verdad y distribuye los
datos y acciones mediante props. El hook `useGameTimer` encapsula el intervalo
y su limpieza. La lógica que no depende de la interfaz se mantiene en los
módulos de `utils`.

## Puesta en marcha

1. Instalar las dependencias:

   ```bash
   npm install
   ```

2. Iniciar el servidor de desarrollo:

   ```bash
   npm run dev
   ```

3. Generar la versión de producción:

   ```bash
   npm run build
   ```

4. Ejecutar los tests automatizados (Vitest, jsdom y Testing Library):

   ```bash
   npm test
   ```

   Para repetirlos automáticamente mientras se modifica el código, usar
   `npm run test:watch`.

Vite mostrará en la terminal la URL local de la aplicación. Los comandos
`dev` y `build` compilan primero los estilos Sass en `styles/main.css`.

Para recompilar solamente los estilos mientras se modifican:

```bash
npm run styles:watch
```

## Decisiones de implementación

- Los tableros del catálogo nunca se modifican: cada partida se construye como
  un tablero nuevo a partir de una transformación que conserva las reglas, la
  solución única y la dificultad.
- El solver trabaja sobre una copia del tablero introducido por el jugador.
- Los datos recuperados de `localStorage` se validan antes de convertirse en
  estado de React. Los datos dañados o incompatibles se descartan.
- El intervalo del temporizador se detiene al pausar o completar la partida y
  se limpia al cambiar de estado o desmontar el componente.
