// components/CompareModal.jsx
"use client";
import { useEffect, useState } from "react";

export default function CompareModal({ idA, idB, onClose }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);
  const API = process.env.NEXT_PUBLIC_API_URL;

  useEffect(() => {
    if (!idA || !idB) return;
    loadComparison();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [idA, idB]);

  async function loadComparison() {
    setLoading(true);
    try {
      // Llamamos al endpoint de comparación (tu backend ya debe tenerlo)
      const res = await fetch(`${API}/api/simulations/compare`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idA, idB }),
      });
      const json = await res.json();
      setData(json);
    } catch (err) {
      console.error(err);
      setData(null);
    } finally {
      setLoading(false);
    }
  }

  async function downloadComparisonPdf() {
    try {
      const res = await fetch(`${API}/api/pdf/comparacion`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ids: [idA, idB] }),
      });
      if (!res.ok) throw new Error("Error generando PDF");
      const blob = await res.blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `comparacion_${idA}_vs_${idB}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error(err);
      alert("No se pudo descargar PDF de comparación");
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-40">
      <div className="bg-white w-11/12 max-w-3xl p-4 rounded">
        <div className="flex justify-between items-center mb-4">
          <h3 className="text-lg font-semibold">Comparando {idA} vs {idB}</h3>
          <button onClick={onClose} className="text-red-600">Cerrar</button>
        </div>

        {loading && <p>Cargando...</p>}

        {!loading && data && data.length === 2 && (
          <div className="overflow-x-auto max-h-[80vh]">
            <table className="w-full border">
            <thead>
  <tr className="bg-gray-100">
    <th className="p-2">Parámetro</th>
    <th className="p-2">{data[0].nombre}</th>
    <th className="p-2">{data[1].nombre}</th>
  </tr>
</thead>
<tbody>
  {[
    { key: "lambda", label: "λ", desc: "Tasa de llegada de clientes al sistema" },
    { key: "mu", label: "μ", desc: "Tasa de servicio del servidor" },
    { key: "rho", label: "ρ", desc: "Utilización del sistema (λ/μ)" },
    { key: "ls", label: "Ls", desc: "Número promedio de clientes en el sistema" },
    { key: "lq", label: "Lq", desc: "Número promedio de clientes en la cola" },
    { key: "ws", label: "Ws", desc: "Tiempo promedio en el sistema" },
    { key: "wq", label: "Wq", desc: "Tiempo promedio en la cola" },
    { key: "ctq", label: "CTQ", desc: "Costo total de espera" },
    { key: "cs_total", label: "CS", desc: "Costo total del servidor" },
    { key: "cts", label: "CTS", desc: "Costo total del sistema" },
    { key: "p1", label: "P1", desc: "Probabilidad de que 1 máquina esté en cola" },
    { key: "p3", label: "P3", desc: "Probabilidad de que 3 máquinas estén en cola" },
  ].map(param => (
    <tr key={param.key} className="border-t">
      <td className="p-2 font-medium group relative">
        {param.label}
        <span className="absolute left-1/2 -translate-x-1/2 top-full mt-1 hidden group-hover:block bg-black text-white text-xs p-1 rounded shadow max-w-[200px] text-center">
          {param.desc}
        </span>
      </td>
      <td className="p-2">{formatNumber(data[0][param.key])}</td>
      <td className="p-2">{formatNumber(data[1][param.key])}</td>
    </tr>
  ))}
</tbody>

            </table>

            <div className="mt-4 flex gap-2">
              <button onClick={downloadComparisonPdf} className="px-3 py-2 bg-indigo-600 text-white rounded">Descargar PDF</button>
            </div>
          </div>
        )}

        {!loading && (!data || data.length < 2) && <p className="text-sm text-red-600">No se encontraron ambas simulaciones para comparar.</p>}
      </div>
    </div>
  );
}

function formatNumber(v) {
  if (v == null) return "-";
  if (typeof v === "number") return v.toFixed(3);
  const n = Number(v);
  return isNaN(n) ? v : n.toFixed(3);
}
