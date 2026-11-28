---
title: Inspector
description: Inspect a running PlayCanvas application in a debug panel - its entities, cameras, layers, assets, frame graph, GPU resources, scripts and shaders - step through the draws of a frame, and record its performance.
---

The Inspector is a debug panel for a running PlayCanvas application. It docks over the canvas and shows the application's scene, GPU resources and rendered frames as they are now, with the properties of whatever you select updating live below.

<img loading="lazy" alt="The Inspector panel docked beside a running application, with an entity selected in the hierarchy" width="800" src="/img/user-manual/debugging/inspector/inspector.webp" />

Use it to answer questions such as:

- Why does an entity not show up, and what are its components set to right now?
- Which material and shader does a mesh draw with, and which textures does it use?
- What does a frame render, in which passes and in what order?
- Where does the video memory go?
- Which frames are slow, and what holds them back?

The Inspector only reads the application. The changes it makes are the ones you ask for: turning entities on and off, pausing and stepping the application, and view-only overrides (render modes, wireframe, a flown or orbited camera and hidden layers), which it removes when it closes.

## Adding the Inspector

The Inspector is published as the [`@playcanvas/inspector`](https://www.npmjs.com/package/@playcanvas/inspector) package, and needs engine 2.23 or newer.

```bash
npm install @playcanvas/inspector
```

Create it on your application:

```javascript
import { Inspector } from '@playcanvas/inspector';

const inspector = new Inspector(app, { dock: 'left', width: 480 });
```

`playcanvas` is a peer dependency of the package: the Inspector works on your application's own engine, so it must be the same `playcanvas` package your application imports. Call `inspector.destroy()` to remove it.

Alternatively, add it to a scene as a script on an entity of its own:

```javascript
import { EntityInspector } from '@playcanvas/inspector';

const entity = new Entity('inspector');
entity.addComponent('script');
entity.script.create(EntityInspector, { properties: { dock: 'left' } });
app.root.addChild(entity);
```

### Options

| Option | Default | Description |
|--------|---------|-------------|
| `visible` | `true` | Whether the panel starts shown. |
| `dock` | `'right'` | The side of the canvas the panel docks to, `'left'` or `'right'`. |
| `width` | `420` | The width of the panel in CSS pixels. |
| `top` | `0` | A gap left above the panel in CSS pixels, to keep it clear of other overlays. |
| `toggleKey` | `` 'Backquote' `` | The key that shows and hides the panel. |
| `pauseKey` | `'F9'` | The key that pauses and resumes the application. |
| `stepKey` | `'F10'` | The key that advances one frame while paused. |
| `record` | `false` | Whether to start recording frames on the Performance tab. Created before the application's first frame, the Inspector records its start too, see [Recording the Start of the Application](/user-manual/optimization/inspector-performance/#recording-the-start-of-the-application). |
| `storageKey` | `'pc-inspector'` | The local storage key the panel's settings are kept under, such as the active tab and the panel width. `null` keeps nothing. |

## The Toolbar

| Button | Description |
|--------|-------------|
| **Pause / Resume** (<kbd>F9</kbd>) | Pauses the application: time stands still while rendering continues. |
| **Step** (<kbd>F10</kbd>) | Advances one frame while paused. |
| **Pick** | Hover over the view to outline the entity under the pointer, and click to select it. |
| **Fly** | Flies the camera with the mouse and WASD, without moving the application's own camera. |
| **Orbit** | Orbits the camera around the selected entity: drag to orbit, right-drag to pan and use the wheel to zoom. |
| **Pop out** | Moves the panel into a window of its own, leaving the canvas unobscured. |
| **Hide** (`` ` ``) | Hides the panel. |

Press <kbd>Esc</kbd> to stop picking, flying or orbiting.

## Tabs

Each tab lists one kind of object, and the property view below it shows the selected one. Values that refer to other objects, such as the textures of a material or the render target of a pass, are links that select that object in its own tab.

| Tab | Description |
|-----|-------------|
| **Hierarchy** | The entity tree, filtered by entity name, component or script name. The property view shows the selected entity's transform, every component and every script with its attributes, and the entity is outlined in the view. Each row's checkbox turns the entity on and off. |
| **Cameras** | The cameras in render order, with where each draws. A render mode shows the scene's material inputs instead of the final image, such as albedo, world normals or lighting, for one camera or all of them, and the scene can be drawn in wireframe. |
| **Layers** | The layer composition in the order it renders. The opaque and transparent halves of a layer have a row each, which counts the mesh instances of the half and the cameras rendering it, and is dimmed when it draws nothing. The property view shows where the layer's halves are in the composition, how each sorts, what it clears, its lights and mesh instances, and how many instances each camera drew of it in the last frame. **Hide** turns a layer off to see the view without it, and **Show all** turns the hidden layers back on. |
| **Assets** | Every asset in the registry, with its file, its load state and what uses it. |
| **Frame graph** | The passes that rendered the last frame, in order, with the layers, draws and render targets of each. **GPU timings** shows the time each pass takes on the GPU where the device can measure it, **Freeze** keeps showing the current frame while the application runs on, and **Preview** draws the selected pass's render target over the view. |
| **Performance** | Records the frames of the application and charts their frame, CPU, GPU and script times, what loaded, memory and resources over time, with each frame on a timeline of its own. See [Inspector Performance](/user-manual/optimization/inspector-performance/). |
| **Render targets** | The render targets on the device, with the passes that rendered into them and a live preview of a chosen attachment. |
| **Textures** | The textures on the device, largest first, with a live preview and a choice of channels to show. |
| **Meshes** | The meshes of the application, largest first, with their geometry and what uses them. |
| **Materials** | The materials of the application, most used first, with their textures, compiled shader variants and what uses them. |
| **Scripts** | The script classes of the application, with the entities using each, their attributes and their source. |
| **Memory** | Video memory by kind of resource, and every vertex, index, uniform and storage buffer on the device. |
| **Shaders** | The compiled shaders, with their sources. |
| **Physics** | The rigid bodies and joints of the physics world, and an option to draw the world over the scene. |

<img loading="lazy" alt="The Frame graph tab, with the forward pass selected and its render target previewed over the view" width="800" src="/img/user-manual/debugging/inspector/frame-graph.webp" />

## Snapshots

The Assets, Render targets, Meshes, Memory and Shaders tabs have a **Snapshots** section under their list. A snapshot records what the tab measures at one moment, and holds still while the application runs on. Use it to see where the bytes go, or compare two snapshots to see what grew in between.

| Button | Description |
|--------|-------------|
| **Capture** | Takes a snapshot of the tab. |
| **Compare** | Opens the two ticked snapshots as one treemap, marking what changed between them. |
| **Delete** | Deletes the ticked snapshots. |
| **Delete all** | Deletes every snapshot of the tab. |

Click a snapshot to open it as a treemap in a tab of its own, at the end of the tab bar. Each item is a box sized by its bytes, inside a box for its group, such as a texture inside Textures, or a mesh inside the model file it came from. Several treemaps can be open at once: close one with the **×** on its tab, or with a middle click. A treemap takes the whole height of the panel; pop the panel out for more room.

<img loading="lazy" alt="A treemap of the meshes of four models, with the tooltip of a mesh, and the Memory and Render targets treemaps open in tabs of their own" src="/img/user-manual/debugging/inspector/snapshots.webp" />

- Click a group's name to open it, and a name in the trail above the treemap to go back up.
- Hold <kbd>Ctrl</kbd> (<kbd>Cmd</kbd> on a Mac) and turn the mouse wheel, or pinch, to zoom at the pointer, and drag to move around. <kbd>+</kbd>, <kbd>-</kbd> and <kbd>0</kbd> zoom in, zoom out and fit.
- Click an item to show it in the tab that lists it, such as a texture in the Textures tab or a buffer in the Memory tab.

Compared, each box is the larger of the item's two sizes, with the bytes added marked red and the bytes removed striped green. **Size by change** sizes each box by how much it changed instead, and leaves out what did not change, which shows a small leak among large textures.

What each tab measures:

| Tab | Sizes | Grouped by |
|-----|-------|------------|
| **Assets** | The file of each asset, with its size from the project, or as the browser recorded its download. | Asset type |
| **Render targets** | The video memory of each render target's attachments. Multisampled buffers, internal depth buffers and the swap chain are estimated from their dimensions. | Render target |
| **Meshes** | The vertex and index buffers of each mesh. | Model file, or how the mesh was found |
| **Memory** | The video memory of every texture and buffer on the device. | Kind of resource |
| **Shaders** | The length of each shader's source. | Shader family, such as all the variants of the standard material |

A snapshot keeps nothing of the application in memory, so it cannot hide a leak: an item destroyed since the snapshot is no longer listed, and clicking it says so. Snapshots last until the page is reloaded.

## Stepping Through a Frame

The Frame graph tab can draw a frame one draw call at a time, to see how the image builds up and which draw puts what on the screen.

1. Open the **Frame graph** tab and select a forward pass, or one of its layer steps, such as the opaque meshes of the World layer.
2. Turn on **Debug frame**. The application pauses, and the pass draws only up to the selected draw: the view shows the frame as far as that draw.
3. Press <kbd>↑</kbd> and <kbd>↓</kbd> to step back and forward one draw at a time. The property view lists the drawn mesh instances with the current one highlighted, the view outlines it, and the status bar shows its number, such as *draw 8 of 12 · World opaque*. Expand an entry to see more about it, such as its mesh and material.
4. Turn off **Debug frame** to draw the full frame again.

<video autoPlay muted loop controls playsInline src='/video/debugging-inspector-debug-frame.mp4' style={{width: '100%', maxWidth: '800px', height: 'auto'}} />

:::note
Stepping through draws needs the debug build of the engine, and the option is disabled with other builds. Bundlers such as Vite pick the debug build in development through the `development` export condition of the `playcanvas` package.
:::

## Example

The entity inspector example opens the Inspector on a small scene with lights, physics bodies, scripts and an animated character. Select entities in the hierarchy or pick them in the view, fly or orbit the camera, and explore the other tabs. Press `` ` `` to show or hide the panel.

<EngineExample id="debug/entity-inspector" title="Entity inspector example" />
