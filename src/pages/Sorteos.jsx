import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import api from "../api/axios";
import SorteoCard from "../components/SorteoCard";
import { Reveal } from "../components/ui";

function Sorteos() {
  const [sorteos, setSorteos] = useState([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [filtro, setFiltro] = useState("ACTIVO");
  const [busqueda, setBusqueda] = useState("");

  useEffect(() => {
    api.get("/sorteos")
      .then((r) => setSorteos(r.data))
      .catch(() => setError("No pudimos cargar los sorteos. Intenta de nuevo."))
      .finally(() => setCargando(false));
  }, []);

  const visibles = useMemo(
    () =>
      sorteos
        .filter((s) => s.estado === filtro)
        .filter((s) => s.titulo.toLowerCase().includes(busqueda.trim().toLowerCase())),
    [sorteos, filtro, busqueda]
  );

  const tabs = [
    { key: "ACTIVO", label: "Activos" },
    { key: "FINALIZADO", label: "Finalizados" },
  ];

  return (
    <div className="section" style={{ paddingTop: 40 }}>
      <Reveal className="section-head">
        <div>
          <div className="eyebrow">Participa</div>
          <h2>Sorteos</h2>
        </div>
        <div style={{ display: "flex", gap: 12, flexWrap: "wrap", alignItems: "center" }}>
          <div className="card" style={{ display: "flex", alignItems: "center", gap: 8, padding: "6px 14px", borderRadius: 999 }}>
            <Search size={16} color="#7f7ca8" />
            <input
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              placeholder="Buscar sorteo…"
              style={{ background: "none", border: "none", outline: "none", color: "inherit", font: "inherit", width: 180 }}
            />
          </div>
          <div className="card" style={{ display: "flex", gap: 4, padding: 4, borderRadius: 999 }}>
            {tabs.map((t) => (
              <button
                key={t.key}
                onClick={() => setFiltro(t.key)}
                className={`btn btn-sm ${filtro === t.key ? "btn-primary" : ""}`}
                style={filtro === t.key ? {} : { border: "none", background: "none" }}
              >
                {t.label}
              </button>
            ))}
          </div>
        </div>
      </Reveal>

      {error && <div className="msg msg-error">{error}</div>}

      {cargando ? (
        <div className="grid-cards">
          {[0, 1, 2].map((i) => (
            <div key={i} className="card" style={{ height: 300, opacity: 0.5, animation: "pulse-glow 2s infinite" }} />
          ))}
        </div>
      ) : visibles.length === 0 ? (
        <div className="card empty">No hay sorteos en esta lista todavía.</div>
      ) : (
        <div className="grid-cards">
          {visibles.map((s, i) => (
            <Reveal key={s.id} delay={Math.min(i, 6) * 70}>
              <SorteoCard sorteo={s} />
            </Reveal>
          ))}
        </div>
      )}
    </div>
  );
}

export default Sorteos;
