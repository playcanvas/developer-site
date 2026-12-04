---
title: アセットストア
description: Editor から PlayCanvas Asset Store を閲覧し、PlayCanvas、Sketchfab、または My Assets のストアを選び、検索・フィルターしてプロジェクトにアイテムをインポートします。
---

PlayCanvas Asset Storeは、プロジェクトで使用できる無料のアセットのライブラリです。3Dモデル、フォント、スクリプトなどが含まれています。

## アセットストアへのアクセス

Editor内からアセットストアにアクセスするには、[Assets Panel](../asset-panel.md)の右上にあるASSET STOREボタンをクリックします。

![Asset Store Button](/img/user-manual/editor/assets/asset-store/asset-store-button.webp)

するとアセットストアが開きます。

![Asset Store](/img/user-manual/editor/assets/asset-store/asset-store.webp)

## ストアの選択

選択できるトップレベルのストアは3つあります。

| ストア | 説明 |
| ----- | ----------- |
| PLAYCANVAS | PlayCanvasおよび選ばれたパートナークリエイターによってキュレーションおよび提供されたアセット。このストアには、3Dモデル、フォント、スクリプト、スカイボックス、テンプレート、テクスチャが含まれています。 |
| SKETCHFAB  | [Sketchfab](https://sketchfab.com/)によってキュレーションおよび提供されたアセット。このストアには3Dモデルのみが含まれています。[Sketchfabストアの詳細はこちら](sketchfab)。 |
| MY ASSETS  | ユーザーがインポートし、ユーザーアカウントに保存されたアセット。このストアは現在クローズドベータ版です。 |

## ストアの検索

ストアを検索するには、上部にある検索バーに検索語句を入力するだけです。その後、検索オプションを使用して検索結果をフィルタリングおよび並べ替えることができます。

![Asset Store Search](/img/user-manual/editor/assets/asset-store/asset-store-search.webp)

## プロジェクトへのアセットのインポート

検索結果から任意のストアアイテムを選択すると、その詳細ページが開きます。

![Asset Store Details](/img/user-manual/editor/assets/asset-store/asset-store-details.webp)

詳細ページでは、次のことができます。

* ストアアイテムの説明を読む。
* ストアアイテムに含まれるファイルを調べる。
* ストアアイテムに関する統計（ファイルサイズ、最終更新日など）を表示する。
* Model Viewerでアイテムをプレビューする（3Dモデルアセットにのみ適用）。
* 作成者とライセンス情報を表示する。

:::note

プロジェクトで使用するストアアイテムのライセンス条項を遵守してください。例えば、上記のスクリーンショットにある[Oldsmobile Cutlass Supreme Sedan '71](https://sketchfab.com/3d-models/oldsmobile-cutlass-supreme-sedan-71-78f76d386a4341b0b71745bdc50fd5ab)は[Barbo](https://sketchfab.com/barbo-autos)によって作成され、CC BY 4.0ライセンスを持っています。これは、その著作物を使用する際に、作成者に適切なクレジットを付与する必要があることを意味します。

:::

:::ai
AIアシスタントにスタイル、ライセンス、ファイルサイズの条件を伝えると、[**Editor MCP Server**](/user-manual/editor/mcp-server/)でPlayCanvas、Sketchfab、My Assetsの結果を比較し、候補を絞り込めます。
:::
