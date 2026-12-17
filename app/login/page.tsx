"use client";

import { FormEvent, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { supabase } from "../../lib/supabase";

export default function Login() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [entrando, setEntrando] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) {
        router.replace("/painel");
      }
    });
  }, [router]);

  async function entrar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    setErro("");
    setEntrando(true);

    const { error } = await supabase.auth.signInWithPassword({
      email: email.trim(),
      password: senha,
    });

    setEntrando(false);

    if (error) {
      setErro(
        "Não foi possível entrar. Confira o e-mail e a senha e tente de novo."
      );
      return;
    }

    router.replace("/painel");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-emerald-50 px-6 text-zinc-900">
      <form
        onSubmit={entrar}
        className="w-full max-w-md rounded-3xl bg-white p-8 shadow-xl shadow-emerald-900/10"
      >
        <p className="text-center text-2xl font-bold tracking-tight">
          🐾 Pata<span className="text-emerald-600">Agenda</span>
        </p>
        <h1 className="mt-4 text-center text-xl font-bold">
          Entrar no painel
        </h1>
        <p className="mt-2 text-center text-sm leading-relaxed text-zinc-600">
          Acesso restrito à veterinária. Use o e-mail e a senha cadastrados.
        </p>

        <div className="mt-6 space-y-4">
          <div>
            <label htmlFor="email" className="mb-2 block font-medium">
              E-mail
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(evento) => setEmail(evento.target.value)}
              placeholder="seu@email.com"
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
            />
          </div>

          <div>
            <label htmlFor="senha" className="mb-2 block font-medium">
              Senha
            </label>
            <input
              id="senha"
              type="password"
              autoComplete="current-password"
              required
              value={senha}
              onChange={(evento) => setSenha(evento.target.value)}
              placeholder="Sua senha"
              className="w-full rounded-xl border border-zinc-300 bg-white px-4 py-3 text-zinc-900 outline-none transition focus:border-emerald-600 focus:ring-2 focus:ring-emerald-100"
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

          <button
            type="submit"
            disabled={entrando}
            className="w-full rounded-full bg-emerald-600 px-7 py-4 font-semibold text-white transition hover:bg-emerald-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {entrando ? "Entrando..." : "Entrar"}
          </button>
        </div>
      </form>
    </main>
  );
}