"""Import only the verified, owner-approved v1.6 archive; no application changes."""
from pathlib import Path, PurePosixPath
import hashlib
import sys
import zipfile

EXPECTED = "2b9d2b96e33f2431ae6c0745e5ded1a6b7b5bac70e70df8fd9a07df102e1ca70"
archive = Path(sys.argv[1])
root = Path(__file__).resolve().parent.parent
assert hashlib.sha256(archive.read_bytes()).hexdigest() == EXPECTED, "Archive digest mismatch"
with zipfile.ZipFile(archive) as z:
    entries = [i for i in z.infolist() if not i.is_dir()]
    assert len(entries) == 74 and len({i.filename for i in entries}) == 74
    assert z.testzip() is None
    payloads = []
    for i in entries:
        p = PurePosixPath(i.filename)
        assert not p.is_absolute() and ".." not in p.parts and "\\" not in i.filename
        assert p.parts[0] in {"assets", "baseline-v1.5", "00-master-archive-index-v1.6.md"}
        dst = root / p
        assert dst.resolve().is_relative_to(root)
        data = z.read(i)
        # The index was copied as text before archive import; allow only trailing newline differences.
        if dst.exists() and dst.read_bytes() != data:
            assert p.as_posix() == "00-master-archive-index-v1.6.md" and dst.read_bytes().rstrip(b"\r\n") == data.rstrip(b"\r\n"), f"Conflicting file: {p}"
        payloads.append((dst, data))
    for dst, data in payloads:
        dst.parent.mkdir(parents=True, exist_ok=True)
        dst.write_bytes(data)
    assert all(dst.read_bytes() == data for dst, data in payloads)
for name, old, new in [
    ("README.md", "full v1.6 archive transfer pending", "verified v1.6 archive imported"),
    ("README.md", "historical archive copies; pending archive transfer", "historical archive copies, imported"),
    ("README.md", "The full Master Archive v1.6 (74 files) is preserved externally as a ZIP.", "The full Master Archive v1.6 (74 files) has been imported and verified."),
    ("production/PRODUCTION-STATUS.md", "Repository archive transfer: pending binary import.", "Repository archive transfer: complete; all 74 archive files verified.")
]:
    p = root / name
    p.write_text(p.read_text().replace(old, new), encoding="utf-8")
print("All 74 archive files verified and imported.")
