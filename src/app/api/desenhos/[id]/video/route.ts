import { NextResponse } from "next/server";
import { prisma } from "../../../../../lib/prisma";
import { verificarAcessoReproducao } from "../../../../../lib/playback-auth";

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const acesso = await verificarAcessoReproducao();

    if (!acesso) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Faça login para assistir." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const idDesenho = Number(id);

    if (!Number.isSafeInteger(idDesenho) || idDesenho <= 0) {
      return NextResponse.json(
        { sucesso: false, mensagem: "ID de desenho inválido." },
        { status: 400 }
      );
    }

    const desenho = await prisma.desenhos.findUnique({
      where: { id_desenho: idDesenho },
      select: {
        id_desenho: true,
        video_url: true,
      },
    });

    if (!desenho) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Desenho não encontrado." },
        { status: 404 }
      );
    }

    if (!desenho.video_url) {
      return NextResponse.json(
        { sucesso: false, mensagem: "Vídeo não disponível." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      sucesso: true,
      video_url: desenho.video_url,
    });
  } catch (error) {
    console.error("Erro ao liberar vídeo:", error);

    return NextResponse.json(
      { sucesso: false, mensagem: "Não foi possível carregar o vídeo." },
      { status: 500 }
    );
  }
}
