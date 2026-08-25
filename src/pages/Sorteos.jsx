import { useEffect, useState } from "react";
import api from "../api/axios";

function Sorteos() {
  const [sorteos, setSorteos] = useState([]);
  const [error, setError] = useState("");
  const [mensajeCompra, setMensajeCompra] = useState("");

  const cargarSorteos = () => {
    api.get("/sorteos").then((res) => setSorteos(res.data)).catch(() => setError("No se pudieron cargar los sorteos"));
  };

  useEffect(() => { cargarSorteos(); }, []);

  const handleComprar = async (sorteoId) => {
    setMensajeCompra("");
    try {
      const response = await api.post(`/boletos/comprar/${sorteoId}`);
      setMensajeCompra(response.data.mensaje);
      cargarSorteos();
    } catch (err) {
      setMensajeCompra(err.response?.data?.mensaje || "No se pudo completar la compra");
    }
  };

  return (
    <div>
      <div className="lux-hero">
        <div className="lux-eyebrow">Edición actual</div>
        <h1>Sorteos activos</h1>
      </div>

      <div className="lux-public-body">
        {error && <p className="lux-mensaje">{error}</p>}
        {mensajeCompra && <p className="lux-mensaje">{mensajeCompra}</p>}

        <div className="lux-grid">
          {sorteos.map((s) => (
            <div key={s.id} className="lux-card">
              <div
                className="lux-card__media"
                style={s.imagenUrl ? { backgroundImage: `url(http://localhost:8080${s.imagenUrl})` } : {}}
              />
              <h3 className="lux-card__title">{s.titulo}</h3>
              <p className="lux-card__desc">{s.descripcion}</p>
              <div className="lux-card__meta">
                <span className="lux-card__price">
                  {s.totalNumeros} números · <strong>S/ {s.precioPorNumero}</strong>
                </span>
                {s.estado === "FINALIZADO" && s.ganadorNombre ? (
                  <span className="lux-card__winner">Ganador: {s.ganadorNombre}</span>
                ) : s.estado === "ACTIVO" ? (
                  <button onClick={() => handleComprar(s.id)} className="lux-btn-outline" style={{ width: "auto", padding: "10px 18px" }}>
                    Comprar
                  </button>
                ) : null}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Sorteos;