---
title: ヒエラルキーを含むモデルのインポート
description: Import Hierarchy を有効にすると、モデルが編集可能な Entity ツリーとしてインポートされ、リンクされたマテリアル、テクスチャ、アニメーション、Template が Scene 構成に使えます。
---

import StepVideo from '@site/src/components/StepVideo';

PlayCanvasでは、シーン内のエンティティ階層ごとにメッシュを持つモデルをインポートすることができます。これにより、エディターで異なるメッシュを直接編集することができます。コンポーネントを追加したり、他のエンティティをアタッチしたり、エンティティ階層内のエンティティを移動/回転/スケールしたりすることができます。

<StepVideo src="/video/user-manual/editor/assets/import-pipeline/import-hierarchy/edit-hierarchy.mp4" poster="/img/user-manual/editor/assets/import-pipeline/import-hierarchy/edit-hierarchy.webp" label="Edit model hierarchy in the Editor" width={945} height={480} />

## 有効化の方法

:::note

新しいプロジェクトでは、これが既定で有効になっています。

:::

「プロジェクト設定」を開きます。

<img loading="lazy" src="/img/user-manual/editor/assets/import-pipeline/import-hierarchy/project-settings.webp" width="480" />

'Asset Import' までスクロールし、 'Import Hierarchy' を有効にします。

<img loading="lazy" src="/img/user-manual/editor/assets/import-pipeline/import-hierarchy/asset-tasks.webp" width="360" />

## モデルのインポート

最初のモデルとアニメーションのインポートについての完全なチュートリアルは[こちら](/tutorials/importing-first-model-and-animation/)で見つけることができます。

概要として、モデルファイルを 'アセットパネル' にドラッグします。

<StepVideo src="/video/user-manual/editor/assets/import-pipeline/import-hierarchy/import-model.mp4" poster="/img/user-manual/editor/assets/import-pipeline/import-hierarchy/import-model.webp" label="Drag Model into Assets Panel" width={1235} height={480} />

インポート時に次のアセットが作成されます。

![Created Assets](/img/user-manual/editor/assets/import-pipeline/import-hierarchy/created-assets.webp)

| アセットタイプ | 説明 |
|------------|-------------|
| **[マテリアル](/user-manual/editor/assets/inspectors/material/)** | インポートされたモデルで使用される、メッシュインスタンスにマップされたマテリアル。 |
| **[テクスチャ](/user-manual/editor/assets/inspectors/texture/)** | モデルファイルに埋め込まれたテクスチャ(ある場合)。これらは、関連するマテリアルに自動的にマップされます。 |
| **[テンプレート](/user-manual/editor/templates/)** | モデルのシーン階層を保存するテンプレート。テンプレートのインスタンスを作成して、モデルをシーンに持ち込みます。 |
| **Container** | モデルのすべてのメッシュを保存するGLB。 |
| **Render** | Renderアセットは、コンテナーアセット内のメッシュを参照し、[Renderコンポーネント](https://api.playcanvas.com/engine/classes/RenderComponent.html)でシーン内のメッシュをレンダリングするために使用されます。また、[Collisionコンポーネント](https://api.playcanvas.com/engine/classes/CollisionComponent.html)として、物理用のメッシュとしても使用できます。 |

## モデルの更新

ヒエラルキーはテンプレートの一部として作成されるため、モデルが更新されると、それはシーンのテンプレートインスタンスに影響を与える可能性があります。

テンプレート内のエンティティに追加されたコンポーネントは、更新中にメッシュインスタンスがもう存在しない場合を除いて保持されます。

ただし、Scriptコンポーネントがテンプレート内のエンティティに追加され、それが更新されたモデルの一部ではなくなった場合、データの損失がないように、そのエンティティはテンプレート内のルート エンティティの下に移動されます。アップデート前にその下にあったエンティティも保持されます。

エディターが新しいメッシュインスタンス、または削除されたメッシュインスタンスをどのように判断するかは、以下のとおりです。

- アップデート中に、メッシュインスタンスの名前とその親メッシュのインスタンスの名前が既存のメッシュインスタンスとその親と一致している場合、それらは階層内の同じメッシュインスタンスと見なされ、更新されます。
- アップデート中に、メッシュインスタンスの名前が存在しない場合、新しいエンティティがテンプレートに追加されたものと見なされます。
- アップデート中に、ルールに従って与えられた対応するメッシュインスタンスが存在しない場合、そのメッシュインスタンスが削除されたと見なされ、エンティティがテンプレートから削除されます。ただし、上述した例外があり、テンプレートにScriptコンポーネントが追加された場合、そのエンティティはルートに保持されます。Scriptコンポーネントが追加されなかった場合は、テンプレートから削除されます。
