---
title: ブランチ
description: main ブランチ、現在のブランチ、作成、お気に入り、検索、閉じる、削除、ブランチラインに対する共同編集者の想定をまとめます。
---

import StepVideo from '@site/src/components/StepVideo';

ブランチは独立した開発ラインです。作成されたすべてのチェックポイントはブランチに所属し、ブランチ内の一連のチェックポイントはアプリケーションの開発または特定の機能の開発を追跡することができます。PlayCanvasのプロジェクトには、常に最低1つのブランチ、つまりメインブランチが存在し、しばしば複数のブランチが存在します。エディターのバージョンコントロールパネルを使用して、一つのブランチからの変更を任意の他のブランチにマージすることができます。

## メインブランチ {#main-branch}

すべてのプロジェクトには、「main」という名前のブランチがあり、これは常に存在し、削除することはできません。ほとんどの点で、このブランチは他のブランチと何ら変わりありません。ただし、場合によっては（例えば、REST APIの場合）、他のブランチが指定されていない場合には「main」ブランチがデフォルトとして使用されます。一般的なシナリオとしては、mainブランチをアプリケーションの現在の開発状態として扱い、別のブランチを安定したリリース用に、さらに他のブランチを機能開発用に使用するというものです。しかし、mainブランチの使用または不使用は、あなたのニーズに最適に合わせて自由に決めるべきです。

## 現在のブランチ {#current-branch}

作業する各プロジェクトには、常に一つのブランチが **current branch** として設定されます。これはあなたが積極的に作業しているブランチで、エディターを開いたりコードファイルを編集したりすると、あなたの変更は現在のブランチに適用されます。

## 新しいブランチの作成 {#creating-a-new-branch}

![Create branch](/img/user-manual/editor/version-control/branches/new-branch.webp)

ブランチを作成するには、バージョンコントロールパネルを開き、ブランチの起点となるチェックポイントを選択し、チェックポイントのドロップダウンメニューから "New Branch" オプションを選択します。

![New branch dialog](/img/user-manual/editor/version-control/branches/new-branch-dialog.webp)

ブランチの名前をつけるように求められます。`fix-player-bug`や`refactor-sound-effects`のように、ブランチの内容を表す名前をつけてみてください。ブランチを作成した後、自動的に新しく作成したブランチに切り替えられます。

自分で作成したブランチは、お気に入りとして自動的に設定されるため、[ブランチリストのフィルタリング](#filtering-branch-list)で迅速に見つけることができます。

## ブランチリストのフィルタリング {#filtering-branch-list}

<StepVideo src="/video/user-manual/editor/version-control/branches/filter-branches.mp4" poster="/img/user-manual/editor/version-control/branches/filter-branches.webp" label="Branch filter" width={1265} height={720} />

次の方法で分岐をフィルタリングできます。

- お気に入り - 自分でお気に入りにしたブランチ
- オープン - 開いているすべてのブランチ
- クローズ - 閉じているすべてのブランチ

ブランチに気に入ったものがあれば、以下のオプションでお気に入りにすることができます。

### ドロップダウンメニュー {#drop-down-menu}

<StepVideo src="/video/user-manual/editor/version-control/branches/favorite-branch-via-dropdown.mp4" poster="/img/user-manual/editor/version-control/branches/favorite-branch-via-dropdown.webp" label="Favorite a branch via menu" width={1265} height={720} />

### 選択されたブランチボタン {#selected-branch-button}

<StepVideo src="/video/user-manual/editor/version-control/branches/favorite-branch-via-button.mp4" poster="/img/user-manual/editor/version-control/branches/favorite-branch-via-button.webp" label="Favorite a branch via button" width={1265} height={720} />

## ブランチの検索 {#searching-for-a-branch}

<StepVideo src="/video/user-manual/editor/version-control/branches/search-for-a-branch.mp4" poster="/img/user-manual/editor/version-control/branches/search-for-a-branch.webp" label="Searching for a branch" width={1275} height={720} />

現在のブランチリストで特定のブランチを探すためには、上部の検索バーを使用すると便利です。

## ブランチの切り替え (Switch) {#switching-to-a-branch}

![Switch branch](/img/user-manual/editor/version-control/branches/switch-branch.webp)

ブランチを切り替えるには、バージョン管理パネルを開き、切り替えたいブランチを選択し、ブランチのドロップダウンメニューから "Switch to this branch" オプションを選択します。

エディターは選択したブランチに現在のブランチを切り替えて再読み込みされます。

## ブランチのクローズ (Close) {#closing-a-branch}

![Close branch](/img/user-manual/editor/version-control/branches/close-branch.webp)

ブランチでの作業が完了した場合、リストから削除することができます。

ブランチをクローズするするには、バージョン管理パネルを開き、閉じたいブランチを選択し、ブランチのドロップダウンメニューから "Close this branch" オプションを選択します。現在のブランチやメインブランチは閉じることができないので注意してください。現在のブランチを閉じる場合は、まず別のブランチに切り替えてください。

![Close branch dialog](/img/user-manual/editor/version-control/branches/close-branch-dialog.webp)

ブランチのクローズを確認するよう求められ、クローズ前にチェックポイントを作成するオプションがあります。これはデフォルトで有効化されています。これらの変更を破棄したい場合は、ここでそのオプションのチェックを外すことができます。

:::warning

このチェックボックスを外すと、最後にチェックポイントを作成してから行ったブランチの変更がすべて失われます。

:::

ブランチをクローズすると、ストレージ使用量も減ります。クローズしたブランチのアセットのコピーはストレージ割り当てに計上されなくなりますが、チェックポイントは保持されます。

閉じたブランチは後で再オープンすることができます。[ブランチフィルター](#filtering-branch-list)を **Closed** に設定し、ブランチを選択して、ブランチのドロップダウンメニューから "Re-Open This Branch" オプションを選択します。ブランチを再オープンするとそのアセットが復元され、再びストレージ使用量に計上されます。

ほかのブランチにマージされたブランチは削除できないため、そのようなブランチを整理する方法はクローズのみです。

## ブランチの削除 (Delete) {#deleting-a-branch}

以下の条件が満たされている場合、ブランチを削除できます。

- そのブランチが別のブランチにマージされていない
- このブランチからブランチが作成されていない

ブランチを削除するには、バージョン管理パネルを開き、削除するブランチを選択し、ブランチのドロップダウンメニューで "Delete this branch" を選択します。

![Delete a branch](/img/user-manual/editor/version-control/branches/delete-branch.webp)

ダイアログボックスにブランチ名を入力して、ブランチの削除を確認する必要があります。

ブランチを削除するとそのチェックポイントが削除され、ストレージ使用量に計上されなくなります。ブランチのアセットも確実に計上されなくなるように、削除する前に[ブランチをクローズ](#closing-a-branch)してください。

**注:削除したブランチは復元できません!不安な場合は、ブランチをクローズしてください。**

![Delete a branch warning](/img/user-manual/editor/version-control/branches/delete-branch-dialog.webp)
