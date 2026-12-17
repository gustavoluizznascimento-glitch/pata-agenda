"use client";

import { useState } from "react";

const horariosAgenda = [
  { hora: "09:00", pet: "Thor", servico: "Vacina V10", status: "Confirmado" },
  { hora: "10:30", pet: "Mel", servico: "Consulta de rotina", status: "Confirmado" },
  { hora: "14:00", pet: "Simba", servico: "Retorno pós-cirúrgico", status: "Aguardando" },
  { hora: "15:30", pet: "Luna", servico: "Banho e tosa", status: "Confirmado" },
  { hora: "17:00", pet: "Nina", servico: "Vacina antirrábica", status: "Aguardando" },
];

const beneficios = [
  {
    titulo: "Confirmação automática",
    texto: "O tutor recebe lembrete no WhatsApp e confirma com um toque. Menos faltas, agenda cheia.",
  },
  {
    titulo: "Lembretes de vacina",
    texto: "Reforço, antiparasitário e retorno avisados na data certa, sem depender da memória do tutor.",
  },
  {
    titulo: "Ficha do pet completa",
    texto: "Espécie, raça, peso e alergias sempre à mão antes de cada atendimento.",
  },
];

const servicos = [
  "Consulta de rotina (30 min)",
  "Vacinação (15 min)",
  "Retorno pós-cirúrgico (20 min)",
  "Banho e tosa (60 min)",
];

const horariosDisponiveis = ["09:00", "10:30", "14:00", "15:30", "17:00"];

type Formulario = {
  tutor: string;
  whatsapp: string;
  pet: string;
  especie: string;
  servico: string;
  data: string;
  horario: string;
  urgente: boolean;
};

const formularioInicial: Formulario = {
  tutor: "",
  whatsapp: "",
  pet: "",
  especie: "Cachorro",
  servico: servicos[0],
  data: "",
  horario: "",
  urgente: false,
};

const estiloCampo =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

export default function Home() {
  const [formulario, setFormulario] = useState<Formulario>(formularioInicial);
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [agendamento, setAgendamento] = useState<Formulario | null>(null);

  function atualizarCampo(
    evento: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) {
    const { name, value, type } = evento.target;
    const novoValor =
      type === "checkbox"
        ? (evento.target as HTMLInputElement).checked
        : value;

    setFormulario((anterior) => ({ ...anterior, [name]: novoValor }));
    setErro("");
  }

  function enviarFormulario(evento: React.FormEvent<HTMLFormElement>) {
    evento.preventDefault();

    if (formulario.urgente) {
      setErro(
        "Casos urgentes não devem esperar agendamento. Ligue para a clínica ou leve o pet imediatamente."
      );
      return;
    }

    if (!formulario.tutor.trim() || !formulario.pet.trim()) {
      setErro("Preencha o nome do tutor e o nome do pet.");
      return;
    }

    const digitosWhatsapp = formulario.whatsapp.replace(/\D/g, "");
    if (digitosWhatsapp.length < 10) {
      setErro("Informe um WhatsApp válido com DDD.");
      return;
    }

    if (!formulario.data || !formulario.horario) {
      setErro("Escolha a data e o horário do atendimento.");
      return;
    }

    setEnviando(true);

    window.setTimeout(() => {
      setAgendamento(formulario);
      setEnviando(false);
    }, 900);
  }

  function novoAgendamento() {
    setFormulario(formularioInicial);
    setAgendamento(null);
    setErro("");
  }

  function formatarData(data: string) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  return (
    <main className="min-h-screen bg-emerald-50 text-zinc-900">
      <header className="mx-auto flex w-full max-w-6xl items-center justify-between px-6 py-6">
        <span className="text-xl font-bold tracking-tight">
          🐾 Pata<span className="text-emerald-600">Agenda</span>
        </span>
        <a
          href="#agendar"
          className="rounded-full bg-emerald-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-emerald-700"
        >
          Agendar consulta
        </a>
      </header>

      <section className="mx-auto grid w-full max-w-6xl items-center gap-12 px-6 py-16 lg:grid-cols-2">
        <div>
          <p className="mb-4 inline-block rounded-full bg-emerald-100 px-4 py-1 text-sm font-medium text-emerald-800">
            Para clínicas veterinárias
          </p>
          <h1 className="text-4xl font-bold leading-tight tracking-tight sm:text-5xl">
            Menos faltas. Mais pets cuidados no dia certo.
          </h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-zinc-600">
            O PataAgenda organiza consultas, vacinas e retornos da sua clínica,
            confirma cada horário pelo WhatsApp e lembra o tutor na data certa.
          </p>
          <div className="mt-8 flex flex-wrap gap-4">
            <a
              href="#agendar"
              className="rounded-full bg-emerald-600 px-7 py-3.5 font-semibold text-white transition hover:bg-emerald-700"
            >
              Agendar uma consulta
            </a>
            <a
              href="#beneficios"
              className="rounded-full border border-emerald-600 px-7 py-3.5 font-semibold text-emerald-700 transition hover:bg-emerald-100"
            >
              Como funciona
            </a>
          </div>
        </div>

        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/10">
          <div className="mb-5 flex items-center justify-between">
            <h2 className="font-semibold">Agenda de hoje</h2>
            <span className="rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
              {horariosAgenda.length} atendimentos
            </span>
          </div>
          <ul className="space-y-3">
            {horariosAgenda.map((item) => (
              <li
                key={item.hora}
                className="flex items-center justify-between rounded-2xl bg-emerald-50 px-4 py-3"
              >
                <div>
                  <p className="font-semibold">
                    {item.hora} · {item.pet}
                  </p>
                  <p className="text-sm text-zinc-600">{item.servico}</p>
                </div>
                <span
                  className={
                    item.status === "Confirmado"
                      ? "rounded-full bg-emerald-600 px-3 py-1 text-xs font-medium text-white"
                      : "rounded-full bg-amber-100 px-3 py-1 text-xs font-medium text-amber-800"
                  }
                >
                  {item.status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section id="beneficios" className="mx-auto w-full max-w-6xl px-6 pb-20">
        <div className="grid gap-6 md:grid-cols-3">
          {beneficios.map((item) => (
            <article key={item.titulo} className="rounded-3xl bg-white p-6 shadow-sm">
              <h3 className="text-lg font-semibold">{item.titulo}</h3>
              <p className="mt-2 leading-relaxed text-zinc-600">{item.texto}</p>
            </article>
          ))}
        </div>
      </section>

      <section id="agendar" className="mx-auto w-full max-w-3xl px-6 pb-20">
        <div className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/10 sm:p-10">
          <h2 className="text-3xl font-bold tracking-tight">
            Agende um atendimento
          </h2>
          <p className="mt-3 leading-relaxed text-zinc-600">
            Preencha os dados abaixo. A clínica confirma o horário pelo
            WhatsApp informado.
          </p>

          {agendamento ? (
            <div className="mt-8 rounded-2xl bg-emerald-50 p-6">
              <p className="text-lg font-semibold text-emerald-800">
                ✅ Agendamento solicitado com sucesso!
              </p>
              <p className="mt-3 leading-relaxed text-zinc-700">
                {agendamento.pet} ({agendamento.especie.toLowerCase()}) tem{" "}
                {agendamento.servico.toLowerCase()} marcado para{" "}
                <strong>{formatarData(agendamento.data)}</strong> às{" "}
                <strong>{agendamento.horario}</strong>. Enviaremos a
                confirmação para o WhatsApp de {agendamento.tutor}.
              </p>
              <button
                type="button"
                onClick={novoAgendamento}
                className="mt-6 rounded-full bg-emerald-600 px-6 py-3 font-semibold text-white transition hover:bg-emerald-700"
              >
                Fazer outro agendamento
              </button>
            </div>
          ) : (
            <form onSubmit={enviarFormulario} noValidate className="mt-8 space-y-5">
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="tutor" className="mb-2 block font-medium">
                    Nome do tutor *
                  </label>
                  <input
                    id="tutor"
                    name="tutor"
                    type="text"
                    value={formulario.tutor}
                    onChange={atualizarCampo}
                    placeholder="Ex.: Maria Silva"
                    className={estiloCampo}
                  />
                </div>

                <div>
                  <label htmlFor="whatsapp" className="mb-2 block font-medium">
                    WhatsApp com DDD *
                  </label>
                  <input
                    id="whatsapp"
                    name="whatsapp"
                    type="tel"
                    value={formulario.whatsapp}
                    onChange={atualizarCampo}
                    placeholder="Ex.: (11) 99999-9999"
                    className={estiloCampo}
                  />
                </div>

                <div>
                  <label htmlFor="pet" className="mb-2 block font-medium">
                    Nome do pet *
                  </label>
                  <input
                    id="pet"
                    name="pet"
                    type="text"
                    value={formulario.pet}
                    onChange={atualizarCampo}
                    placeholder="Ex.: Thor"
                    className={estiloCampo}
                  />
                </div>

                <div>
                  <label htmlFor="especie" className="mb-2 block font-medium">
                    Espécie
                  </label>
                  <select
                    id="especie"
                    name="especie"
                    value={formulario.especie}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option>Cachorro</option>
                    <option>Gato</option>
                    <option>Outro</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="servico" className="mb-2 block font-medium">
                    Tipo de atendimento
                  </label>
                  <select
                    id="servico"
                    name="servico"
                    value={formulario.servico}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    {servicos.map((servico) => (
                      <option key={servico}>{servico}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="data" className="mb-2 block font-medium">
                    Data *
                  </label>
                  <input
                    id="data"
                    name="data"
                    type="date"
                    value={formulario.data}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  />
                </div>

                <div>
                  <label htmlFor="horario" className="mb-2 block font-medium">
                    Horário *
                  </label>
                  <select
                    id="horario"
                    name="horario"
                    value={formulario.horario}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option value="">Selecione um horário</option>
                    {horariosDisponiveis.map((horario) => (
                      <option key={horario}>{horario}</option>
                    ))}
                  </select>
                </div>
              </div>

              <label className="flex cursor-pointer items-start gap-3 rounded-2xl bg-red-50 p-4 text-red-900">
                <input
                  name="urgente"
                  type="checkbox"
                  checked={formulario.urgente}
                  onChange={atualizarCampo}
                  className="mt-1 h-5 w-5 accent-red-600"
                />
                <span>
                  <strong>O pet está com sintomas urgentes</strong>
                  <span className="block text-sm leading-relaxed">
                    Dificuldade para respirar, sangramento, convulsão,
                    atropelamento ou desmaio.
                  </span>
                </span>
              </label>

              {formulario.urgente && (
                <p role="alert" className="rounded-2xl bg-red-600 p-4 font-medium text-white">
                  🚨 Não espere o agendamento. Ligue para a clínica agora ou
                  leve o pet imediatamente ao atendimento de emergência.
                </p>
              )}

              {erro && (
                <p role="alert" className="rounded-2xl bg-amber-100 p-4 font-medium text-amber-900">
                  {erro}
                </p>
              )}

              <button
                type="submit"
                disabled={enviando || formulario.urgente}
                className="w-full rounded-full bg-emerald-600 px-7 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {enviando ? "Enviando..." : "Solicitar agendamento"}
              </button>

              <p className="text-center text-sm text-zinc-500">
                Demonstração de portfólio: nenhum dado é enviado ou armazenado.
              </p>
            </form>
          )}
        </div>
      </section>

      <footer className="border-t border-emerald-100 px-6 py-8 text-center text-sm text-zinc-500">
        🐾 PataAgenda — projeto de portfólio com dados fictícios.
      </footer>
    </main>
  );
}