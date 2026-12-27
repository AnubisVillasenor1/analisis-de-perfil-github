"""Fail-closed Native ML governance helpers for TAMV Isabella.

These deterministic helpers validate local evidence. They do not replace the
authoritative identity, CROWN policy, consent registry or durable BookPI store.
"""
from __future__ import annotations

from dataclasses import dataclass
from datetime import datetime, timezone
import hashlib
import json
from typing import Any, Mapping

GENESIS_SHA3_512 = "0" * 128


class GovernanceDenied(PermissionError):
    """Raised when required governance evidence is missing or invalid."""


@dataclass(frozen=True)
class GovernanceDecision:
    allowed: bool
    operation: str
    subject_id: str
    policy_id: str
    reason: str
    decided_at_utc: str


def canonical_json(value: Any) -> bytes:
    """Return stable JSON bytes and reject non-JSON numeric values."""
    return json.dumps(
        value, ensure_ascii=False, sort_keys=True, separators=(",", ":"), allow_nan=False
    ).encode("utf-8")


def _utc_now() -> str:
    return datetime.now(timezone.utc).isoformat(timespec="seconds").replace("+00:00", "Z")


def authorize_operation(
    *, operation: str, subject_id: str, policy_id: str,
    identity_verified: bool, policy_allows: bool,
    evidence_verified: bool, safety_passed: bool,
) -> GovernanceDecision:
    """Allow only when all four controls are explicitly true and identifiers valid."""
    controls = {
        "identity": identity_verified,
        "policy": policy_allows,
        "evidence": evidence_verified,
        "safety": safety_passed,
    }
    denied = [name for name, value in controls.items() if value is not True]
    identifiers_valid = all(
        isinstance(value, str) and bool(value.strip())
        for value in (operation, subject_id, policy_id)
    )
    allowed = not denied and identifiers_valid
    reason = "ALLOW_ALL_GATES_PASSED" if allowed else "DENY:" + ",".join(
        denied or ["IDENTIFIERS_REQUIRED"]
    )
    return GovernanceDecision(
        allowed, operation, subject_id, policy_id, reason, _utc_now()
    )


def require_training_consent(
    manifest: Mapping[str, Any], *, expected_dataset_id: str,
    expected_territory: str, expected_purpose: str,
    expected_digest: str, now: datetime | None = None,
) -> None:
    """Fail closed unless manifest evidence matches the requested training scope.

    Production callers MUST additionally query the authoritative consent registry
    for current grant, expiry, scope and revocation state.
    """
    consent = manifest.get("consent")
    if not isinstance(consent, Mapping):
        raise GovernanceDenied("TRAINING_CONSENT_MISSING")
    if consent.get("status") != "verified":
        raise GovernanceDenied("TRAINING_CONSENT_NOT_VERIFIED")
    if manifest.get("dataset_id") != expected_dataset_id:
        raise GovernanceDenied("DATASET_ID_MISMATCH")
    if manifest.get("territory_id") != expected_territory:
        raise GovernanceDenied("TERRITORY_MISMATCH")
    if consent.get("purpose") != expected_purpose:
        raise GovernanceDenied("CONSENT_PURPOSE_MISMATCH")

    digest = manifest.get("content_digest")
    if not isinstance(digest, Mapping):
        raise GovernanceDenied("DATASET_DIGEST_MISSING")
    algorithm = digest.get("algorithm")
    expected_len = {"sha-256": 64, "sha3-512": 128}.get(algorithm)
    if expected_len is None:
        raise GovernanceDenied("DATASET_DIGEST_ALGORITHM_UNSUPPORTED")
    actual = digest.get("value")
    if not isinstance(actual, str) or len(actual) != expected_len:
        raise GovernanceDenied("DATASET_DIGEST_INVALID")
    if any(c not in "0123456789abcdefABCDEF" for c in actual + expected_digest):
        raise GovernanceDenied("DATASET_DIGEST_INVALID")
    if len(expected_digest) != expected_len or actual.lower() != expected_digest.lower():
        raise GovernanceDenied("DATASET_DIGEST_MISMATCH")

    for key, code in (
        ("consent_ref", "CONSENT_REFERENCE_MISSING"),
        ("verified_by", "CONSENT_VERIFIER_MISSING"),
    ):
        if not isinstance(consent.get(key), str) or not consent[key].strip():
            raise GovernanceDenied(code)
    evidence_digest = consent.get("evidence_digest")
    if not isinstance(evidence_digest, str) or len(evidence_digest) != 64:
        raise GovernanceDenied("CONSENT_EVIDENCE_DIGEST_INVALID")
    if any(c not in "0123456789abcdefABCDEF" for c in evidence_digest):
        raise GovernanceDenied("CONSENT_EVIDENCE_DIGEST_INVALID")

    revoked_at = consent.get("revoked_at")
    if revoked_at is not None:
        raise GovernanceDenied("CONSENT_REVOKED")
    expires_at = consent.get("expires_at")
    if expires_at:
        try:
            expiry = datetime.fromisoformat(str(expires_at).replace("Z", "+00:00"))
        except ValueError as exc:
            raise GovernanceDenied("CONSENT_EXPIRY_INVALID") from exc
        instant = now or datetime.now(timezone.utc)
        if expiry.tzinfo is None or expiry <= instant:
            raise GovernanceDenied("CONSENT_EXPIRED")


def sha3_512_hex(value: bytes | str) -> str:
    raw = value.encode("utf-8") if isinstance(value, str) else value
    return hashlib.sha3_512(raw).hexdigest()


class HashChain:
    """In-process tamper-evident chain; not durable, signed or distributed."""
    def __init__(self, previous_hash: str = GENESIS_SHA3_512, sequence: int = 0):
        if len(previous_hash) != 128 or any(c not in "0123456789abcdef" for c in previous_hash.lower()):
            raise ValueError("PREVIOUS_HASH_INVALID")
        if sequence < 0:
            raise ValueError("SEQUENCE_INVALID")
        self._previous_hash = previous_hash.lower()
        self._sequence = sequence

    def append(self, event: Mapping[str, Any]) -> dict[str, Any]:
        if not isinstance(event, Mapping) or not event:
            raise ValueError("EVENT_INVALID")
        payload = {
            "sequence": self._sequence + 1,
            "previous_hash": self._previous_hash,
            "event": dict(event),
        }
        digest = sha3_512_hex(canonical_json(payload))
        record = {**payload, "event_hash": digest}
        self._sequence = payload["sequence"]
        self._previous_hash = digest
        return record

    @staticmethod
    def verify(
        records: list[Mapping[str, Any]], *,
        previous_hash: str = GENESIS_SHA3_512, start_sequence: int = 0,
    ) -> bool:
        expected_prev, expected_seq = previous_hash.lower(), start_sequence
        for record in records:
            try:
                seq = record["sequence"]
                prev = record["previous_hash"]
                event = record["event"]
                digest = record["event_hash"]
            except (KeyError, TypeError):
                return False
            if seq != expected_seq + 1 or prev != expected_prev or not isinstance(event, Mapping):
                return False
            expected = sha3_512_hex(canonical_json({
                "sequence": seq, "previous_hash": prev, "event": dict(event)
            }))
            if expected != digest:
                return False
            expected_seq, expected_prev = seq, digest
        return True
