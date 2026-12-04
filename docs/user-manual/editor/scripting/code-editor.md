---
title: Code Editor
description: Describes opening Monaco-based collaborative editing, file tabs, autocomplete, JSHint linting, shortcuts, and version control hooks.
---

import StepVideo from '@site/src/components/StepVideo';

The Code Editor is an online real-time collaborative editor that allows you to edit your Script assets and also all the other text based assets like JSON, HTML, CSS etc.

## Opening The Code Editor

You can open the Code Editor from inside the [PlayCanvas Editor](/user-manual/editor/) by pressing <kbd>Ctrl</kbd>+<kbd>I</kbd>. You can also click on this toolbar icon:

![Code Editor Toolbar](/img/user-manual/editor/scripting/code-editor/code-editor-toolbar.webp)

Alternatively you can double click on a text-based asset like a Script to open the Code Editor focused on that asset.

## Interface

![Code Editor](/img/user-manual/editor/scripting/code-editor/code-editor.webp)

### Menu

The menu contains all the different tools and options available along with their keyboard shortcuts.

### Files

Here you can see all the assets that can be edited by the Code Editor. Click on an asset to select it. Selecting an asset will open it in the Text Editor for editing.

Single clicking an asset will open it in Preview Mode. This means that if you open another asset it will be shown in the same Tab. If you want to open an asset permanently double click on the asset or start editing it.

By right clicking on an asset you will see the context menu with various asset-related options. You can also drag and drop assets into folders.

### Tabs

Each open asset has a corresponding tab in the tab view. You can rearrange tabs by dragging and dropping them and you can also close tabs by clicking on the X button that appears when you put your mouse cursor on a tab. If you right click on a tab you will see the tab context menu with various tab-related options.

### Text Editor

Here you can actually edit the contents of your assets. The editor uses [Monaco](https://github.com/Microsoft/monaco-editor) which is the same text editor library used by Visual Studio Code.

In addition, the editor supports auto-complete. When you type a letter or hit <kbd>Ctrl</kbd>+<kbd>Space</kbd> you will see a list of auto-complete suggestions.

The editor will also lint your JavaScript code. This means that while you type your code the editor will scan your code for possible errors or suspicious usage. This is done with the help of [JSHint](https://jshint.com/), which also supports special comments which control its behavior. For a list of these special comments check out the [docs](https://jshint.com/docs/).

### Collaborators

The Editor supports real-time collaborative editing by all users with permission to edit the code. You will see other user's avatars here.

### Status Bar

Here you can see various helpful messages while you are interacting with the Code Editor.

## Saving and Reverting

The code editor is collaborative which means that every user who has the document open in the editor will see changes as they are made by other developers. However, changes are not saved automatically and when the application is run from the Editor the saved version is loaded. This means you can choose at which point to commit your change to be used by the application. Any user can save the document at any time.

If you have unsaved changes the Revert option in the File menu will cancel these changes and restore the document back to the saved version. If all users exit the document before saving the unsaved changes will be preserved for a short time before the document is automatically reverted to the saved version. So you should save your work before exiting the document.

## Command Palette

All the text editing features can be found using the command palette via <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> (Windows) or <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>P</kbd> (macOS).

![](/img/user-manual/editor/scripting/code-editor/command-palette.webp)

## Hot Keys

The editor supports various shortcuts to help you when editing code. You can find all those options in the Menu or the command palette. The most common can be found below:

| Command                         | Windows                  | macOS                      |
|---------------------------------|--------------------------|----------------------------|
| Save                            | <kbd>Ctrl</kbd>+<kbd>S</kbd>                 | <kbd>Cmd</kbd>+<kbd>S</kbd>                    |
| Undo                            | <kbd>Ctrl</kbd>+<kbd>Z</kbd>                 | <kbd>Cmd</kbd>+<kbd>Z</kbd>                    |
| Redo                            | <kbd>Ctrl</kbd>+<kbd>Y</kbd>                 | <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>Z</kbd> or <kbd>Cmd</kbd>+<kbd>Y</kbd> |
| Find in file                    | <kbd>Ctrl</kbd>+<kbd>F</kbd>                 | <kbd>Cmd</kbd>+<kbd>F</kbd>                    |
| Find next match                 | <kbd>F3</kbd>                       | <kbd>Cmd</kbd>+<kbd>G</kbd>                    |
| Find previous match             | <kbd>Shift</kbd>+<kbd>F3</kbd>               | <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>G</kbd>            |
| Replace                         | <kbd>Ctrl</kbd>+<kbd>H</kbd>                 | <kbd>Cmd</kbd>+<kbd>Alt</kbd>+<kbd>F</kbd>              |
| Find in Files                   | <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>         | <kbd>Cmd</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd>            |
| Comment line or selection       | <kbd>Ctrl</kbd>+<kbd>/</kbd>                 | <kbd>Cmd</kbd>+<kbd>/</kbd>                    |
| Block Comment line or selection | <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd>          | <kbd>Alt</kbd>+<kbd>Shift</kbd>+<kbd>A</kbd>            |
| Indent line or selection        | <kbd>Tab</kbd>                      | <kbd>Tab</kbd>                        |
| Un-Indent line or selection     | <kbd>Shift</kbd>+<kbd>Tab</kbd>              | <kbd>Shift</kbd>+<kbd>Tab</kbd>                |
| Jump to declaration             | <kbd>Ctrl</kbd>+<kbd>F12</kbd>               | <kbd>Cmd</kbd>+<kbd>F12</kbd>                  |
| Show autocomplete               | <kbd>Ctrl</kbd>+<kbd>Space</kbd> or <kbd>Ctrl</kbd>+<kbd>I</kbd> | <kbd>Ctrl</kbd>+<kbd>Space</kbd> or <kbd>Cmd</kbd>+<kbd>I</kbd>    |

## Searching

You can search for text in a file by pressing <kbd>Ctrl</kbd>+<kbd>F</kbd> (Windows) or <kbd>Cmd</kbd>+<kbd>F</kbd> (macOS). This will open up the Find panel on the top right:

![](/img/user-manual/editor/scripting/code-editor/monaco-find-panel.webp)

Enter your search term here and press <kbd>Enter</kbd>. You can navigate between matches by continuously hitting <kbd>Enter</kbd> (or <kbd>Shift</kbd>+<kbd>Enter</kbd> to go backwards).

If you want to replace a match enter the text you want to replace it with in the Replace input field on the right. Then hit <kbd>Enter</kbd> to replace the match and keep hitting <kbd>Enter</kbd> to replace each subsequent match (or <kbd>Shift</kbd>+<kbd>Enter</kbd> to replace backwards).

### Find in Files

You can also find a term by searching in all your assets. To do this hit <kbd>Ctrl</kbd>+<kbd>Shift</kbd>+<kbd>F</kbd> to bring up the Find in Files panel on the bottom. Like before enter your search term and hit <kbd>Enter</kbd>. This will open up a new tab where the search results will be displayed:

On the left side of the input fields there are various search options. These allow you to search using a regular expression, do a case-sensitive search or search for whole words. If you would like to learn and experiment more with regex, then [RegExr](https://regexr.com/) is great site with cheat sheets, examples and an online editor for testing regex expressions.

![Find in Files](/img/user-manual/editor/scripting/code-editor/find-in-files-results.webp)

You can double click on a line in the search results to go that particular line in the asset.

:::ai
For changes spanning related text assets, use an AI coding assistant through **[VS Code Extension Pull/Push mode](/user-manual/editor/scripting/vscode-extension/)** to trace and update producers and listeners together, then review the complete diff before syncing.
:::

## Quick Open

You can quickly open an asset by hitting <kbd>Ctrl</kbd>+<kbd>P</kbd> (or <kbd>Cmd</kbd>+<kbd>P</kbd> on macOS) which will open a panel where you can search for the asset by its name. Start typing the name of the asset and the panel will perform a fuzzy search to find the asset you are looking for. Hit <kbd>Enter</kbd> to open the selected asset.

<StepVideo src="/video/user-manual/editor/scripting/code-editor/go-to-anything.mp4" poster="/img/user-manual/editor/scripting/code-editor/go-to-anything.webp" label="Go to Anything" width={1500} height={650} />

## Preferences

You can edit your preferences by clicking on Edit -> Preferences. Here you can change the font size for the text editor and also edit other editor related options.

![Preferences](/img/user-manual/editor/scripting/code-editor/preferences.webp)

## Extra Tips

### Quick Searching

Highlighting a word in the code editor will highlight all other matches in the file which makes it easier to check where a variable or function is being used.

<StepVideo src="/video/user-manual/editor/scripting/code-editor/code-editor-quick-searching.mp4" poster="/img/user-manual/editor/scripting/code-editor/code-editor-quick-searching.webp" label="Quick Searching" width={660} height={218} />

### Multiple Selection Editing

Holding down <kbd>Alt</kbd> and clicking left mouse button will add another cursor to the editor. This allows you to quickly make the same changes in multiple areas of the file.

<StepVideo src="/video/user-manual/editor/scripting/code-editor/code-editor-multiple-selection.mp4" poster="/img/user-manual/editor/scripting/code-editor/code-editor-multiple-selection.webp" label="Multiple Selection Editing" width={660} height={68} />

### Rectangular Selection

Holding down <kbd>Alt</kbd>+<kbd>Shift</kbd> and dragging left mouse button will create a rectangular selection which is useful for selecting and editing columns of text.

<StepVideo src="/video/user-manual/editor/scripting/code-editor/code-editor-rectangular-selection.mp4" poster="/img/user-manual/editor/scripting/code-editor/code-editor-rectangular-selection.webp" label="Rectangular Selection" width={660} height={68} />
