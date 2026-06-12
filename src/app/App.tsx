import { useState, useRef, useEffect } from "react";
import { Wrench, LayoutDashboard, Car, Clock, Bell, AlertTriangle, X, MessageCircle } from "lucide-react";
import { Dashboard } from "./components/Dashboard";
import { Cadastro } from "./components/Cadastro";
import { Historico } from "./components/Historico";

export type TipoAlerta = "hoje" | "atrasado" | "vencendo";

export interface Cliente {
  id: number;
  cliente: string;
  telefone: string;
  veiculo: string;
  placa: string;
  ano: string;
  motivo: string;
  km: string;
  alertaData: string; // dd/MM/yyyy
  tipo: TipoAlerta;
  registros: { data: string; servico: string; km: string }[];
  status: "fiel" | "distante" | "novo";
}

type Screen = "dashboard" | "cadastro" | "historico";

const NAV = [
  { id: "dashboard" as Screen, label: "Dashboard", icon: LayoutDashboard },
  { id: "cadastro" as Screen, label: "Novo Serviço", icon: Car },
  { id: "historico" as Screen, label: "Histórico", icon: Clock },
];

const SCREEN_TITLES: Record<Screen, { title: string; sub: string }> = {
  dashboard: { title: "Painel de Alertas", sub: "Clientes que precisam de retorno" },
  cadastro: { title: "Novo Cadastro / O.S.", sub: "Registrar veículo e agendar retorno" },
  historico: { title: "Histórico do Veículo", sub: "Consulta de serviços por placa" },
};

function whatsappUrl(telefone: string, cliente: string, motivo: string) {
  // O telefone já contém o DDI (+55...), então não duplicamos o prefixo
  const num = telefone.replace(/\D/g, "");
  const primeiroNome = cliente.split(" ")[0];
  const msg = encodeURIComponent(
    `Olá ${primeiroNome}, tudo bem? Passando aqui da oficina para avisar que está na hora de ${motivo.toLowerCase()}. Podemos agendar?`
  );
  return `https://wa.me/${num}?text=${msg}`;
}

export default function App() {
  const [screen, setScreen] = useState<Screen>("dashboard");
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const [lidasIds, setLidasIds] = useState<Set<number>>(new Set());
  const panelRef = useRef<HTMLDivElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);

  const addCliente = (c: Cliente) => setClientes((prev) => [...prev, c]);
  const removeCliente = (id: number) => setClientes((prev) => prev.filter((c) => c.id !== id));

  // Alertas para o sino: clientes com tipo "atrasado" ou "hoje"
  const alertas = clientes.filter((c) => c.tipo === "atrasado" || c.tipo === "hoje");
  const naoLidas = alertas.filter((c) => !lidasIds.has(c.id)).length;

  const marcarTodas = () => setLidasIds(new Set(alertas.map((c) => c.id)));

  useEffect(() => {
    if (!notifOpen) return;
    const handler = (e: MouseEvent) => {
      if (
        panelRef.current && !panelRef.current.contains(e.target as Node) &&
        btnRef.current && !btnRef.current.contains(e.target as Node)
      ) setNotifOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, [notifOpen]);

  const { title, sub } = SCREEN_TITLES[screen];

  return (
    <div className="min-h-screen bg-white text-gray-900 flex flex-col" style={{ scrollbarWidth: "none" }}>
      {/* Header */}
      <header className="border-b-2 border-gray-200 bg-white sticky top-0 z-20 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 h-16 flex items-center gap-4">
          <div className="flex items-center gap-2 shrink-0">
            <div className="w-9 h-9 rounded-lg bg-green-600 flex items-center justify-center shadow-sm">
              <Wrench size={17} className="text-white" />
            </div>
            <span className="text-gray-900 hidden sm:inline" style={{ fontWeight: 800, fontSize: "1.05rem" }}>
              OficinaOS
            </span>
          </div>

          <nav className="flex items-center gap-2 ml-4">
            {NAV.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setScreen(id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-all duration-150 border-2 ${
                  screen === id
                    ? "bg-green-700 text-white border-green-700"
                    : "bg-white text-gray-700 border-gray-300 hover:bg-gray-800 hover:text-white hover:border-gray-800"
                }`}
                style={{ fontWeight: 700, fontSize: "0.9rem" }}
              >
                <Icon size={15} />
                <span className="hidden sm:inline">{label}</span>
              </button>
            ))}
          </nav>

          {/* Sino de notificações */}
          <div className="ml-auto relative">
            <button
              ref={btnRef}
              onClick={() => setNotifOpen((v) => !v)}
              className={`relative p-2.5 rounded-lg transition-all duration-150 border-2 ${
                notifOpen
                  ? "bg-gray-800 text-white border-gray-800"
                  : "text-gray-500 border-gray-300 hover:bg-gray-800 hover:text-white hover:border-gray-800"
              }`}
            >
              <Bell size={18} />
              {naoLidas > 0 && (
                <span className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-red-600 border-2 border-white flex items-center justify-center text-white" style={{ fontSize: "0.65rem", fontWeight: 800 }}>
                  {naoLidas}
                </span>
              )}
            </button>

            {notifOpen && (
              <div ref={panelRef} className="absolute right-0 top-full mt-2 w-96 bg-white border-2 border-gray-200 rounded-2xl shadow-2xl overflow-hidden z-50">
                <div className="flex items-center justify-between px-5 py-4 border-b-2 border-gray-100 bg-gray-50">
                  <div>
                    <h3 className="text-gray-900" style={{ fontWeight: 800, fontSize: "1rem" }}>Notificações</h3>
                    <p className="text-gray-500 text-sm">{naoLidas} não lidas</p>
                  </div>
                  <div className="flex items-center gap-2">
                    {naoLidas > 0 && (
                      <button onClick={marcarTodas} className="px-3 py-1.5 rounded-lg bg-white border-2 border-gray-300 text-gray-700 hover:bg-gray-800 hover:text-white hover:border-gray-800 transition-all duration-150 text-sm" style={{ fontWeight: 700 }}>
                        Marcar todas
                      </button>
                    )}
                    <button onClick={() => setNotifOpen(false)} className="p-1.5 rounded-lg text-gray-400 hover:text-gray-900 hover:bg-gray-200 transition-colors">
                      <X size={16} />
                    </button>
                  </div>
                </div>

                <div className="max-h-96 overflow-y-auto" style={{ scrollbarWidth: "thin" }}>
                  {alertas.length === 0 ? (
                    <div className="px-5 py-10 text-center text-gray-400" style={{ fontWeight: 600 }}>
                      Nenhuma notificação no momento.
                    </div>
                  ) : (
                    alertas.map((c) => {
                      const lida = lidasIds.has(c.id);
                      return (
                        <div key={c.id} className={`px-5 py-4 border-b border-gray-100 last:border-0 ${lida ? "bg-white" : "bg-orange-50"}`}>
                          <div className="flex items-start gap-3">
                            <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${c.tipo === "atrasado" ? "bg-red-100" : "bg-yellow-100"}`}>
                              <AlertTriangle size={14} className={c.tipo === "atrasado" ? "text-red-600" : "text-yellow-600"} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <p className="text-gray-900 truncate" style={{ fontWeight: 700 }}>{c.cliente}</p>
                              <p className="text-gray-600 text-sm mt-0.5">{c.motivo}</p>
                              <p className="text-gray-400 font-mono text-xs mt-1">{c.placa}</p>
                            </div>
                            {!lida && <span className="w-2.5 h-2.5 rounded-full bg-green-600 shrink-0 mt-1.5" />}
                          </div>
                          <div className="mt-3 flex gap-2">
                            <a
                              href={whatsappUrl(c.telefone, c.cliente, c.motivo)}
                              target="_blank"
                              rel="noopener noreferrer"
                              onClick={() => setLidasIds((p) => new Set([...p, c.id]))}
                              className="flex-1 flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-green-600 text-white hover:bg-green-800 transition-all duration-150 shadow-sm"
                              style={{ fontWeight: 700, fontSize: "0.82rem" }}
                            >
                              <MessageCircle size={13} />
                              Chamar no WhatsApp
                            </a>
                            {!lida && (
                              <button onClick={() => setLidasIds((p) => new Set([...p, c.id]))} className="px-3 py-2 rounded-lg bg-white border-2 border-gray-300 text-gray-600 hover:bg-gray-800 hover:text-white hover:border-gray-800 transition-all duration-150 text-sm" style={{ fontWeight: 700 }}>
                                Lida
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>

                <div className="px-5 py-3 bg-gray-50 border-t-2 border-gray-100">
                  <button
                    onClick={() => { setScreen("dashboard"); setNotifOpen(false); }}
                    className="w-full py-2.5 rounded-xl bg-gray-800 text-white hover:bg-black transition-all duration-150"
                    style={{ fontWeight: 700, fontSize: "0.9rem" }}
                  >
                    Ver todos no Dashboard
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </header>

      <div className="border-b-2 border-gray-200 bg-gray-50">
        <div className="max-w-5xl mx-auto px-4 py-4">
          <h1 className="text-gray-900" style={{ fontSize: "1.15rem", fontWeight: 800 }}>{title}</h1>
          <p className="text-gray-500 text-sm" style={{ fontWeight: 500 }}>{sub}</p>
        </div>
      </div>

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-6">
        {screen === "dashboard" && <Dashboard clientes={clientes} onRemove={removeCliente} onNavigate={setScreen} />}
        {screen === "cadastro" && <Cadastro onSave={(c) => { addCliente(c); setScreen("dashboard"); }} />}
        {screen === "historico" && <Historico clientes={clientes} />}
      </main>

      <footer className="border-t-2 border-gray-200 py-3 text-center text-gray-400" style={{ fontSize: "0.8rem" }}>
        OficinaOS — Sistema de Recorrência e Pós-Venda
      </footer>
    </div>
  );
}
