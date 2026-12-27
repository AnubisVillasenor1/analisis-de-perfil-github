from datetime import datetime, timezone
import unittest

from latam_aegis.native_ml_governance import (
    GENESIS_SHA3_512, GovernanceDenied, HashChain, authorize_operation,
    canonical_json, require_training_consent, sha3_512_hex,
)


def make_manifest():
    return {
        "dataset_id": "dataset-1",
        "territory_id": "F4",
        "content_digest": {"algorithm": "sha-256", "value": "a" * 64},
        "consent": {
            "status": "verified",
            "purpose": "model_training",
            "consent_ref": "consent-1",
            "verified_by": "reviewer-1",
            "evidence_digest": "b" * 64,
            "expires_at": "2099-01-01T00:00:00Z",
            "revoked_at": None,
        },
    }


class NativeMLGovernanceTests(unittest.TestCase):
    def test_gate_denies_when_any_control_is_false(self):
        result = authorize_operation(
            operation="predict", subject_id="model-1", policy_id="CROWN-v1",
            identity_verified=True, policy_allows=True,
            evidence_verified=False, safety_passed=True,
        )
        self.assertFalse(result.allowed)
        self.assertEqual(result.reason, "DENY:evidence")

    def test_gate_allows_only_all_controls_true(self):
        result = authorize_operation(
            operation="predict", subject_id="model-1", policy_id="CROWN-v1",
            identity_verified=True, policy_allows=True,
            evidence_verified=True, safety_passed=True,
        )
        self.assertTrue(result.allowed)

    def test_consent_matches_dataset_territory_purpose_and_digest(self):
        require_training_consent(
            make_manifest(), expected_dataset_id="dataset-1", expected_territory="F4",
            expected_purpose="model_training", expected_digest="a" * 64,
            now=datetime(2026, 1, 1, tzinfo=timezone.utc),
        )
        with self.assertRaisesRegex(GovernanceDenied, "DATASET_DIGEST_MISMATCH"):
            require_training_consent(
                make_manifest(), expected_dataset_id="dataset-1", expected_territory="F4",
                expected_purpose="model_training", expected_digest="c" * 64,
            )

    def test_consent_unknown_revoked_and_expired_is_denied(self):
        for key, value, code in [
            ("status", "unknown", "TRAINING_CONSENT_NOT_VERIFIED"),
            ("revoked_at", "2026-01-01T00:00:00Z", "CONSENT_REVOKED"),
            ("expires_at", "2020-01-01T00:00:00Z", "CONSENT_EXPIRED"),
        ]:
            manifest = make_manifest()
            manifest["consent"][key] = value
            with self.subTest(code=code):
                with self.assertRaisesRegex(GovernanceDenied, code):
                    require_training_consent(
                        manifest, expected_dataset_id="dataset-1", expected_territory="F4",
                        expected_purpose="model_training", expected_digest="a" * 64,
                        now=datetime(2026, 1, 1, tzinfo=timezone.utc),
                    )

    def test_hash_chain_detects_mutation_and_reordering(self):
        chain = HashChain()
        first = chain.append({"action": "model.evaluate", "model_id": "m-1"})
        second = chain.append({"action": "model.approve", "model_id": "m-1"})
        self.assertEqual(len(first["event_hash"]), 128)
        self.assertTrue(HashChain.verify([first, second]))
        changed = {**second, "event": {"action": "model.promote"}}
        self.assertFalse(HashChain.verify([first, changed]))
        self.assertFalse(HashChain.verify([second, first]))
        self.assertTrue(HashChain.verify([], previous_hash=GENESIS_SHA3_512))

    def test_canonical_json_is_stable_and_rejects_nan(self):
        self.assertEqual(canonical_json({"b": 2, "a": 1}), b'{"a":1,"b":2}')
        with self.assertRaises(ValueError):
            canonical_json({"invalid": float("nan")})
        self.assertEqual(sha3_512_hex("TAMV"), sha3_512_hex("TAMV"))


if __name__ == "__main__":
    unittest.main()
