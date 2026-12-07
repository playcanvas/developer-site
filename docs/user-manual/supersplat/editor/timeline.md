---
title: Timeline
description: "SuperSplat timeline: camera keyframes, playback controls, COLMAP pose import, splat sequence playback, and publishing animated camera paths that play on the scene page."
---

The Timeline panel allows you to create camera animations for your Gaussian Splat scenes. You can set keyframes to define camera positions and movements, creating smooth animated transitions that can be played back in the editor.

![Timeline Panel](/img/user-manual/supersplat/editor/timeline.webp)

## Timeline Controls

The Timeline panel includes the following controls:

- **Play/Pause button** - Play or pause the animation playback
- **Previous/Next Frame buttons** - Step one frame backward or forward. Hold <kbd>Shift</kbd> while clicking to jump to the previous or next keyframe instead
- **Add Key button (`+`)** - Create a new keyframe at the current timeline position
- **Remove Key button (`-`)** - Delete the keyframe at the current playhead position
- **Create 360° Orbit button** - Replace the keyframes with a looping orbit around the camera's focal point. See [Creating a 360° Orbit](#creating-a-360-orbit)
- **Reverse Keys button** - Reorder the keyframes so the animation plays backwards. See [Reversing Keyframes](#reversing-keyframes)
- **Timeline slider** - Scrub through the animation by dragging the playhead (which displays the current frame number)
- **FPS setting** - Set the frames per second for the animation
- **Total Frames** - Set the length of the animation in frames
- **Smoothness** - Adjust the interpolation smoothness between keyframes (0-1)
- **Loop toggle** - Control whether playback loops. When enabled (the default), the animation wraps smoothly from the last keyframe back to the first; when disabled, the camera comes to rest on the last keyframe and playback stops on the last frame. See [Animation Looping](#animation-looping)

### Keyboard Shortcuts

The timeline can also be driven from the keyboard: <kbd>Space</kbd> plays and pauses, and <kbd>Enter</kbd> adds a keyframe at the current frame. [Keyboard Shortcuts](keyboard-shortcuts.md#timeline) lists them all. <kbd>Ctrl</kbd>+<kbd>T</kbd> (<kbd>Cmd</kbd>+<kbd>T</kbd> on macOS) shows or hides the panel.

## Creating Keyframes

To create a camera animation keyframe:

1. Position the timeline playhead at the desired frame (by clicking on the timeline or using the frame counter)
2. Move and orient the viewport camera to the desired position
3. Click the `+` (Add Keyframe) button on the Timeline (or press <kbd>Enter</kbd>)

The keyframe will appear as a yellow diamond on the timeline at the current frame position. Keyframes store the camera's position and rotation at that moment in time.

## Creating a 360° Orbit {#creating-a-360-orbit}

The **Create 360° Orbit** button (a ball circled by an arrow, next to the Add and Remove Key buttons) creates a looping camera animation that circles your subject in one click, keeping it centered:

1. Set the camera's focal point on the subject by double-clicking it (see [Camera Controls](camera-controls.md))
2. Orbit the camera to the view the animation should start from. Its height above the focal point and its distance from it set the size of the circle
3. Set **Total Frames** to the length of the orbit. At 30 FPS, 240 frames is an 8-second turn
4. Click **Create 360° Orbit**

SuperSplat adds 12 keyframes evenly spaced around a full circle, all looking at the focal point and keeping the current field of view, and turns on the Loop toggle. The last keyframe is placed before the end of the timeline (with 240 frames, at frames 0, 20, ... 220), so the camera turns from it back to the first without a snap. If you look almost straight down at the focal point, the circle is widened so the camera still travels around the subject.

If the timeline already has keyframes, SuperSplat asks before replacing them. The whole orbit is a single edit: one **Undo** (<kbd>Ctrl</kbd>+<kbd>Z</kbd>) brings back the previous keyframes. The Loop toggle stays on after an undo.

The camera circles clockwise when seen from above. To orbit the other way, click **Reverse Keys** (see [Reversing Keyframes](#reversing-keyframes)).

The orbit is an ordinary set of keyframes, so you can edit it like any other: drag keyframes to change the timing, or lengthen the timeline and click the button again for a slower turn.

## Importing Camera Poses as Keyframes {#importing-camera-poses-as-keyframes}

SuperSplat can import camera poses from [COLMAP](https://colmap.github.io/) reconstructions or INRIA camera pose JSON files to automatically create timeline keyframes. This allows you to recreate the approximate camera path used during the original capture of a Gaussian Splat scene.

### COLMAP `images.txt`

To import COLMAP poses:

1. Obtain the [`images.txt`](https://colmap.github.io/format.html#images-txt) file from your COLMAP reconstruction output
2. In SuperSplat, select **File > Import** (or drag and drop the `images.txt` file)
3. SuperSplat will create keyframes from the camera poses in the file

Each camera pose in the `images.txt` file will be placed as a keyframe on sequential frames of the timeline, in the order they appear in the file. This creates an animation that follows the original capture path.

:::note

The `images.txt` file contains camera poses expressed as quaternions and translation vectors in COLMAP's coordinate system. SuperSplat automatically converts these to the appropriate camera positions and orientations for the timeline.

:::

### INRIA Camera Pose JSON

SuperSplat also accepts a `.json` file containing an array of INRIA camera entries. Each entry must contain `position` and `rotation`; it can also include `id` or `img_name` for ordering and `fx`, `fy`, `width`, and `height` for calculating the field of view.

Import the file using **File > Import** or drag it onto the Editor. SuperSplat sorts entries by `id`, or by a trailing number in `img_name`, and creates a keyframe for each entry. Use a filename other than `meta.json`, which SuperSplat reserves for unbundled SOG scenes.

## Editing Keyframes

Once keyframes are created, you can modify them in the following ways:

### Changing Keyframe Timing

Click and drag the yellow diamond keyframes along the timeline to adjust when each camera position occurs in your animation.

### Copying Keyframes

Hold <kbd>Shift</kbd> and drag a keyframe to copy it instead of moving it. A clone of the keyframe follows the pointer while you drag, and a copy is created at the frame where you release, leaving the original keyframe in place.

### Reversing Keyframes {#reversing-keyframes}

Click the **Reverse Keys** button (the turn-back arrow next to **Create 360° Orbit**) to make the camera travel its path backwards. Keyframe positions don't change; only their frames do, and the button needs at least two keyframes on the timeline:

- **Loop enabled** - The keyframe on frame 0 stays where it is and the others are mirrored around the end of the timeline, so the loop still wraps without a snap. With 240 frames, a keyframe on frame 20 moves to frame 220. Use this to turn a [360° orbit](#creating-a-360-orbit) the other way
- **Loop disabled** - The first and last keyframes swap places and those between them are mirrored, so the animation runs from its old end back to its old start over the same frames

Keyframes past the end of the timeline don't play, so they are left as they are. Reversing is a single edit that one **Undo** reverts.

### Updating Camera Position/Rotation

To change the camera position or rotation stored in an existing keyframe:

1. Move the playhead to the frame containing the keyframe you want to update
2. Adjust the viewport camera to the new desired position and rotation
3. Click the `+` (Add Key) button - this will overwrite the existing keyframe with the updated camera values

Alternatively, hold <kbd>Ctrl</kbd> and click a keyframe diamond to overwrite it with the current view directly - no need to move the playhead first.

## Deleting Keyframes

To delete a keyframe:

1. Move the playhead to the frame containing the keyframe you want to delete
2. Click the `-` (Remove Key) button (or press <kbd>Shift</kbd>+<kbd>Enter</kbd>)

:::note

All keyframe operations - adding, moving, copying, and removing - can be undone with <kbd>Ctrl</kbd>+<kbd>Z</kbd> (or <kbd>Cmd</kbd>+<kbd>Z</kbd> on macOS) and redone with <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> (or <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> on macOS).

:::

## Visualizing Keyframe Cameras

To see where your keyframes place the camera in 3D space, enable the **Camera Poses** toggle in the **Overlays** popup (the eye icon in the [Right Toolbar](interface.md#right-toolbar)). A wireframe camera gizmo is drawn in the viewport at each keyframe's stored position and orientation, making it easy to review your camera path at a glance. The state of the toggle is saved with your project.

## Configuring Timeline Settings

### Frames Per Second (FPS)

The FPS setting controls the playback speed of your animation. Available FPS values are:

- **1 FPS** - Very slow, single frame per second
- **6 FPS** - Low frame rate
- **12 FPS** - Medium frame rate
- **24 FPS** - Standard film frame rate
- **30 FPS** - Common video frame rate
- **60 FPS** - Smooth, high frame rate playback

### Total Frames

**Total Frames** sets the length of your animation. It defines how many frames your animation spans and determines when the animation loops back to the beginning.

If you shorten the timeline so that existing keyframes fall past its end, SuperSplat preserves those keyframes but excludes them from playback and interpolation. Their dimmed, error-colored markers are pinned just beyond the right edge of the timeline, and a tooltip identifies each keyframe's original frame number.

To bring an out-of-range keyframe back into the animation, drag its pinned marker onto the timeline or increase **Total Frames** until the keyframe is in range again. Shortening the timeline also clamps the playhead to the new end, and previous/next keyframe navigation skips any out-of-range keys. To delete one of these keyframes, first drag it into range or temporarily increase **Total Frames**.

### Smoothness

The Smoothness setting controls how the camera interpolates between keyframes. This value ranges from 0 to 1:

- **0** - Linear interpolation, creating direct straight-line motion between keyframes
- **1** - Maximum smooth interpolation, creating more curved, cinematic camera movements
- **Values in between** - Blend between linear and smooth interpolation

Adjusting smoothness allows you to control the feel of your camera animation, from mechanical and precise to flowing and organic.

## Playing Animations

Use the play button (or press <kbd>Space</kbd>) to preview your animation. The camera will interpolate between keyframes based on your smoothness setting, creating fluid motion. With the Loop toggle enabled (the default), the animation loops continuously, wrapping from the last keyframe back to the first.

### Animation Looping {#animation-looping}

The Loop toggle on the Timeline (next to the smoothness setting) controls what happens after the camera passes the final keyframe:

- **Loop enabled (default)** - The camera path forms a closed loop: after the last keyframe, the camera smoothly interpolates back to the first keyframe over the remaining frames of the timeline
- **Loop disabled** - The camera path stays open: the camera comes to rest on the last keyframe and holds that pose. Playback stops when it reaches the last frame of the timeline; press play again to start over from frame 0

The state of the Loop toggle is saved with your project, and the camera path drawn by the **Camera Poses** overlay updates to show a closed or open curve accordingly.

When looping is enabled, it's important to avoid setting a keyframe on both the first and last frames of the timeline, as this will cause a sudden snap when the animation loops.

:::tip[Best Practice for Smooth Loops]

Instead of placing keyframes on both the first and last frames, place your final keyframe before the last frame and let the animation interpolate smoothly back to the beginning.

For example, with a 100-frame timeline:

- **Good:** Set keyframes at frames 0, 10, 20, 30, 40, 50, 60, 70, 80, 90
  - The animation smoothly interpolates from frame 90 back to frame 0
- **Avoid:** Setting keyframes at frames 0, 10, 20, ... 90, 100
  - This causes a snap/jerk when looping from frame 100 back to frame 0

This lets the camera ease from your last keyframe back to the starting position, so the loop has no jump.

:::

## Splat Sequences {#splat-sequences}

When you import a [PLY sequence](import-export.md#ply-sequences) as a sequence, the Timeline also drives its frames. The sequence appears as one splat in the Scene Manager, and playing or scrubbing the Timeline swaps each frame into that splat, keeping its transform, visibility, and selection.

- Importing a sequence sets **Total Frames** to the length of the longest sequence loaded.
- Several sequences can be loaded at once, and they play together. A shorter sequence holds its last frame until the Timeline wraps.
- A sequence imported while the playhead is away from frame 0 starts at the playhead, in step with the sequences already loaded.
- Removing a sequence's splat from the Scene Manager removes the sequence from the Timeline.
- Camera keyframes work alongside sequences, so you can animate the camera around an animated splat and [render it as a video](rendering.md#video-rendering).

## Publishing and Playback on the Scene Page

The Timeline animation lives in your SuperSplat project. To make it play for visitors, [publish](/user-manual/supersplat/publishing/editor) the splat with the publish dialog's **Animation** toggle enabled. This bakes the keyframed camera path into the published scene and sets it to play on load. The dialog's **Loop Mode** option is initialized from the Timeline's Loop toggle - **Repeat** if looping is enabled, **None** if not - and controls whether the published animation plays once or loops in the viewer.

On the [scene page](/user-manual/supersplat/viewing/scene-page), the open-source [SuperSplat Viewer](/user-manual/supersplat/developers/viewer/) auto-plays the track when a visitor opens the scene. Depending on the track's loop mode it either plays once and stops or loops continuously — a `repeat` loop turns the splat into a hands-off cinematic flythrough.

:::note

Once a splat is published, you can also keyframe its camera animation in [SuperSplat Studio](/user-manual/supersplat/studio/animation), and turn playing on open on or off there. Both edit the same published animation, so the last one saved wins: republishing with **Override Animation** replaces Studio's animation. For how animation is stored in the published settings — the `animTracks` array (each track's `loopMode`, `interpolation`, and keyframes) plus the scene-level `startMode` — see [Experience Settings](/user-manual/supersplat/developers/experience-settings).

:::

## Saving Timeline Animations

:::important

Timeline animations are only preserved when you save your project as an `.ssproj` file. The timeline configuration is not saved when exporting to PLY or other splat formats.

See [Managing Projects](managing-projects.md) for more information on saving and loading SuperSplat project files.

:::
