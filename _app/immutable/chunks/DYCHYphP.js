var e=`#!/usr/bin/env python3
"""Builds the web demo's game data from LibreQuake's release paks.

    make_pak.py <out.pak> <id1 dir of LibreQuake's lite.zip> <extra dir> map [map ...]

One pak with what the given maps need: everything of pak0.pak and pak1.pak (pak1 wins, as the engine would mount it
later) but the other maps (maps/*.bsp, *.lit and the like for maps not listed; the item models maps/b_*.bsp stay),
qwprogs.dat (QuakeWorld only) and the configs of other engines; then the files of <extra dir> (the web build's own
config). Deterministic: the entries are sorted and nothing else changes from run to run.
"""
import os
import struct
import sys


def read_pak(path):
    with open(path, 'rb') as f:
        magic, offset, length = struct.unpack('<4sii', f.read(12))
        if magic != b'PACK':
            sys.exit(f'{path}: not a pak')
        f.seek(offset)
        table = f.read(length)
        files = {}
        for i in range(0, length, 64):
            name = table[i:i + 56].split(b'\\0')[0].decode('latin-1')
            at, size = struct.unpack('<ii', table[i + 56:i + 64])
            f.seek(at)
            files[name] = f.read(size)
        return files


def main():
    out, id1, extra, maps = sys.argv[1], sys.argv[2], sys.argv[3], set(sys.argv[4:])
    files = {}
    for pak in ('pak0.pak', 'pak1.pak'):
        files.update(read_pak(os.path.join(id1, pak)))

    def keep(name):
        if name.startswith('maps/'):
            base = os.path.splitext(os.path.basename(name))[0]
            return base.startswith('b_') or base in maps
        if name in ('qwprogs.dat', 'default_fte.cfg', 'default_darkplaces.cfg'):
            return False
        return True

    files = {n: d for n, d in files.items() if keep(n)}
    missing = [m for m in maps if f'maps/{m}.bsp' not in files]
    if missing:
        sys.exit(f'make_pak: no such map: {", ".join(missing)}')
    for root, _, names in os.walk(extra):
        for n in names:
            path = os.path.join(root, n)
            with open(path, 'rb') as f:
                files[os.path.relpath(path, extra).replace(os.sep, '/')] = f.read()

    names = sorted(files)
    data = bytearray()
    table = bytearray()
    at = 12
    for n in names:
        if len(n.encode('latin-1')) > 55:
            sys.exit(f'make_pak: name too long: {n}')
        table += n.encode('latin-1').ljust(56, b'\\0') + struct.pack('<ii', at + len(data), len(files[n]))
        data += files[n]
    with open(out, 'wb') as f:
        f.write(struct.pack('<4sii', b'PACK', 12 + len(data), len(table)))
        f.write(data)
        f.write(table)
    print(f'{out}: {len(names)} files, {(12 + len(data) + len(table)) / 1048576:.1f} MiB; maps: {", ".join(sorted(maps))}')


main()
`;export{e as default};