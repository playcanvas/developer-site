---
title: Sepia Effect
description: Legacy sepia script effect amount and GitHub reference for the sepia post-processing camera script.
---

:::warning[Deprecated]

This legacy effect is deprecated. Use a color lookup table of [CameraFrame](/user-manual/graphics/posteffects/cameraframe) instead. See [Migrating to CameraFrame](/user-manual/graphics/posteffects/legacy#migrating-to-cameraframe).

:::

The Sepia effect makes the image look like an old photograph.

Here is an image without the effect:

![Image without effect](/img/user-manual/graphics/posteffects/legacy/without-effects.webp)

And the same image with the effect applied:

![Image with effect](/img/user-manual/graphics/posteffects/legacy/with-sepia.webp)

The built-in sepia effect has the following attributes:

* **Amount**: Controls the intensity of the effect. Ranges from 0 to 1.

Find the post-processing effect script on [GitHub](https://github.com/playcanvas/engine/blob/main/scripts/posteffects/posteffect-sepia.js).
