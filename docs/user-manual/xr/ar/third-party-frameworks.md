---
title: Third-Party Frameworks
description: "AR in browsers without WebXR, such as Safari on iPhone and iPad, with third-party web AR frameworks that integrate with PlayCanvas: Zappar Universal AR, the Blippar WebAR SDK and 8th Wall."
---

Safari and every other browser on iPhone and iPad have no WebXR AR, so the engine can't start AR sessions there. Third-party web AR frameworks fill the gap. They track the world in the camera image themselves, in JavaScript and WebAssembly, and drive a PlayCanvas camera with the result, so they work in Safari and in other mobile browsers. Most also offer tracking that WebXR doesn't, such as faces.

These frameworks are products of other companies, with their own licenses and prices, and their own ways of setting up a scene. They don't use `app.xr`, so the rest of the [AR](/user-manual/xr/ar/) section doesn't apply to them.

## Zappar Universal AR {#zappar-universal-ar}

[Zappar's Universal AR SDK](https://zap.works/universal-ar/playcanvas/) has a PlayCanvas package, `@zappar/zappar-playcanvas`, whose version 2 works with engine 2. Its PlayCanvas templates cover:

- **Image tracking**, of printed images.
- **Face tracking**, of the user's face.
- **Instant world tracking**, which places content in front of the user without scanning the room first.

Zappar's [Getting Started with PlayCanvas](https://docs.zap.works/universal-ar/playcanvas/getting-started/) guide sets up a project in the Editor.

## Blippar WebAR SDK {#blippar-webar-sdk}

The [Blippar WebAR SDK](https://docs.blippar.com/webar-sdk/integrations/playcanvas-integration) documents a PlayCanvas integration with surface tracking, for placing content on the floor or a table, and marker tracking, for images.

## 8th Wall {#8th-wall}

8th Wall's hosted platform stopped taking sign-ups and edits in February 2026, and the projects it hosts stay online until February 2027. Its tracking engine is now [available to self-host](https://8thwall.org/), with an open-source framework around it, and both still contain its PlayCanvas integration. Its [PlayCanvas guide](https://8thwall.org/docs/api/engine/playcanvas/getting-started) predates the change and refers to the retired 8th Wall console, so expect to adapt it.

## Combining WebXR and a Framework {#combining-webxr-and-a-framework}

WebXR AR is free, built into the browser, and gives you every feature in this section where the device has it. A framework reaches iPhones and iPads. An application can use both: check `app.xr.isAvailable(XRTYPE_AR)`, and start a WebXR session where it's `true`, or fall back to the framework where it isn't. The two set up the camera differently, so keep the code that places content separate from the code that tracks the world.

## See Also

- [AR](/user-manual/xr/ar/) - AR with WebXR
- [Platforms](/user-manual/xr/platforms/) - Which devices and browsers have WebXR
