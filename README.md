# Proyecto de JavaScript: Sudoku Solver

Aplicación de Sudoku desarrollada con funciones, módulos ES y Sass.

## Enlaces

- [Aplicación publicada](https://luisbusta7.github.io/proyecto-js-sudoku/)
- [Repositorio en GitHub](https://github.com/luisbusta7/proyecto-js-sudoku)

## Tecnologías y herramientas

El proyecto está desarrollado con JavaScript puro, módulos ES y Sass. Vite se
utiliza únicamente como servidor de desarrollo y herramienta de compilación;
la aplicación no utiliza ningún framework de JavaScript.

Para ejecutar el proyecto es necesario tener instalada una versión de
Node.js 20.19 o superior.

## Funciones incluidas

- Selección aleatoria de tableros comprobados con niveles fácil, medio y difícil.
- Resolución mediante backtracking.
- Validación de filas, columnas y cuadrantes 3x3.
- Filtro de caracteres inválidos.
- Interfaz 9x9 adaptable a móvil.
- Guardado automático de la partida con `localStorage`.
- Temporizador y mejores tiempos por nivel.

## Estructura didáctica

- `index.html`: estructura de la interfaz.
- `src/scss/main.scss`: punto de entrada de los módulos Sass.
- `src/scss/abstracts/`: variables de diseño.
- `src/scss/base/`: estilos globales y tipografía.
- `src/scss/components/`: botones, mensajes y tablero.
- `src/scss/layout/`: cabecera, tarjeta de juego y pie.
- `src/scss/pages/`: composición específica de la página principal.
- `styles/main.css`: estilos compilados que carga el navegador.
- `src/js/main.js`: estado de la partida y coordinación de la interfaz.
- `src/js/board.js`: creación y actualización de las casillas.
- `src/js/generator.js`: selección aleatoria de tableros por dificultad.
- `src/js/validator.js`: reglas y validaciones del Sudoku.
- `src/js/solver.js`: resolución mediante backtracking.
- `src/js/storage.js`: persistencia con `localStorage`.
- `src/js/timer.js`: control y formato del tiempo.

## Puesta en marcha

1. Instalar dependencias: `npm install`.
2. Iniciar el proyecto: `npm run dev`.

Vite mostrará en la terminal la dirección local desde la que se puede abrir la
aplicación en el navegador.

Al iniciar o compilar el proyecto, Sass genera el CSS automáticamente. Para
recompilarlo mientras se editan los estilos se usa `npm run styles:watch`; para
generar la versión de producción, `npm run build`.

## Organización JavaScript

Cada módulo contiene funciones relacionadas con una única responsabilidad. El
archivo `main.js` importa esas funciones, mantiene el estado de la partida y
responde a las acciones del usuario.
