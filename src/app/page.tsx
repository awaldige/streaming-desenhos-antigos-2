
"use client";

import { useEffect, useState } from "react";

type Estudio = {
  id_estudio: number;
  nome: string;
};

type Criador = {
  id_criador: number;
  nome: string;
};

type Desenho = {
  id_desenho: number;
  nome: string;
  ano_lancamento: number | null;
  descricao: string | null;
  imagem: string | null;
  estudios: Estudio[];
  criadores: Criador[];
};

type UsuarioSessao = {
  nome: string;
  nivel: "admin" | "assinante";
};

type Colecao = {
  titulo: string;
  itens: Desenho[];
  id: string;
};

function obterIniciais(nome: string) {
  return (
    nome
      .trim()
      .split(/\s+/)
      .filter(Boolean)
      .slice(0, 2)
      .map((parte) => parte[0])
      .join("")
      .toUpperCase() || "U"
  );
}

const cores = [
  "poster-red",
  "poster-blue",
  "poster-purple",
  "poster-orange",
  "poster-green",
];

function normalizarTexto(texto: string) {
  return texto
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .trim();
}

function obterImagemUrl(imagem: string | null, nome: string) {
  const nomeImagem =
    imagem || (nome.trim() === "Tom & Jerry" ? "tom-e-jerry.png" : null);

  if (!nomeImagem) return null;

  if (
    nomeImagem.startsWith("http://") ||
    nomeImagem.startsWith("https://")
  ) {
    return nomeImagem;
  }

  return `/imagens/${encodeURIComponent(nomeImagem)}`;
}

function obterVideoEmbedUrl(videoUrl: string) {
  try {
    const url = new URL(videoUrl);

    let videoId: string | null = null;

    if (
      url.hostname === "youtu.be" ||
      url.hostname === "www.youtu.be"
    ) {
      videoId = url.pathname.split("/").filter(Boolean).pop() || null;
    } else if (
      url.hostname.includes("youtube.com") ||
      url.hostname.includes("youtube-nocookie.com")
    ) {
      videoId =
        url.searchParams.get("v") ||
        url.pathname.split("/").filter(Boolean).pop() ||
        null;
    }

    if (!videoId) return "";

    return `https://www.youtube.com/embed/${encodeURIComponent(videoId)}`;
  } catch {
    return "";
  }
}

export default function Home() {
  const [intro, setIntro] = useState(true);
  const [desenhos, setDesenhos] = useState<Desenho[]>([]);
  const [desenhoDestaque, setDesenhoDestaque] =
    useState<Desenho | null>(null);

  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const [busca, setBusca] = useState("");
  const [mostrarSugestoes, setMostrarSugestoes] = useState(false);

  const [desenhoSelecionado, setDesenhoSelecionado] =
    useState<Desenho | null>(null);

  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [carregandoVideo, setCarregandoVideo] = useState(false);
  const [erroVideo, setErroVideo] = useState("");

  const [usuario, setUsuario] = useState<UsuarioSessao | null>(null);
  const [sessaoVerificada, setSessaoVerificada] = useState(false);
  const [menuPerfilAberto, setMenuPerfilAberto] = useState(false);

  // Encerrar sessão.
  const sair = async () => {
    try {
      const resposta = await fetch("/api/assinante/logout", {
        method: "POST",
      });

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso) {
        throw new Error(
          dados.mensagem || "Não foi possível encerrar a sessão."
        );
      }

      window.location.href = "/";
    } catch (error) {
      console.error("Erro ao sair:", error);
      alert("Não foi possível encerrar a sessão.");
    }
  };

  // Abrir vídeo com verificação de autenticação.
  const assistirDesenho = async () => {
    if (!desenhoSelecionado) return;

    setVideoUrl(null);
    setErroVideo("");
    setCarregandoVideo(true);

    try {
      const id = desenhoSelecionado.id_desenho;

      const resposta = await fetch(`/api/desenhos/${id}/video`, {
        cache: "no-store",
      });

      if (resposta.status === 401) {
        const retorno = `/?assistir=${id}`;

        window.location.href = `/assinante?retorno=${encodeURIComponent(retorno)}`;
        return;
      }

      const dados = await resposta.json();

      if (!resposta.ok || !dados.sucesso || !dados.video_url) {
        throw new Error(
          dados.mensagem || "Não foi possível carregar o vídeo."
        );
      }

      setVideoUrl(dados.video_url);
    } catch (error) {
      console.error("Erro ao solicitar vídeo:", error);

      setErroVideo(
        error instanceof Error
          ? error.message
          : "Não foi possível carregar o vídeo."
      );
    } finally {
      setCarregandoVideo(false);
    }
  };

  // Selecionar ou fechar detalhes.
  const selecionarDesenho = (desenho: Desenho | null) => {
    setDesenhoSelecionado(desenho);
    setVideoUrl(null);
    setErroVideo("");
    setCarregandoVideo(false);
  };

  // Intro.
  useEffect(() => {
    const timer = setTimeout(() => setIntro(false), 3200);

    return () => clearTimeout(timer);
  }, []);

  // Verificar sessão depois da hidratação.
  useEffect(() => {
    let ativo = true;

    async function carregarSessao() {
      try {
        const resposta = await fetch("/api/assinante/sessao", {
          cache: "no-store",
        });

        if (!resposta.ok) {
          if (ativo) setUsuario(null);
          return;
        }

        const dados = await resposta.json();

        if (!ativo) return;

        if (
          dados.autenticado &&
          typeof dados.nome === "string" &&
          (dados.nivel === "admin" || dados.nivel === "assinante")
        ) {
          setUsuario({
            nome: dados.nome,
            nivel: dados.nivel,
          });
        } else {
          setUsuario(null);
        }
      } catch (error) {
        console.error("Erro ao carregar perfil:", error);

        if (ativo) setUsuario(null);
      } finally {
        if (ativo) setSessaoVerificada(true);
      }
    }

    carregarSessao();

    return () => {
      ativo = false;
    };
  }, []);

  // Carregar desenhos.
  useEffect(() => {
    let ativo = true;

    async function carregarDesenhos() {
      try {
        const resposta = await fetch("/api/desenhos", {
          cache: "no-store",
        });

        if (!resposta.ok) {
          throw new Error("Não foi possível consultar o catálogo.");
        }

        const dados = await resposta.json();

        if (!dados.sucesso || !Array.isArray(dados.desenhos)) {
          throw new Error("A resposta da API está inválida.");
        }

        const lista: Desenho[] = dados.desenhos.map(
          (item: Desenho) => ({
            ...item,
            estudios: Array.isArray(item.estudios)
              ? item.estudios
              : [],
            criadores: Array.isArray(item.criadores)
              ? item.criadores
              : [],
          })
        );

        if (!ativo) return;

        setDesenhos(lista);

        const desenhosComCapa = lista.filter(
          (item) =>
            (typeof item.imagem === "string" &&
              item.imagem.trim() !== "") ||
            item.nome.trim() === "Tom & Jerry"
        );

        if (desenhosComCapa.length > 0) {
          const indiceAleatorio = Math.floor(
            Math.random() * desenhosComCapa.length
          );

          setDesenhoDestaque(desenhosComCapa[indiceAleatorio]);
        }
      } catch (error) {
        console.error("Erro ao carregar desenhos:", error);

        if (ativo) {
          setErro(
            "Não foi possível carregar os desenhos. Tente novamente."
          );
        }
      } finally {
        if (ativo) setCarregando(false);
      }
    }

    carregarDesenhos();

    return () => {
      ativo = false;
    };
  }, []);

  // Abrir automaticamente o desenho solicitado após o login.
  useEffect(() => {
    if (desenhos.length === 0) return;

    const parametros = new URLSearchParams(window.location.search);
    const id = Number(parametros.get("assistir"));

    if (!Number.isSafeInteger(id) || id <= 0) return;

    const desenho = desenhos.find(
      (item) => item.id_desenho === id
    );

    if (desenho) {
      selecionarDesenho(desenho);
      window.history.replaceState({}, "", "/");
    }
  }, [desenhos]);

  // Busca de desenhos.
  const desenhosFiltrados = desenhos.filter((item) =>
    normalizarTexto(item.nome).includes(normalizarTexto(busca))
  );

  const sugestoes = busca.trim()
    ? desenhosFiltrados.slice(0, 5)
    : [];

  // CATÁLOGO GERAL: cada desenho aparece uma única vez.
  const desenhosCatalogo = busca.trim()
    ? desenhosFiltrados
    : desenhos;

  // ESTÚDIOS: cria uma coleção independente para cada estúdio.
  const colecoesEstudios: Colecao[] = Array.from(
    new Map(
      desenhos
        .flatMap((desenho) => desenho.estudios)
        .map((estudio) => [estudio.id_estudio, estudio])
    ).values()
  )
    .sort((a, b) => a.nome.localeCompare(b.nome, "pt-BR"))
    .map((estudio) => ({
      titulo: estudio.nome,
      itens: desenhos.filter((desenho) =>
        desenho.estudios.some(
          (item) => item.id_estudio === estudio.id_estudio
        )
      ),
      id: `estudio-${estudio.id_estudio}`,
    }));

  // Navegação entre desenhos no modal.
  const indiceDesenhoSelecionado = desenhoSelecionado
    ? desenhos.findIndex(
        (item) => item.id_desenho === desenhoSelecionado.id_desenho
      )
    : -1;

  const navegarDesenho = (direcao: number) => {
    const novoIndice = indiceDesenhoSelecionado + direcao;

    if (novoIndice >= 0 && novoIndice < desenhos.length) {
      selecionarDesenho(desenhos[novoIndice]);
    }
  };

  // Imagens.
  const imagemSelecionadaUrl = desenhoSelecionado
    ? obterImagemUrl(
        desenhoSelecionado.imagem,
        desenhoSelecionado.nome
      )
    : null;

  const imagemDestaqueUrl = desenhoDestaque
    ? obterImagemUrl(
        desenhoDestaque.imagem,
        desenhoDestaque.nome
      )
    : null;

  // Descrição do destaque.
  const textoDescricaoDestaque =
    desenhoDestaque?.descricao?.trim() || "";

  const descricaoDestaque = textoDescricaoDestaque
    ? textoDescricaoDestaque.length > 180
      ? `${textoDescricaoDestaque.slice(0, 177)}...`
      : textoDescricaoDestaque
    : "Reviva as aventuras, os personagens inesquecíveis e a nostalgia dos grandes desenhos clássicos.";

  // Rolagem até uma seção.
  const irParaSecao = (id: string) => {
    document.getElementById(id)?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  // Componente visual reutilizado no catálogo e nos estúdios.
  const renderColecao = (colecao: Colecao) => (
    <div className="collection" id={colecao.id} key={colecao.id}>
      <h3>{colecao.titulo}</h3>

      <div className="poster-row">
        {colecao.itens.map((item, index) => {
          const imagemUrl = obterImagemUrl(
            item.imagem,
            item.nome
          );

          const nomesEstudios = item.estudios
            .map((estudio) => estudio.nome)
            .join(", ");

          return (
            <article
              className="poster-card"
              key={item.id_desenho}
              onClick={() => selecionarDesenho(item)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  selecionarDesenho(item);
                }
              }}
            >
              <div
                className={`poster-art ${cores[index % cores.length]}`}
                style={
                  imagemUrl
                    ? {
                        backgroundImage: `linear-gradient(0deg, #080808e8, #08080820 75%), url("${imagemUrl}")`,
                        backgroundSize: "cover",
                        backgroundPosition: "center",
                      }
                    : undefined
                }
              >
                <span className="poster-number">
                  {String(item.id_desenho).padStart(2, "0")}
                </span>

                <div className="poster-decoration">✦</div>

                <div className="poster-title">
                  {item.nome}
                </div>

                <span className="poster-year">
                  {item.ano_lancamento ?? "Ano não informado"}
                </span>
              </div>

              <div className="poster-info">
                <strong>{item.nome}</strong>

                <span>
                  {nomesEstudios || "Desenho clássico"}
                  {item.ano_lancamento
                    ? ` · ${item.ano_lancamento}`
                    : ""}
                </span>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );

  return (
    <main id="inicio">
      {intro && (
        <div className="intro-screen">
          <div className="intro-light" />

          <div className="intro-logo">
            D<span>A</span>
          </div>

          <div className="intro-caption">
            DESENHOS ANTIGOS
          </div>
        </div>
      )}

      {/* NAVEGAÇÃO */}
      <header className="navbar">
        <a className="brand" href="#inicio">
          <span className="brand-symbol">DA</span>

          <span>
            DESENHOS<span className="brand-light">ANTIGOS</span>
          </span>
        </a>

        <nav className="nav-links">
          <a className="active" href="#inicio">
            Início
          </a>

          <a href="#resultados-busca">
            Catálogo
          </a>

          <a href="#colecoes-estudios">
            Estúdios
          </a>
        </nav>

        <div className="nav-actions">
          {/* BUSCA */}
          <div className="search-wrapper">
            <input
              className="search-input"
              type="search"
              placeholder="Buscar desenhos..."
              aria-label="Buscar desenhos"
              value={busca}
              onChange={(e) => {
                setBusca(e.target.value);
                setMostrarSugestoes(true);
              }}
              onKeyDown={(e) => {
                if (e.key === "Enter") {
                  setMostrarSugestoes(false);
                  irParaSecao("resultados-busca");
                }

                if (e.key === "Escape") {
                  setMostrarSugestoes(false);
                }
              }}
              onFocus={() => {
                if (busca.trim()) {
                  setMostrarSugestoes(true);
                }
              }}
            />

            <button
              className="search-icon"
              type="button"
              aria-label="Ir para os resultados"
              onClick={() => {
                setMostrarSugestoes(false);
                irParaSecao("resultados-busca");
              }}
            >
              ⌕
            </button>

            {mostrarSugestoes && busca.trim() !== "" && (
              <div className="search-suggestions">
                {sugestoes.length > 0 ? (
                  sugestoes.map((item) => (
                    <button
                      key={item.id_desenho}
                      type="button"
                      className="search-suggestion"
                      onClick={() => {
                        setBusca(item.nome);
                        setMostrarSugestoes(false);
                        irParaSecao("resultados-busca");
                      }}
                    >
                      {item.nome}
                    </button>
                  ))
                ) : (
                  <div className="search-no-suggestion">
                    Nenhum desenho encontrado.
                  </div>
                )}
              </div>
            )}
          </div>

          {/* PERFIL */}
          {!sessaoVerificada ? (
            <div
              className="profile-button"
              aria-hidden="true"
              style={{ visibility: "hidden" }}
            >
              Entrar
            </div>
          ) : usuario ? (
            <div className="profile-area">
              <button
                type="button"
                className="profile-trigger"
                onClick={() =>
                  setMenuPerfilAberto((aberto) => !aberto)
                }
                aria-label="Abrir menu do perfil"
                aria-expanded={menuPerfilAberto}
                aria-haspopup="true"
              >
                <span className="profile-avatar">
                  {obterIniciais(usuario.nome)}
                </span>

                <span className="profile-details">
                  <strong>{usuario.nome}</strong>

                  <small>
                    {usuario.nivel === "admin"
                      ? "Administrador"
                      : "Assinante"}
                  </small>
                </span>

                <span className="profile-chevron">⌄</span>
              </button>

              {menuPerfilAberto && (
                <div className="profile-dropdown">
                  <a
                    href="/assinante"
                    onClick={() => setMenuPerfilAberto(false)}
                  >
                    Minha conta
                  </a>

                  <button type="button" onClick={sair}>
                    Sair
                  </button>
                </div>
              )}
            </div>
          ) : (
            <a
              className="profile-button"
              href="/assinante"
              aria-label="Entrar na sua conta"
              title="Entrar na sua conta"
            >
              Entrar
            </a>
          )}
        </div>
      </header>

      {/* DESTAQUE */}
      <section className="hero">
        <div
          className="hero-background"
          style={{
            backgroundImage: [
              "linear-gradient(90deg, #080808 0%, #080808f2 27%, #080808c9 43%, #08080855 68%, #08080830 100%)",
              "linear-gradient(0deg, #080808 0%, transparent 42%)",
              "radial-gradient(ellipse at 78% 45%, #e5091438 0%, transparent 42%)",
              ...(imagemDestaqueUrl
                ? [`url("${imagemDestaqueUrl}")`]
                : []),
            ].join(", "),
          }}
        />

        <div className="hero-content">
          <span className="eyebrow">
            <span />

            {desenhoDestaque
              ? "DESTAQUE ALEATÓRIO"
              : "UMA VIAGEM NO TEMPO"}
          </span>

          <h1>
            {desenhoDestaque?.nome || "OS CLÁSSICOS"}
            <br />

            <span>
              {desenhoDestaque?.ano_lancamento ?? "NUNCA MORREM."}
            </span>
          </h1>

          <p>{descricaoDestaque}</p>

          <div className="hero-buttons">
            <a
              className="btn-primary"
              href="#resultados-busca"
            >
              ▶ &nbsp; Explorar desenhos
            </a>

            <a
              className="btn-secondary"
              href="#colecoes-estudios"
            >
              ⓘ &nbsp; Ver estúdios
            </a>
          </div>

          <div className="hero-meta">
            {desenhos.length > 0
              ? `${desenhos.length} DESENHOS NO CATÁLOGO`
              : "UMA COLEÇÃO ESPECIAL DE GRANDES CLÁSSICOS"}
          </div>
        </div>

        <div className="hero-bottom-gradient" />

        <div className="hero-indicator">
          <span />
          <i />
          <i />
        </div>
      </section>

      {/* CATÁLOGO GERAL */}
      <section className="catalog" id="resultados-busca">
        <div className="section-heading">
          <div>
            <span className="section-kicker">
              ACERVO COMPLETO
            </span>

            <h2>
              Todos os <span>desenhos</span>
            </h2>
          </div>

          <a href="#colecoes-estudios">
            Explorar por estúdio →
          </a>
        </div>

        {carregando && (
          <p className="catalog-status">
            Carregando desenhos...
          </p>
        )}

        {erro && (
          <p className="catalog-status">
            {erro}
          </p>
        )}

        {!carregando && !erro && desenhos.length === 0 && (
          <p className="catalog-status">
            Nenhum desenho foi encontrado no catálogo.
          </p>
        )}

        {!carregando &&
          !erro &&
          busca.trim() !== "" &&
          desenhosFiltrados.length === 0 && (
            <p className="catalog-status">
              Nenhum desenho encontrado. Tente outro nome.
            </p>
          )}

        {!carregando &&
          !erro &&
          desenhosCatalogo.length > 0 &&
          renderColecao({
            titulo: busca.trim()
              ? "Resultados da busca"
              : "Todos os desenhos",
            itens: desenhosCatalogo,
            id: "colecao-catalogo",
          })}
      </section>

      {/* COLEÇÕES POR ESTÚDIO */}
      {!busca.trim() && (
        <section className="catalog" id="colecoes-estudios">
          <div className="section-heading">
            <div>
              <span className="section-kicker">
                NOSSAS COLEÇÕES
              </span>

              <h2>
                Explore por <span>estúdio</span>
              </h2>
            </div>

            <a href="#inicio">
              Voltar ao início ↑
            </a>
          </div>

          {!carregando &&
            !erro &&
            colecoesEstudios.map((colecao) =>
              colecao.itens.length > 0
                ? renderColecao(colecao)
                : null
            )}

          {!carregando &&
            !erro &&
            colecoesEstudios.length === 0 && (
              <p className="catalog-status">
                Ainda não existem desenhos associados a estúdios.
              </p>
            )}
        </section>
      )}

      {/* MODAL DE DETALHES */}
      {desenhoSelecionado && (
        <div
          className="details-overlay"
          onClick={() => selecionarDesenho(null)}
        >
          <div
            className="details-modal"
            role="dialog"
            aria-modal="true"
            aria-label={`Detalhes de ${desenhoSelecionado.nome}`}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              className="details-close"
              type="button"
              aria-label="Fechar detalhes"
              onClick={() => selecionarDesenho(null)}
            >
              ×
            </button>

            <div
              className="details-poster"
              style={
                imagemSelecionadaUrl
                  ? {
                      backgroundImage: `linear-gradient(0deg, #101010 0%, transparent 65%), url("${imagemSelecionadaUrl}")`,
                    }
                  : undefined
              }
            >
              {!imagemSelecionadaUrl && (
                <span className="details-no-image">
                  {desenhoSelecionado.nome}
                </span>
              )}
            </div>

            <div className="details-content">
              <span className="details-kicker">
                DESENHOS ANTIGOS
              </span>

              <h2>{desenhoSelecionado.nome}</h2>

              <p className="details-year">
                {desenhoSelecionado.ano_lancamento ??
                  "Ano não informado"}
              </p>

              <p className="details-description">
                {desenhoSelecionado.descricao ||
                  "Descrição ainda não disponível para este desenho."}
              </p>

              {/* VÍDEO */}
              <div className="details-video">
                {videoUrl ? (
                  <iframe
                    key={desenhoSelecionado.id_desenho}
                    src={obterVideoEmbedUrl(videoUrl)}
                    title={`Assistir ${desenhoSelecionado.nome}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                    loading="lazy"
                  />
                ) : (
                  <div className="details-video-access">
                    <button
                      type="button"
                      onClick={assistirDesenho}
                      disabled={carregandoVideo}
                    >
                      {carregandoVideo
                        ? "Verificando acesso..."
                        : "▶ Assistir"}
                    </button>

                    {erroVideo && (
                      <p role="alert">
                        {erroVideo}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* NAVEGAÇÃO */}
              <div className="details-navigation">
                <button
                  type="button"
                  className="details-nav-button"
                  onClick={() => navegarDesenho(-1)}
                  disabled={indiceDesenhoSelecionado <= 0}
                >
                  ← Anterior
                </button>

                <span className="details-nav-counter">
                  {indiceDesenhoSelecionado + 1} / {desenhos.length}
                </span>

                <button
                  type="button"
                  className="details-nav-button"
                  onClick={() => navegarDesenho(1)}
                  disabled={
                    indiceDesenhoSelecionado >= desenhos.length - 1
                  }
                >
                  Próximo →
                </button>
              </div>

              {/* INFORMAÇÕES */}
              <div className="details-metadata">
                <p>
                  <strong>Estúdios:</strong>{" "}

                  {desenhoSelecionado.estudios.length > 0
                    ? desenhoSelecionado.estudios
                        .map((estudio) => estudio.nome)
                        .join(", ")
                    : "Não informado"}
                </p>

                <p>
                  <strong>Criadores:</strong>{" "}

                  {desenhoSelecionado.criadores.length > 0
                    ? desenhoSelecionado.criadores
                        .map((criador) => criador.nome)
                        .join(", ")
                    : "Não informado"}
                </p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* RODAPÉ */}
      <footer className="footer">
        <div className="footer-brand">
          DA <span>DESENHOS ANTIGOS</span>
        </div>

        <p>
          Uma viagem pelos desenhos que nunca saem da memória.
        </p>

        <span>
          STREAMING DESENHOS ANTIGOS © 2026
        </span>
      </footer>
    </main>
  );
}
