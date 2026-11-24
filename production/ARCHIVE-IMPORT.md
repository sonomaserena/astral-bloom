# Master Archive v1.6 — verified import

The seven v1.0 specifications and historical Markdown index already exist under `docs/`, byte-for-byte identical to the v1.6 archive baseline.

The remaining archive includes the original and normalized art, web derivatives, editable share template, manifest, and historical DOCX files.

- Expected filename: `Astral-Bloom-Master-Archive-v1.6.zip`
- SHA-256: `2b9d2b96e33f2431ae6c0745e5ded1a6b7b5bac70e70df8fd9a07df102e1ca70`
- Expected archive file count: 74

The repository is private. To transfer the archive through GitHub, publish a release with the exact tag `archive-v1.6-import` and attach the ZIP using its original name. The archive import workflow can also be manually run on main after the release is available. It verifies the archive digest and file count, validates paths, refuses conflicting file replacements, preserves original paths and commits only after validation. No deployment or app build occurs.

If GitHub Actions is unavailable, extract the ZIP and commit its contents manually, preserving the archive's relative paths. The existing documentation under `docs/` must remain unchanged. Verify the archive digest before import. Technical acceptance is separate from successful import.
