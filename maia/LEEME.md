# Maia: el rival que juega como una persona

Lo usa Posiciones desde la v1.58 (`src/rival.js`). Los archivos son de terceros.

- `maia3-5m.fp16.onnx`: Maia-3 5M, de https://huggingface.co/bqrio/maia3-onnx
  (conversión de un tercero de `UofTCSSLab/Maia3-5M`). AGPL-3.0.
  SHA-256 `ca22fc3031975932e693f9758149302efc177749165443ed52de828add8864fa`.
- `ort.wasm.min.mjs`, `ort-wasm-simd-threaded.mjs` y `.wasm`: ONNX Runtime Web
  1.31.1, de npm (`onnxruntime-web`). MIT.

Maia-3 es de CSSLab, Universidad de Toronto (https://github.com/CSSLab/maia3).
Se usa sin cambios; la licencia: https://www.gnu.org/licenses/agpl-3.0.html.
`maia.js` (cómo se le pasa la posición y se lee lo que contesta) y `worker.js`
son de este repo.
