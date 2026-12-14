import Link from "next/link";
import ListaEspera from "@/components/ListaEspera";
import { um } from "@/lib/db";

export const dynamic = "force-dynamic";
const VAGAS = 10;

export default async function Home() {
  const ocupadas = Math.min(VAGAS, ((await um("SELECT COUNT(*) AS n FROM saloes WHERE fundador = 1"))!.n as number));
  const restantes = VAGAS - ocupadas;
  const espera = (await um("SELECT COUNT(*) AS n FROM lista_espera"))!.n as number;
  return (
    <>
      <section className="hero">
        <div className="container grade">
          <div>
            <span className="selo">✦ Plano Fundador · {restantes > 0 ? `${restantes} de ${VAGAS} vagas abertas` : "vagas esgotadas — entre na lista"}</span>
            <h1>Sua agenda cheia, sem uma mensagem no WhatsApp.</h1>
            <p className="lead">O Belezar deixa seus clientes escolherem serviço, profissional e um horário realmente livre — a qualquer hora, direto do celular. Você só aparece para atender.</p>
            <div className="linha" style={{ justifyContent: "flex-start", gap: 12 }}>
              <a href="#plano" className="btn grande">Garantir minha vaga fundadora</a>
              <Link href="/saloes" className="btn sec grande">Sou cliente: ver salões</Link>
            </div>
            <p className="pequeno suave" style={{ marginTop: 16 }}>30 dias grátis · depois R$ 39/mês, preço travado por 12 meses</p>
          </div>
          <div className="mock" aria-hidden="true">
            <strong style={{ fontFamily: "Georgia,serif", fontSize: "1.2rem" }}>Agenda de hoje</strong>
            <div className="it"><span><b>09:00</b> Corte feminino</span><span>Ana · Camila</span></div>
            <div className="it"><span><b>10:30</b> Coloração</span><span>Beatriz · Rafa</span></div>
            <div className="it"><span><b>13:00</b> Manicure + pedicure</span><span>Luiza · Dani</span></div>
            <div className="it" style={{ background: "var(--rosa-claro)" }}><span><b>15:30</b> Escova</span><span>🔔 novo agendamento</span></div>
          </div>
        </div>
      </section>

      <section className="secao" id="como">
        <div className="container">
          <h2 className="centro">Simples para quem agenda. Simples para quem atende.</h2>
          <p className="centro suave" style={{ maxWidth: 620, margin: "0 auto 36px" }}>Sem aplicativo para baixar, sem troca de mensagens e sem horário marcado em dobro.</p>
          <div className="tres">
            <div className="cartao"><div className="icone">💇</div><h3>Cliente escolhe</h3><p className="suave">Serviço, profissional, dia e um horário que realmente está livre. Confirmação na hora.</p></div>
            <div className="cartao"><div className="icone">📅</div><h3>Agenda organizada</h3><p className="suave">Veja o dia de cada profissional em uma tela. Cancelamentos liberam o horário automaticamente.</p></div>
            <div className="cartao"><div className="icone">💸</div><h3>Preço claro</h3><p className="suave">Cadastre serviços com valor e duração. O cliente já sabe quanto vai pagar e quanto tempo leva.</p></div>
          </div>
        </div>
      </section>

      <section className="secao alt">
        <div className="container grade2" style={{ alignItems: "center", gap: 48 }}>
          <div>
            <h2>Para donos de salão</h2>
            <p className="suave">Cadastre seu salão em minutos: horário de funcionamento, serviços com preço e duração e sua equipe. A página de agendamento fica pronta para você divulgar no Instagram e no WhatsApp.</p>
          </div>
          <ul style={{ listStyle: "none", padding: 0, margin: 0, display: "grid", gap: 10 }}>
            {["Página própria de agendamento do salão", "Serviços com preço e duração", "Cada profissional com seus serviços", "Agenda do dia por profissional", "Cancelamento com liberação imediata do horário", "Funciona perfeitamente no celular"].map((t) => (
              <li key={t} style={{ display: "flex", gap: 10 }}><span style={{ color: "var(--ok)", fontWeight: 700 }}>✓</span>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <section className="secao" id="plano">
        <div className="container">
          <div className="plano">
            <div>
              <span className="selo">✦ Plano Fundador</span>
              <h2>Os 10 primeiros salões entram com preço de fundador.</h2>
              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <span className="preco">R$ 39</span><span>/mês</span>
              </div>
              <ul>
                <li><b>30 dias grátis</b> para testar com seus clientes</li>
                <li>Depois, <b>R$ 39 por mês — travado por 12 meses</b></li>
                <li>Agendamentos, serviços e profissionais sem limite</li>
                <li>Seu salão entre os primeiros na vitrine</li>
              </ul>
              <div className="barra" role="progressbar" aria-valuenow={ocupadas} aria-valuemax={VAGAS}><i style={{ width: `${(ocupadas / VAGAS) * 100}%` }} /></div>
              <p className="pequeno" style={{ opacity: .85 }}>
                {ocupadas} de {VAGAS} vagas preenchidas{espera > 0 ? ` · ${espera} salão${espera > 1 ? "ões" : ""} na lista de espera` : ""}
              </p>
              {restantes > 0 && <Link href="/cadastro?tipo=dono" className="btn ouro grande" style={{ marginTop: 10 }}>Cadastrar meu salão agora</Link>}
            </div>
            <div className="cartao" id="lista-espera">
              <h3>Lista de espera</h3>
              <p className="suave">{restantes > 0 ? "Prefere reservar com calma? Deixe seus dados e falamos com você." : "As 10 vagas já foram preenchidas. Entre na lista e seja avisado quando abrir uma."}</p>
              <ListaEspera />
            </div>
          </div>
        </div>
      </section>

      <section className="secao alt">
        <div className="container estreito" style={{ maxWidth: 760 }}>
          <h2 className="centro">Perguntas frequentes</h2>
          <details><summary>Como funciona o Plano Fundador?</summary><p className="suave">Os 10 primeiros salões usam o Belezar de graça por 30 dias. Depois, pagam R$ 39 por mês, e esse valor fica travado por 12 meses, independentemente de reajustes futuros.</p></details>
          <details><summary>Preciso informar cartão para começar?</summary><p className="suave">Não. Você cadastra o salão e começa a receber agendamentos. Antes do fim dos 30 dias, combinamos com você a forma de pagamento.</p></details>
          <details><summary>O cliente precisa criar conta?</summary><p className="suave">Sim, uma conta rápida com e-mail e senha. É assim que ele consegue ver e cancelar os próprios horários.</p></details>
          <details><summary>E se eu quiser cancelar?</summary><p className="suave">Sem fidelidade durante o teste. Cancele quando quiser.</p></details>
        </div>
      </section>
    </>
  );
}
