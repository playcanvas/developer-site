---
title: Migrating to Engine V3
description: How to move an application from Engine V2 to Engine V3, area by area, with the debug Engine reporting each change and featureLegacy keeping the V2 APIs available meanwhile.
---

Engine V3 is a major release, and it changes or removes APIs of Engine V2. This section lists those changes area by area, each with the API that replaces it.

## How to migrate

1. **Use the debug Engine.** It reports each use of a changed or removed API in the browser console, and names its replacement. Work through the messages until none are left.
2. **Keep the V2 APIs available while you migrate.** Add [`featureLegacy`](https://api.playcanvas.com/engine/variables/featureLegacy.html) to the features of the application, and the deprecated APIs of Engine V2 keep working, each reported by the debug Engine. Remove it once the application no longer uses them, as the deprecated APIs then aren't bundled:

    ```javascript
    const options = new AppOptions();
    options.features = [featureAll, featureLegacy];
    ```

    `featureLegacy` brings a feature for each area, such as [`featureLegacyTexture`](https://api.playcanvas.com/engine/variables/featureLegacyTexture.html), so an application can also list only the ones it needs.
3. **Move each area to its current API**, following the pages below. Removed APIs aren't covered by `featureLegacy`, and need moving before the application runs on Engine V3.

## Areas

- [Textures](textures.md) - writing and reading texture data, video textures, removed texture options and pixel formats, and the restore of a lost device.
