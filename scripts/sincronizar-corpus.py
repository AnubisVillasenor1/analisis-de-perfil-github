#!/usr/bin/env python3
"""Copia módulos funcionales verificables del corpus local al hub y genera manifiesto de procedencia.

Regla de evidencia: la copia y sus pruebas locales acreditan implementación (M2) y,
cuando hay pruebas, verificación local (M3). No acreditan operación (M4) ni auditoría (M5).
"""
from __future__ import annotations

import hashlib
import json
from pathlib import Path

DESCARGAS = Path(r"C:\Users\tamvo\Downloads")
HUB = DESCARGAS / "analisis-de-perfil-github"
DEST = HUB / "lib" / "corpus-adaptado"
MANIFIESTO = HUB / "data" / "corpus-adaptado.json"

TS = [
    ("isabella-anubis/src/governance/deployment-gates.ts", "ts/deployment-gates.ts", "Gates de despliegue fail-closed"),
    ("isabella-anubis/src/lib/lib/governance/500-gates.ts", "ts/gates-500.ts", "Matriz 20 dominios x 25 controles = 500 gates"),
    ("isabella-anubis/src/federation/territory.ts", "ts/territory.ts", "Paquetes territoriales con hash de contenido"),
    ("isabella-anubis/src/lib/sha256.ts", "ts/sha256.ts", "Huella SHA-256 canónica"),
    ("isabella-anubis/src/bookpi/transparency.ts", "ts/bookpi-transparency.ts", "Transparency Log Merkle, inclusión y consistencia"),
    ("isabella-anubis/src/bookpi/types.ts", "ts/bookpi-types.ts", "Contratos de tipos BookPI"),
    ("isabella-anubis/src/lib/lib/governance/decision-ledger.ts", "ts/decision-ledger.ts", "Ledger encadenado de decisiones"),
    ("isabella-anubis/src/lib/lib/governance/ai-disclosure.ts", "ts/ai-disclosure.ts", "Divulgación de riesgo de decisión asistida"),
    ("isabella-anubis/src/lib/lib/policy/constitution.ts", "ts/constitution.ts", "Evaluación constitucional de readiness"),
    ("isabella-anubis/src/lib/lib/rbac.ts", "ts/rbac.ts", "Matriz RBAC y permisos"),
    ("isabella-anubis/src/lib/lib/abac.ts", "ts/abac.ts", "Políticas ABAC por atributos"),
    ("isabella-anubis/src/lib/lib/bookpi/canonical-payload.ts", "ts/bookpi-canonical-payload.ts", "Payload canónico BlockPI"),
    ("isabella-anubis/src/lib/lib/bookpi/types.ts", "ts/lib-bookpi-types.ts", "Tipos canónicos BlockPI"),
    ("tamv-creator-intelligence-skill/core/governance/contracts.ts", "ts/governance-contracts.ts", "Contratos de madurez y evidencia TAMV"),
    ("_zip-tci/tamv-creator-intelligence-main/tamv-pack/core/tamv-sovereign-core.ts", "ts/sovereign-core.ts", "Sobre PBKDF2-SHA384 + HMAC-SHA384"),
    ("isabella-anubis/src/security/egress-policy.ts", "ts/egress-policy.ts", "Política de egress con allow-list y clasificación de direcciones"),
    ("isabella-anubis/src/privacy/pii-redactor.ts", "ts/pii-redactor.ts", "Detección y redacción de PII mexicana (CURP, RFC, CLABE, tarjeta)"),
    ("isabella-anubis/src/governance/verifier.ts", "ts/verifier.ts", "Verificador de aplicación del SDK con hallazgos"),
    ("isabella-anubis/src/pipeline/task-graph.ts", "ts/task-graph.ts", "Grafo de tareas con validación DAG y ejecución acotada"),
    ("isabella-anubis/src/inference/context-budget.ts", "ts/context-budget.ts", "Presupuesto de contexto y tokens"),
    ("isabella-anubis/src/lib/lib/native-ml/governed-ml.ts", "ts/governed-ml.ts", "Trabajos ML gobernados, deriva y equidad"),
    ("isabella-anubis/src/lib/lib/api-catalog.ts", "ts/api-catalog.ts", "Catálogo de métodos API y estado de contrato"),
    ("isabella-anubis/src/terminus/erasure-code.ts", "ts/erasure-code.ts", "Codificación de borrado GF256 6/9"),
    ("isabella-anubis/src/lib/lib/jwt-verifier.ts", "ts/jwt-verifier.ts", "Firma y verificación JWT HS256/RS256"),
    ("isabella-anubis/src/hf-hub/catalog.ts", "ts/hf-hub-catalog.ts", "Catálogo y referencias verificadas de Hugging Face Hub"),
]

SQL_DIRS = [
    "isabella-anubis/ige-omega/migrations",
    "isabella-anubis/infra/db/migrations",
    "isabella-anubis/src/economy/revenue-fabric/migrations",
    "isabella-anubis/src/commerce/migrations",
]

PY_PACKAGE = "isabella-anubis/latam-aegis-x/src/latam_aegis"


def sha256(data: bytes) -> str:
    return hashlib.sha256(data).hexdigest()


def copiar(origen: Path, destino: Path, categoria: str, descripcion: str, cabecera: bool = True) -> dict:
    original = origen.read_bytes()
    destino.parent.mkdir(parents=True, exist_ok=True)
    texto = original.decode("utf-8")
    if cabecera and destino.suffix in {".ts", ".mjs", ".py", ".sql"}:
        marca = "//" if destino.suffix in {".ts", ".mjs"} else "--" if destino.suffix == ".sql" else "#"
        aviso = (
            f"{marca} PROCEDENCIA: corpus local -> {origen.relative_to(DESCARGAS).as_posix()}\n"
            f"{marca} Incorporado al hub TAMV para ejecución local; NO implica titularidad compartida\n"
            f"{marca} ni despliegue productivo. Ver data/corpus-adaptado.json.\n"
        )
        texto = aviso + texto
    contenido = texto.encode("utf-8")
    destino.write_bytes(contenido)
    return {
        "origen": origen.relative_to(DESCARGAS).as_posix(),
        "destino": destino.relative_to(HUB).as_posix(),
        "categoria": categoria,
        "descripcion": descripcion,
        "bytes": len(contenido),
        "sha256Origen": sha256(original),
        "sha256Destino": sha256(contenido),
        "estado": "M2-implementado-local",
    }


def main() -> None:
    registros = []
    for src, dst, desc in TS:
        origen = DESCARGAS / src
        if not origen.is_file():
            print("OMITIDO (ausente):", src)
            continue
        destino = DEST / dst
        reg = copiar(origen, destino, "typescript", desc)
        # Ajuste de importación relativa del payload canónico a los tipos copiados.
        if dst == "ts/bookpi-canonical-payload.ts":
            t = destino.read_text(encoding="utf-8").replace("from './types'", "from './lib-bookpi-types'")
            destino.write_text(t, encoding="utf-8")
            reg["sha256Destino"] = sha256(destino.read_bytes())
            reg["ajusteImport"] = "./types -> ./lib-bookpi-types"
        if dst == "ts/hf-hub-catalog.ts":
            t = destino.read_text(encoding="utf-8").replace(
                "import type { CapabilityDomain } from '../capabilities';",
                "type CapabilityDomain = string;",
            )
            destino.write_text(t, encoding="utf-8")
            reg["sha256Destino"] = sha256(destino.read_bytes())
            reg["ajusteImport"] = "tipo CapabilityDomain local (sin dependencia externa)"
        registros.append(reg)

    for carpeta in SQL_DIRS:
        base = DESCARGAS / carpeta
        if not base.is_dir():
            continue
        for origen in sorted(base.glob("*.sql")):
            destino = DEST / "sql" / f"{carpeta.split('/')[-2]}-{origen.name}" if "migrations" not in carpeta else DEST / "sql" / f"{carpeta.split('/')[-2]}-{origen.name}"
            registros.append(copiar(origen, destino, "sql", f"Migración SQL ({carpeta})"))

    base_py = DESCARGAS / PY_PACKAGE
    if base_py.is_dir():
        for origen in sorted(base_py.glob("*.py")):
            destino = DEST / "python" / "latam_aegis" / origen.name
            registros.append(copiar(origen, destino, "python", "Motor AEGIS de evaluación de seguridad"))
        for nombre, desc in [("README.md", "Documentación AEGIS"), ("pyproject.toml", "Manifiesto de dependencias AEGIS")]:
            origen = DESCARGAS / "isabella-anubis" / "latam-aegis-x" / nombre
            if origen.is_file():
                destino = DEST / "python" / nombre
                if nombre == "pyproject.toml":
                    destino = DEST / "python" / "latam-aegis-pyproject.toml"
                registros.append(copiar(origen, destino, "python", desc, cabecera=False))

    manifiesto = {
        "titularidad": "Edwin Oswaldo Castillo Trejo (Anubis Villaseñor)",
        "reglaEvidencia": "especificado != implementado != probado != en producción; copy local = M2, tests locales = M3",
        "aviso": "Código incorporado desde el corpus local con procedencia verificable. No se atribuyen despliegues productivos ni titularidad de terceros.",
        "total": len(registros),
        "porCategoria": {
            cat: sum(1 for r in registros if r["categoria"] == cat)
            for cat in sorted({r["categoria"] for r in registros})
        },
        "archivos": registros,
    }
    MANIFIESTO.write_text(json.dumps(manifiesto, ensure_ascii=False, indent=2) + "\n", encoding="utf-8")
    print("Adaptados:", len(registros), manifiesto["porCategoria"])


if __name__ == "__main__":
    main()
