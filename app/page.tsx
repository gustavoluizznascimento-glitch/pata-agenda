const horarios = [
  { hora: "09:00", pet: "Thor", servico: "Vacina V10", status: "Confirmado" },
  { hora: "10:30", pet: "Mel", servico: "Consulta de rotina", status: "Confirmado" },
  { hora: "14:00", pet: "Simba", servico: "Retorno pós-cirúrgico", status: "Aguardando" },
  { hora: "15:30", pet: "Luna", servico: "Banho e tosa", status: "Confirmado" },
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

export default function Home() {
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
              4 atendimentos
            </span>
          </div>
          <ul className="space-y-3">
            {horarios.map((item) => (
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
    </main>
  );
}
