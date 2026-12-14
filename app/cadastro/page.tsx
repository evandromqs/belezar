import Link from "next/link";
import FormAcao from "@/components/FormAcao";
import { cadastrar } from "../actions";

export const metadata = { title: "Criar conta" };

export default async function Cadastro({ searchParams }: { searchParams: Promise<{ tipo?: string; proximo?: string }> }) {
  const { tipo, proximo = "" } = await searchParams;
  const dono = tipo === "dono";
  return (
    <div className="pagina"><div className="estreito">
      <h1>{dono ? "Cadastre seu salão" : "Criar conta"}</h1>
      <p className="suave">{dono ? "Crie sua conta de salão e, no próximo passo, cadastre serviços e equipe." : "Com a conta você agenda, acompanha e cancela seus horários."}</p>
      <div className="cartao">
        <FormAcao action={cadastrar} rotulo={dono ? "Criar conta do salão" : "Criar conta"}>
          <input type="hidden" name="papel" value={dono ? "dono" : "cliente"} />
          <input type="hidden" name="proximo" value={proximo} />
          <div className="campo"><label htmlFor="nome">Seu nome</label><input id="nome" name="nome" required autoComplete="name" /></div>
          <div className="campo"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
          <div className="campo"><label htmlFor="tel">Telefone <span className="suave">(opcional)</span></label><input id="tel" name="telefone" inputMode="tel" autoComplete="tel" /></div>
          <div className="campo"><label htmlFor="senha">Senha</label><input id="senha" name="senha" type="password" minLength={6} required autoComplete="new-password" /></div>
        </FormAcao>
      </div>
      <p className="centro suave" style={{ marginTop: 18 }}>
        Já tem conta? <Link href="/entrar">Entrar</Link><br />
        {dono ? <Link href="/cadastro">Sou cliente</Link> : <Link href="/cadastro?tipo=dono">Sou dono(a) de salão</Link>}
      </p>
    </div></div>
  );
}
