// components/ResultsTable.jsx
"use client";
import { useEffect, useState } from "react";
import CompareModal from "./CompareModal";

export default function ResultsTable({ initialSimulations = [] }) {
  const [simulations, setSimulations] = useState(initialSimulations);
  const [selected, setSelected] = useState([]); // ids seleccionados (máx 2)
  const [showCompare, setShowCompare] = useState(false);

  const API = process.env.NEXT_PUBLIC_API_URL;

  // si no se proporcionó initial (ej: error), fetch client-side
  useEffect(() => {
    if (!initialSimulations || initialSimulations.length === 0) {
      fetchSim();
    }
  }, []);

  async function fetchSim() {
    try {
      const res = await fetch(`${API}/api/simulations`);
      if (!res.ok) return;
      const data = await res.json();
      setSimulations(data);
    } catch (err) {
      console.error(err);
    }
  }

  function toggleSelect(id) {
    setSelected(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 2) return prev; // limitar a 2
      return [...prev, id];
    });
  }

  async function downloadPDF(id) {
    try {
      const res = await fetch(`${API}/api/pdf/${id}`);
      if (!res.ok) throw new Error("Error al generar PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `simulacion_${id}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("No se pudo descargar PDF");
    }
  }

  return (
    <div className="bg-white p-4 rounded shadow">
      <div className="flex justify-between items-center mb-4">
        <h3 className="text-lg font-semibold">Historial de simulaciones</h3>
        <div className="flex gap-2">
          <button onClick={() => fetchSim()} className="px-3 py-1 border rounded">Refrescar</button>
          <button
            onClick={() => setShowCompare(true)}
            disabled={selected.length !== 2}
            className="px-3 py-1 bg-indigo-600 text-white rounded disabled:opacity-50"
          >
            Comparar seleccionados ({selected.length}/2)
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="min-w-full text-sm">
        <thead>
  <tr className="text-left">

    <th className="p-2">Sel</th>

    <th className="p-2 group relative">
      Id
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow">
        Identificador único
      </span>
    </th>

    <th className="p-2 group relative">
      Nombre
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Nombre del escenario (A, B o personalizado)
      </span>
    </th>

    <th className="p-2 group relative">
      λ
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Tasa promedio de llegadas por unidad de tiempo
      </span>
    </th>

    <th className="p-2 group relative">
      μ
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Tasa promedio de servicio del servidor
      </span>
    </th>

    <th className="p-2 group relative">
      ρ
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Factor de utilización (λ / μ)
      </span>
    </th>

    <th className="p-2 group relative">
      Ls
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Número promedio en el sistema
      </span>
    </th>

    <th className="p-2 group relative">
      Lq
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Número promedio en la cola
      </span>
    </th>

    <th className="p-2 group relative">
      p1
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
      Probabilidad de que 1 maquina se encuentren en cola
      </span>
    </th>

    <th className="p-2 group relative">
      p3
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
      Probabilidad de que 3 maquinas se encuentren en cola
      </span>
    </th>

    <th className="p-2 group relative">
      CTS
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Costo total del sistema
      </span>
    </th>

    <th className="p-2 group relative">
      Fecha
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Fecha y hora de registro
      </span>
    </th>

    <th className="p-2 group relative">
      PDF
      <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[150px] text-center">
        Descargar reporte PDF
      </span>
    </th>

  </tr>
</thead>

          <tbody>
            {simulations.map(sim => (
              <tr key={sim.id} className="border-t">
                <td className="p-2">
                  <input type="checkbox" checked={selected.includes(sim.id)} onChange={() => toggleSelect(sim.id)} />
                </td>
                <td className="p-2">{sim.id}</td>
                <td className="p-2">{sim.nombre}</td>
                <td className="p-2">{Number(sim.lambda).toFixed(3)}</td>
                <td className="p-2">{Number(sim.mu).toFixed(3)}</td>
                <td className="p-2">{Number(sim.rho).toFixed(3)}</td>
                <td className="p-2">{Number(sim.ls).toFixed(3)}</td>
                <td className="p-2">{Number(sim.lq).toFixed(3)}</td>
                <td className="p-2">{Number(sim.p1).toFixed(3)}</td>
                <td className="p-2">{Number(sim.p3).toFixed(3)}</td>
                <td className="p-2">{Number(sim.cts ?? sim.cs_total ?? 0).toFixed(2)}</td>
                <td className="p-2">{new Date(sim.fecha).toLocaleString()}</td>
                <td className="p-2">
                  <button onClick={() => downloadPDF(sim.id)} className="text-indigo-600 underline">PDF</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {showCompare && selected.length === 2 && (
        <CompareModal idA={selected[0]} idB={selected[1]} onClose={() => setShowCompare(false)} />
      )}
    </div>
  );
}
