import { NextResponse } from "next/server";
import {
  encerrarSessaoAdmin,
  encerrarSessaoAssinante,
} from "../../../../lib/auth";

export async function POST() {
  try {
    await encerrarSessaoAdmin();
    await encerrarSessaoAssinante();

    return NextResponse.json({
      sucesso: true,
      mensagem: "Sessão encerrada com sucesso.",
    });
  } catch (error) {
    console.error("Erro ao encerrar sessão:", error);

    return NextResponse.json(
      {
        sucesso: false,
        mensagem: "Não foi possível encerrar a sessão.",
      },
      { status: 500 }
    );
  }
}
