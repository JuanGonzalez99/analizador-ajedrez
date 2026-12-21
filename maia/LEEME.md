# Maia: el rival que juega como una persona

A prueba (21-dic): lo usa `prueba-maia.html`. Los archivos son de terceros.

- `maia3-5m.fp16.onnx`: Maia-3 5M, de https://huggingface.co/bqrio/maia3-onnx
  (conversión de un tercero de `UofTCSSLab/Maia3-5M`). AGPL-3.0.
  SHA-256 `ca22fc3031975932e693f9758149302efc177749165443ed52de828add8864fa`.
- `maia3-oficial.onnx`: el que usa maiachess.com, de
  https://github.com/CSSLab/maia-platform-frontend (`public/maia3/maia3_simplified.onnx`).
  GPL-3.0 el repo, AGPL-3.0 Maia-3.
  SHA-256 `47172964fecdc8ee8018e15059dc679baef550766bc7adacec227ada1288624b`.
- `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs` y `.wasm`: ONNX Runtime Web
  1.31.1, de npm (`onnxruntime-web`). MIT.

Maia-3 es de CSSLab, Universidad de Toronto (https://github.com/CSSLab/maia3).
`maia.js` (cómo se le pasa la posición y se lee lo que contesta) y `worker.js`
son de este repo.
