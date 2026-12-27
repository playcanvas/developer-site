---
title: Supported Browsers
description: Minimum browser versions required for PlayCanvas including Chrome, Safari, Firefox, Edge, and Opera with WebGL 2.0 and WebGPU support.
---

The PlayCanvas Engine requires a browser with [WebGL 2.0](https://en.wikipedia.org/wiki/WebGL#WebGL_2) support and the JavaScript features described in [Build Target](#build-target). The minimum browser versions are:

| Browser                                     | Version | Win | macOS | Linux | Chrome OS | Android | iOS |
| ------------------------------------------- | ------- | --- | ----- | ----- | --------- | ------- | --- |
| [Chrome](https://www.google.com/chrome/)    | 85+     | ✔️  | ✔️    | ✔️    | ✔️        | ✔️      | ✔️  |
| [Safari](https://www.apple.com/safari/)     | 15+     |     | ✔️    |       |           |         | ✔️  |
| [Firefox](https://www.mozilla.org/firefox/) | 79+     | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |
| [Edge](https://www.microsoft.com/edge)      | 85+     | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |
| [Opera](https://www.opera.com/)             | 71+     | ✔️  | ✔️    | ✔️    |           | ✔️      | ✔️  |

On iOS and iPadOS, Chrome, Firefox, Edge and Opera are built on WebKit, the same browser engine as Safari, so they need iOS or iPadOS 15 or later. Opera for Android numbers its versions separately from desktop Opera, and needs version 60 or later.

A bundled [SOG](../gaussian-splatting/formats/sog.md) file (`.sog`) is a ZIP archive. If its contents are ZIP-compressed, which can happen when you zip a SOG yourself, loading it needs Chrome or Edge 103, Firefox 113, Opera 89 (71 on Android) or Safari 16.4, or later, because the Engine unpacks it with [`DecompressionStream`](https://developer.mozilla.org/en-US/docs/Web/API/DecompressionStream). This doesn't affect `.sog` files made with SuperSplat or SplatTransform, which don't use ZIP compression.

:::tip

We recommend using an up-to-date browser for the best performance and access to newer features like [WebGPU](#webgpu).

:::

## WebGPU

WebGPU support is no longer in beta. Since Engine 2.8.0, the Engine's built-in shaders have versions in WGSL, the shading language WebGPU uses, with two exceptions: light cookies, and percentage-closer soft shadows (PCSS) on omni and spot lights. Both need WebGL 2.0 when [clustered lighting](../graphics/lighting/clustered-lighting.md) is off.

The Engine renders with WebGL 2.0 by default. An application can request [WebGPU](https://developer.mozilla.org/en-US/docs/Web/API/WebGPU_API) instead when it creates its graphics device with [`createGraphicsDevice`](https://api.playcanvas.com/engine/functions/createGraphicsDevice.html), and the Engine falls back to WebGL 2.0 when WebGPU isn't available. In the Editor, turn on **Enable WebGPU** in the project's [Device & API](../editor/interface/settings/rendering.md#device-and-api) settings.

WebGPU is available in:

* **Chrome** 113+ on Windows, macOS and ChromeOS, 121+ on Android, and 144+ on Linux
* **Edge** 113+ on Windows and macOS, and 144+ on Linux
* **Safari** 26+ on iOS, iPadOS and macOS 26 or later. On earlier macOS versions, Safari 26 doesn't enable WebGPU
* **Firefox** 141+ on Windows, and 147+ on macOS with Apple silicon
* **Opera** 99+ on Windows and macOS, 128+ on Linux, and 81+ on Android

Linux and Android have further requirements:

* **Linux** needs an Intel Gen12+ GPU. Chrome and Edge 147+ also support NVIDIA GPUs on Wayland, with driver version 535.183.01 or later.
* **Android** needs Android 12 or later and an ARM, Qualcomm or Intel GPU. Chrome 139+ also supports Imagination GPUs on Android 16 or later.

Browser support for WebGPU is still expanding, so check [Can I use](https://caniuse.com/webgpu) and the [WebGPU implementation status](https://github.com/gpuweb/gpuweb/wiki/Implementation-Status) for the latest coverage.

## Checking Browser Support

To verify your browser supports WebGL 2.0, visit [webglreport.com](https://webglreport.com/?v=2). To check for WebGPU, visit [webgpureport.org](https://webgpureport.org/). 🎉

## Build Target

The PlayCanvas Engine is built targeting ES2020 JavaScript, and its release ES module builds also use class fields from ES2022. It relies on `WeakRef` and `AggregateError` from ES2021 too, with no fallback for browsers that don't have them. These JavaScript features, rather than WebGL 2.0, set the minimum versions of Chrome, Edge, Firefox and Opera above. Older versions of these browsers may support WebGL 2.0, but the Engine fails to load or can throw errors in them.
