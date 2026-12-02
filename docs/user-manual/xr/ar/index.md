---
title: AR
description: "Augmented reality with WebXR in PlayCanvas: how AR differs from VR on headsets and phones, turning the first VR scene into an AR scene, placing content in the real world, the AR features and how to test them, and AR on iPhone."
---

In augmented reality (AR), your scene appears in the user's surroundings. A headset such as the Meta Quest 3 shows the room through its passthrough cameras, and a phone shows it through its camera, with your scene drawn over it. AR sessions do everything that VR sessions do, with the same [input](/user-manual/xr/input-sources/), and add features that describe the real world: where its surfaces are, how far away it is, and how it's lit.

![A kitchen seen in AR through a headset: an orange box and a blue cone on the kitchen island, a green sphere on the floor, and a placement ring on the dining table](/img/user-manual/xr/ar/index/ar.webp)

<EngineExample id="xr/ar-basic" title="AR Basic" />

## How AR Differs from VR {#how-ar-differs-from-vr}

An AR session starts like a VR session, with the type `XRTYPE_AR`. See [Sessions](/user-manual/xr/sessions/). What changes is what the user sees around your content:

- **The real world is the background.** The camera must clear to a fully transparent color, and nothing may cover the view: no skybox, and no floor or room model. The [`XrSession`](/user-manual/xr/sessions/#with-the-xrsession-script) script makes the camera transparent and hides the skybox for every AR session on its camera, and puts them back when the session ends. Disable any other background content during AR sessions yourself.
- **Content appears at its real size.** One unit is one meter, and the user sees your content beside real things. Make content the size it would be in the room, and put it within reach of where the user starts.
- **The user moves by walking.** Moving the [rig](/user-manual/xr/sessions/#the-camera-and-its-rig) moves your scene relative to the room, so AR applications rarely do. [Locomotion](/user-manual/xr/locomotion/) is for VR.
- **The room has its own light.** Your scene's lights don't light the real world, and the real world's light doesn't light your scene. [Light estimation](/user-manual/xr/ar/light-estimation/) tells you how the room is lit, where the device supports it.

A headset that doesn't have cameras, but shows the world through a transparent display, such as the Magic Leap 2, can only add light to the view. On it, black is transparent and dark colors are faint, so use bright colors. `app.xr.session.environmentBlendMode` is `'additive'` on such a display, and `'alpha-blend'` on passthrough headsets and phones.

AR on a phone and AR on a headset also differ in ways that shape an application:

| | Phone | Headset |
| --- | --- | --- |
| Views | One, the screen | Two, one for each eye |
| Input | [Taps on the screen](/user-manual/xr/ar/hit-testing/#hit-tests-from-screen-taps), each a transient input source | [Controllers](/user-manual/xr/controllers/) and [hands](/user-manual/xr/hand-tracking/) |
| Interface | HTML with [DOM Overlay](/user-manual/xr/ar/dom-overlay/), or [UI in the scene](/user-manual/user-interface/xr/) | [UI in the scene](/user-manual/user-interface/xr/) |
| The user's hands | One holds the phone | Both are free |

On a phone, keep interactions to taps, and place content where the user points the phone. On a headset, the user can walk around, reach out and touch, so put content within reach. The same session code serves both, as long as it handles the input sources each one has.

## Your First AR Scene {#your-first-ar-scene}

Start from [Your First VR Scene](/user-manual/xr/using-webxr/#your-first-vr-scene), in the Engine, the Editor, React or Web Components, and make these changes:

1. **Enter AR.** Have the button fire `ar:start` instead of `vr:start`, check availability with `XRTYPE_AR`, and label it **Enter AR**. `XrSession` starts an AR session when `ar:start` fires.
2. **Remove the floor.** The real floor is there.
3. **Bring the shapes close.** Make them 0.3 m across, about the size of a vase, and put them a meter from where the user starts. `XrSession` starts the user on the ground below the camera, facing the way it faces, so with the camera at (0, 1.6, 2), the user starts at (0, 0, 2), and shapes at z = 1 are a meter ahead of them.

On a phone, the user looks at the shapes through the screen. On a headset, they can walk around them.

In React, `<Camera>` sets the camera's clear color from its `clearColor` prop each time it renders, over the transparent color that `XrSession` sets. Keep the component that renders it from rendering during a session, as the example in Getting Started does by keeping the button's state in its own component, or give `clearColor` a transparent value, `'#00000000'`, during AR sessions.

`XrSession` starts sessions without options. To ask for features such as [plane detection](/user-manual/xr/ar/plane-detection/) or [anchors](/user-manual/xr/ar/anchors/), start the session yourself, with the [options](/user-manual/xr/sessions/#options-and-features) you need. `XrSession` still makes the camera transparent and moves the rig:

```javascript
button.addEventListener('click', () => {
    camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
        planeDetection: true,
        anchors: true
    });
});
```

## Placing Content in the Room {#placing-content-in-the-room}

Most AR applications put content on real surfaces. The usual way is to [hit test](/user-manual/xr/ar/hit-testing/) from the center of the view, show the user where content will go, place it when they select, and [anchor](/user-manual/xr/ar/anchors/) it so that it stays put.

Everything an AR session finds in the real world, from hit test results to planes, meshes, anchors and tracked images, has its pose in the session's [tracking space](/user-manual/xr/sessions/#tracking-space), relative to the rig. Make the entities that follow them children of the rig, and set their **local** position and rotation. They then line up with the real world wherever the rig is, and `XrSession` moves the rig when a session starts.

## Features {#features}

These features describe the real world:

| Feature | What it does |
| --- | --- |
| [Hit Testing](/user-manual/xr/ar/hit-testing/) | Finds where a ray meets a real surface, to place content on it |
| [Anchors](/user-manual/xr/ar/anchors/) | Keeps content fixed to a place in the room, and between sessions |
| [Plane Detection](/user-manual/xr/ar/plane-detection/) | The floor, walls, tables and other flat surfaces, with their outlines and labels |
| [Mesh Detection](/user-manual/xr/ar/mesh-detection/) | The shape of the room and its furniture, for physics and occlusion |
| [Depth Sensing](/user-manual/xr/ar/depth-sensing/) | The distance to the real world at each pixel |
| [Light Estimation](/user-manual/xr/ar/light-estimation/) | The direction, color and intensity of the room's light |
| [Camera Access](/user-manual/xr/ar/camera-color/) | The camera's image, as a texture |
| [Image Tracking](/user-manual/xr/ar/image-tracking/) | The position of printed images that you provide |
| [DOM Overlay](/user-manual/xr/ar/dom-overlay/) | HTML over the AR view on a phone |

Every AR session asks for hit testing and light estimation. Ask for the others in the options of `startXr()`, and check that the session has them once it starts, as each page shows. Devices differ widely in which they have: see [Platforms](/user-manual/xr/platforms/#ar-features).

## Testing Without a Device {#testing-without-a-device}

Meta's Immersive Web Emulator puts an emulated Meta Quest 3 in a desktop browser, in a choice of furnished rooms, and its AR sessions can hit test, anchor, and detect planes, meshes and depth in the room you choose. It's how the images and videos in this section were made. See [Testing and Debugging](/user-manual/xr/testing/).

## AR on iPhone and iPad {#ar-on-iphone-and-ipad}

Safari and every other browser on iPhone and iPad have no WebXR AR, so these pages don't apply there. Third-party web AR frameworks bring AR to them. See [Third-Party Frameworks](/user-manual/xr/ar/third-party-frameworks/).

## See Also

- [Sessions](/user-manual/xr/sessions/) - Starting sessions, asking for features, and tracking space
- [WebXR AR: Hit Test](/tutorials/webxr-ar-hit-test/) and the other [WebXR tutorials](/tutorials/?q=webxr) - Tutorials that build AR applications in the Editor
- [XR examples](https://playcanvas.com/examples/#/xr/ar-basic) - The engine's AR examples
