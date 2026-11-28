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
