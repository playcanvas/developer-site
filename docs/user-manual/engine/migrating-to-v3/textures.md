---
title: Textures
description: Move texture code from Engine V2 to Engine V3 - Texture#write in place of lock, setSource and upload, VideoTexture, the options forms of getSource and read, removed texture options and pixel formats, and the devicerestoring event.
---

Engine V3 writes texture data with a single method, [`Texture#write`](https://api.playcanvas.com/engine/classes/Texture.html#write), which uploads the data straight away and never resizes the texture. It replaces `lock`, `unlock`, `setSource` and `upload`. See [Textures](../../graphics/textures.md) for the API as a whole.

The V2 methods are available with [`featureLegacyTexture`](#keeping-v2-code-running) while an application moves to the current API.

## Summary

| Engine V2 | Engine V3 |
| --- | --- |
| `texture.lock()` and `texture.unlock()` | `texture.write(pixels)` |
| `texture.lock({ mode: TEXTURELOCK_READ })` | `texture.getSource()` |
| `texture.setSource(image)` | `texture.write(image)`, after `texture.resize()` when the size differs |
| `texture.upload()`, each frame for a video | `texture.write(source)` again, or [`VideoTexture`](#videos) |
| `texture.getSource(mipLevel)` | `texture.getSource({ mipLevel, face, layer })` |
| `texture.read(x, y, width, height, options)` | `texture.read({ x, y, width, height, ...options })` |
| `texture.pot` | `math.isPowerOfTwo(texture.width) && math.isPowerOfTwo(texture.height)` |
| `texture.flipY`, `flipY` option | Removed, see [Removed options](#removed-options) |
| `texture.premultiplyAlpha`, `premultiplyAlpha` option | `texture.write(source, { premultiplyAlpha: true })` |
| Pixel formats such as `PIXELFORMAT_RGB8` | See [Removed pixel formats](#removed-pixel-formats) |

## Writing data

### lock and unlock

`lock` returned a typed array to fill, and `unlock` uploaded it. Fill a typed array of your own instead, and write it. A write without a `mipLevel` generates the mipmaps from it, as `unlock` did:

```javascript
// Engine V2
const pixels = texture.lock();
pixels.fill(255);
texture.unlock();

// Engine V3
const pixels = new Uint8Array(texture.width * texture.height * 4);
pixels.fill(255);
texture.write(pixels);
```

The `level` and `face` options of `lock` become the `mipLevel` and `face` options of `write`. With a `mipLevel` given, the application owns the mipmaps: it writes the other mip levels too, or generates them by [`Texture#generateMipmaps`](https://api.playcanvas.com/engine/classes/Texture.html#generatemipmaps). `write` also writes a region of a mip level, a layer of a texture array, or a depth slice of a volume texture.

To read the data last written to a texture, which `lock` returned in its read mode, use [`Texture#getSource`](https://api.playcanvas.com/engine/classes/Texture.html#getsource). It returns the typed array or the browser source by reference, so use `write` to change the texture.

### setSource

`setSource` resized the texture to its source. `write` never resizes the texture, and a browser source must be the size of the mip level it writes. Create the texture at the size of the source, or resize it first:

```javascript
// Engine V2
texture.setSource(image);

// Engine V3
texture.resize(image.width, image.height);
texture.write(image);
```

[`Texture#resize`](https://api.playcanvas.com/engine/classes/Texture.html#resize) discards the content of the texture, so resize only when the size changes.

A cubemap took an array of six faces. Write each face instead. To generate the mipmaps once, write the faces to mip level 0 and generate them after the last face, as WebGL generates the mipmaps of all faces at once:

```javascript
faces.forEach((face, index) => cubemap.write(face, { face: index, mipLevel: 0 }));
cubemap.generateMipmaps();
```

An HTML element, drawn by the [HTML in Canvas](../../graphics/advanced-rendering/html-in-canvas.md) API, is drawn scaled to the size of the texture, which doesn't follow the size of the element. Create the texture at the size it is drawn at, and write the element again on each `paint` event of the canvas.

### upload

`upload` wrote the source set by `setSource` again, for example a canvas drawn to, or the current frame of a video. Write the source again instead:

```javascript
// Engine V2
texture.upload();

// Engine V3
texture.write(canvas);
```

For a video, use a `VideoTexture`, see below.

## Videos

A [`VideoTexture`](https://api.playcanvas.com/engine/classes/VideoTexture.html) keeps a texture showing a video element. It writes each new frame of the video, only when the video has one, and resizes the texture to the video when its size is known or changes. It replaces the texture, its `setSource` and its `upload` each frame:

```javascript
// Engine V2
const texture = new Texture(app.graphicsDevice, { format: PIXELFORMAT_RGB8 });
texture.setSource(video);
app.on('update', () => texture.upload());

// Engine V3
const videoTexture = new VideoTexture(app.graphicsDevice, video);
material.emissiveMap = videoTexture.texture;
```

The video element stays under the control of the application, which plays, pauses and seeks it. The `resize` event reports the size of the video, and the `frame` event each frame written. Destroy the video texture when it is no longer needed:

```javascript
videoTexture.on('resize', (width, height) => {
    screen.setLocalScale(width / height, 1, 1);
});
videoTexture.destroy();
```

## Reading data

### getSource

`getSource` takes an options object, with the mip level, and the face of a cubemap or the layer of a texture array. It returns the data of one face or layer, where `getSource(mipLevel)` returned an array with the data of each face of a cubemap:

```javascript
// Engine V2
const faces = cubemap.getSource(0);

// Engine V3
const faces = [0, 1, 2, 3, 4, 5].map(face => cubemap.getSource({ face }));
```

`getSource` returns the data the texture keeps in CPU memory: the last write of each whole mip level. It returns `null` for a mip level written only in part, a generated one, and one rendered to. Use [`Texture#read`](https://api.playcanvas.com/engine/classes/Texture.html#read) to download such content from the GPU.

### read

`read` takes the region in its options object, and reads the whole of the mip level when the region isn't given:

```javascript
// Engine V2
const pixels = await texture.read(0, 0, texture.width, texture.height, { mipLevel: 0 });

// Engine V3
const pixels = await texture.read({ mipLevel: 0 });
const region = await texture.read({ x: 8, y: 8, width: 16, height: 16 });
```

## Removed options

- **`flipY`**, the property and the constructor option, is removed. Author images with the intended orientation, or flip the V texture coordinate in the material or the shader. An image, canvas, video or image data can also be flipped as it is written, by the `flipY` option of `write`. An image bitmap sets its orientation when it is created, by the `imageOrientation` option of `createImageBitmap`.
- **`premultiplyAlpha`**, the property and the constructor option, is removed. Pass the `premultiplyAlpha` option to `write` for each browser source to premultiply.
- **`pot`** is part of `featureLegacyTexture`. Test the width and the height with [`math.isPowerOfTwo`](https://api.playcanvas.com/engine/variables/math.html) instead.

## Removed pixel formats

These pixel formats are removed. The debug Engine reports a texture created with one.

| Removed | Use instead |
| --- | --- |
| `PIXELFORMAT_A8`, `PIXELFORMAT_L8`, `PIXELFORMAT_LA8` | `PIXELFORMAT_R8` or `PIXELFORMAT_RG8`, reading the red and green channels in shaders |
| `PIXELFORMAT_RGB565`, `PIXELFORMAT_RGBA5551`, `PIXELFORMAT_RGBA4` | `PIXELFORMAT_RGBA8` |
| `PIXELFORMAT_RGB8`, `PIXELFORMAT_SRGB8` | `PIXELFORMAT_RGBA8`, `PIXELFORMAT_SRGBA8` |
| `PIXELFORMAT_RGB16F`, `PIXELFORMAT_RGB32F` | `PIXELFORMAT_RGBA16F`, `PIXELFORMAT_RGBA32F` |
| `PIXELFORMAT_ETC1` | `PIXELFORMAT_ETC2_RGB`, which reads the same data |
| `PIXELFORMAT_ATC_RGB`, `PIXELFORMAT_ATC_RGBA` | `PIXELFORMAT_ASTC_4x4`, `PIXELFORMAT_ETC2_RGB` or `PIXELFORMAT_ETC2_RGBA` |
| The `PIXELFORMAT_PVRTC_*` formats | `PIXELFORMAT_ASTC_4x4`, `PIXELFORMAT_ETC2_RGB` or `PIXELFORMAT_ETC2_RGBA` |

## Device restore

When the graphics device is restored after a loss, the device now fires the `devicerestoring` event before `devicerestored`. Content restored asynchronously, such as textures loaded again, is restored in its handlers, which pass the promises of that work to `waitUntil`. The application renders no frames until the work has settled, and `devicerestored` follows. An application which restores its content synchronously in `devicerestored` needs no change. See [Device Loss and Recovery](../../graphics/advanced-rendering/device-loss.md).

## Keeping V2 code running

[`featureLegacyTexture`](https://api.playcanvas.com/engine/variables/featureLegacyTexture.html), which [`featureLegacy`](index.md#how-to-migrate) brings, defines these V2 APIs on `Texture`, built on `write`, and the debug Engine reports each use:

- `lock`, `unlock` and `lockedMode`
- `setSource` and `upload`, which resize the texture to its source, and to the size of a video set as its source when that changes
- `pot`
- `getSource(mipLevel)` and `read(x, y, width, height, options)`, the forms taking numbers

```javascript
const options = new AppOptions();
options.features = [featureAll, featureLegacyTexture];
```

It doesn't bring back the removed options and pixel formats.
