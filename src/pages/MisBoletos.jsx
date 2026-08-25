import { useEffect, useState } from "react";
import api from "../api/axios";

function MisBoletos() {
  const [boletos, setBoletos] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    api.get("/boletos/mis-boletos")
      .then((res) => setBoletos(res.data))
      .catch(() => setError("No se pudieron cargar tus boletos"));
  }, []);

  return (
    <div style={{ maxWidth: 700, margin: "40px auto", padding: 24 }}>
      <h2>Mis boletos</h2>
      {error && <p style={{ color: "red" }}>{error}</p>}
      {boletos.length === 0 && !error && <p>Todavía no has comprado ningún número.</p>}
      <table style={{ width: "100%", borderCollapse: "collapse", background: "white" }}>
        <thead>
          <tr style={{ textAlign: "left", borderBottom: "2px solid #ccc" }}>
            <th style={{ padding: 8 }}>Número</th>
            <th style={{ padding: 8 }}>Sorteo</th>
            <th style={{ padding: 8 }}>Estado</th>
          </tr>
        </thead>
        <tbody>
          {boletos.map((b) => (
            <tr key={b.id} style={{ borderBottom: "1px solid #eee" }}>
              <td style={{ padding: 8 }}><strong>{b.numero}</strong></td>
              <td style={{ padding: 8 }}>#{b.sorteoId}</td>
              <td style={{ padding: 8 }}>{b.estado}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default MisBoletos;