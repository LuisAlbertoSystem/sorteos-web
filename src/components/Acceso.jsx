import Armadillo from "./Armadillo";

/** Marco de las pantallas de acceso: a la izquierda la tómbola con el armadillo; a la derecha, el formulario. */
function Acceso({ titulo, texto, children }) {
  return (
    <main className="acceso">
      <aside className="acceso-lado" aria-hidden="true">
        <div className="tombola-escena">
          <div className="tombola" />
          <div className="tombola-centro"><Armadillo size={110} /></div>
        </div>
        <h2>{titulo}</h2>
        <p style={{ maxWidth: 400, fontSize: 16 }}>{texto}</p>
      </aside>
      <div className="acceso-form">
        <div className="entrar"><div className="panel">{children}</div></div>
      </div>
    </main>
  );
}

export default Acceso;
