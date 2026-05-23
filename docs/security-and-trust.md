# Security and Trust

OpenLOS is trust-sensitive software, but the MVP is intentionally modest. It records human attestations against frozen document versions and makes provenance visible. It does not verify identity, enforce legal signature workflows, or prevent all forms of document misuse.

## Local-First Trust Model

The MVP runs locally with SQLite. A local-first model reduces required third-party exposure and keeps first-run setup simple. The tradeoff is that the operator is responsible for protecting the local machine, database, exports, and backups.

## Frozen Versions

Drafts are editable. Frozen versions are immutable. An endorsement must attach to a frozen version, never a mutable draft. If a candidate edits the letter after freezing, the edited content needs a new version and new endorsements.

## Content Hashing

Each frozen version stores a content hash. The hash helps detect whether the exported or displayed content matches the frozen snapshot. Hashing is not a complete anti-tamper system by itself; it is provenance metadata that becomes more useful when paired with transparent export display and future verification tooling.

## Tokenized Links

Supporter review links should use high-entropy tokens and refer to a specific frozen version. Tokens automatically expire after 3 months. Production-grade storage hardening and revocation remain follow-up work.

## Endorsement Expiration

Supporters can set an endorsement expiration date from 14 days to 1 year, defaulting to 3 months from signing. Expired endorsements should not be treated as active. They may remain visible as expired so the record is not silently erased.

## Supporter-Controlled Validity

The supporter should control whether they endorse, what relationship context they provide, and how long the endorsement should remain active. Future revocation workflows should preserve a transparent audit trail while respecting supporter agency.

## Typed and Drawn Signatures

Typed and drawn signatures in OpenLOS are attestations. They are limited signals and can be copied or misused. The MVP does not include identity verification, certificate-backed signing, or legal e-signature compliance.

## No Identity Verification in MVP

The MVP does not prove that a supporter controls a professional identity. Email delivery can provide a weak contact signal, but it is not identity proof.

## No Legal E-Signature Compliance

OpenLOS must not claim legal e-signature compliance without an explicit project decision, legal review, and a substantially different product scope. Current signatures are endorsements, not legal signatures.

## Future Revocation Considerations

Future work should define how a supporter can revoke or update an endorsement, how revocation appears in exports, and whether previously generated exports can be marked stale.

## Export Tampering Limitations

PDF and DOCX files can be copied and altered outside the app. Visible provenance metadata and content hashes help with review, but they do not prevent tampering. Future verification tools could compare exported text against stored version hashes.

## Privacy Considerations

OpenLOS may store names, emails, relationship details, contact information, signatures, and professional endorsement context. Local-first operation keeps this data close to the user, but backups, exports, email delivery, and shared files can still expose sensitive information.
