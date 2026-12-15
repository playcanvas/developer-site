---
title: DOMオーバーレイ
description: "PlayCanvasのスマートフォン向けARにおけるDOMオーバーレイ: ARセッションの上へのHTMLとCSSの表示、ルート要素の選択、状態の確認、オーバーレイのタップでシーン内がセレクトされないようにする方法。"
---

スマートフォンでは、ARセッションが画面全体を占めるため、ページのHTMLは見えなくなります。DOMオーバーレイを使うと、セッション中もページの要素を1つ、ARビューの上に表示し続けられます。そのため、ボタン、説明、メニューなどのインターフェースをHTMLとCSSで構築できます。

DOMオーバーレイを提供しているのは、AndroidスマートフォンのChromeだけです。ヘッドセットにはオーバーレイを置く平らな画面がないため、ヘッドセットでは[シーン内のUI](/user-manual/user-interface/xr/)を使用してください。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。

## セットアップ {#setting-up}

表示する要素、つまりオーバーレイの**ルート**を選び、セッションの開始前に設定します。ルートが設定されていれば、ARセッションは常にDOMオーバーレイを要求します。

```html
<div id="overlay">
    <button id="exit">Exit AR</button>
    <p id="hint">Move your phone slowly to find the floor</p>
</div>
```

```javascript
const overlay = document.getElementById('overlay');
app.xr.domOverlay.root = overlay;

document.getElementById('exit').addEventListener('click', () => {
    app.xr.end();
});

camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR);
```

セッション中、ブラウザーはルートとその中のすべてを、ARビューの上に全画面で表示し、ページの残りの部分を非表示にします。ルートは画面いっぱいに広がるようにスタイルを設定し、ARビューが透けて見えるように背景を透明にしてください。ルートは、セッションとセッションの間にしか変更できません。

`app.xr.domOverlay.supported`は、ブラウザーがDOMオーバーレイを実装している場合に`true`になります。`available`は、セッションがDOMオーバーレイを利用できる間`true`になります。`state`は、ブラウザーがオーバーレイをどのように表示しているかを示し、スマートフォンでは画面全体に表示する`'screen'`になります。仕様では、ヘッドセット内のオーバーレイ向けに`'floating'`と`'head-locked'`も定められていますが、これらを提供しているブラウザーはありません。

## オーバーレイのタップ {#taps-on-the-overlay}

オーバーレイのタップはARビューのタップでもあるため、シーン内で`select`が発火します。その結果、ユーザーが押そうとしたボタンの奥にオブジェクトを配置してしまうことがあります。これを防ぐには、このようなセレクトの前にブラウザーがオーバーレイの要素で発火する`beforexrselect`イベントをキャンセルします。このイベントはバブリングするため、ルートにリスナーを1つ登録すれば、その子要素すべてに対応できます。次のコードは、ルート以外のオーバーレイのすべての要素で、タップをキャンセルします。こうすると、画面の何もない部分のタップは引き続きシーンに届きます。

```javascript
overlay.addEventListener('beforexrselect', (evt) => {
    if (evt.target !== overlay) {
        evt.preventDefault();
    }
});
```

## 関連情報 {#see-also}

- [XRのUI](/user-manual/user-interface/xr/) - ヘッドセットとスマートフォン向けの、シーン内のインターフェース
- [WebXR AR: DOM Overlay](/tutorials/webxr-ar-dom-overlay/) - エディターでオーバーレイを使うチュートリアル
- [XrDomOverlay](https://api.playcanvas.com/engine/classes/XrDomOverlay.html) - APIリファレンス
