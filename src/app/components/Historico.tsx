import { useState } from "react";
import { Search, MessageCircle, Car, Clock, Star, AlertTriangle, UserCheck } from "lucide-react";
import type { Cliente } from "../App";

const STATUS_CONFIG = {
  fiel: { label: "Cliente Fiel", color: "text-green-800", bg: "bg-green-100 border-green-300", icon: Star },
  distante: { label: "Cliente Distante", color: "text-yellow-800", bg: "bg-yellow-100 border-yellow-300", icon: AlertTriangle },
  novo: { label: "Cliente Novo", color: "text-blue-800", bg: "bg-blue-100 border-blue-300", icon: UserCheck },
};

function whatsappUrl(telefone: string, nome: string) {
  const num = telefone.replace(/\D/g, "");
  const primeiroNome = nome.split(" ")[0];
  const msg = encodeURIComponent(`Olá ${primeiroNome}! Aqui é da oficina. Como está seu veículo? Estamos à disposição para qualquer revisão ou serviço.`);
  return `https://wa.me/${num}?text=${msg}`;
}

export function Historico({ clientes }: { clientes: Cliente[] }) {
  const [busca, setBusca] = useState("");
  const [veiculo, setVeiculo] = useState<Cliente | null>(null);
  const [notFound, setNotFound] = useState(false);

  const handleBusca = () => {
    const termo = busca.toUpperCase().trim();
    const v = clientes.find((c) => c.placa.toUpperCase().replace(/\s/g, "-") === termo);
    if (v) { setVeiculo(v); setNotFound(false); }
    else { setVeiculo(null); setNotFound(true); }
  };

  const statusCfg = veiculo ? STATUS_CONFIG[veiculo.status] : null;
  const StatusIcon = statusCfg?.icon;

  return (
    <div className="flex flex-col gap-6 max-w-2xl">
      {/* Busca */}
      <div className="flex gap-3">
        <div className="relative flex-1">
          <Search size={17} className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            value={busca}
            onChange={(e) => { setBusca(e.target.value); setNotFound(false); setVeiculo(null); }}
            onKeyDown={(e) => e.key === "Enter" && handleBusca()}
            placeholder="Buscar por placa — ex: ABC-1234"
            className="w-full pl-11 pr-4 py-3 rounded-xl bg-white border-2 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-200 transition-all font-mono text-base"
          />
        </div>
        <button
          onClick={handleBusca}
          className="px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-800 transition-all duration-150 shadow-md hover:shadow-lg"
          style={{ fontWeight: 800, fontSize: "1rem" }}
        >
          Buscar
        </button>
      </div>

      {/* Atalhos das placas cadastradas */}
      {clientes.length > 0 && (
        <div className="flex flex-wrap gap-2 items-center">
          <span className="text-gray-500 text-sm">Cadastrados:</span>
          {clientes.map((c) => (
            <button
              key={c.id}
              onClick={() => { setBusca(c.placa); setVeiculo(c); setNotFound(false); }}
              className="px-4 py-1.5 rounded-lg bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-800 hover:text-white hover:border-gray-800 transition-all duration-150 font-mono text-sm"
              style={{ fontWeight: 700 }}
            >
              {c.placa}
            </button>
          ))}
        </div>
      )}

      {notFound && (
        <div className="rounded-2xl border-2 border-red-200 bg-red-50 p-6 text-center">
          <p className="text-red-700" style={{ fontWeight: 600 }}>
            Nenhum veículo encontrado com a placa <strong className="font-mono">{busca}</strong>.
          </p>
        </div>
      )}

      {veiculo && statusCfg && StatusIcon && (
        <>
          <div className="rounded-2xl border-2 border-gray-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center gap-4 shadow-sm">
            <div className="flex-1 flex flex-col gap-2">
              <div className="flex items-center gap-3 flex-wrap">
                <h2 className="text-gray-900" style={{ fontWeight: 800, fontSize: "1.2rem" }}>{veiculo.cliente}</h2>
                <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-sm border-2 ${statusCfg.bg} ${statusCfg.color}`} style={{ fontWeight: 700 }}>
                  <StatusIcon size={13} />{statusCfg.label}
                </span>
              </div>
              <p className="text-gray-500 text-sm" style={{ fontWeight: 500 }}>{veiculo.telefone}</p>
              <div className="flex items-center gap-2 mt-1">
                <Car size={15} className="text-green-700" />
                <span className="text-gray-800" style={{ fontWeight: 600 }}>{veiculo.veiculo} {veiculo.ano}</span>
                <span className="font-mono text-gray-500 text-sm">{veiculo.placa}</span>
              </div>
            </div>
            <a
              href={whatsappUrl(veiculo.telefone, veiculo.cliente)}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-800 active:scale-95 transition-all duration-150 shadow-md hover:shadow-xl self-start sm:self-center"
              style={{ fontWeight: 800, fontSize: "1rem" }}
            >
              <MessageCircle size={18} />
              Disparar Mensagem
            </a>
          </div>

          {/* Timeline */}
          <div className="flex flex-col gap-0">
            <h3 className="text-gray-500 text-xs uppercase tracking-widest mb-5" style={{ fontWeight: 700 }}>Histórico de Serviços</h3>
            {veiculo.registros.map((r, i) => (
              <div key={i} className="relative flex gap-4 pb-5 last:pb-0">
                <div className="flex flex-col items-center">
                  <div className="w-4 h-4 rounded-full bg-green-600 border-4 border-white ring-2 ring-green-300 mt-1 shrink-0 z-10 shadow" />
                  {i < veiculo.registros.length - 1 && <div className="w-0.5 flex-1 bg-gray-200 mt-1" />}
                </div>
                <div className="flex-1 rounded-xl border-2 border-gray-200 bg-white p-4 flex flex-col sm:flex-row sm:items-center gap-2 shadow-sm hover:border-green-300 transition-colors">
                  <div className="flex-1">
                    <p className="text-gray-900" style={{ fontWeight: 700 }}>{r.servico}</p>
                    <div className="flex items-center gap-3 mt-1 text-sm text-gray-500">
                      <span className="flex items-center gap-1" style={{ fontWeight: 600 }}><Clock size={12} />{r.data}</span>
                      {r.km && <span className="font-mono">{r.km}</span>}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      )}

      {!veiculo && !notFound && clientes.length === 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-14 text-center flex flex-col items-center gap-3">
          <Car size={40} className="text-gray-300" />
          <p className="text-gray-500" style={{ fontWeight: 600 }}>Nenhum veículo cadastrado ainda.</p>
        </div>
      )}

      {!veiculo && !notFound && clientes.length > 0 && (
        <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-14 text-center flex flex-col items-center gap-3">
          <Car size={40} className="text-gray-300" />
          <p className="text-gray-500" style={{ fontWeight: 600 }}>Busque por uma placa para ver o histórico.</p>
        </div>
      )}
    </div>
  );
}
