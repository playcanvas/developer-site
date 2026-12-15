---
title: アセットのエクスポート
description: Blender、Maya、または 3DS Max から GLB または FBX 形式で 3D モデルをエクスポートし、PlayCanvas にインポートします。
---

import StepVideo from '@site/src/components/StepVideo';

PlayCanvasは、glTFバイナリ(GLB)、FBX、OBJ、3DS、COLLADA(DAE)の以下の形式の3Dコンテンツをインポートできます。 GLBはオープンソースの標準規格であり、エディターで非常によくサポートされているため、GLBの使用を強くお勧めします。

<StepVideo src="/video/user-manual/assets/models/building/glb-import.mp4" poster="/img/user-manual/assets/models/building/glb-import.webp" label="GLBインポートの例" width={600} height={338} />
*Loïc NorgeotによるモデルとGeoffrey Marchalによる蚊のスキャンは、[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)ライセンスに基づき[Sketchfab](https://sketchfab.com/3d-models/real-time-refraction-demo-mosquito-in-amber-37233d6ed84844fea1ebe88069ea58d1)から提供されています*

GLBが利用できない場合は、ロバストで十分にテストされた業界標準形式であるFBXを使用してください。

## 一般的なエクスポートのヒント

* シーンから必要なものだけをエクスポートしてください。例えば、赤い車と青い車が含まれるシーンがあるが、赤い車のみをインポートしたい場合は、赤い車だけをエクスポートしてください。使用するモデリングアプリケーションには、「選択されたオブジェクトのみエクスポートする」などのオプションがあるはずです。

## GLBへのエクスポートのヒント

* フォーマットをglTFバイナリ(GLB)に設定してください。
* マテリアルと画像がGLBにエクスポートおよび埋め込まれるようにしてください。そうしない場合、すべてのシーンテクスチャを別途アップロードし、すべてのテクスチャをマテリアルにリンクし、マテリアルパラメーターを再設定する必要があります。

## FBXへのエクスポートのヒント

* モデリングアプリケーションで利用可能な最新のFBXエクスポーターをインストールしてください。
* FBXエクスポーターパネルで 'Embed Media' （メディアの埋め込み）」オプションを選択してください。これにより、エクスポートされたFBXにシーンのテクスチャが含まれます。これにより、PlayCanvasへのインポート時にマテリアルとテクスチャのリンクが保持されます。それ以外の場合、すべてのシーンテクスチャを別々にアップロードし、すべてのテクスチャをマテリアルに再リンクする必要があります。
* FBXエクスポーターパネルで 'Binary' ファイルフォーマットオプションを選択してください。これにより、FBXファイルサイズが大幅に削減されます。
