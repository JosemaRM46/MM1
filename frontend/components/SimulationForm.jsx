// components/SimulationForm.jsx
"use client";
import { useState } from "react";

export default function SimulationForm() {
  const [form, setForm] = useState({
    nombre: "Personalizado",
    lambda: "3",
    mu: "4",
    cs: "30",
    cq: "100",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const API = process.env.NEXT_PUBLIC_API_URL;

  function onChange(e) {
    setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));
  }

  async function onSubmit(e) {
    e.preventDefault();
    setError(null);
    const lambda = Number(form.lambda);
    const mu = Number(form.mu);
    if (!(mu > lambda)) {
      setError("mu debe ser mayor que lambda (sistema estable).");
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(`${API}/api/simulations`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nombre: form.nombre,
          lambda,
          mu,
          cs: Number(form.cs),
          cq: Number(form.cq),
        }),
      });

      const json = await res.json();
      if (!res.ok) {
        throw new Error(json.error || "Error al crear simulación");
      }

      // recarga la página para actualizar el historial (evita router)
      // esto es simple y evita gestionar caché; si quieres una alternativa, usar SWR/React Query
      window.location.reload();
    } catch (err) {
      setError(err.message || "Error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="bg-white p-6 rounded shadow">
      <h2 className="text-lg font-semibold mb-4">Nueva simulación</h2>
  
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
  
        {/* Nombre */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Nombre del escenario</label>
          <input
            name="nombre"
            value={form.nombre}
            onChange={onChange}
            className="p-2 border rounded"
            placeholder="A, B o personalizado"
          />
        </div>
  
        {/* Lambda */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">λ (tasa de llegada)</label>
          <input
            name="lambda"
            value={form.lambda}
            onChange={onChange}
            type="number"
            step="0.01"
            className="p-2 border rounded"
            placeholder="Ej. 3"
          />
        </div>
  
        {/* Mu */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">μ (tasa de servicio)</label>
          <input
            name="mu"
            value={form.mu}
            onChange={onChange}
            type="number"
            step="0.01"
            className="p-2 border rounded"
            placeholder="Ej. 4"
          />
        </div>
  
        {/* Cs */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Costo del servidor (Cs)</label>
          <input
            name="cs"
            value={form.cs}
            onChange={onChange}
            type="number"
            step="0.01"
            className="p-2 border rounded"
            placeholder="Ej. 30"
          />
        </div>
  
        {/* Cq */}
        <div className="flex flex-col">
          <label className="text-sm font-medium mb-1">Costo de espera (Cq)</label>
          <input
            name="cq"
            value={form.cq}
            onChange={onChange}
            type="number"
            step="0.01"
            className="p-2 border rounded"
            placeholder="Ej. 100"
          />
        </div>
      </div>
  
      {/* Botones */}
      <div className="flex flex-wrap gap-3 mt-4 items-center">
        <button
          type="submit"
          disabled={loading}
          className="px-4 py-2 bg-green-600 text-white rounded disabled:opacity-50"
        >
          {loading ? "Simulando..." : "Simular"}
        </button>
  
        <button
          type="button"
          onClick={() =>
            setForm({ nombre: "A", lambda: "3", mu: "4", cs: "30", cq: "100" })
          }
          className="px-3 py-2 border rounded"
        >
          Escenario A
        </button>
  
        <button
          type="button"
          onClick={() =>
            setForm({ nombre: "B", lambda: "3", mu: "5", cs: "40", cq: "100" })
          }
          className="px-3 py-2 border rounded"
        >
          Escenario B
        </button>
      </div>
  
      {error && <p className="text-red-600 mt-3">{error}</p>}
    </form>
  );  
}

