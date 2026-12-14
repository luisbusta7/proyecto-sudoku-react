/* Footer.jsx
 * Pie de página con la tecnología, la dedicatoria y la leyenda de colores.
 */

function Footer() {
  return (
    <footer>
      <p className="footer__technology">Generado con React, componentes, hooks y Sass.</p>
      <p className="footer__dedication">
        Hecho por Luis Bustamante y dedicado a mi mujer Alicia, amante de los Sudokus. 2026
      </p>
      <p className="legend">
        <span></span> Los números morados son editables. Atajos: 1-9, Supr, flechas, N (lápiz), H (pista), Ctrl+Z.
      </p>
    </footer>
  );
}

export default Footer;
