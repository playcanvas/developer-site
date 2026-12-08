---
title: <pc-light>
description: "Reference for the pc-light element: light types, color, intensity, shadows, and attributes for directional, spot, and omni lights."
---

The `<pc-light>` tag adds a light to an entity: a directional light such as the sun, or an omni or spot light with a position and a range.

:::note[Usage]

* It must be a direct child of a [`<pc-entity>`](../pc-entity), a [`<pc-model>`](../pc-model) or a [`<pc-node>`](../pc-node).

:::

## Attributes

<div className="attribute-table">

| Attribute | Type | Default | Description |
| --- | --- | --- | --- |
| `affect-specularity` | Boolean | `"true"` | Whether the light adds specular highlights to the surfaces it lights. Set `"false"` for a fill light that should brighten without adding highlights |
| `cascade-blend` | Number | `"0"` | Fraction of each shadow cascade blended into the next, from 0 (no blending) to 1. Used by `directional` lights with `num-cascades` above 1 |
| `cascade-distribution` | Number | `"0.5"` | How the camera frustum is split between cascades, from 0 (linear) to 1 (logarithmic, concentrating resolution near the camera). Used by `directional` lights with `num-cascades` above 1 |
| `cast-shadows` | Boolean | `"false"` | Whether the light casts shadows |
| `color` | Color | `"1 1 1"` | Light color as space-separated RGB values, hex code, or [named color](https://github.com/playcanvas/web-components/blob/main/src/colors.ts) |
| `cookie-angle` | Number | `"0"` | Rotation of the cookie on a `spot` light's projection, in degrees |
| `cookie-asset` | [Asset ID](../attributes.md#asset-and-material-ids) | - | Texture the light projects as a cookie, shaping or coloring its light. Clustered lighting, the default, draws cookies only while `lighting-cookies-enabled` is set on [`<pc-scene>`](../pc-scene). See [Cookies](#cookies) |
| `cookie-channel` | Enum | `"rgb"` | Texture channels the cookie is read from: `"r"` \| `"g"` \| `"b"` \| `"a"` \| `"rgb"`. One channel shapes the light without tinting it; `"rgb"` colors it |
| `cookie-falloff` | Boolean | `"true"` | Whether a `spot` light with a cookie still fades towards the edge of its cone. Set `"false"` to project the texture like a slide projector, fading only with distance |
| `cookie-intensity` | Number | `"1"` | How strongly the cookie shapes the light, from 0 (not at all) to 1 |
| `cookie-offset` | Vector2 | - | Offset of the cookie on a `spot` light's projection as "X Y" values, in texture coordinates |
| `cookie-scale` | Vector2 | - | Scale of the cookie on a `spot` light's projection as "X Y" values. Unset, the texture is not scaled |
| `enabled` | Boolean | `"true"` | Enabled state of the component |
| `falloff-mode` | Enum | `"linear"` | How `omni` and `spot` lights fade with distance: `"linear"` \| `"inverse-squared"`. `"linear"` fades to nothing at `range`; `"inverse-squared"` fades as real light does, cut off at `range` |
| `inner-cone-angle` | Number | `"40"` | Inner cone angle in degrees (for spot lights), inside which the light is at full strength. Keep it below `outer-cone-angle`: narrowing a spot below the default 40 degrees means lowering both |
| `intensity` | Number | `"1"` | Light intensity multiplier. Not used while the scene uses physical units, where `luminance` takes its place |
| `luminance` | Number | `"0"` | Brightness in physical units, used in place of `intensity` while `physical-units` is set on [`<pc-scene>`](../pc-scene): luminous power in lumens for `omni` and `spot` lights, and illuminance in lux for a `directional` light. See [Physical Units](../pc-scene#physical-units) |
| `normal-offset-bias` | Number | `"0"` | Normal offset bias for shadow rendering |
| `num-cascades` | Number | `"1"` | Number of shadow cascades, an integer from 1 (no cascades) to 4. Used by `directional` lights |
| `outer-cone-angle` | Number | `"45"` | Outer cone angle in degrees (for spot lights), at which the light has faded to nothing |
| `penumbra-falloff` | Number | `"1"` | PCSS shadow penumbra falloff rate |
| `penumbra-size` | Number | `"1"` | PCSS shadow penumbra size |
| `range` | Number | `"10"` | Light range distance |
| `shadow-bias` | Number | `"0.05"` | Shadow depth bias |
| `shadow-blocker-samples` | Number | `"16"` | Number of PCSS shadow blocker samples |
| `shadow-bounds` | BoundingBox | - | World space box that the shadow of a `directional` light is fitted to, in place of cascades fitted to each camera. See [Shadow Bounds](#shadow-bounds) |
| `shadow-distance` | Number | `"40"` | Maximum shadow rendering distance |
| `shadow-intensity` | Number | `"1"` | Shadow intensity multiplier |
| `shadow-resolution` | Number | `"1024"` | Shadow map resolution |
| `shadow-samples` | Number | `"16"` | Number of PCSS shadow samples |
| `shadow-type` | Enum | `"pcf3-32f"` | Shadow filtering: `"pcf1-16f"` \| `"pcf1-32f"` \| `"pcf3-16f"` \| `"pcf3-32f"` \| `"pcf5-16f"` \| `"pcf5-32f"` \| `"vsm-16f"` \| `"vsm-32f"` \| `"pcss-32f"` |
| `shadow-update-mode` | Enum | `"realtime"` | When the shadow map is rendered: `"realtime"` \| `"this-frame"` \| `"none"`. `"realtime"` renders it every frame. `"this-frame"` renders it once and then switches to `"none"`, which stops rendering it and keeps the map last rendered, so a light over a static scene can skip the cost. Setting the attribute again, even to the same value, renders it once more |
| `shape` | Enum | `"punctual"` | Light source shape: `"punctual"` \| `"rect"` \| `"disk"` \| `"sphere"`. The area shapes apply to `omni` and `spot` lights, take their size from the entity's scale, and need the lookup tables loaded by `area-light-luts` on [`<pc-app>`](../pc-app) — see [Area Lights](#area-lights) |
| `type` | Enum | `"directional"` | Light type: `"directional"` \| `"omni"` \| `"spot"` |
| `volumetric-scattering` | Number | `"1"` | How strongly the light scatters into [volumetric fog](../../graphics/posteffects/cameraframe/volumetric-fog.md#omni-and-spot-lights), as a multiplier on its contribution; `"0"` leaves the light out of the fog. Applies only to `omni` and `spot` lights, while the camera's volumetric fog has its local lights switched on |
| `vsm-bias` | Number | `"0.0025"` | Variance shadow map bias |
| `vsm-blur-mode` | Enum | `"gaussian"` | Filter that blurs a variance shadow map: `"box"` \| `"gaussian"`. `"box"` is cheaper, `"gaussian"` smoother |
| `vsm-blur-size` | Number | `"11"` | Variance shadow map blur size (1-25) |

</div>

Every default here is the engine's own, so a `<pc-light>` with an attribute absent renders exactly as a light the engine built for itself. That matters most for the shadow-tuning attributes: they are deliberately left untuned rather than pre-set to values that flatter a small scene, so expect to reach for `shadow-bias` and `normal-offset-bias` yourself once shadows are on and something looks wrong.

## Shadow Cascades

A single shadow map stretched over a long view runs out of resolution — shadows near the camera go blocky while distant ones stay coarse. Cascades split the camera frustum into slices and give each its own shadow map, so detail follows the camera. They apply to `directional` lights only, and they are off until you ask for them:

```html
<pc-entity name="sun" rotation="45 30 0">
    <pc-light cast-shadows
              num-cascades="4"
              cascade-distribution="0.7"
              cascade-blend="0.1"
              shadow-distance="200"
              shadow-resolution="2048"></pc-light>
</pc-entity>
```

The three attributes do distinct jobs, and only `num-cascades` above 1 brings the other two into play:

| Attribute | What it controls |
| --- | --- |
| `num-cascades` | How many slices, 1 to 4. The slices share one shadow map, and from 2 up each gets a quarter of it, so the gain is detail near the camera rather than overall. Each slice also costs a shadow render pass |
| `cascade-distribution` | Where the splits fall between 0 (evenly spaced) and 1 (packed towards the camera). Raise it when near shadows need the detail; lower it when the far slice looks starved |
| `cascade-blend` | How much of each slice cross-fades into the next, 0 to 1. A small value hides the seams where slices meet; too much wastes resolution on the overlap |

`shadow-distance` still bounds the whole thing — it is the range the cascades divide up, so raising the cascade count without raising the distance just subdivides the same near-field. `shadow-resolution` sizes the one map the cascades share, so with 2 to 4 cascades each renders at half that resolution along each side. Cascades need a perspective camera: they do not work with an orthographic one.

The [Shadow Cascades example](https://playcanvas.github.io/web-components/examples/#shadow-cascades.html) drives all three over a desert causeway long enough to need them, and plots the split distances the renderer derives — worth a look, because the engine has no cascade debug view and the distribution slider otherwise appears to do nothing.

## Shadow Bounds

Cascades spread a directional light's shadow map over whatever each camera sees. When the shadows only matter in one part of a large scene, `shadow-bounds` fits the whole shadow map to a box you choose instead:

```html
<!-- the shadow covers a 10 x 4 x 10 box centered at a height of 2 -->
<pc-entity name="sun" rotation="45 30 0">
    <pc-light type="directional" cast-shadows shadow-bounds="0 2 0 5 2 5"></pc-light>
</pc-entity>
```

The value is six numbers in world space: the center of the box, then its half extents. The box only needs to enclose the objects that cast the shadows. What they fall on further along the light, such as the ground below them, is still shadowed, while casters beside the box, as the light sees it, cast no shadow.

While it is set, `num-cascades`, `shadow-distance`, `cascade-blend` and `cascade-distribution` are not used, and the shadow is rendered whatever its distance from the camera. Removing the attribute restores the cascades. See [Shadow Bounds](../../graphics/lighting/shadows.md#shadow-bounds) in the shadows guide for more.

## Area Lights

A punctual light is an infinitesimal point. Real fixtures have size, and that size is what softens their highlights and shadows. `shape` gives an `omni` or `spot` light one of three areas — `rect`, `disk` or `sphere` — sized by the entity's scale: at unit scale a `rect` is a 1 by 1 rectangle in the entity's local XZ plane, a `disk` is 1 across in the same plane, and a `sphere` is 1 across. Area shapes fall off with their own size and distance, so for them `range` is only a cutoff, not the falloff itself.

Area lights need lookup tables the engine does not ship — the linearly transformed cosine tables from Heitz, Dupuy, Hill and Neubelt (SIGGRAPH 2016). `area-light-luts` on [`<pc-app>`](../pc-app) names a [`<pc-asset>`](../pc-asset) holding them as JSON (`LTC_MAT_1` and `LTC_MAT_2`, 16,384 numbers each — the format of the engine examples' `area-light-luts.json`), and loading that asset is what switches area lights on for the whole application:

```html
<pc-app area-light-luts="luts">
    <pc-asset id="luts" src="https://playcanvas.github.io/web-components/examples/assets/json/area-light-luts.json"></pc-asset>
    <pc-scene>
        <!-- A 2 by 1 ceiling panel; rect and disk shapes emit from the entity's XZ plane, so this one shines down -->
        <pc-entity name="panel" position="0 3 0" scale="2 1 1">
            <pc-light type="spot" shape="rect" intensity="8" range="12" outer-cone-angle="88"></pc-light>
        </pc-entity>
    </pc-scene>
</pc-app>
```

One attribute drives both halves of the feature. Loading a valid table applies it and enables area lights; clearing the attribute switches them off again (tables already handed to the engine stay in place). An id that resolves to no asset switches them off with a warning, and a file that is not a lookup table is refused with a warning — because without real tables the engine's placeholder makes `disk` lights emit nothing and strips specular from every shape. Unlike [`<pc-app>`](../pc-app)'s frame-buffer attributes, this one applies immediately, and set before boot it loads along with the other assets. A device that cannot render area lights ignores the switch, and its `omni` and `spot` area lights stay punctual.

The tables come from the engine repository's `examples/assets/json/area-light-luts.json` (MIT licensed). The Web Components example gallery serves a copy at the URL above — about 300 KB, fine for trying things out, but host your own for production.

The [Area Lights example](https://playcanvas.github.io/web-components/examples/#area-lights.html) builds ceiling panels from `rect` spots and lantern bulbs from `sphere` omnis, which is the quickest way to see how `intensity` and `range` interact with a shape's size.

## Cookies

A cookie is a texture a light projects, like a gobo in front of a stage light: the shadow of a window frame, the pattern of leaves, a colored slide. `cookie-asset` names the texture's [`<pc-asset>`](../pc-asset). Clustered lighting, which the engine uses by default, draws no cookies until the scene switches them on with `lighting-cookies-enabled`:

```html
<pc-app>
    <pc-asset id="window" src="textures/window-cookie.png"></pc-asset>
    <pc-scene lighting-cookies-enabled>
        <pc-entity name="lamp" position="0 4 0">
            <pc-light type="spot" outer-cone-angle="35" cookie-asset="window" cookie-channel="r"></pc-light>
        </pc-entity>
    </pc-scene>
</pc-app>
```

A `spot` light projects a 2D texture across its cone, and `cookie-angle`, `cookie-scale` and `cookie-offset` place it there. An `omni` light needs a cubemap instead, and ignores a texture of the wrong kind. `cookie-channel` picks what the cookie contributes: one channel (`"r"`, `"g"`, `"b"` or `"a"`) only shapes the light, a grayscale mask, while `"rgb"` also tints it. With `cookie-falloff="false"`, a spot light stops fading towards the edge of its cone, so the whole texture shows at even strength. Changing `cookie-asset` swaps the texture on a running light, and removing it drops the cookie.

## Example

Try editing the light `color`, `intensity` or `type` values and watch the scene update:

```html live-example
<pc-app>
    <pc-scene>
        <pc-entity name="camera" position="0 2.5 5" rotation="-15 0 0">
            <pc-camera clear-color="#1d1f2b"></pc-camera>
        </pc-entity>
        <!-- A warm spot light shining down (spot lights point down the negative Y axis) -->
        <pc-entity name="spot-light" position="-2 4 0">
            <pc-light type="spot" color="#ffb47a" intensity="5" inner-cone-angle="25" outer-cone-angle="35" cast-shadows normal-offset-bias="0.05" shadow-bias="0.2"></pc-light>
        </pc-entity>
        <!-- A cool omni light between the shapes -->
        <pc-entity name="omni-light" position="2 2 1">
            <pc-light type="omni" color="#7ab8ff" intensity="2.5" range="10"></pc-light>
        </pc-entity>
        <!-- Shapes to light -->
        <pc-entity name="ground" position="0 -0.5 0" scale="10 1 10">
            <pc-render type="box"></pc-render>
        </pc-entity>
        <pc-entity name="sphere" position="-2 0.5 0">
            <pc-render type="sphere"></pc-render>
        </pc-entity>
        <pc-entity name="box" position="2 0.5 0" rotation="0 30 0">
            <pc-render type="box"></pc-render>
        </pc-entity>
    </pc-scene>
</pc-app>
```

## JavaScript Interface

You can programmatically create and manipulate `<pc-light>` elements using the [LightComponentElement API](https://api.playcanvas.com/web-components/classes/LightComponentElement.html).

The `component` property is the engine [LightComponent](https://api.playcanvas.com/engine/classes/LightComponent.html) the element adds — `null` until the element is ready — and everything the attributes do not expose is available on it.

## See Also

* [`<pc-scene>`](../pc-scene) — exposure, physical units and cookies, which apply to every light
* [`<pc-sky>`](../pc-sky) — image-based lighting to fill in what direct lights miss
* [`<pc-render>`](../pc-render) — `cast-shadows` and `receive-shadows` on what the light hits

Examples: [Basic Shapes](https://playcanvas.github.io/web-components/examples/#basic-shapes.html), [Shadow Cascades](https://playcanvas.github.io/web-components/examples/#shadow-cascades.html), [Area Lights](https://playcanvas.github.io/web-components/examples/#area-lights.html) and [Clock Tower](https://playcanvas.github.io/web-components/examples/#clock-tower.html).
