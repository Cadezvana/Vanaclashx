import * as THREE from 'three';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { BUILDERS } from '../src/characters/index.js';
import fs from 'node:fs';

globalThis.FileReader = class {
  readAsArrayBuffer(blob) {
    blob.arrayBuffer().then((b) => { this.result = b; this.onloadend && this.onloadend(); });
  }
  readAsDataURL(blob) {
    blob.arrayBuffer().then((b) => {
      this.result = 'data:application/octet-stream;base64,' + Buffer.from(b).toString('base64');
      this.onloadend && this.onloadend();
    });
  }
};

const build = BUILDERS[0];
const res = build();
const root = new THREE.Group();
root.add(res.root.clone(true));
const exporter = new GLTFExporter();
const buf = await exporter.parseAsync(root, { binary: true, onlyVisible: false });
fs.writeFileSync('/tmp/rift.glb', Buffer.from(buf));
console.log('GLB bytes', buf.byteLength, 'magic', Buffer.from(buf.slice(0,4)).toString());
