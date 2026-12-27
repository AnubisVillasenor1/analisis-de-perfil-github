import { NextRequest, NextResponse } from "next/server";
import { analyzeGitHubProfile } from "@/lib/analisis-perfil.mjs";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const USERNAME = /^[a-z\d](?:[a-z\d-]{0,37}[a-z\d])?$/i;
const MAX_REPOSITORIES = 100;
const TIMEOUT_MS = 8_000;

async function githubJson(url: string, signal: AbortSignal) {
  const response = await fetch(url, {
    headers: {
      Accept: "application/vnd.github+json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "TAMV-GitHub-Profile-Audit",
    },
    signal,
    cache: "no-store",
  });
  if (!response.ok) {
    const error = new Error("GitHub API request failed") as Error & { status?: number; retryAfter?: string | null };
    error.status = response.status;
    error.retryAfter = response.headers.get("retry-after");
    throw error;
  }
  return response.json();
}

export async function GET(request: NextRequest) {
  const username = request.nextUrl.searchParams.get("username")?.trim() ?? "";
  if (!USERNAME.test(username)) {
    return NextResponse.json(
      { error: "Parámetro username inválido.", hint: "Usa un nombre de usuario público de GitHub." },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), TIMEOUT_MS);
  try {
    const encoded = encodeURIComponent(username);
    const [profile, repositories] = await Promise.all([
      githubJson(`https://api.github.com/users/${encoded}`, controller.signal),
      githubJson(`https://api.github.com/users/${encoded}/repos?per_page=${MAX_REPOSITORIES}&sort=updated&type=owner`, controller.signal),
    ]);
    if (!Array.isArray(repositories)) {
      return NextResponse.json({ error: "GitHub devolvió un formato de repositorios inesperado." }, { status: 502 });
    }
    const result = analyzeGitHubProfile(profile, repositories.slice(0, MAX_REPOSITORIES));
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "public, s-maxage=300, stale-while-revalidate=600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (error) {
    const failure = error as Error & { status?: number; retryAfter?: string | null };
    if (failure.name === "AbortError") {
      return NextResponse.json({ error: "GitHub excedió el tiempo máximo de respuesta.", retryable: true }, { status: 504 });
    }
    if (failure.status === 404) {
      return NextResponse.json({ error: "No se encontró el perfil público solicitado." }, { status: 404 });
    }
    if (failure.status === 403 || failure.status === 429) {
      return NextResponse.json(
        { error: "GitHub limitó temporalmente las consultas públicas.", retryable: true, retryAfter: failure.retryAfter ?? null },
        { status: 429, headers: { "Cache-Control": "no-store" } },
      );
    }
    console.error("[api/analisis-perfil]", failure.message);
    return NextResponse.json({ error: "No fue posible completar el análisis con GitHub.", retryable: true }, { status: 502 });
  } finally {
    clearTimeout(timeout);
  }
}
