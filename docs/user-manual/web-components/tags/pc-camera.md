---
title: <pc-camera>
description: "Reference for the pc-camera element: projection, field of view, clipping planes, clear options, and tone mapping mapped to the engine camera component."
---

The `<pc-camera>` tag adds a camera to an entity: the viewpoint the scene is rendered from, looking down the entity's negative Z axis.

:::note[Usage]

* It must be a direct child of a [`<pc-entity>`](../pc-entity), a [`<pc-model>`](../pc-model) or a [`<pc-node>`](../pc-node).

:::

## Attributes

<div className="attribute-table">

| Attribute | Type | Default | Description |
| --- | --- | --- | --- |
| `aperture` | Number | `"16"` | Aperture in f-stops. With `shutter` and `sensitivity`, sets the camera's exposure while `physical-units` is set on [`<pc-scene>`](../pc-scene). See [Physical Units](../pc-scene#physical-units) |
| `aspect-ratio` | Number | `"1.7777777777777777"` | Width of the view divided by its height (16:9 by default). Used only while `aspect-ratio-mode` is `"manual"` |
| `aspect-ratio-mode` | Enum | `"auto"` | Where the aspect ratio comes from: `"auto"` \| `"manual"`. `"auto"` takes it from what the camera renders to, every frame; `"manual"` uses `aspect-ratio`, which keeps the projection fixed when the canvas changes shape |
| `clear-color` | Color | `"0.75 0.75 0.75 1"` | Background color as space-separated RGBA values, hex code, or [named color](https://github.com/playcanvas/web-components/blob/main/src/colors.ts) |
| `clear-color-buffer` | Boolean | `"true"` | Controls whether the camera clears the color buffer |
| `clear-depth` | Number | `"1"` | The depth value the depth buffer is cleared to |
| `clear-depth-buffer` | Boolean | `"true"` | Controls whether the camera clears the depth buffer |
| `clear-stencil-buffer` | Boolean | `"true"` | Controls whether the camera clears the stencil buffer |
| `clip-intersection` | Boolean | `"false"` | Whether the `clipping-planes` clip only what is behind all of them, in place of what is behind any of them. Two planes then cut out a wedge, and three a corner |
| `clipping-planes` | Planes | - | Planes, in world space, that cut away part of everything the camera renders, as a section view does: `"0 -1 0 3"` faces down from a height of 3, and hides everything above it. Whatever is behind a plane, on the side its normal points away from, is not rendered. Shadows are still cast whole, and screen space elements are not clipped. Up to 8 planes are used. To cut open one object and leave the rest of the scene whole, use `clipping-planes` on its [`<pc-render>`](../pc-render) |
| `cull-faces` | Boolean | `"true"` | Controls whether the camera culls faces |
| `enabled` | Boolean | `"true"` | Enabled state of the component |
| `far-clip` | Number | `"1000"` | The far clipping plane distance |
| `flip-faces` | Boolean | `"false"` | Controls whether the camera flips faces |
| `fov` | Number | `"45"` | Field of view in degrees |
| `frustum-culling` | Boolean | `"true"` | Controls whether the camera uses frustum culling |
| `gamma` | Enum | `"srgb"` | Color space: `"linear"` \| `"srgb"` |
| `horizontal-fov` | Boolean | `"false"` | Whether to use horizontal field of view instead of vertical |
| `near-clip` | Number | `"0.1"` | The near clipping plane distance |
| `ortho-height` | Number | `"10"` | Half the height of the orthographic view, so the view spans twice this value vertically. Only used when `projection` is `"orthographic"` |
| `priority` | Number | `"0"` | Rendering priority of the camera |
| `projection` | Enum | `"perspective"` | Projection of the camera: `"perspective"` \| `"orthographic"`. Use `ortho-height` to size an orthographic projection |
| `projection-offset` | Vector2 | `"0 0"` | Shifts the projection window off the view direction, like a shift lens, as "X Y" values in half-frustum units: `"0 1"` moves it up by half the frustum height. Keeping the camera level and shifting the window frames a tall subject with its verticals parallel. Applies to both projections and is ignored in XR |
| `rect` | Vector4 | `"0 0 1 1"` | Viewport rectangle as "X Y Width Height" values |
| `reverse-z` | Boolean | `"false"` | Whether the camera renders with a reversed depth buffer (reverse-z) on WebGPU, which keeps depth precise over large view distances and stops distant surfaces z-fighting. WebGL 2 and XR sessions render without it. While `stencil-buffer` is on for [`<pc-app>`](../pc-app), as it is by default, some platforms give the canvas a 24-bit depth buffer, which gains little from it. Cameras sharing a depth buffer need the same setting, and custom shaders that read or write depth need to handle the `REVERSE_Z` define. `clear-depth` keeps its meaning |
| `scene-color-map` | Boolean | `"false"` | Whether the camera renders a copy of the scene's color, taken before its transparent objects draw, for refractive materials to sample, such as glTF materials with transmission. Off by default, because the copy costs a full-screen copy every frame. A camera rendered through the `cameraFrame` script takes this from that script's `rendering.sceneColorMap` instead, so the attribute has no effect on it |
| `scissor-rect` | Vector4 | `"0 0 1 1"` | Scissor rectangle as "X Y Width Height" values |
| `sensitivity` | Number | `"1000"` | Sensitivity in ISO. With `aperture` and `shutter`, sets the camera's exposure while `physical-units` is set on [`<pc-scene>`](../pc-scene) |
| `shutter` | Number | `"0.001"` | Shutter speed in seconds (`"0.001"` is 1/1000 s). With `aperture` and `sensitivity`, sets the camera's exposure while `physical-units` is set on [`<pc-scene>`](../pc-scene) |
| `tonemap` | Enum | `"linear"` | Tone mapping: `"none"` \| `"aces"` \| `"aces2"` \| `"agx"` \| `"agx-punchy"` \| `"filmic"` \| `"hejl"` \| `"linear"` \| `"neutral"`. `agx` gives a neutral, flat look that suits color grading, and `agx-punchy` raises its contrast and saturation |

</div>

## Example

A row of boxes receding into the distance. Try a different `fov`, or switch to `projection="orthographic"` (sized by `ortho-height`) and watch the perspective disappear:

```html live-example
<pc-app>
    <pc-scene>
        <pc-entity name="camera" position="0 1.5 4" rotation="-15 0 0">
            <pc-camera clear-color="#4a5568" fov="60"></pc-camera>
        </pc-entity>
        <pc-entity name="light" rotation="45 30 0">
            <pc-light></pc-light>
        </pc-entity>
        <pc-entity name="box-near" position="-1.5 0.5 0">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-mid" position="0 0.5 -2">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="box-far" position="1.5 0.5 -4">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="ground" position="0 -0.5 -2" scale="12 1 16">
            <pc-render type="box"></pc-render>
        </pc-entity>
    </pc-scene>
</pc-app>
```

## JavaScript Interface

You can programmatically create and manipulate `<pc-camera>` elements using the [CameraComponentElement API](https://api.playcanvas.com/web-components/classes/CameraComponentElement.html).

The `component` property is the engine [CameraComponent](https://api.playcanvas.com/engine/classes/CameraComponent.html) the element adds — `null` until the element is ready — and everything the attributes do not expose is available on it.

The element also has a small API for WebXR: `startXr(type, space)` and `endXr()` start and end a session, and `arAvailable` and `vrAvailable` report whether this device can enter each mode. See [The Camera Element API](../xr.md#the-camera-element-api).

## See Also

* [`<pc-scene>`](../pc-scene) — exposure and fog, which the camera's tone mapping works with
* [`<pc-sky>`](../pc-sky) — a skybox in place of the clear color
* [`<pc-script>`](../pc-script) — camera controls are engine scripts attached beside the camera
* [XR Support](../xr.md) — entering VR and AR from the camera element

Examples: [Basic Shapes](https://playcanvas.github.io/web-components/examples/#basic-shapes.html), [First Person Controller](https://playcanvas.github.io/web-components/examples/#first-person-controller.html) and [Clipping Planes](https://playcanvas.github.io/web-components/examples/#clipping-planes.html).
