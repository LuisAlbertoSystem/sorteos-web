import Armadillo from "./Armadillo";

/** Marca de Lecherazos: el armadillo de la suerte, en su cajita de vidrio. */
function Marca({ tam = 30, caja = true }) {
  if (!caja) return <Armadillo size={tam} />;
  return (
    <span className="marca-icono" style={{ width: tam + 14, height: tam + 14 }}>
      <Armadillo size={tam} />
    </span>
  );
}

export default Marca;
