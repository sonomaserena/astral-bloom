"""Tiny in-place editor for the workshop's Meshy GLBs (one mesh, float attributes, tightly packed).

Used by the local correction scripts in this folder. Standard library only.
"""
import json, math, struct

SIZE = {5121: 1, 5123: 2, 5125: 4, 5126: 4}
FMT = {5121: 'B', 5123: 'H', 5125: 'I', 5126: 'f'}
WIDTH = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4, 'MAT4': 16}


class Edit:
    def __init__(self, path):
        with open(path, 'rb') as f:
            data = f.read()
        n = struct.unpack_from('<I', data, 12)[0]
        self.json = json.loads(data[20:20 + n])
        bl = struct.unpack_from('<I', data, 20 + n)[0]
        self.bin = bytearray(data[28 + n:28 + n + bl])
        nodes = self.json['nodes']
        self.mesh_node = next(i for i, nd in enumerate(nodes) if 'mesh' in nd)
        self.prim = self.json['meshes'][nodes[self.mesh_node]['mesh']]['primitives'][0]

    def _where(self, i):
        a = self.json['accessors'][i]
        v = self.json['bufferViews'][a['bufferView']]
        w, s = WIDTH[a['type']], SIZE[a['componentType']]
        assert v.get('byteStride') in (None, w * s), 'interleaved buffers are not supported'
        return a, v.get('byteOffset', 0) + a.get('byteOffset', 0), w, FMT[a['componentType']]

    def read(self, i):
        a, off, w, f = self._where(i)
        flat = struct.unpack_from('<%d%s' % (a['count'] * w, f), self.bin, off)
        return [list(flat[k:k + w]) for k in range(0, len(flat), w)]

    def write(self, i, rows):
        a, off, w, f = self._where(i)
        assert len(rows) == a['count']
        struct.pack_into('<%d%s' % (a['count'] * w, f), self.bin, off, *[x for r in rows for x in r])
        if 'min' in a:
            a['min'] = [min(r[k] for r in rows) for k in range(w)]
            a['max'] = [max(r[k] for r in rows) for k in range(w)]

    def attr(self, name):
        return self.prim['attributes'][name]

    def append_accessor(self, rows, ctype, typ):
        """Add a new accessor (and buffer view) holding rows; returns its index."""
        while len(self.bin) % 4:
            self.bin.append(0)
        w = WIDTH[typ]
        blob = struct.pack('<%d%s' % (len(rows) * w, FMT[ctype]), *[x for r in rows for x in r])
        self.json['bufferViews'].append({'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(blob)})
        self.bin += blob
        self.json['accessors'].append({'bufferView': len(self.json['bufferViews']) - 1, 'componentType': ctype,
                                       'count': len(rows), 'type': typ})
        return len(self.json['accessors']) - 1

    def append_sparse_accessor(self, rows, ctype, typ):
        """A sparse accessor storing only the non-zero rows (morph targets that move a small part of a mesh)."""
        w = WIDTH[typ]
        nz = [k for k, r in enumerate(rows) if any(abs(x) > 1e-9 for x in r)] or [0]
        views = []
        for data in (struct.pack('<%dI' % len(nz), *nz), struct.pack('<%d%s' % (len(nz) * w, FMT[ctype]), *[x for k in nz for x in rows[k]])):
            while len(self.bin) % 4:
                self.bin.append(0)
            self.json['bufferViews'].append({'buffer': 0, 'byteOffset': len(self.bin), 'byteLength': len(data)})
            self.bin += data
            views.append(len(self.json['bufferViews']) - 1)
        acc = {'componentType': ctype, 'count': len(rows), 'type': typ,
               'sparse': {'count': len(nz), 'indices': {'bufferView': views[0], 'componentType': 5125},
                          'values': {'bufferView': views[1]}}}
        if typ == 'VEC3':
            acc['min'] = [min(min(r[i] for r in rows), 0.0) for i in range(3)]
            acc['max'] = [max(max(r[i] for r in rows), 0.0) for i in range(3)]
        self.json['accessors'].append(acc)
        return len(self.json['accessors']) - 1

    def save(self, path):
        while len(self.bin) % 4:
            self.bin.append(0)
        self.json['buffers'][0]['byteLength'] = len(self.bin)
        js = json.dumps(self.json, separators=(',', ':')).encode()
        js += b' ' * (-len(js) % 4)
        total = 12 + 8 + len(js) + 8 + len(self.bin)
        with open(path, 'wb') as f:
            f.write(struct.pack('<4sII', b'glTF', 2, total))
            f.write(struct.pack('<I4s', len(js), b'JSON') + js)
            f.write(struct.pack('<I4s', len(self.bin), b'BIN\x00') + bytes(self.bin))


def weld(pos, nd=5):
    """Map every vertex to a welded id (vertices split along UV seams share a position)."""
    ids, out = {}, []
    for p in pos:
        out.append(ids.setdefault(tuple(round(x, nd) for x in p), len(ids)))
    return out, len(ids)


def face_normals_by_weld(pos, tris, wid, n):
    acc = [[0.0, 0.0, 0.0] for _ in range(n)]
    for t in tris:
        a, b, c = (pos[k] for k in t)
        u = [b[i] - a[i] for i in range(3)]
        v = [c[i] - a[i] for i in range(3)]
        fn = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
        for k in t:
            for i in range(3):
                acc[wid[k]][i] += fn[i]
    out = []
    for v in acc:
        ln = math.sqrt(sum(x * x for x in v)) or 1.0
        out.append([x / ln for x in v])
    return out


def write_meshes(path, parts, generator='workshop'):
    """A minimal glTF 2.0 binary with one named node and mesh per part: [(name, positions, triangles)], or
    (name, positions, triangles, {target name: positions}, extras) for parts with morph targets.

    Positions are model space; normals are computed per vertex; no materials (the game supplies them).
    Morph targets are stored as position offsets, named in the mesh's extras.targetNames.
    """
    import struct as _s
    blob, views, accessors, meshes, nodes = bytearray(), [], [], [], []
    for part in parts:
        name, pos, tris = part[:3]
        targets = part[3] if len(part) > 3 else {}
        extras = part[4] if len(part) > 4 else {}
        acc = [[0.0, 0.0, 0.0] for _ in pos]
        for t in tris:
            a, b, c = (pos[k] for k in t)
            u = [b[i] - a[i] for i in range(3)]
            v = [c[i] - a[i] for i in range(3)]
            n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]
            for k in t:
                for i in range(3):
                    acc[k][i] += n[i]
        nrm = []
        for n in acc:
            ln = math.sqrt(sum(x * x for x in n)) or 1.0
            nrm.append([x / ln for x in n])
        base = len(accessors)
        for rows, fmt, ctype, typ, mm in ((pos, 'f', 5126, 'VEC3', True), (nrm, 'f', 5126, 'VEC3', False),
                                          ([[k] for t in tris for k in t], 'I', 5125, 'SCALAR', False)):
            data = _s.pack('<%d%s' % (sum(len(r) for r in rows), fmt), *[x for r in rows for x in r])
            while len(blob) % 4:
                blob.append(0)
            views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)})
            blob += data
            a = {'bufferView': len(views) - 1, 'componentType': ctype, 'count': len(rows), 'type': typ}
            if mm:
                a['min'] = [min(r[i] for r in rows) for i in range(3)]
                a['max'] = [max(r[i] for r in rows) for i in range(3)]
            accessors.append(a)
        prim = {'attributes': {'POSITION': base, 'NORMAL': base + 1}, 'indices': base + 2}
        if targets:
            prim['targets'] = []
            for tname, tpos in targets.items():
                rows = [[tpos[i][k] - pos[i][k] for k in range(3)] for i in range(len(pos))]
                data = _s.pack('<%df' % (len(rows) * 3), *[x for r in rows for x in r])
                while len(blob) % 4:
                    blob.append(0)
                views.append({'buffer': 0, 'byteOffset': len(blob), 'byteLength': len(data)})
                blob += data
                accessors.append({'bufferView': len(views) - 1, 'componentType': 5126, 'count': len(rows), 'type': 'VEC3',
                                  'min': [min(r[i] for r in rows) for i in range(3)], 'max': [max(r[i] for r in rows) for i in range(3)]})
                prim['targets'].append({'POSITION': len(accessors) - 1})
            extras = dict(extras, targetNames=list(targets))
        mesh = {'name': name, 'primitives': [prim]}
        if extras:
            mesh['extras'] = extras
        meshes.append(mesh)
        nodes.append({'name': name, 'mesh': len(meshes) - 1})
    js = {'asset': {'version': '2.0', 'generator': generator}, 'scene': 0, 'scenes': [{'nodes': list(range(len(nodes)))}],
          'nodes': nodes, 'meshes': meshes, 'buffers': [{'byteLength': len(blob)}], 'bufferViews': views, 'accessors': accessors}
    j = json.dumps(js, separators=(',', ':')).encode()
    j += b' ' * (-len(j) % 4)
    while len(blob) % 4:
        blob.append(0)
    with open(path, 'wb') as f:
        f.write(_s.pack('<4sII', b'glTF', 2, 12 + 8 + len(j) + 8 + len(blob)))
        f.write(_s.pack('<I4s', len(j), b'JSON') + j)
        f.write(_s.pack('<I4s', len(blob), b'BIN\x00') + bytes(blob))
    return path
