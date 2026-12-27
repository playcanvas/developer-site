---
title: コリジョン
description: "公開済みスプラットにボクセルコリジョンを追加して、訪問者が中を歩けるようにします — Studio内で直接生成するか、カスタムのボクセルファイルをアップロードします。"
---

ビューアー上のスプラットは、デフォルトでは物理的な存在を持たず — カメラはスプラットを通り抜けてしまいます。[Studio](/user-manual/supersplat/studio/)の**Collision**セクションは、シーンの**ボクセル**表現をスプラットに付加し、ビューアーがそれに対して衝突できるようにします。コリジョンが付加されると、スプラットは**ウォーカブル**になり — 訪問者は周囲をオービットやフライで見るだけでなく、徒歩で移動できるようになります。[Explore](/user-manual/supersplat/viewing/explore)ページでも`walkable`の特徴フィルターによってウォーカブルシーンが浮かび上がります。

:::important スプラットを実世界の単位にスケールする
ウォーカブルなシーンを快適にするために、コリジョンを追加する前に、**1ユニットが1メートル**になるようにスプラットをスケールしてください。ウォークモードでは、ビューアーがカメラを床から**1.5 m**の目の高さに保つため、シーンが実世界のスケールになっていないと、移動するには大きすぎたり小さすぎたりするように感じられます。また、ウォークモードは、シーンの広さが水平方向の2軸のどちらでも**5 m**以上ある場合にのみ利用できます。
:::

## ボクセルコリジョンとは

ボクセルコリジョンアセットは、スプラットの粗い低解像度のボックスベース再構築です — 訪問者が立てる面、寄りかかれる面、ぶつかって止まる面です。スプラット自体とは別アセットなので、ビジュアル品質ではなくランタイム物理向けに独立して最適化できます。

![デバッグ描画でボクセルコリジョンを表示したスプラット](/img/user-manual/supersplat/studio/voxel-collision.webp)

通常、シーンごとに1度生成し、ベースのスプラットに大きな変更があった場合のみ再生成します。

## ボクセルコリジョンの生成

コリジョンを追加する推奨方法は、Studio内で直接生成することです。**Scene**タブの**Collision**セクションの**Voxels**行には**Generate**ボタンがあり、公開済みのスプラットに対してサーバーサイドのボクセライザーを実行します — ファイルを準備したりアップロードしたりする必要はありません。

![StudioのGenerate Voxel Collisionダイアログ](/img/user-manual/supersplat/studio/generate-collision.webp)

1. スプラットを[Studio](/user-manual/supersplat/studio/#launching-studio)で開きます — スプラットのサムネイルをクリックしても*表示*されるだけなので、**Open in Studio**（Manageから）または**Edit in Studio**（シーンページから）を使用してください。**Collision**セクションは、左パネルの**Scene**タブの**Animation**の下にあります。
2. **Voxels**行の**Generate**をクリックして**Generate Voxel Collision**ダイアログを開きます。
3. **Scene type**を選びます — **Indoor**、**Outdoor**（デフォルト）、**Object**のいずれか。再構築する空間の種類に合わせてボクセライザーを調整します。
4. **Seed position**（**X**、**Y**、**Z**）を設定します。これはボクセライザーが移動可能な空間を見つけるために外側へフラッドフィルしていく起点なので、訪問者が立てる場所に置く必要があります。フィールドには現在のビューポートカメラ位置があらかじめ入力されています — ダイアログを開く前に目的の位置にシーンを合わせるか、座標を手入力してください。
5. **Generate**をクリックします。

生成はサーバー上で実行され、通常は数分かかります。実行中はCollisionセクションに **Generation in progress. Reload to refresh status.** と表示されます — Studioはポーリングを行わないため、結果を取得するにはページを再読み込みしてください。完了すると`scene.voxel.json`と`scene.voxel.bin`のファイルが、サイズとダウンロードリンク付きでセクションに一覧表示され、次のビューアー再読み込みでシーンがウォーカブルになります。生成に失敗した場合は、セクションに **Generation failed.** と表示されます。

すでにコリジョンが存在する場合、ダイアログのボタンは**Regenerate**になり、既存のものを置き換えます。ゴミ箱アイコン**Delete collision**で現在のボクセルアセットを削除できます。

:::note ボクセルサイズ
ジェネレーターはデフォルトのボクセルサイズとして**5 cm**（`0.05`ユニット）を使用します。これはほとんどのシーンに適しています。別のボクセルサイズを使用したい場合は、[splat-transform](/user-manual/splat-transform/)でコリジョンを生成し、その結果をアップロードしてください — 下記の[カスタムボクセルコリジョンのアップロード](#uploading-custom-voxel-collision)を参照してください。
:::

## カスタムボクセルコリジョンのアップロード {#uploading-custom-voxel-collision}

アップロードは、**カスタムコリジョン**が必要なときに選ぶ方法です — たとえば、**Generate**ボタンでは望みどおりの結果が得られず、自分でボクセルファイルを作成または調整した場合などです。互換性のあるペアは、ブラウザーで[Convert](/user-manual/supersplat/convert)ユーティリティを使うか、スクリプトやバッチ処理向けに[splat-transform](/user-manual/splat-transform/) CLIで生成できます。

1. **Scene**タブの**Collision**セクションで、**Voxels**行の**Upload**をクリックして**Upload Voxel Collision Pair**ダイアログを開きます。
2. コリジョンを記述するファイルペア — `.voxel.json`ファイルと、その相方の`.voxel.bin` — をドロップ（またはクリックして選択）します。まとめて追加することも、2ステップで追加することもできます。
3. **Upload Voxel Pair**をクリックします。すでにコリジョンが存在する場合、ボタンは**Upload Override**になり、既存のものを置き換えます。

アップロードはすぐに反映され、次のビューアー再読み込みでシーンがウォーカブルになります。

## ビューアーでのコリジョン

- **読み込み** — ビューアーは、コリジョンデータを待たずにシーンを表示します。コリジョンデータはスプラットより大きいことがよくあります。データが届くと、ウォークモードが使えるようになります。
- **ウォークモード** — ツールバーに**Walk Mode**ボタンが追加され、ウォークがシーンのデフォルトのカメラモードになります。[ビューアーの操作](/user-manual/supersplat/viewing/controls#camera-modes)を参照してください。
- **Show Collision** — 訪問者は、ビューアーの設定パネルで**Show Collision**をオンにするか<kbd>V</kbd>キーを押すと、スプラットの上にボクセルを重ねて表示できます。このオーバーレイにはWebGPUが必要です。
- **VR** — VRセッションでは、訪問者はコリジョンの上にテレポートで移動します。人が立てる場所だけが有効な移動先になります。[VRとARでの表示](/user-manual/supersplat/viewing/xr#moving-around-in-vr)を参照してください。

[ビューアーを自分でホストする](/user-manual/supersplat/developers/embedding#url-parameters)場合は、`collision` URLパラメーターでコリジョンを渡します。隣に`.voxel.bin`を置いた`.voxel.json`ファイル、または`.glb`メッシュを指定できます。

## 関連項目

- [Convert](/user-manual/supersplat/convert) — ブラウザーでボクセルコリジョンを生成する
- [splat-transform](/user-manual/splat-transform/) — スクリプトやビルドパイプラインでボクセルコリジョンを生成する
- [Experience Settings](/user-manual/supersplat/developers/experience-settings) — シーンアセット参照を格納するJSONコントラクト
