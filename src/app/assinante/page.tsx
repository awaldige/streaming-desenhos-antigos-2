"use client";

import { useEffect, useState } from "react";

export default function PaginaAssinante() {
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [verificando, setVerificando] = useState(true);
  const [autenticado, setAutenticado] = useState(false);
  const [nome, setNome] = useState("");

  useEffect(() => {
    async function verificarSessao() {
      try {
        const resposta = await fetch("/api/assinante/sessao", {
          cache: "no-store",
        });

        if (!resposta.ok) return;

        const dados = await resposta.json();

        if (dados.autenticado) {
          setAutenticado(true);
          setNome(dados.nome || "Assinante");
        }
      } catch (error) {
        console.error("Erro ao verificar sessão:", error);
      } finally {
        setVerificando(false);
      }
    }

    verificarSessao();
  }, []);

  async function entrar(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setErro("");
    setCarregando(true);

    try {
      const resposta = await fetch("/api/assinante/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ login, senha }),
      });

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso) {
        setErro(dados.mensagem || "Não foi possível entrar.");
        return;
      }

      const parametros = new URLSearchParams(window.location.search);
      const retorno = parametros.get("retorno");

      if (retorno && retorno.startsWith("/") && !retorno.startsWith("//")) {
        window.location.href = retorno;
      } else {
        window.location.href = "/";
      }
    } catch {
      setErro("Erro de conexão. Tente novamente.");
    } finally {
      setCarregando(false);
    }
  }

  async function sair() {
    setErro("");
    setCarregando(true);

    try {
      const resposta = await fetch("/api/assinante/logout", {
        method: "POST",
      });

      if (!resposta.ok) {
        throw new Error("Não foi possível encerrar a sessão.");
      }

      setAutenticado(false);
      setNome("");
      setLogin("");
      setSenha("");
    } catch (error) {
      setErro(
        error instanceof Error
          ? error.message
          : "Erro ao encerrar a sessão."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="subscriber-page">
      <div className="subscriber-card">
        <div className="subscriber-brand">
          DA <span>DESENHOS ANTIGOS</span>
        </div>

        {verificando ? (
          <p>Verificando sua sessão...</p>
        ) : autenticado ? (
          <>
            <span className="subscriber-kicker">ACESSO LIBERADO</span>

            <h1>Olá, {nome}!</h1>

            <p>
              Sua sessão está ativa. Você já pode assistir aos desenhos
              clássicos do nosso catálogo.
            </p>

            {erro && (
              <p className="subscriber-error" role="alert">
                {erro}
              </p>
            )}

            <a className="subscriber-main-link" href="/">
              Assistir aos desenhos
            </a>

            <button
              className="subscriber-logout-button"
              type="button"
              onClick={sair}
              disabled={carregando}
            >
              {carregando ? "Encerrando..." : "Encerrar sessão"}
            </button>
          </>
        ) : (
          <>
            <span className="subscriber-kicker">ÁREA EXCLUSIVA</span>

            <h1>Área do Assinante</h1>

            <p>
              Entre com seus dados para assistir aos desenhos clássicos.
            </p>

            <form onSubmit={entrar}>
              <label htmlFor="login">Login</label>
              <input
                id="login"
                type="text"
                value={login}
                onChange={(event) => setLogin(event.target.value)}
                autoComplete="username"
                required
              />

              <label htmlFor="senha">Senha</label>
              <input
                id="senha"
                type="password"
                value={senha}
                onChange={(event) => setSenha(event.target.value)}
                autoComplete="current-password"
                required
              />

              {erro && (
                <p className="subscriber-error" role="alert">
                  {erro}
                </p>
              )}

              <button type="submit" disabled={carregando}>
                {carregando ? "Entrando..." : "Entrar"}
              </button>
            </form>

            <a href="/">← Voltar ao catálogo</a>
          </>
        )}
      </div>
    </main>
  );
}
