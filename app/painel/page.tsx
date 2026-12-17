"use client";

import {
  ChangeEvent,
  FormEvent,
  useEffect,
  useMemo,
  useState,
} from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

type Status = "Aguardando" | "Confirmado" | "Concluído" | "Cancelado";

type Atendimento = {
  id: string;
  data: string;
  horario: string;
  duracao: number;
  deslocamento: number;
  tutor: string;
  whatsapp: string;
  pet: string;
  especie: string;
  servico: string;
  endereco: string;
  bairro: string;
  valor: number;
  formaPagamento: string;
  pago: boolean;
  status: Status;
  observacoes: string;
};

type AtendimentoBanco = {
  id: string;
  data: string;
  horario: string;
  duracao: number;
  deslocamento: number;
  tutor: string;
  whatsapp: string;
  pet: string;
  especie: string;
  servico: string;
  endereco: string;
  bairro: string;
  valor: number | string;
  forma_pagamento: string;
  pago: boolean;
  status: Status;
  observacoes: string;
};

type Formulario = {
  data: string;
  horario: string;
  duracao: string;
  deslocamento: string;
  tutor: string;
  whatsapp: string;
  pet: string;
  especie: string;
  servico: string;
  endereco: string;
  bairro: string;
  valor: string;
  formaPagamento: string;
  pago: boolean;
  status: Status;
  observacoes: string;
};

const servicos = [
  "Consulta a domicílio",
  "Vacinação",
  "Retorno",
  "Coleta de exames",
  "Aplicação de medicamento",
  "Curativo",
  "Eutanásia humanizada",
  "Outro",
];

function hojeISO() {
  const hoje = new Date();
  const ano = hoje.getFullYear();
  const mes = String(hoje.getMonth() + 1).padStart(2, "0");
  const dia = String(hoje.getDate()).padStart(2, "0");
  return `${ano}-${mes}-${dia}`;
}

function formularioVazio(): Formulario {
  return {
    data: "",
    horario: "09:00",
    duracao: "60",
    deslocamento: "30",
    tutor: "",
    whatsapp: "",
    pet: "",
    especie: "Cachorro",
    servico: servicos[0],
    endereco: "",
    bairro: "",
    valor: "",
    formaPagamento: "Pix",
    pago: false,
    status: "Confirmado",
    observacoes: "",
  };
}

function minutosDoHorario(horario: string) {
  const [hora, minuto] = horario.split(":").map(Number);
  return hora * 60 + minuto;
}

function horarioDeMinutos(total: number) {
  const hora = String(Math.floor(total / 60)).padStart(2, "0");
  const minuto = String(total % 60).padStart(2, "0");
  return `${hora}:${minuto}`;
}

function formatarData(data: string) {
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarMoeda(valor: number) {
  return valor.toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function converterDoBanco(item: AtendimentoBanco): Atendimento {
  return {
    id: item.id,
    data: item.data,
    horario: item.horario.slice(0, 5),
    duracao: item.duracao,
    deslocamento: item.deslocamento,
    tutor: item.tutor,
    whatsapp: item.whatsapp,
    pet: item.pet,
    especie: item.especie,
    servico: item.servico,
    endereco: item.endereco,
    bairro: item.bairro,
    valor: Number(item.valor),
    formaPagamento: item.forma_pagamento,
    pago: item.pago,
    status: item.status,
    observacoes: item.observacoes,
  };
}

const estiloCampo =
  "w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100";

const coresStatus: Record<Status, string> = {
  Aguardando: "bg-amber-100 text-amber-800",
  Confirmado: "bg-emerald-100 text-emerald-800",
  Concluído: "bg-zinc-200 text-zinc-700",
  Cancelado: "bg-red-100 text-red-700",
};

export default function Painel() {
  const router = useRouter();
  const [atendimentos, setAtendimentos] = useState<Atendimento[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [formulario, setFormulario] = useState<Formulario>(formularioVazio);
  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [dataSelecionada, setDataSelecionada] = useState("");
  const [busca, setBusca] = useState("");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  useEffect(() => {
    async function carregar() {
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (!session) {
        router.replace("/login");
        return;
      }

      const { data, error } = await supabase
        .from("atendimentos")
        .select("*")
        .order("data", { ascending: true })
        .order("horario", { ascending: true });

      if (error) {
        setErro(
          "Não foi possível carregar os atendimentos. Confira a conexão e recarregue a página."
        );
      } else {
        setAtendimentos(
          (data as AtendimentoBanco[]).map(converterDoBanco)
        );
      }

      setCarregando(false);
    }

    setDataSelecionada(hojeISO());
    setFormulario((anterior) => ({ ...anterior, data: hojeISO() }));

    carregar();
  }, [router]);

  const atendimentosDoDia = useMemo(() => {
    const termo = busca.trim().toLowerCase();
    return atendimentos
      .filter((item) => item.data === dataSelecionada)
      .filter((item) => {
        if (!termo) return true;
        return [item.tutor, item.pet, item.bairro, item.servico]
          .join(" ")
          .toLowerCase()
          .includes(termo);
      })
      .sort((a, b) => a.horario.localeCompare(b.horario));
  }, [atendimentos, dataSelecionada, busca]);

  const resumo = useMemo(() => {
    const validos = atendimentosDoDia.filter(
      (item) => item.status !== "Cancelado"
    );
    return {
      total: validos.length,
      confirmados: validos.filter((item) => item.status === "Confirmado")
        .length,
      aReceber: validos
        .filter((item) => !item.pago)
        .reduce((soma, item) => soma + item.valor, 0),
      recebido: validos
        .filter((item) => item.pago)
        .reduce((soma, item) => soma + item.valor, 0),
    };
  }, [atendimentosDoDia]);

  function atualizarCampo(
    evento: ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) {
    const { name, value, type } = evento.target;
    const novoValor =
      type === "checkbox"
        ? (evento.target as HTMLInputElement).checked
        : value;
    setFormulario((anterior) => ({ ...anterior, [name]: novoValor }));
    setErro("");
    setMensagem("");
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro("");
    setMensagem("");

    if (
      !formulario.tutor.trim() ||
      !formulario.pet.trim() ||
      !formulario.endereco.trim() ||
      !formulario.data ||
      !formulario.horario
    ) {
      setErro("Preencha tutor, pet, endereço, data e horário.");
      return;
    }

    const valor = Number(formulario.valor.replace(",", "."));
    if (Number.isNaN(valor) || valor < 0) {
      setErro("Informe um valor válido para o atendimento.");
      return;
    }

    const inicioNovo = minutosDoHorario(formulario.horario);
    const fimNovo =
      inicioNovo +
      Number(formulario.duracao) +
      Number(formulario.deslocamento);

    const conflito = atendimentos.find((item) => {
      if (item.id === editandoId || item.data !== formulario.data) {
        return false;
      }
      if (item.status === "Cancelado" || formulario.status === "Cancelado") {
        return false;
      }
      const inicioExistente = minutosDoHorario(item.horario);
      const fimExistente =
        inicioExistente + item.duracao + item.deslocamento;
      return inicioNovo < fimExistente && inicioExistente < fimNovo;
    });

    if (conflito) {
      setErro(
        `Conflito de horário com ${conflito.pet} às ${conflito.horario}, contando atendimento e deslocamento.`
      );
      return;
    }

    const dados = {
      data: formulario.data,
      horario: formulario.horario,
      duracao: Number(formulario.duracao),
      deslocamento: Number(formulario.deslocamento),
      tutor: formulario.tutor.trim(),
      whatsapp: formulario.whatsapp.trim(),
      pet: formulario.pet.trim(),
      especie: formulario.especie,
      servico: formulario.servico,
      endereco: formulario.endereco.trim(),
      bairro: formulario.bairro.trim(),
      valor,
      forma_pagamento: formulario.formaPagamento,
      pago: formulario.pago,
      status: formulario.status,
      observacoes: formulario.observacoes.trim(),
      updated_at: new Date().toISOString(),
    };

    setSalvando(true);

    const resposta = editandoId
      ? await supabase
          .from("atendimentos")
          .update(dados)
          .eq("id", editandoId)
          .select()
          .single()
      : await supabase
          .from("atendimentos")
          .insert(dados)
          .select()
          .single();

    setSalvando(false);

    if (resposta.error || !resposta.data) {
      setErro(
        "Não foi possível salvar no banco de dados. Confira a conexão e tente de novo."
      );
      return;
    }

    const salvo = converterDoBanco(resposta.data as AtendimentoBanco);

    if (editandoId) {
      setAtendimentos((anteriores) =>
        anteriores.map((item) => (item.id === editandoId ? salvo : item))
      );
      setMensagem("Atendimento atualizado na nuvem.");
    } else {
      setAtendimentos((anteriores) => [...anteriores, salvo]);
      setMensagem("Atendimento cadastrado na nuvem.");
    }

    setDataSelecionada(salvo.data);
    setFormulario({ ...formularioVazio(), data: salvo.data });
    setEditandoId(null);
  }

  function editar(item: Atendimento) {
    setEditandoId(item.id);
    setFormulario({
      data: item.data,
      horario: item.horario,
      duracao: String(item.duracao),
      deslocamento: String(item.deslocamento),
      tutor: item.tutor,
      whatsapp: item.whatsapp,
      pet: item.pet,
      especie: item.especie,
      servico: item.servico,
      endereco: item.endereco,
      bairro: item.bairro,
      valor: String(item.valor).replace(".", ","),
      formaPagamento: item.formaPagamento,
      pago: item.pago,
      status: item.status,
      observacoes: item.observacoes,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function cancelarEdicao() {
    setEditandoId(null);
    setFormulario(formularioVazio());
    setErro("");
  }

  async function excluir(item: Atendimento) {
    const confirmou = window.confirm(
      `Excluir o atendimento de ${item.pet} às ${item.horario}?`
    );
    if (!confirmou) return;

    const { error } = await supabase
      .from("atendimentos")
      .delete()
      .eq("id", item.id);

    if (error) {
      setErro("Não foi possível excluir. Confira a conexão e tente de novo.");
      return;
    }

    setAtendimentos((anteriores) =>
      anteriores.filter((atual) => atual.id !== item.id)
    );
    if (editandoId === item.id) cancelarEdicao();
    setMensagem("Atendimento excluído.");
  }

  async function alterarStatus(id: string, status: Status) {
    const { error } = await supabase
      .from("atendimentos")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      setErro("Não foi possível mudar o status. Tente de novo.");
      return;
    }

    setAtendimentos((anteriores) =>
      anteriores.map((item) => (item.id === id ? { ...item, status } : item))
    );
  }

  async function alternarPago(item: Atendimento) {
    const { error } = await supabase
      .from("atendimentos")
      .update({
        pago: !item.pago,
        updated_at: new Date().toISOString(),
      })
      .eq("id", item.id);

    if (error) {
      setErro("Não foi possível mudar o pagamento. Tente de novo.");
      return;
    }

    setAtendimentos((anteriores) =>
      anteriores.map((atual) =>
        atual.id === item.id ? { ...atual, pago: !atual.pago } : atual
      )
    );
  }

  async function sair() {
    await supabase.auth.signOut();
    router.replace("/login");
    router.refresh();
  }

  function linkWhatsApp(item: Atendimento) {
    const digitos = item.whatsapp.replace(/\D/g, "");
    const numero = digitos.startsWith("55") ? digitos : `55${digitos}`;
    const texto = encodeURIComponent(
      `Olá, ${item.tutor}! Confirmando o atendimento do(a) ${item.pet} no dia ${formatarData(item.data)} às ${item.horario}. Qualquer mudança, me avisa por aqui. 🐾`
    );
    return `https://wa.me/${numero}?text=${texto}`;
  }

  function linkMapa(item: Atendimento) {
    const destino = encodeURIComponent(`${item.endereco}, ${item.bairro}`);
    return `https://www.google.com/maps/search/?api=1&query=${destino}`;
  }

  if (carregando) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-emerald-50 px-6 text-zinc-900">
        <p className="rounded-3xl bg-white p-8 font-semibold shadow-xl shadow-emerald-900/10">
          🐾 Carregando seus atendimentos...
        </p>
      </main>
    );
  }

  return (
    <main className="min-h-screen bg-emerald-50 text-zinc-900">
      <header className="mx-auto flex w-full max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-6">
        <span className="text-xl font-bold tracking-tight">
          🐾 Pata<span className="text-emerald-600">Agenda</span>
          <span className="ml-3 rounded-full bg-emerald-100 px-3 py-1 text-xs font-medium text-emerald-800">
            Painel da veterinária
          </span>
        </span>
        <div className="flex flex-wrap gap-3">
          <Link
            href="/"
            className="rounded-full border border-emerald-600 px-5 py-2.5 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
          >
            Ver página pública
          </Link>
          <button
            type="button"
            onClick={sair}
            className="rounded-full bg-zinc-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-zinc-700"
          >
            Sair
          </button>
        </div>
      </header>

      <section className="mx-auto w-full max-w-7xl px-6 pb-16">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Atendimentos no dia</p>
            <p className="mt-1 text-3xl font-bold">{resumo.total}</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Confirmados</p>
            <p className="mt-1 text-3xl font-bold">{resumo.confirmados}</p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">A receber</p>
            <p className="mt-1 text-3xl font-bold">
              {formatarMoeda(resumo.aReceber)}
            </p>
          </div>
          <div className="rounded-3xl bg-white p-5 shadow-sm">
            <p className="text-sm text-zinc-500">Já recebido</p>
            <p className="mt-1 text-3xl font-bold text-emerald-700">
              {formatarMoeda(resumo.recebido)}
            </p>
          </div>
        </div>

        <div className="mt-8 grid items-start gap-8 lg:grid-cols-[420px_1fr]">
          <form
            onSubmit={salvar}
            className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/10"
          >
            <h1 className="text-2xl font-bold tracking-tight">
              {editandoId ? "Editar atendimento" : "Novo atendimento"}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-zinc-600">
              Cadastre a visita a domicílio. O sistema avisa se houver
              conflito contando o deslocamento.
            </p>

            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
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
                  <input
                    id="horario"
                    name="horario"
                    type="time"
                    value={formulario.horario}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  />
                </div>
                <div>
                  <label htmlFor="duracao" className="mb-2 block font-medium">
                    Duração
                  </label>
                  <select
                    id="duracao"
                    name="duracao"
                    value={formulario.duracao}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option value="30">30 min</option>
                    <option value="45">45 min</option>
                    <option value="60">1 hora</option>
                    <option value="90">1h30</option>
                    <option value="120">2 horas</option>
                  </select>
                </div>
                <div>
                  <label
                    htmlFor="deslocamento"
                    className="mb-2 block font-medium"
                  >
                    Deslocamento
                  </label>
                  <select
                    id="deslocamento"
                    name="deslocamento"
                    value={formulario.deslocamento}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option value="0">Sem deslocamento</option>
                    <option value="15">15 min</option>
                    <option value="30">30 min</option>
                    <option value="45">45 min</option>
                    <option value="60">1 hora</option>
                  </select>
                </div>
              </div>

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
                  WhatsApp do tutor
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

              <div className="grid grid-cols-2 gap-4">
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
              </div>

              <div>
                <label htmlFor="servico" className="mb-2 block font-medium">
                  Serviço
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
                <label htmlFor="endereco" className="mb-2 block font-medium">
                  Endereço *
                </label>
                <input
                  id="endereco"
                  name="endereco"
                  type="text"
                  value={formulario.endereco}
                  onChange={atualizarCampo}
                  placeholder="Rua, número e complemento"
                  className={estiloCampo}
                />
              </div>

              <div>
                <label htmlFor="bairro" className="mb-2 block font-medium">
                  Bairro / cidade
                </label>
                <input
                  id="bairro"
                  name="bairro"
                  type="text"
                  value={formulario.bairro}
                  onChange={atualizarCampo}
                  placeholder="Ex.: Centro"
                  className={estiloCampo}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="valor" className="mb-2 block font-medium">
                    Valor (R$)
                  </label>
                  <input
                    id="valor"
                    name="valor"
                    type="text"
                    inputMode="decimal"
                    value={formulario.valor}
                    onChange={atualizarCampo}
                    placeholder="Ex.: 180,00"
                    className={estiloCampo}
                  />
                </div>
                <div>
                  <label
                    htmlFor="formaPagamento"
                    className="mb-2 block font-medium"
                  >
                    Pagamento
                  </label>
                  <select
                    id="formaPagamento"
                    name="formaPagamento"
                    value={formulario.formaPagamento}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option>Pix</option>
                    <option>Cartão</option>
                    <option>Dinheiro</option>
                    <option>Transferência</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label htmlFor="status" className="mb-2 block font-medium">
                    Status
                  </label>
                  <select
                    id="status"
                    name="status"
                    value={formulario.status}
                    onChange={atualizarCampo}
                    className={estiloCampo}
                  >
                    <option>Aguardando</option>
                    <option>Confirmado</option>
                    <option>Concluído</option>
                    <option>Cancelado</option>
                  </select>
                </div>
                <label className="flex cursor-pointer items-center gap-3 self-end rounded-xl bg-emerald-50 px-4 py-3 font-medium">
                  <input
                    name="pago"
                    type="checkbox"
                    checked={formulario.pago}
                    onChange={atualizarCampo}
                    className="h-5 w-5 accent-emerald-600"
                  />
                  Já foi pago
                </label>
              </div>

              <div>
                <label
                  htmlFor="observacoes"
                  className="mb-2 block font-medium"
                >
                  Observações
                </label>
                <textarea
                  id="observacoes"
                  name="observacoes"
                  value={formulario.observacoes}
                  onChange={atualizarCampo}
                  placeholder="Alergias, comportamento, portaria, ponto de referência..."
                  rows={3}
                  className={estiloCampo}
                />
              </div>

              {erro && (
                <p
                  role="alert"
                  className="rounded-2xl bg-red-100 p-4 font-medium text-red-800"
                >
                  {erro}
                </p>
              )}
              {mensagem && (
                <p className="rounded-2xl bg-emerald-100 p-4 font-medium text-emerald-800">
                  ✅ {mensagem}
                </p>
              )}

              <button
                type="submit"
                disabled={salvando}
                className="w-full rounded-full bg-emerald-600 px-7 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {salvando
                  ? "Salvando na nuvem..."
                  : editandoId
                    ? "Salvar alterações"
                    : "Cadastrar atendimento"}
              </button>

              {editandoId && (
                <button
                  type="button"
                  onClick={cancelarEdicao}
                  className="w-full rounded-full border border-zinc-300 px-7 py-3 font-semibold transition hover:bg-zinc-100"
                >
                  Cancelar edição
                </button>
              )}
            </div>
          </form>

          <div className="rounded-3xl bg-white p-6 shadow-xl shadow-emerald-900/10">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-bold tracking-tight">
                  Rota do dia
                </h2>
                <p className="mt-1 text-sm text-zinc-600">
                  {formatarData(dataSelecionada)} · em ordem de horário
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <input
                  type="date"
                  value={dataSelecionada}
                  onChange={(evento) =>
                    setDataSelecionada(evento.target.value)
                  }
                  className="rounded-xl border border-zinc-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
                <input
                  type="search"
                  value={busca}
                  onChange={(evento) => setBusca(evento.target.value)}
                  placeholder="Buscar tutor, pet ou bairro"
                  className="rounded-xl border border-zinc-300 px-4 py-3 outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div className="mt-6 space-y-4">
              {atendimentosDoDia.length === 0 && (
                <div className="rounded-2xl bg-emerald-50 p-8 text-center text-zinc-600">
                  <p className="text-lg font-semibold text-zinc-800">
                    Nenhum atendimento neste dia.
                  </p>
                  <p className="mt-2">
                    Cadastre a primeira visita no formulário ao lado.
                  </p>
                </div>
              )}

              {atendimentosDoDia.map((item) => {
                const fim = minutosDoHorario(item.horario) + item.duracao;
                return (
                  <article
                    key={item.id}
                    className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <p className="text-lg font-bold">
                          {item.horario}–{horarioDeMinutos(fim)} · {item.pet}
                          <span className="ml-2 text-sm font-medium text-zinc-500">
                            {item.especie}
                          </span>
                        </p>
                        <p className="mt-1 text-zinc-700">
                          {item.servico} · tutor: {item.tutor}
                        </p>
                        <p className="mt-1 text-sm text-zinc-600">
                          📍 {item.endereco}
                          {item.bairro ? ` — ${item.bairro}` : ""} ·{" "}
                          {item.deslocamento} min de deslocamento
                        </p>
                        {item.observacoes && (
                          <p className="mt-2 rounded-xl bg-white p-3 text-sm text-zinc-700">
                            {item.observacoes}
                          </p>
                        )}
                      </div>
                      <div className="text-right">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-semibold ${coresStatus[item.status]}`}
                        >
                          {item.status}
                        </span>
                        <p className="mt-3 font-bold">
                          {formatarMoeda(item.valor)}
                        </p>
                        <p className="text-sm text-zinc-600">
                          {item.formaPagamento} ·{" "}
                          {item.pago ? "pago ✅" : "a receber"}
                        </p>
                      </div>
                    </div>

                    <div className="mt-4 flex flex-wrap items-center gap-2">
                      <select
                        value={item.status}
                        onChange={(evento) =>
                          alterarStatus(
                            item.id,
                            evento.target.value as Status
                          )
                        }
                        className="rounded-full border border-zinc-300 bg-white px-4 py-2 text-sm font-medium outline-none focus:border-emerald-600"
                      >
                        <option>Aguardando</option>
                        <option>Confirmado</option>
                        <option>Concluído</option>
                        <option>Cancelado</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => alternarPago(item)}
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-emerald-700 transition hover:bg-emerald-100"
                      >
                        {item.pago
                          ? "Desmarcar pagamento"
                          : "Marcar como pago"}
                      </button>

                      {item.whatsapp && (
                        <a
                          href={linkWhatsApp(item)}
                          target="_blank"
                          rel="noreferrer"
                          className="rounded-full bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-700"
                        >
                          WhatsApp do tutor
                        </a>
                      )}

                      <a
                        href={linkMapa(item)}
                        target="_blank"
                        rel="noreferrer"
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
                      >
                        Abrir no mapa
                      </a>

                      <button
                        type="button"
                        onClick={() => editar(item)}
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-zinc-700 transition hover:bg-zinc-100"
                      >
                        Editar
                      </button>

                      <button
                        type="button"
                        onClick={() => excluir(item)}
                        className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                      >
                        Excluir
                      </button>
                    </div>
                  </article>
                );
              })}
            </div>

            <p className="mt-6 rounded-2xl bg-emerald-50 p-4 text-sm leading-relaxed text-emerald-900">
              ☁️ Os atendimentos agora ficam salvos na nuvem, protegidos pelo
              login. O mesmo painel pode ser aberto no computador e no celular.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}