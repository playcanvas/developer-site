---
title: Textures
description: Create and use textures from code - 2D textures, cubemaps, texture arrays and volume textures, pixel formats, writing data, video textures, sampling, mipmaps, shaders, reading back and copying texture data, and device loss.
---

import Tabs from '@theme/Tabs';
import TabItem from '@theme/TabItem';

A [texture](https://api.playcanvas.com/engine/classes/Texture.html) is an image or a grid of data stored on the GPU. Textures are most commonly loaded as [assets](../assets/index.md) and used by materials, but they can also be created from code, filled with data, sampled in custom shaders, and rendered into using [render targets](./advanced-rendering/render-targets.md).

## Texture types

| Type | Created with | Typical use |
| --- | --- | --- |
| 2D texture | (default) | Images, data maps, render target outputs |
| Cubemap | `cubemap: true` | Environment maps, reflections, omni light shadows - six square faces |
| 2D texture array | `arrayLength: n` | A stack of same-sized 2D layers, sampled by a layer index - terrain layers, impostors, sprite sets |
| Volume (3D) texture | `volume: true` and `depth: n` | A 3D grid of texels, sampled with 3D coordinates - fog and cloud volumes, 3D lookup tables, voxel data |

## Creating a texture

```javascript
const texture = new Texture(app.graphicsDevice, {
    name: 'MyTexture',
    width: 256,
    height: 256,
    format: PIXELFORMAT_RGBA8,
    mipmaps: true,
    minFilter: FILTER_LINEAR_MIPMAP_LINEAR,
    magFilter: FILTER_LINEAR,
    addressU: ADDRESS_CLAMP_TO_EDGE,
    addressV: ADDRESS_CLAMP_TO_EDGE
});
```

The other texture types use the same constructor, with the option selecting the type:

```javascript
// a cubemap with six 128x128 faces
const cubemap = new Texture(app.graphicsDevice, { width: 128, height: 128, cubemap: true });

// a texture array with 16 layers of 256x256
const textureArray = new Texture(app.graphicsDevice, { width: 256, height: 256, arrayLength: 16 });

// a volume texture of 64x64x32 texels
const volume = new Texture(app.graphicsDevice, { width: 64, height: 64, depth: 32, volume: true });
```

## Pixel formats

The `format` option selects how each texel is stored. The [`Texture`](https://api.playcanvas.com/engine/classes/Texture.html) API reference lists all formats, along with the details of their support on WebGL2 and WebGPU. The main groups are:

- **8-bit formats** - `PIXELFORMAT_RGBA8` (the default), `PIXELFORMAT_RG8` and `PIXELFORMAT_R8`, for colors and general data.
- **sRGB formats** - color textures authored in sRGB, such as most color images, should use an sRGB format (for example `PIXELFORMAT_SRGBA8`), or the `srgb: true` option, which selects the sRGB variant of the format. They are converted to linear space when sampled, which keeps the lighting physically correct. See [Linear Workflow](./linear-workflow/index.md) and [sRGB texture handling](./linear-workflow/textures.md).
- **HDR formats** - half-float (`PIXELFORMAT_RGBA16F`), float (`PIXELFORMAT_RGBA32F`), small-float (`PIXELFORMAT_RG11B10F`) and the compact shared-exponent `PIXELFORMAT_RGB9E5`, for values outside of the 0 to 1 range. See [HDR Rendering](./linear-workflow/hdr-rendering.md).
- **Integer formats** - for example `PIXELFORMAT_R8U` or `PIXELFORMAT_RGBA32U`, holding integer values. They cannot be filtered, and are read in a shader by texel coordinates.
- **Compressed formats** - such as the DXT, ETC2, ASTC and BC families, which use much less memory. They are usually produced from texture assets, see [Texture Compression](../optimization/texture-compression.md).
- **Depth formats** - `PIXELFORMAT_DEPTH`, `PIXELFORMAT_DEPTH16` and `PIXELFORMAT_DEPTHSTENCIL`, used as the depth buffers of render targets.

Not every format can be rendered into - see [Choosing a format](./advanced-rendering/render-targets.md#choosing-a-format) on the Render Targets page.

## Writing data

Data can be provided when the texture is created, using the `levels` option, which holds the data of each mip level, starting with the top level:

- **2D texture** - each level is a typed array, or a browser image source such as an image, a canvas, an image bitmap or a video.
- **Cubemap** - each level is an array of six faces, in the order +X, -X, +Y, -Y, +Z, -Z.
- **Texture array** - each level is an array with an entry for each layer.
- **Volume texture** - each level is a single typed array holding all the depth slices, one after another.

```javascript
// a volume texture, filled with data for all its depth slices
const data = new Uint8Array(64 * 64 * 32 * 4);
// ... fill the data, slice after slice, row after row
const volume = new Texture(app.graphicsDevice, {
    width: 64,
    height: 64,
    depth: 32,
    volume: true,
    format: PIXELFORMAT_RGBA8,
    levels: [data]
});
```

[`Texture#write`](https://api.playcanvas.com/engine/classes/Texture.html#write) writes data to the texture later, and uploads it to the GPU straight away. The data is a typed array, or a browser source: an image, an image bitmap, a canvas, a video, a video frame, image data, or an HTML element. A write targets one mip level of one cubemap face, array layer or volume texture, by default all of it:

```javascript
// fill mip level 0 with red, and generate the mipmaps from it
const pixels = new Uint8Array(texture.width * texture.height * 4);
for (let i = 0; i < pixels.length; i += 4) {
    pixels[i] = 255;        // red
    pixels[i + 3] = 255;    // alpha
}
texture.write(pixels);

// write a canvas to face 2 of a cubemap
cubemap.write(canvas, { face: 2 });

// write a 16x16 region of layer 3 of a texture array
textureArray.write(regionPixels, { layer: 3, x: 32, y: 32, width: 16, height: 16 });

// write one depth slice of a volume texture
volume.write(slicePixels, { slice: 5 });
```

A write never resizes the texture. A typed array must hold exactly the pixels of the region, and a browser source must be the size of the region, after an optional crop by the `sourceX` and `sourceY` options. An HTML element is the exception, drawn scaled to the region. To change the size of a texture, call [`Texture#resize`](https://api.playcanvas.com/engine/classes/Texture.html#resize), which discards its content, then write it again:

```javascript
texture.resize(image.width, image.height);
texture.write(image);
```

A browser source can be flipped vertically as it is written with the `flipY` option, and its color premultiplied by its alpha with the `premultiplyAlpha` option. An image bitmap sets both when it is created, using the options of `createImageBitmap`.

Compressed formats are written from typed arrays only, in regions aligned to their blocks. A write can't be issued inside a render pass.

### Reading written data

[`Texture#getSource`](https://api.playcanvas.com/engine/classes/Texture.html#getsource) returns the data last written to a whole mip level of a face, layer or texture: the typed array or the browser source, by reference. For example, the image a texture asset was loaded from:

```javascript
const image = asset.resource.getSource();

// the pixels written to mip level 2 of face 3 of a cubemap
const pixels = cubemap.getSource({ mipLevel: 2, face: 3 });
```

It returns `null` for a mip level written only in part, a generated one, and one rendered to. Don't modify a returned typed array, use `write` to change the texture.

### Video textures

A [`VideoTexture`](https://api.playcanvas.com/engine/classes/VideoTexture.html) keeps a texture showing a video element. It writes each new frame of the video, and resizes the texture to the size of the video:

```javascript
const video = document.createElement('video');
video.src = 'clip.mp4';
video.loop = true;
video.muted = true;
video.playsInline = true;
video.play();

const videoTexture = new VideoTexture(app.graphicsDevice, video);
material.emissiveMap = videoTexture.texture;
```

The application controls the video: it plays, pauses, seeks or changes its playback rate through the video element, and the texture follows. A frame is written only when the video presents a new one, so a paused video costs nothing. The `resize` event reports the size of the video, and the `frame` event each frame written, for work which only needs doing for a new frame, such as reading the texture back. A browser plays a video automatically only when it is muted, and iOS plays it inline only with `playsInline` set. A webcam is shown by setting the stream of `getUserMedia` as the `srcObject` of the video.

<EngineExample id="graphics/video-texture" title="Video Texture" />

## Sampling options

The filtering and the wrapping of a texture are set by these options, which can also be changed later using the matching properties:

- `minFilter` and `magFilter` - the filtering when the texture is minified and magnified, for example `FILTER_LINEAR_MIPMAP_LINEAR` (trilinear) or `FILTER_NEAREST` (no filtering).
- `anisotropy` - the anisotropic filtering level, which keeps textures sharp at grazing angles.
- `addressU`, `addressV` and `addressW` - the wrapping in each direction, for example `ADDRESS_REPEAT` or `ADDRESS_CLAMP_TO_EDGE`. `addressW` applies to volume textures.

## Mipmaps

Mipmaps are smaller, filtered copies of the texture, which keep it smooth and fast to sample at a distance. They are enabled by the `mipmaps` option (enabled by default), and their number is determined by the largest dimension of the texture - for a volume texture, including its depth. The `numLevels` option sets their number explicitly.

A write without a `mipLevel` writes mip level 0, and generates the mipmaps of the written face or layer from it. When `mipLevel` is given, even as 0, the application owns the mipmaps: it writes the other mip levels too, or generates them by [`Texture#generateMipmaps`](https://api.playcanvas.com/engine/classes/Texture.html#generatemipmaps). Compressed and integer textures do not support the generation, and need all their mip levels written.

```javascript
// write the six faces of a cubemap, then generate the mipmaps of all of them once
faces.forEach((face, index) => cubemap.write(face, { face: index, mipLevel: 0 }));
cubemap.generateMipmaps();
```

On WebGL, generating the mipmaps of a cubemap face or an array layer generates those of all faces or layers, so write them all first, and generate the mipmaps once.

The `mipmapFilter` option and property select how the mipmaps are generated: `MIPMAPFILTER_BOX` (the default), `MIPMAPFILTER_GAUSSIAN` for smoother mipmaps, or `MIPMAPFILTER_NONE`, with which the engine doesn't generate them, and the application calls `generateMipmaps` itself.

Mipmaps are also generated after rendering into the texture, see [Mipmaps](./advanced-rendering/render-targets.md#mipmaps) on the Render Targets page.

## Sampling in shaders

Materials such as `StandardMaterial` sample 2D textures and cubemaps. Texture arrays and volume textures are sampled using [custom shaders](./shaders/index.md), which declare the texture with the type matching it:

| Texture type | GLSL | WGSL |
| --- | --- | --- |
| 2D texture | `sampler2D` | `texture_2d<f32>` |
| Cubemap | `samplerCube` | `texture_cube<f32>` |
| 2D texture array | `sampler2DArray` | `texture_2d_array<f32>` |
| Volume texture | `sampler3D` | `texture_3d<f32>` |

For example, a texture array and a volume texture:

<Tabs groupId="shader-language" queryString="lang">
<TabItem value="glsl" label="GLSL">

```glsl
uniform mediump sampler2DArray uLayers;
uniform mediump sampler3D uVolume;

// in the fragment shader
vec4 layerColor = texture(uLayers, vec3(uv, layerIndex));
vec4 volumeColor = texture(uVolume, uvw);
```

</TabItem>
<TabItem value="wgsl" label="WGSL">

```wgsl
var uLayers: texture_2d_array<f32>;
var uLayersSampler: sampler;
var uVolume: texture_3d<f32>;
var uVolumeSampler: sampler;

// in the fragment shader
let layerColor = textureSample(uLayers, uLayersSampler, uv, layerIndex);
let volumeColor = textureSample(uVolume, uVolumeSampler, uvw);
```

</TabItem>
</Tabs>

```javascript
material.setParameter('uLayers', textureArray);
material.setParameter('uVolume', volume);
```

Integer textures use integer sampler types (for example `usampler2D` in GLSL, `texture_2d<u32>` in WGSL), and are read by texel coordinates using `texelFetch` / `textureLoad`.

On WebGPU, a part of a texture - a range of its mip levels or array layers - can be bound using a [`TextureView`](https://api.playcanvas.com/engine/classes/TextureView.html), created with [`Texture#getView`](https://api.playcanvas.com/engine/classes/Texture.html#getview). On WebGL, a texture view binds the whole texture.

## Reading back and copying

[`Texture#read`](https://api.playcanvas.com/engine/classes/Texture.html#read) downloads a texture's pixels from the GPU, and returns a promise resolving with them. By default it reads the whole of mip level 0: the `mipLevel` option selects another mip level, and the `x`, `y`, `width` and `height` options a region of it. Select the face of a cubemap with the `face` option, the layer of a texture array with `layer`, and the depth slice of a volume texture with `slice`. When `slice` is not specified, all depth slices of the volume are read, one after another, in a single operation:

```javascript
const pixels = await texture.read();

// a 16x16 region of mip level 1
const region = await texture.read({ x: 8, y: 8, width: 16, height: 16, mipLevel: 1 });

// a single depth slice of a volume texture, or all of them
const slicePixels = await volume.read({ slice: 5 });
const volumePixels = await volume.read();
```

For reads issued every frame or every few frames, set the `frequent` option. On WebGL, such a read takes a frame longer, and doesn't stall the frame it is issued in.

[`Texture#copy`](https://api.playcanvas.com/engine/classes/Texture.html#copy) copies a region of a texture into another texture of the same format, on the GPU. It supports the same `face`, `layer` and `slice` options, and copies all depth slices of a volume texture when `slice` is not specified:

```javascript
// copy all depth slices of a volume texture
destination.copy(volume);

// copy one layer of a texture array
destinationArray.copy(textureArray, { layer: 3 });
```

## Rendering into textures

A texture can be rendered into, including into a face of a cubemap, a layer of a texture array or a depth slice of a volume texture. See [Render Targets](./advanced-rendering/render-targets.md).

## Device loss

A texture keeps the data written to it in CPU memory - the last write of each whole mip level, by reference - and the engine writes it again when the graphics device is restored after a loss. Content which isn't kept is lost, and the application writes, generates or renders it again: a mip level written only in part, mip levels generated by `generateMipmaps` (unless writing mip level 0 generates them again), and content rendered to the texture, or copied to it by `copy`. See [Device Loss and Recovery](./advanced-rendering/device-loss.md).

## Texture memory

A texture holds GPU memory until it is destroyed. Its size depends on its dimensions, its format and its mip levels - all faces of a cubemap, all layers of a texture array and all depth slices of a volume texture count. To observe the memory used by textures:

- [MiniStats](../optimization/mini-stats.md) shows the GPU memory used by textures in its VRAM section.
- The [Inspector](../debugging/inspector.md) lists the textures on the device, largest first, in its Textures tab, and breaks the video memory down by kind of resource in its Memory tab.

Destroy a texture created from code when it is no longer needed:

```javascript
texture.destroy();
```

## Related pages

- [Render Targets](./advanced-rendering/render-targets.md) - rendering into textures.
- [Device Loss and Recovery](./advanced-rendering/device-loss.md) - restoring textures and other GPU content after a device loss.
- [Migrating to Engine V3: Textures](../engine/migrating-to-v3/textures.md) - moving texture code written for Engine V2.
- [Linear Workflow](./linear-workflow/index.md) and [sRGB texture handling](./linear-workflow/textures.md) - color spaces of textures.
- [HDR Rendering](./linear-workflow/hdr-rendering.md) - HDR formats and rendering.
- [Texture Compression](../optimization/texture-compression.md) - compressed texture formats.
- [Shaders](./shaders/index.md) - writing custom shaders sampling textures.
- [MiniStats](../optimization/mini-stats.md) and the [Inspector](../debugging/inspector.md) - observing the memory used by textures.
