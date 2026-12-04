---
title: Scene Page
description: "The public page for a published splat on superspl.at — embedded viewer, share, embed, download, comments, likes, and suggested splats."
---

The **scene page** at `https://superspl.at/scene/<hash>` is the public face of a published splat. Whatever you authored in the [Editor](/user-manual/supersplat/editor/) and curated in [Studio](/user-manual/supersplat/studio/) shows up here for visitors. Owners see additional controls that open Studio or take them back to Manage.

Visitors can browse a scene page without a PlayCanvas account. An account is required to **like** the splat, **leave a comment**, **follow** its creator, or **download** the splat.

## What visitors see

The scene content is split between a central **embedded viewer** and a right-hand **sidebar** with metadata and actions.

![The bumblebee splat's scene page — a central embedded viewer beside a sidebar of metadata and actions](/img/user-manual/supersplat/viewing/scene-page.webp)

### The embedded viewer

The viewer is the open-source [SuperSplat Viewer](/user-manual/supersplat/developers/viewer/) rendered inside an iframe. The cameras, [camera animation](/user-manual/supersplat/studio/animation), annotations, post effects, skybox, and collision you configured in [Studio](/user-manual/supersplat/studio/), or published from the Editor, all apply here. Visitors can orbit, fly, and (if collision is set up) walk through the scene, step through annotations, play the camera animation, and enter VR or AR on devices that support it. The toolbar along the bottom of the viewer holds the camera modes and the viewer's settings, controls and info panels. See [Viewer Controls](/user-manual/supersplat/viewing/controls) and [Viewing in VR and AR](/user-manual/supersplat/viewing/xr).

### Sidebar metadata

| Field | What it shows |
|-------|---------------|
| **Title** | The headline you set in the [Edit Splat dialog](/user-manual/supersplat/publishing/manage). |
| **Author** | A chip linking to the creator's [user profile](/user-manual/supersplat/viewing/user-profile), with a **Follow** button so you can [follow them](/user-manual/supersplat/viewing/user-profile#following). |
| **Views** | Total view count. |
| **Downloads** | Total download count. Only shown if the splat is downloadable. |
| **Visibility badge** | **Public** or **Unlisted**. |
| **Software used** | Chips for the tools you tagged in the Edit Splat dialog (capture / training tools). Click one to see [other splats made with that tool](/user-manual/supersplat/viewing/explore#splats-by-software). |
| **Description** | The longer description you set in the Edit Splat dialog (sanitized HTML). |
| **Format / size** | The published splat format and download size, with a tooltip. |
| **Splat count** | The number of Gaussians in the published splat. Its tooltip lists the levels of detail of a [streamed](/user-manual/supersplat/publishing/streaming) splat, and the spherical harmonic bands. |
| **Created** | Relative time the splat was published, with the exact date on hover. |

### Action buttons {#actions}

| Button | What it does |
|--------|--------------|
| **Like** (thumbs-up) | Shows the splat's like count and toggles your like. Highlighted if you've liked the splat. Requires login — anonymous visitors are prompted to sign in. |
| **Share** | Opens the [Share dialog](#share-dialog). |
| **Embed** | Opens the [Embed dialog](#embed-dialog). |
| **Download** | Opens the [Download dialog](#download-dialog). Only shown if the splat is downloadable. |

Owners also see an **Edit in Studio** entry point that opens [Studio](/user-manual/supersplat/studio/) for this scene.

## Share dialog {#share-dialog}

The Share dialog gives one-click sharing to social platforms plus a copyable link.

| Action | Behavior |
|--------|----------|
| **Facebook / X / LinkedIn / Reddit** | Opens the platform's share intent prefilled with the scene's URL and title. |
| **Copy link** | Copies the scene URL to your clipboard with a brief **Copied!** confirmation. |

## Embed dialog {#embed-dialog}

The Embed dialog gives you an `<iframe>` snippet to drop into your own webpage. The snippet points back at the scene's public URL so any future Studio updates show up automatically.

![Embed dialog with a live scene preview and responsive sizing selected](/img/user-manual/supersplat/viewing/embed-dialog.webp)

| Option | What it does |
|--------|--------------|
| **Controls** | Show or hide the embedded viewer controls. |
| **Autoplay** | Start the scene animation automatically when the embed loads. |
| **Responsive** | Fill the available width at a 16:9 aspect ratio. |
| **Fixed size** | Set the width and height in pixels. |

The live preview and the iframe snippet update as you change the options. Select **Copy embed code** and paste the snippet into your web page.

If you'd rather host your own copy of the viewer and bundle the splat into a self-contained file instead of pointing back at superspl.at, see [Self-Hosting the Viewer](/user-manual/supersplat/developers/self-hosting).

## Download dialog {#download-dialog}

The Download button is shown only when the owner has enabled **Downloadable** for the splat from the [Manage page](/user-manual/supersplat/publishing/manage). Click it to open the Download dialog, which offers:

| Section | Contents |
|---------|----------|
| **Targets** | A list of formats you can download — typically the original published format, a compressed PLY, a self-contained HTML viewer, and (if the scene has collision) a `voxel.zip`. Each entry shows its file size. |
| **License** | Expandable section with the Creative Commons license the owner picked. Shows the CC icons, a summary, an **Open License** link, and a **Copy Credit** button that produces ready-to-paste attribution text. |

:::note Preparation may take a moment

Some download targets are produced on demand — the dialog shows a **Preparing…** state while the file is built, then makes it available to download.

:::

## Comments

Below the viewer is the comments section. Anyone signed in can post a comment; the splat's owner can delete any comment.

- Each comment shows the commenter's avatar, username, timestamp, and sanitized HTML body.
- Comments can be liked individually (the per-comment thumbs-up icon).
- The comments list is paginated; up to **100 comments** are returned per page.
- Comments are sorted newest-first.

A PlayCanvas account is required to post — unauthenticated visitors see a prompt to sign in.

## Likes {#likes}

The **Like** button (thumbs-up) in the action bar is a single-click toggle that also shows the like count. Counts update immediately. Like requires a PlayCanvas account; visitors without one are prompted to sign in.

## Suggested splats

A carousel near the bottom of the page recommends a handful of related splats. Click any card to navigate to its scene page.

## See also

- [Studio](/user-manual/supersplat/studio/) — owners use Studio to change what visitors see here
- [Embedding the Viewer](/user-manual/supersplat/developers/embedding) — for full programmatic control of how the splat is displayed
- [Manage](/user-manual/supersplat/publishing/manage) — edit metadata, change visibility, choose downloadable + license
