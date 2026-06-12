import { useState } from "react";
import { Phone, Car, Bell, Clock, AlertTriangle, MessageCircle, Trash2, ClipboardList } from "lucide-react";
import type { Cliente } from "../App";

type FilterType = "todos" | "hoje" | "atrasados" | "proximos";

const TIPO_CONFIG = {
  hoje: { color: "text-yellow-700", bg: "bg-yellow-50 border-yellow-300", icon: Clock, label: "Hoje" },
  atrasado: { color: "text-red-700", bg: "bg-red-50 border-red-300", icon: AlertTriangle, label: "Atrasado" },
  vencendo: { color: "text-blue-700", bg: "bg-blue-50 border-blue-300", icon: Bell, label: "Próximo" },
};

function whatsappUrl(telefone: string, cliente: string, motivo: string) {
  const num = telefone.replace(/\D/g, "");
  const primeiroNome = cliente.split(" ")[0];
  const msg = encodeURIComponent(
    `Olá ${primeiroNome}, tudo bem? Passando aqui da oficina para avisar que está na hora de ${motivo.toLowerCase()}. Podemos agendar?`
  );
  return `https://wa.me/${num}?text=${msg}`;
}

export function Dashboard({
  clientes,
  onRemove,
  onNavigate,
}: {
  clientes: Cliente[];
  onRemove: (id: number) => void;
  onNavigate: (screen: string) => void;
}) {
  const [filter, setFilter] = useState<FilterType>("todos");
  const [confirmId, setConfirmId] = useState<number | null>(null);

  const counts = {
    todos: clientes.length,
    hoje: clientes.filter((c) => c.tipo === "hoje").length,
    atrasados: clientes.filter((c) => c.tipo === "atrasado").length,
    proximos: clientes.filter((c) => c.tipo === "vencendo").length,
  };

  const urgentes = counts.hoje + counts.atrasados;

  const filtered = clientes.filter((c) => {
    if (filter === "hoje") return c.tipo === "hoje";
    if (filter === "atrasados") return c.tipo === "atrasado";
    if (filter === "proximos") return c.tipo === "vencendo";
    return true;
  });

  const handleRemove = (id: number) => {
    onRemove(id);
    setConfirmId(null);
  };

  return (
    <div className="flex flex-col gap-6">
      {/* Hero */}
      {clientes.length === 0 ? (
        <div className="rounded-2xl border-2 border-dashed border-gray-300 bg-gray-50 p-14 text-center flex flex-col items-center gap-4">
          <ClipboardList size={44} className="text-gray-300" />
          <div>
            <p className="text-gray-700" style={{ fontWeight: 700, fontSize: "1.1rem" }}>Nenhum cadastro ainda</p>
            <p className="text-gray-500 text-sm mt-1">Cadastre o primeiro veículo para começar a receber alertas.</p>
          </div>
          <button
            onClick={() => onNavigate("cadastro")}
            className="mt-2 flex items-center gap-2 px-6 py-3 rounded-xl bg-green-600 text-white hover:bg-green-800 transition-all duration-150 shadow-md"
            style={{ fontWeight: 800, fontSize: "1rem" }}
          >
            <Car size={17} />
            Cadastrar primeiro veículo
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-green-50 border-2 border-green-300 p-6 flex flex-col sm:flex-row sm:items-center gap-4">
          <div className="flex items-center gap-5 flex-1">
            <div className="w-24 h-24 rounded-xl bg-green-600 flex items-center justify-center shrink-0 shadow-md">
              <span className="text-white" style={{ fontSize: "2.8rem", fontWeight: 800, lineHeight: 1 }}>
                {urgentes}
              </span>
            </div>
            <div>
              <p className="text-green-800 text-sm uppercase tracking-wide" style={{ fontWeight: 600 }}>Ação necessária</p>
              <h2 className="text-gray-900" style={{ fontSize: "1.35rem", fontWeight: 700 }}>
                {urgentes === 0 ? "Tudo em dia!" : `${urgentes === 1 ? "1 cliente precisa" : `${urgentes} clientes precisam`} de retorno`}
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                {counts.atrasados} atrasados · {counts.hoje} vencem hoje · {counts.proximos} nos próximos dias
              </p>
            </div>
          </div>
          <button
            onClick={() => onNavigate("cadastro")}
            className="shrink-0 flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-gray-800 border-2 border-gray-300 hover:bg-gray-800 hover:text-white hover:border-gray-800 transition-all duration-150 shadow-sm"
            style={{ fontWeight: 700, fontSize: "0.95rem" }}
          >
            <Car size={17} />
            Novo Cadastro
          </button>
        </div>
      )}

      {clientes.length > 0 && (
        <>
          {/* Filtros */}
          <div className="flex gap-3 flex-wrap">
            {(["todos", "hoje", "atrasados", "proximos"] as FilterType[]).map((f) => {
              const labels = {
                todos: `Todos (${counts.todos})`,
                hoje: `Hoje (${counts.hoje})`,
                atrasados: `Atrasados (${counts.atrasados})`,
                proximos: `Próximos dias (${counts.proximos})`,
              };
              return (
                <button
                  key={f}
                  onClick={() => setFilter(f)}
                  className={`px-5 py-2.5 rounded-xl border-2 transition-all duration-150 ${
                    filter === f
                      ? "bg-green-700 text-white border-green-700 shadow-md"
                      : "bg-white text-gray-700 border-gray-300 hover:bg-gray-700 hover:text-white hover:border-gray-700"
                  }`}
                  style={{ fontWeight: 700, fontSize: "0.9rem" }}
                >
                  {labels[f]}
                </button>
              );
            })}
          </div>

          {/* Tabela */}
          <div className="rounded-xl border-2 border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-100 border-b-2 border-gray-200">
                  <th className="text-left px-5 py-3.5 text-gray-600" style={{ fontWeight: 700 }}>Cliente / Telefone</th>
                  <th className="text-left px-5 py-3.5 text-gray-600 hidden sm:table-cell" style={{ fontWeight: 700 }}>Veículo / Placa</th>
                  <th className="text-left px-5 py-3.5 text-gray-600" style={{ fontWeight: 700 }}>Motivo do Alerta</th>
                  <th className="text-left px-5 py-3.5 text-gray-600 hidden md:table-cell" style={{ fontWeight: 700 }}>Alerta</th>
                  <th className="px-5 py-3.5 text-gray-600 text-center" style={{ fontWeight: 700 }}>Ações</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((c, i) => {
                  const cfg = TIPO_CONFIG[c.tipo];
                  const Icon = cfg.icon;
                  return (
                    <tr key={c.id} className={`border-b border-gray-100 last:border-0 ${i % 2 === 1 ? "bg-gray-50/60" : "bg-white"}`}>
                      <td className="px-5 py-4">
                        <p className="text-gray-900" style={{ fontWeight: 700 }}>{c.cliente}</p>
                        <p className="text-gray-500 flex items-center gap-1 mt-0.5 text-sm">
                          <Phone size={12} />{c.telefone}
                        </p>
                      </td>
                      <td className="px-5 py-4 hidden sm:table-cell">
                        <p className="text-gray-800" style={{ fontWeight: 600 }}>{c.veiculo}</p>
                        <p className="text-gray-500 font-mono text-xs mt-0.5">{c.placa}</p>
                      </td>
                      <td className="px-5 py-4 text-gray-700 max-w-[180px]" style={{ fontWeight: 500 }}>
                        <p className="line-clamp-2">{c.motivo}</p>
                      </td>
                      <td className="px-5 py-4 hidden md:table-cell">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs border ${cfg.bg} ${cfg.color}`} style={{ fontWeight: 700 }}>
                          <Icon size={12} />{c.alertaData}
                        </span>
                      </td>
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2 justify-center">
                          <a
                            href={whatsappUrl(c.telefone, c.cliente, c.motivo)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl bg-green-600 text-white hover:bg-green-800 active:scale-95 transition-all duration-150 shadow-md whitespace-nowrap"
                            style={{ fontWeight: 800, fontSize: "0.85rem" }}
                          >
                            <MessageCircle size={14} />
                            <span className="hidden sm:inline">WhatsApp</span>
                          </a>

                          {confirmId === c.id ? (
                            <div className="flex items-center gap-1">
                              <button
                                onClick={() => handleRemove(c.id)}
                                className="px-3 py-2 rounded-lg bg-red-600 text-white hover:bg-red-800 transition-all duration-150 text-xs"
                                style={{ fontWeight: 800 }}
                              >
                                Confirmar
                              </button>
                              <button
                                onClick={() => setConfirmId(null)}
                                className="px-3 py-2 rounded-lg bg-white border-2 border-gray-300 text-gray-600 hover:bg-gray-200 transition-all duration-150 text-xs"
                                style={{ fontWeight: 700 }}
                              >
                                Cancelar
                              </button>
                            </div>
                          ) : (
                            <button
                              onClick={() => setConfirmId(c.id)}
                              className="p-2.5 rounded-xl bg-white border-2 border-gray-300 text-gray-500 hover:bg-red-600 hover:text-white hover:border-red-600 transition-all duration-150"
                              title="Excluir cadastro"
                            >
                              <Trash2 size={15} />
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}

                {filtered.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-5 py-14 text-center text-gray-400">
                      <p className="text-gray-500" style={{ fontWeight: 600 }}>Nenhum cliente nesta categoria.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}
