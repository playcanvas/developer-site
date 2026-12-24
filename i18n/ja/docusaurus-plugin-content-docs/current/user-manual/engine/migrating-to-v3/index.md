---
title: Engine V3への移行
description: アプリケーションをEngine V2からEngine V3へ分野ごとに移行する方法です。デバッグ版Engineが各変更を報告し、その間はfeatureLegacyでV2のAPIを使い続けられます。
---

Engine V3はメジャーリリースであり、Engine V2のAPIを変更または削除しています。このセクションでは、それらの変更を分野ごとに、置き換え先のAPIとともに一覧にしています。

## 移行の手順 {#how-to-migrate}

1. **デバッグ版Engineを使用します。** 変更または削除されたAPIを使用するたびに、ブラウザーのコンソールに報告し、置き換え先を示します。メッセージがなくなるまで対応を進めてください。
2. **移行中はV2のAPIを使えるようにしておきます。** アプリケーションのフィーチャーに [`featureLegacy`](https://api.playcanvas.com/engine/variables/featureLegacy.html) を追加すると、Engine V2の非推奨APIが引き続き動作し、それぞれの使用がデバッグ版Engineで報告されます。アプリケーションがそれらを使用しなくなったら削除してください。削除すると、非推奨APIはバンドルに含まれなくなります。

    ```javascript
    const options = new AppOptions();
    options.features = [featureAll, featureLegacy];
    ```

    `featureLegacy` は、[`featureLegacyTexture`](https://api.playcanvas.com/engine/variables/featureLegacyTexture.html) のように分野ごとのフィーチャーを含んでいるため、アプリケーションは必要なものだけを指定することもできます。
3. **各分野を現在のAPIに移行します。** 以下のページに従ってください。削除されたAPIは `featureLegacy` の対象外であり、アプリケーションをEngine V3で動作させる前に移行する必要があります。

## 分野 {#areas}

- [テクスチャ](textures.md) - テクスチャデータの書き込みと読み取り、ビデオテクスチャ、削除されたテクスチャのオプションとピクセルフォーマット、デバイスロスト後の復元です。
