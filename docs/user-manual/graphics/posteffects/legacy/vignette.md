---
title: Vignette Effect
description: Legacy vignette offset and darkness controls to darken edges, with GitHub link for the vignette script.
---

:::warning[Deprecated]

This legacy effect is deprecated. Use the vignette of [CameraFrame](/user-manual/graphics/posteffects/cameraframe) instead. See [Migrating to CameraFrame](/user-manual/graphics/posteffects/legacy#migrating-to-cameraframe).

:::

In photography and optics, [vignetting](https://en.wikipedia.org/wiki/Vignetting) is the reduction of an image's brightness or saturation at the periphery compared to the image center. You can use it to draw attention to the center of the frame.

Here is an image without the effect:

![Image without effect](/img/user-manual/graphics/posteffects/legacy/without-effects.webp)

And the same image with the effect applied:

![Image with effect](/img/user-manual/graphics/posteffects/legacy/with-vignette.webp)

The built-in vignette effect has the following attributes:

* **Offset**: Controls the offset of the effect.
* **Darkness**: Controls the darkness of the effect.

Find the post-processing effect script on [GitHub](https://github.com/playcanvas/engine/blob/main/scripts/posteffects/posteffect-vignette.js).
