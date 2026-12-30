import { NextResponse } from "next/server";
import { encerrarSessaoAdmin } from "../../../../lib/auth";

export async function POST() {
  try {
    await encerrarSessaoAdmin();

    return NextResponse.json({
      sucesso: true,
      mensagem: "Sessão encerrada.",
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
