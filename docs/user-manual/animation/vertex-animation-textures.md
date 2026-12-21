---
title: Vertex Animation Textures
description: "Render crowds of thousands of animated characters in one draw call with vertex animation textures (VAT): bake a skinned glTF character with VatBaker, load the .vat file with VatHandler, and play, cross-fade, move and tint each character with VatRenderer."
---

**Vertex animation textures** (VAT) render crowds of thousands of animated characters in a single draw call. The animations of a skinned character are baked ahead of time into a texture that holds the position and normal of every vertex in every frame. At runtime, the vertex shader reads each character's frame from that texture, so no skeleton is evaluated on the CPU, and all the characters are drawn as one instanced mesh.

<EngineExample id="animation/vat-characters" title="VAT Characters" />

Each character plays its own animation, at its own speed and time, with its own position, rotation and size. In exchange for that speed, VAT gives up much of what the [anim component](/user-manual/animation/playing-animations/) offers:

| | Anim component | Vertex animation textures |
| --- | --- | --- |
| Characters per draw call | One | Thousands |
| Animation playback | Clips, state graphs, blend trees, layers and masks | One baked animation per character, or a cross-fade between two |
| Bones | Can be read and moved, so a character can hold a sword or look at a target | Not available at runtime |
| Animation events | Yes | No |

Use VAT for background crowds, armies, spectators and flocks, and the anim component for characters the player looks at closely or interacts with.

## How It Works {#how-it-works}

VAT works in two steps:

1. **Bake.** [`VatBaker`](#baking-a-vat-file) plays every animation of a skinned glTF character, samples the skinned vertices at a fixed rate and writes them into a `.vat` file. You usually do this once, while building your application.
2. **Play.** Your application loads the `.vat` file with [`VatHandler`](#loading-a-vat-file) into a `VatResource`, and draws any number of characters from it with a [`VatRenderer`](#rendering-characters).

A `.vat` file holds the vertex animation texture, the character's mesh, the list of its animations with their names and durations, and optionally its base color texture. The format has these limits:

- **One mesh.** The character must be a single skinned mesh. Bake a character made of several meshes as several files, one per part.
- **One base color texture.** Only the base color texture of the material is stored. Other material textures, such as normal maps, aren't.
- **Looping animations.** Every animation is baked as a loop: its first frame is stored again after its last, so the last frame blends smoothly into the first. You can still play an animation once, see [Playing Animations](#playing-animations).

The VAT classes are part of the Engine's extras. They aren't registered or loaded by default, so an application only bundles them when it imports them.

## Baking a VAT File {#baking-a-vat-file}

`VatBaker` bakes a loaded glTF character. The application that bakes must list `featureAnim` in its features, as the animations of a glTF file are only loaded with it:

```javascript
import { AppBase, AppOptions, Asset, VatBaker, featureAnim, featureGltfAssets } from 'playcanvas';

const createOptions = new AppOptions();
createOptions.graphicsDevice = device;
createOptions.features = [featureGltfAssets, featureAnim /* , ... */];

const app = new AppBase(canvas);
app.init(createOptions);
app.start();

const character = new Asset('character', 'gltf', { url: 'character.glb' });
character.ready(async () => {
    const baker = new VatBaker(app);
    const buffer = await baker.bake(character.resource, {
        fps: 10,
        embedAlbedo: true,
        normalize: true
    });
    // buffer is an ArrayBuffer holding the .vat file
});
app.assets.add(character);
app.assets.load(character);
```

The bake options are:

| Option | Default | Description |
| --- | --- | --- |
| `fps` | `10` | The rate the animations are sampled at, in frames per second. Frames are blended at runtime, so a low rate is usually enough. |
| `embedAlbedo` | `true` | Stores the base color texture in the file, so it is self-contained. Encoding the texture needs a browser. |
| `albedoMaxSize` | `1024` | The largest size the base color texture is resized to. |
| `albedoQuality` | `0.9` | The JPEG quality of the stored base color texture. |
| `normalize` | `true` | Scales and moves the character to be one unit tall and centered on the origin, with its feet at a height of zero. Scale each character to the height you want when you render it. |

To keep the result, save the buffer as a `.vat` file and load it as described in the next section. To use it right away, create the resource from it directly:

```javascript
const resource = await VatResource.fromArrayBuffer(app.graphicsDevice, buffer);
```

The [VAT Characters example](https://playcanvas.com/examples/#/animation/vat-characters) bakes a GLB you pick, and saves the result as a `.vat` file.

## Loading a VAT File {#loading-a-vat-file}

Register `VatHandler` once, then load `.vat` files as assets of type `vat`:

```javascript
import { Asset, VatHandler } from 'playcanvas';

app.loader.addHandler('vat', new VatHandler(app));

const asset = new Asset('character', 'vat', { url: 'character.vat' });
asset.ready(() => {
    const resource = asset.resource; // a VatResource
    console.log(resource.animations.map(animation => animation.name));
});
app.assets.add(asset);
app.assets.load(asset);
```

The resource describes what the file holds:

| Property or method | Description |
| --- | --- |
| `animations` | The animations, each with its `name`, `duration` in seconds and its frames. |
| `getAnimationIndex(name)` | The index of the animation with that name, or -1 when there is none. |
| `albedoTexture` | The base color texture stored in the file, or `null` when it wasn't stored. |
| `bounds` | The bounds of the character, covering every frame of every animation. |

The resource is read-only once loaded, and any number of renderers can draw from it.

## Rendering Characters {#rendering-characters}

A `VatRenderer` draws characters from one resource in a single draw call. It needs a material, which your application creates and owns. The renderer sets the material up to read the vertex animation texture:

```javascript
import { StandardMaterial, Vec3, VatRenderer } from 'playcanvas';

const material = new StandardMaterial();
material.diffuseMap = resource.albedoTexture;

const renderer = new VatRenderer(app, resource, {
    material,
    capacity: 1000
});
app.root.addChild(renderer.entity);
renderer.entity.render.castShadows = true;

renderer.count = 100;
for (let i = 0; i < renderer.count; i++) {
    renderer.setPosition(i, new Vec3((i % 10) * 2, 0, Math.floor(i / 10) * 2));
    renderer.setScale(i, 1.8);
    renderer.setAnimation(i, 'Walk', 1, true, Math.random());
}

app.on('update', dt => renderer.update(dt));
```

- **The entity.** The renderer creates an entity with a render component. Add it to the scene. Characters are placed relative to it, and its render component sets shadow casting and layers.
- **Updating.** Call `update(dt)` once per frame. It advances every character's animation and uploads what changed to the GPU.
- **Characters.** Characters are numbered from 0, and `count` sets how many are drawn. `capacity` sets how many the renderer allocates memory for up front. It grows by itself when `count` goes past it.
- **Culling.** The renderer keeps bounds around the whole crowd and culls it when the crowd is out of view of the camera.

Place each character with `setPosition`, `setRotation`, `setEulerAngles` and `setScale`, or all at once with `setTransform`. A character's scale is uniform, a single number.

To remove a character, call `removeAt(index)`. It moves the last character into the gap, with all its state, and reduces `count` by one. It returns the index the moved character came from, or -1 when nothing moved. Use that to update any data your application keeps per character:

```javascript
const from = renderer.removeAt(index);
if (from !== -1) {
    speeds[index] = speeds[from];
}
```

### Choosing a Material {#choosing-a-material}

- **`StandardMaterial`** lights the characters like the rest of your scene, with shadows, the environment and every light reaching them. Set its `diffuseMap` to the resource's `albedoTexture`.
- **`ShaderMaterial`** costs less to render, for a crowd that doesn't need full lighting. Its vertex shader includes the `transformCoreVS` and `normalCoreVS` chunks, and uses `getModelMatrix()`, `getLocalPosition()` and `getLocalNormal()` from them. Its `attributes` must include `VatRenderer.instanceAttributes`, the attributes the renderer supplies for each character:

```javascript
const material = new ShaderMaterial({
    uniqueName: 'VatCharacterShader',
    vertexGLSL, fragmentGLSL, vertexWGSL, fragmentWGSL,
    attributes: {
        vertex_position: SEMANTIC_POSITION,
        vertex_normal: SEMANTIC_NORMAL,
        aUv0: SEMANTIC_TEXCOORD0,
        ...VatRenderer.instanceAttributes
    }
});
```

The [VAT Characters example](https://playcanvas.com/examples/#/animation/vat-characters) has a complete shader material, in GLSL and WGSL, that you can start from.

A renderer only bundles the material you give it, so an application that uses a `ShaderMaterial` doesn't bundle `StandardMaterial`.

## Playing Animations {#playing-animations}

`setAnimation` switches a character to an animation straight away. Name the animation, or give its index in `resource.animations`, then optionally the speed, whether it loops, and the time in seconds to start at:

```javascript
renderer.setAnimation(0, 'Walk');               // speed 1, looping, from the start
renderer.setAnimation(1, 'Walk', 1.5, true, 0.3);
renderer.setAnimation(2, 'Death', 1, false);    // plays once, then holds the last frame
```

Starting characters at random times, as above, stops a crowd from moving in step.

Control a character's playback with these methods, each with a matching getter:

| Method | Description |
| --- | --- |
| `setSpeed(index, speed)` | The playback speed. Use a negative speed to play backwards, or 0 to pause. |
| `setLoop(index, loop)` | Whether the animation loops. |
| `setTime(index, time)` | The playback time in seconds. |
| `getAnimation(index)` | The index of the animation playing. |

`isFinished(index)` is true once an animation that doesn't loop reaches its end. It's always false for a looping animation.

## Cross-Fading {#cross-fading}

To blend a character smoothly from one animation to another, create the renderer with `blending`, then call `crossFade` with the duration of the fade in seconds:

```javascript
const renderer = new VatRenderer(app, resource, { material, blending: true });

renderer.crossFade(0, 'Idle', 0.4);
renderer.crossFade(1, 'Walk', 0.4, 1.2); // speed 1.2
```

Both animations play during the fade, and once it ends the character plays the new one alone. While a character fades, the playback methods and their getters act on the animation it's fading to.

`getFadeWeight(index)` returns how far a fade has progressed, from 0 to 1, or 0 when the character isn't fading. Use it to match movement to the animation, for example to slow a character down as it fades from walking to standing:

```javascript
const weight = renderer.getFadeWeight(i);
const moving = stopping[i] ? 1 - weight : 1;
```

Blending is off by default, as it has a cost: each character carries a little more data, and a character that is fading reads twice as much from the texture. Without `blending`, `crossFade` switches straight away.

## Moving Large Crowds {#moving-large-crowds}

Calling a method per character every frame adds up in a large crowd. Instead, write the transforms of all characters directly into the renderer's arrays, then call `markTransformsDirty`:

| Array | Contents per character |
| --- | --- |
| `positions` | Three numbers: x, y, z |
| `rotations` | Four numbers, a quaternion: x, y, z, w |
| `scales` | One number |

```javascript
const positions = renderer.positions;
const rotations = renderer.rotations;

for (let i = 0; i < renderer.count; i++) {
    positions[i * 3] += Math.sin(headings[i]) * speeds[i] * dt;
    positions[i * 3 + 2] += Math.cos(headings[i]) * speeds[i] * dt;

    // a rotation around the y-axis
    rotations[i * 4 + 1] = Math.sin(headings[i] * 0.5);
    rotations[i * 4 + 3] = Math.cos(headings[i] * 0.5);
}
renderer.markTransformsDirty();
```

The arrays are replaced when `capacity` changes, so read them again after you add characters, rather than keeping them.

## Per-Character Data {#per-character-data}

You can give each character extra data for the material to read, such as a color. List the data in `instanceFields` when you create the renderer, write it into the array that `getInstanceArray` returns, and call `markInstanceDataDirty`.

For example, a color per character, which a `StandardMaterial` with `diffuseVertexColor` multiplies its base color by:

```javascript
const material = new StandardMaterial();
material.diffuseMap = resource.albedoTexture;
material.diffuseVertexColor = true;

const renderer = new VatRenderer(app, resource, {
    material,
    instanceFields: [
        { name: 'tint', semantic: SEMANTIC_COLOR, components: 4, type: TYPE_UINT8, normalize: true }
    ]
});

renderer.count = 100;
const tint = renderer.getInstanceArray('tint'); // a Uint8Array, 4 numbers per character
for (let i = 0; i < renderer.count; i++) {
    tint.set([200 + Math.random() * 55, 200 + Math.random() * 55, 200 + Math.random() * 55, 255], i * 4);
}
renderer.markInstanceDataDirty();
```

Each field has:

- **`name`**, which you pass to `getInstanceArray`.
- **`semantic`**, the vertex attribute the material reads the field from. `SEMANTIC_COLOR`, `SEMANTIC_ATTR9`, `SEMANTIC_ATTR10` and `SEMANTIC_ATTR15` are free. A `ShaderMaterial` lists the field in its `attributes` under that semantic.
- **`components`**, from 1 to 4.
- **`type`**, `TYPE_FLOAT32` (the default) for numbers, or `TYPE_UINT8` for bytes. A `TYPE_UINT8` field has 4 components, and with `normalize: true` the shader reads its bytes as values from 0 to 1.

Like the transform arrays, the array of a field is replaced when `capacity` changes.

## Cleaning Up {#cleaning-up}

```javascript
renderer.destroy(); // the entity and the renderer's buffers
material.destroy(); // your material, which the renderer doesn't destroy
asset.unload();     // the resource
```

Destroy the renderers that draw from a resource before you unload its asset. A resource created with `VatResource.fromArrayBuffer` has no asset, so call its `destroy()` when you no longer need it.

## See Also {#see-also}

- [VAT Characters example](https://playcanvas.com/examples/#/animation/vat-characters) - A crowd with cross-fades, per-character colors and in-browser baking
- [Hardware Instancing](/user-manual/graphics/advanced-rendering/hardware-instancing/) - The rendering technique VAT builds on
- [Playing Animations](/user-manual/animation/playing-animations/) - The anim component, for characters that need state graphs, blend trees or bones
- [VatRenderer](https://api.playcanvas.com/engine/classes/VatRenderer.html), [VatResource](https://api.playcanvas.com/engine/classes/VatResource.html), [VatHandler](https://api.playcanvas.com/engine/classes/VatHandler.html) and [VatBaker](https://api.playcanvas.com/engine/classes/VatBaker.html) - The engine API reference
