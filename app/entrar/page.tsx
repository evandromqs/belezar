import Link from "next/link";
import FormAcao from "@/components/FormAcao";
import { entrar } from "../actions";

export const metadata = { title: "Entrar" };

export default async function Entrar({ searchParams }: { searchParams: Promise<{ proximo?: string }> }) {
  const { proximo = "" } = await searchParams;
  return (
    <div className="pagina"><div className="estreito">
      <h1>Entrar</h1>
      <div className="cartao">
        <FormAcao action={entrar} rotulo="Entrar">
          <input type="hidden" name="proximo" value={proximo} />
          <div className="campo"><label htmlFor="email">E-mail</label><input id="email" name="email" type="email" required autoComplete="email" /></div>
          <div className="campo"><label htmlFor="senha">Senha</label><input id="senha" name="senha" type="password" required autoComplete="current-password" /></div>
        </FormAcao>
      </div>
      <p className="centro suave" style={{ marginTop: 18 }}>Ainda não tem conta? <Link href={`/cadastro${proximo ? `?proximo=${encodeURIComponent(proximo)}` : ""}`}>Criar conta</Link></p>
    </div></div>
  );
}
