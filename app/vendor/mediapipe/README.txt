@mediapipe/tasks-vision 1.3.0 (https://www.npmjs.com/package/@mediapipe/tasks-vision), Apache-2.0 licence (see LICENSE).
vision_bundle.mjs = package file vision_bundle.mjs (ES module, loaded with a dynamic import()).
wasm/vision_wasm_internal.js and .wasm = package folder wasm/ (the non-module build that FilesetResolver.forVisionTasks() picks by default).
gesture_recognizer.task = Gesture Recognizer float16 model, from
https://storage.googleapis.com/mediapipe-models/gesture_recognizer/gesture_recognizer/float16/latest/gesture_recognizer.task (Apache-2.0).
Total about 22.7 MiB. Loaded only by js/stop-sign.js when the Stop! page opens. Not in offline-assets.json core: the service worker caches these files the first time they are fetched.
Fetched with npm pack --ignore-scripts; no package scripts were run.
