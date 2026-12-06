# kokoro-js 1.2.1 (vendored)

`kokoro.web.js` is the unmodified browser bundle `dist/kokoro.web.js` from the
npm package [`kokoro-js@1.2.1`](https://www.npmjs.com/package/kokoro-js)
(Apache-2.0, see `LICENSE`). It bundles transformers.js 3.5.1 and the
onnxruntime-web JavaScript.

It is served from this site instead of being imported from a CDN at run time,
so the code that runs in `kokoro-worker.js` is exactly the code reviewed here.

At run time it still downloads:
- the ONNX Runtime `.wasm` files from
  `cdn.jsdelivr.net/npm/@huggingface/transformers@3.5.1/dist/` (exact version), and
- the Kokoro-82M model and voice files from huggingface.co.

To update: `npm pack kokoro-js@<version>`, copy `package/dist/kokoro.web.js`
and `package/LICENSE` into a new `third_party/kokoro-js-<version>/` folder, and
change the path in `kokoro-worker.js`.

SHA-256 of `kokoro.web.js`:
`6067712fe4c43cdb36c762f860a5ab8d96ea1d9c8882466438eb9f3d0d20be8f`
