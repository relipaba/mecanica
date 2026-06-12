import { useState } from "react";
import {
  addMonths,
  addYears,
  format,
  isPast,
  isToday,
} from "date-fns";
import { ptBR } from "date-fns/locale";
import { Car, FileText, AlertCircle } from "lucide-react";
import type { Cliente, TipoAlerta } from "../App";

const RECORRENCIAS = [
  {
    value: "3m",
    label: "3 meses",
    fn: (d: Date) => addMonths(d, 3),
  },
  {
    value: "6m",
    label: "6 meses",
    fn: (d: Date) => addMonths(d, 6),
  },
  {
    value: "1a",
    label: "1 ano",
    fn: (d: Date) => addYears(d, 1),
  },
  { value: "custom", label: "Personalizado", fn: null },
];

interface FormState {
  placa: string;
  modelo: string;
  ano: string;
  proprietario: string;
  telefone: string;
  servico: string;
  km: string;
  customDias: string;
}

type Errors = Partial<Record<keyof FormState, string>>;

function formatTelefone(raw: string): string {
  // Permite apenas dígitos, mantém o + inicial
  const digits = raw.replace(/[^\d]/g, "");
  if (!digits) return "+";
  // +XX (XX) X XXXX-XXXX  → 13 dígitos após o +
  let r = digits.slice(0, 13);
  let out = "+" + r.slice(0, 2);
  if (r.length > 2) out += " (" + r.slice(2, 4);
  if (r.length > 4) out += ") " + r.slice(4, 5);
  if (r.length > 5) out += " " + r.slice(5, 9);
  if (r.length > 9) out += "-" + r.slice(9, 13);
  return out;
}

function validate(form: FormState): Errors {
  const e: Errors = {};
  if (!form.placa.trim()) e.placa = "Placa obrigatória";
  else if (
    !/^[A-Z]{3}-?\d{4}$|^[A-Z]{3}\d[A-Z]\d{2}101423$/.test(
      form.placa.trim(),
    )
  )
    e.placa = "Formato inválido (ex: ABC-1234)";
  if (!form.modelo.trim()) e.modelo = "Modelo obrigatório";
  if (form.ano && !/^\d{4}$/.test(form.ano.trim()))
    e.ano = "Ano inválido";
  if (!form.proprietario.trim())
    e.proprietario = "Nome obrigatório";
  const telDigits = form.telefone.replace(/\D/g, "");
  if (!form.telefone.trim() || telDigits.length < 2)
    e.telefone = "Telefone obrigatório";
  else if (telDigits.length < 13)
    e.telefone = "Preencha no formato +XX (XX) X XXXX-XXXX";
  if (!form.servico.trim()) e.servico = "Descrição obrigatória";
  return e;
}

let nextId = 1;

export function Cadastro({
  onSave,
}: {
  onSave: (c: Cliente) => void;
}) {
  const [recorrencia, setRecorrencia] = useState("6m");
  const [tentou, setTentou] = useState(false);
  const [form, setForm] = useState<FormState>({
    placa: "",
    modelo: "",
    ano: "",
    proprietario: "",
    telefone: "",
    servico: "",
    km: "",
    customDias: "90",
  });

  const erros: Errors = tentou ? validate(form) : {};
  const temErro = (k: keyof FormState) => !!erros[k];

  const hoje = new Date();
  const alertaData = (() => {
    const rec = RECORRENCIAS.find(
      (r) => r.value === recorrencia,
    );
    if (rec?.fn) return rec.fn(hoje);
    const dias = parseInt(form.customDias) || 90;
    const d = new Date(hoje);
    d.setDate(d.getDate() + dias);
    return d;
  })();
  const alertaFormatado = format(alertaData, "dd/MM/yyyy", {
    locale: ptBR,
  });

  const update = (k: keyof FormState, v: string) =>
    setForm((p) => ({ ...p, [k]: v }));

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setTentou(true);
    if (Object.keys(validate(form)).length > 0) return;

    const tipo: TipoAlerta =
      isPast(alertaData) && !isToday(alertaData)
        ? "atrasado"
        : isToday(alertaData)
          ? "hoje"
          : "vencendo";

    const novoCliente: Cliente = {
      id: nextId++,
      cliente: form.proprietario,
      telefone: form.telefone,
      veiculo: form.modelo,
      placa: form.placa,
      ano: form.ano,
      motivo: form.servico,
      km: form.km,
      alertaData: alertaFormatado,
      tipo,
      status: "novo",
      registros: [
        {
          data: format(hoje, "dd/MM/yyyy", { locale: ptBR }),
          servico: form.servico,
          km: form.km,
        },
      ],
    };

    onSave(novoCliente);
  };

  const inputBase =
    "px-4 py-3 rounded-xl border-2 text-gray-900 placeholder:text-gray-400 focus:outline-none focus:ring-2 transition-all text-base w-full";
  const inputOk =
    "bg-white border-gray-300 focus:border-green-600 focus:ring-green-200";
  const inputErr =
    "bg-red-50 border-red-400 focus:border-red-500 focus:ring-red-200";
  const cls = (k: keyof FormState) =>
    `${inputBase} ${temErro(k) ? inputErr : inputOk}`;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="flex flex-col gap-6 max-w-2xl"
    >
      {tentou && Object.keys(erros).length > 0 && (
        <div className="flex items-center gap-3 px-5 py-4 rounded-xl bg-red-50 border-2 border-red-300">
          <AlertCircle
            size={20}
            className="text-red-600 shrink-0"
          />
          <p
            className="text-red-700 text-sm"
            style={{ fontWeight: 600 }}
          >
            Corrija os campos destacados antes de salvar.
          </p>
        </div>
      )}

      {/* Dados do Veículo */}
      <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 flex flex-col gap-5 shadow-sm">
        <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
          <div className="w-9 h-9 rounded-lg bg-green-100 flex items-center justify-center">
            <Car size={18} className="text-green-700" />
          </div>
          <h3
            className="text-gray-900"
            style={{ fontWeight: 700, fontSize: "1.05rem" }}
          >
            Dados do Veículo
          </h3>
        </div>

        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-gray-700 text-sm"
              style={{ fontWeight: 700 }}
            >
              Placa <span className="text-red-500">*</span>
            </label>
            <input
              value={form.placa}
              onChange={(e) =>
                update("placa", e.target.value.toUpperCase())
              }
              placeholder="ABC-1234"
              className={`${cls("placa")} font-mono`}
            />
            {erros.placa && (
              <p
                className="text-red-600 text-xs flex items-center gap-1"
                style={{ fontWeight: 600 }}
              >
                <AlertCircle size={12} />
                {erros.placa}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              className="text-gray-700 text-sm"
              style={{ fontWeight: 700 }}
            >
              Modelo <span className="text-red-500">*</span>
            </label>
            <input
              value={form.modelo}
              onChange={(e) => update("modelo", e.target.value)}
              placeholder="Honda Civic"
              className={cls("modelo")}
            />
            {erros.modelo && (
              <p
                className="text-red-600 text-xs flex items-center gap-1"
                style={{ fontWeight: 600 }}
              >
                <AlertCircle size={12} />
                {erros.modelo}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              className="text-gray-700 text-sm"
              style={{ fontWeight: 700 }}
            >
              Ano
            </label>
            <input
              value={form.ano}
              onChange={(e) => update("ano", e.target.value)}
              placeholder="2020"
              className={cls("ano")}
            />
            {erros.ano && (
              <p
                className="text-red-600 text-xs flex items-center gap-1"
                style={{ fontWeight: 600 }}
              >
                <AlertCircle size={12} />
                {erros.ano}
              </p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-1.5">
            <label
              className="text-gray-700 text-sm"
              style={{ fontWeight: 700 }}
            >
              Proprietário{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              value={form.proprietario}
              onChange={(e) =>
                update("proprietario", e.target.value)
              }
              placeholder="Carlos Mendes"
              className={cls("proprietario")}
            />
            {erros.proprietario && (
              <p
                className="text-red-600 text-xs flex items-center gap-1"
                style={{ fontWeight: 600 }}
              >
                <AlertCircle size={12} />
                {erros.proprietario}
              </p>
            )}
          </div>
          <div className="flex flex-col gap-1.5">
            <label
              className="text-gray-700 text-sm"
              style={{ fontWeight: 700 }}
            >
              Telefone / WhatsApp{" "}
              <span className="text-red-500">*</span>
            </label>
            <input
              value={form.telefone}
              onChange={(e) => {
                const raw = e.target.value;
                // Se apagou tudo, reseta
                if (raw === "" || raw === "+") {
                  update("telefone", "+");
                  return;
                }
                update("telefone", formatTelefone(raw));
              }}
              onFocus={() => {
                if (!form.telefone) update("telefone", "+");
              }}
              placeholder="+55 (11) 9 9234-5678"
              className={`${cls("telefone")} font-mono`}
              maxLength={20}
            />
            {erros.telefone && (
              <p
                className="text-red-600 text-xs flex items-center gap-1"
                style={{ fontWeight: 600 }}
              >
                <AlertCircle size={12} />
                {erros.telefone}
              </p>
            )}
          </div>
        </div>
      </section>

      {/* Ordem de Serviço */}
      <section className="rounded-2xl border-2 border-gray-200 bg-white p-6 flex flex-col gap-5 shadow-sm">
        <div className="flex items-center gap-3 pb-2 border-b border-gray-100">
          <div className="w-9 h-9 rounded-lg bg-blue-100 flex items-center justify-center">
            <FileText size={18} className="text-blue-700" />
          </div>
          <h3
            className="text-gray-900"
            style={{ fontWeight: 700, fontSize: "1.05rem" }}
          >
            Ordem de Serviço
          </h3>
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            className="text-gray-700 text-sm"
            style={{ fontWeight: 700 }}
          >
            Descrição do Serviço{" "}
            <span className="text-red-500">*</span>
          </label>
          <textarea
            value={form.servico}
            onChange={(e) => update("servico", e.target.value)}
            placeholder="Ex: Troca de óleo 5W30 + filtro de óleo + filtro de ar"
            rows={3}
            className={`${cls("servico")} resize-none`}
          />
          {erros.servico && (
            <p
              className="text-red-600 text-xs flex items-center gap-1"
              style={{ fontWeight: 600 }}
            >
              <AlertCircle size={12} />
              {erros.servico}
            </p>
          )}
        </div>

        <div className="flex flex-col gap-1.5">
          <label
            className="text-gray-700 text-sm"
            style={{ fontWeight: 700 }}
          >
            Quilometragem Atual
          </label>
          <div className="relative max-w-xs">
            <input
              value={form.km}
              onChange={(e) => {
                const only = e.target.value.replace(/\D/g, "");
                update("km", only);
              }}
              inputMode="numeric"
              placeholder="85420"
              className={`${cls("km")} font-mono pr-10`}
              maxLength={7}
            />
            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 text-sm pointer-events-none">
              km
            </span>
          </div>
        </div>
      </section>

      {/* Gatilho de Alerta */}
      <section className="rounded-2xl border-2 border-green-300 bg-green-50 p-6 flex flex-col gap-5">
        <div>
          <h3
            className="text-gray-900"
            style={{ fontWeight: 700, fontSize: "1.05rem" }}
          >
            Quando este cliente deve voltar?
          </h3>
          <p className="text-gray-600 text-sm mt-1">
            O sistema vai lembrar você automaticamente na data
            certa.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {RECORRENCIAS.map((r) => (
            <button
              key={r.value}
              type="button"
              onClick={() => setRecorrencia(r.value)}
              className={`px-5 py-3 rounded-xl border-2 transition-all duration-150 ${recorrencia === r.value ? "bg-green-600 text-white border-green-600 shadow-md" : "bg-white text-gray-700 border-gray-300 hover:bg-green-700 hover:text-white hover:border-green-700"}`}
              style={{ fontWeight: 700, fontSize: "0.95rem" }}
            >
              {r.label}
            </button>
          ))}
        </div>
        {recorrencia === "custom" && (
          <div className="flex items-center gap-3">
            <input
              type="number"
              value={form.customDias}
              onChange={(e) =>
                update("customDias", e.target.value)
              }
              min={7}
              max={730}
              className="w-28 px-4 py-3 rounded-xl border-2 border-gray-300 bg-white text-gray-900 focus:outline-none focus:border-green-600 focus:ring-2 focus:ring-green-200 font-mono text-base"
            />
            <span
              className="text-gray-600 text-sm"
              style={{ fontWeight: 600 }}
            >
              dias
            </span>
          </div>
        )}
        <div className="flex items-center gap-3">
          <span
            className="text-gray-600 text-sm"
            style={{ fontWeight: 600 }}
          >
            Alerta agendado para:
          </span>
          <span
            className="px-4 py-1.5 rounded-lg bg-green-600 text-white font-mono"
            style={{ fontWeight: 700, fontSize: "0.95rem" }}
          >
            {alertaFormatado}
          </span>
        </div>
      </section>

      <button
        type="submit"
        className="self-start px-10 py-4 rounded-xl bg-green-600 text-white hover:bg-green-800 active:scale-95 transition-all duration-150 shadow-md hover:shadow-xl"
        style={{ fontWeight: 800, fontSize: "1.05rem" }}
      >
        Salvar Cadastro e Agendar Alerta
      </button>
    </form>
  );
}