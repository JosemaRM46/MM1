// app/page.tsx
import ResultsTable from "@/components/ResultsTable";
import SimulationForm from "@/components/SimulationForm";
import CompareModal from "@/components/CompareModal";

const API = process.env.NEXT_PUBLIC_API_URL;

export default async function Page() {
  // fetch en server component para SSR/SSG; usar cache: 'no-store' para siempre fresco
  const res = await fetch(`${API}/api/simulations`, { cache: "no-store" });
  const simulations = res.ok ? await res.json() : [];

  return (
    <main className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-5xl mx-auto">
        <header className="mb-6">
          <h1 className="text-3xl font-bold">Simulación M/M/1</h1>
          <p className="text-sm text-gray-600">Ingresa parámetros, guarda simulaciones y compáralas.</p>
        </header>

        <section className="space-y-6">
          <SimulationForm />
          <ResultsTable initialSimulations={simulations} />
        </section>

        {/* modal raíz para comparación (se muestra/oculta desde el componente) */}
        <div id="compare-modal-root"></div>
      </div>
    </main>
  );
}
