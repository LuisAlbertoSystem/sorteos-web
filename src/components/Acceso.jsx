import { MiniCumulo } from "./Cumulo";

/** Marco de las pantallas de acceso: a la izquierda, un cúmulo que respira; a la derecha, el formulario. */
function Acceso({ titulo, texto, children }) {
  return (
    <main className="acceso">
      <aside className="acceso-lado" aria-hidden="true">
        <MiniCumulo semilla={42} total={900} vendidos={300} reservados={60} puntos={900} />
        <span className="etq">Lecherazos</span>
        <h2 style={{ fontSize: 34, maxWidth: 420 }}>{titulo}</h2>
        <p style={{ maxWidth: 380 }}>{texto}</p>
      </aside>
      <div className="acceso-form">
        <div className="entrar">{children}</div>
      </div>
    </main>
  );
}

export default Acceso;
