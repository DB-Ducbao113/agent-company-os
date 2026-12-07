"""Summarize glTF 2.0 declarations without decoding meshes or resolving URIs."""

import argparse
import hashlib
import json
import struct
from pathlib import Path
from urllib.parse import urlsplit


HEADER = struct.Struct('<4sII')
CHUNK = struct.Struct('<I4s')


def read_document(path):
    if path.suffix.lower() == '.gltf':
        document = json.loads(path.read_text(encoding='utf-8-sig'))
    elif path.suffix.lower() == '.glb':
        with path.open('rb') as file:
            magic, container_version, total_size = HEADER.unpack(file.read(HEADER.size))
            if (magic, container_version, total_size) != (b'glTF', 2, path.stat().st_size):
                raise ValueError('Invalid GLB 2.0 magic, version or file length.')
            chunk_size, chunk_type = CHUNK.unpack(file.read(CHUNK.size))
            available = total_size - HEADER.size - CHUNK.size
            if chunk_type != b'JSON' or not 0 < chunk_size <= available or chunk_size % 4:
                raise ValueError('Invalid first JSON chunk in GLB.')
            document = json.loads(file.read(chunk_size))
    else:
        raise ValueError('Choose a .glb or .gltf file.')
    if not isinstance(document, dict) or document.get('asset', {}).get('version') != '2.0':
        raise ValueError('The document must declare glTF 2.0.')
    return document


def accessor_at(accessors, index):
    if isinstance(index, int) and 0 <= index < len(accessors):
        return accessors[index]
    return {}


def describe_primitive(primitive, accessors):
    attributes = primitive.get('attributes', {})
    position = accessor_at(accessors, attributes.get('POSITION'))
    element = accessor_at(accessors, primitive['indices']) if 'indices' in primitive else position
    count = element.get('count')
    mode = primitive.get('mode', 4)
    triangles = None
    if isinstance(count, int):
        if mode == 4:
            triangles = count // 3
        elif mode in (5, 6):
            triangles = max(0, count - 2)
    return {
        'mode': mode,
        'material': primitive.get('material'),
        'attributes': attributes,
        'indexed': 'indices' in primitive,
        'positionCount': position.get('count'),
        'positionBounds': [position.get('min'), position.get('max')],
        'trianglesFromAccessorCount': triangles,
        'morphTargets': len(primitive.get('targets', [])),
        'extensions': sorted(primitive.get('extensions', {})),
    }


def describe_resource(index, resource):
    uri = resource.get('uri')
    information = {
        'index': index,
        'storage': 'embedded',
        **{key: resource[key] for key in ('name', 'byteLength', 'mimeType', 'bufferView')
           if key in resource},
    }
    if uri and not uri.startswith('data:'):
        parts = urlsplit(uri)
        information.update(storage='external', host=parts.hostname, path=parts.path)
    return information


def inspect(path):
    document = read_document(path)
    accessors = document.get('accessors', [])
    mesh_inventory = []
    for index, mesh in enumerate(document.get('meshes', [])):
        primitives = [describe_primitive(primitive, accessors) for primitive in mesh['primitives']]
        mesh_inventory.append({'index': index, 'name': mesh.get('name'), 'primitives': primitives})
    primitives = [primitive for mesh in mesh_inventory for primitive in mesh['primitives']]
    triangles = [p['trianglesFromAccessorCount'] for p in primitives if p['trianglesFromAccessorCount'] is not None]
    animations = [
        {
            'name': animation.get('name'),
            'channels': len(animation.get('channels', [])),
            'targets': [channel['target'] for channel in animation.get('channels', [])],
            'interpolation': sorted({sampler.get('interpolation', 'LINEAR')
                                     for sampler in animation.get('samplers', [])}),
        }
        for animation in document.get('animations', [])
    ]
    with path.open('rb') as file:
        digest = hashlib.file_digest(file, 'sha256').hexdigest()
    return {
        'file': path.name,
        'bytes': path.stat().st_size,
        'sha256': digest,
        'asset': {key: document['asset'][key] for key in ('version', 'minVersion', 'generator')
                  if key in document['asset']},
        'extensionsUsed': document.get('extensionsUsed', []),
        'extensionsRequired': document.get('extensionsRequired', []),
        'counts': {kind: len(document.get(kind, [])) for kind in
                   ('scenes', 'nodes', 'meshes', 'materials', 'textures', 'cameras', 'skins', 'animations')},
        'geometry': {
            'primitives': len(primitives),
            'trianglesFromAccessorCounts': sum(triangles),
            'trianglePrimitivesCounted': len(triangles),
            'primitivesWithNormals': sum('NORMAL' in p['attributes'] for p in primitives),
            'primitivesWithUV0': sum('TEXCOORD_0' in p['attributes'] for p in primitives),
            'dracoPrimitives': sum('KHR_draco_mesh_compression' in p['extensions'] for p in primitives),
        },
        'defaultScene': document.get('scene'),
        'scenes': document.get('scenes', []),
        'nodes': [
            {'index': index, **{key: node[key] for key in
                                ('name', 'mesh', 'skin', 'camera', 'children', 'matrix',
                                 'translation', 'rotation', 'scale')
                                if key in node}}
            for index, node in enumerate(document.get('nodes', []))
        ],
        'meshes': mesh_inventory,
        'materials': document.get('materials', []),
        'textures': document.get('textures', []),
        'animations': animations,
        'resources': {kind: [describe_resource(index, item)
                             for index, item in enumerate(document.get(kind, []))]
                      for kind in ('buffers', 'images')},
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('model', type=Path)
    args = parser.parse_args()
    try:
        report = inspect(args.model)
    except (OSError, ValueError, TypeError, KeyError, AttributeError, struct.error) as error:
        parser.error(str(error))
    print(json.dumps(report, indent=2, ensure_ascii=True))


if __name__ == '__main__':
    main()
