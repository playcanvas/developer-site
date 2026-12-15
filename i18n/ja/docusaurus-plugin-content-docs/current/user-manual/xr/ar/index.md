---
title: AR
description: "PlayCanvasでのWebXRによる拡張現実について、ヘッドセットとスマートフォンでのARとVRの違い、最初のVRシーンをARシーンに変える方法、現実世界へのコンテンツの配置、ARの機能とそのテスト方法、iPhoneでのARを説明します。"
---

拡張現実（AR）では、ユーザーの周囲の空間にシーンが表示されます。Meta Quest 3のようなヘッドセットはパススルーカメラを通して部屋を映し、スマートフォンはカメラを通して周囲を映して、その上にシーンを描画します。ARセッションでは、VRセッションでできることがすべて同じ[入力](/user-manual/xr/input-sources/)で行えます。さらに、表面がどこにあるか、どのくらい離れているか、どのように照らされているかといった、現実世界の情報を得るための機能が加わります。

![ヘッドセットを通してARで見たキッチン。キッチンアイランドの上にオレンジ色の箱と青い円錐、床の上に緑の球、ダイニングテーブルの上に配置用のリングがある](/img/user-manual/xr/ar/index/ar.webp)

<EngineExample id="xr/ar-basic" title="AR Basic" />

## VRとARの違い {#how-ar-differs-from-vr}

ARセッションは、タイプが`XRTYPE_AR`であること以外はVRセッションと同じように開始します。[セッション](/user-manual/xr/sessions/)を参照してください。変わるのは、コンテンツの周りにユーザーが何を見るかです。

- **現実世界が背景になる。** カメラは完全に透明な色でクリアする必要があり、視界を覆うものを置いてはいけません。スカイボックスも、床や部屋のモデルも使えません。[`XrSession`](/user-manual/xr/sessions/#with-the-xrsession-script)スクリプトは、そのカメラでのすべてのARセッションで、カメラを透明にしてスカイボックスを非表示にし、セッションが終了すると元に戻します。それ以外の背景のコンテンツは、ARセッション中は自分で無効にしてください。
- **コンテンツは実寸で表示される。** 1単位は1メートルで、ユーザーはコンテンツを現実の物と並べて見ることになります。コンテンツは部屋に実際に置いたときの大きさにし、ユーザーの開始位置から手の届く範囲に置いてください。
- **ユーザーは歩いて移動する。** [リグ](/user-manual/xr/sessions/#the-camera-and-its-rig)を動かすと部屋に対してシーンが動いてしまうため、ARアプリケーションでリグを動かすことはほとんどありません。[ロコモーション](/user-manual/xr/locomotion/)はVR向けです。
- **部屋には独自の照明がある。** シーンのライトは現実世界を照らさず、現実世界の光もシーンを照らしません。デバイスがサポートしていれば、[ライト推定](/user-manual/xr/ar/light-estimation/)で部屋がどのように照らされているかがわかります。

Magic Leap 2のように、カメラを持たず、透過型ディスプレイを通して現実世界を見せるヘッドセットは、視界に光を加えることしかできません。そのようなヘッドセットでは黒が透明になり、暗い色は薄く見えるため、明るい色を使ってください。このようなディスプレイでは`app.xr.session.environmentBlendMode`が`'additive'`になり、パススルーのヘッドセットやスマートフォンでは`'alpha-blend'`になります。

スマートフォンのARとヘッドセットのARには、アプリケーションの作り方に関わる違いもあります。

| | スマートフォン | ヘッドセット |
| --- | --- | --- |
| ビュー | 1つ（画面） | 2つ（片目に1つずつ） |
| 入力 | [画面のタップ](/user-manual/xr/ar/hit-testing/#hit-tests-from-screen-taps)。タップごとに一時的な入力ソースになります | [コントローラー](/user-manual/xr/controllers/)と[手](/user-manual/xr/hand-tracking/) |
| インターフェース | [DOMオーバーレイ](/user-manual/xr/ar/dom-overlay/)によるHTML、または[シーン内のUI](/user-manual/user-interface/xr/) | [シーン内のUI](/user-manual/user-interface/xr/) |
| ユーザーの手 | 片手でスマートフォンを持つ | 両手が自由 |

スマートフォンでは、操作はタップだけにして、ユーザーがスマートフォンを向けた先にコンテンツを置きます。ヘッドセットでは、ユーザーは歩き回ったり、手を伸ばして触れたりできるため、コンテンツは手の届く範囲に置きます。それぞれのデバイスにある入力ソースを処理していれば、同じセッションのコードで両方に対応できます。

## 最初のARシーン {#your-first-ar-scene}

エンジン、エディター、React、Web Componentsのいずれかの[最初のVRシーン](/user-manual/xr/using-webxr/#your-first-vr-scene)から始めて、次の変更を加えます。

1. **ARに入る。** ボタンが`vr:start`の代わりに`ar:start`を発火するようにし、利用可能かどうかを`XRTYPE_AR`で確認して、ボタンのラベルを**Enter AR**にします。`XrSession`は、`ar:start`が発火するとARセッションを開始します。
2. **床を取り除く。** 現実の床があるためです。
3. **図形を近づける。** 図形の大きさを花瓶ほどの0.3 mにし、ユーザーの開始位置から1メートルの場所に置きます。`XrSession`は、ユーザーをカメラの真下の地面から、カメラと同じ方向を向いた状態で開始させます。そのため、カメラが(0, 1.6, 2)にあればユーザーは(0, 0, 2)から始まり、z = 1にある図形はユーザーの1メートル前方にあります。

スマートフォンでは、ユーザーは画面を通して図形を見ます。ヘッドセットでは、図形の周りを歩いて回れます。

Reactでは、`<Camera>`はレンダリングのたびに`clearColor`プロパティからカメラのクリアカラーを設定し、`XrSession`が設定した透明な色を上書きします。「はじめに」のサンプルがボタンの状態を専用のコンポーネントに持たせているように、カメラをレンダリングするコンポーネントがセッション中にレンダリングされないようにするか、ARセッション中は`clearColor`に透明な値`'#00000000'`を指定してください。

`XrSession`は、オプションなしでセッションを開始します。[平面検出](/user-manual/xr/ar/plane-detection/)や[アンカー](/user-manual/xr/ar/anchors/)などの機能を要求するには、必要な[オプション](/user-manual/xr/sessions/#options-and-features)を指定して、セッションを自分で開始します。その場合も、`XrSession`はカメラを透明にし、リグを移動します。

```javascript
button.addEventListener('click', () => {
    camera.camera.startXr(XRTYPE_AR, XRSPACE_LOCALFLOOR, {
        planeDetection: true,
        anchors: true
    });
});
```

## 部屋へのコンテンツの配置 {#placing-content-in-the-room}

ほとんどのARアプリケーションは、現実の表面にコンテンツを置きます。一般的な方法は、視界の中心から[ヒットテスト](/user-manual/xr/ar/hit-testing/)を行い、コンテンツが置かれる場所をユーザーに示し、ユーザーがセレクトしたときに配置して、その場所に留まるよう[アンカー](/user-manual/xr/ar/anchors/)を設定するというものです。

ヒットテストの結果から平面、メッシュ、アンカー、トラッキングされた画像まで、ARセッションが現実世界で検出するものはすべて、そのポーズがセッションの[トラッキング空間](/user-manual/xr/sessions/#tracking-space)、つまりリグを基準にして与えられます。これらに追従するエンティティはリグの子にして、その**ローカル**の位置と回転を設定してください。そうすれば、リグがどこにあってもエンティティは現実世界と一致するため、セッションの開始時に`XrSession`がリグを移動しても問題ありません。

## 機能 {#features}

次の機能で、現実世界の情報を得られます。

| 機能 | 内容 |
| --- | --- |
| [ヒットテスト](/user-manual/xr/ar/hit-testing/) | レイが現実の表面と交わる場所を見つけ、そこにコンテンツを置けるようにします |
| [アンカー](/user-manual/xr/ar/anchors/) | コンテンツを部屋の中の場所に固定し、セッションをまたいでも保持します |
| [平面検出](/user-manual/xr/ar/plane-detection/) | 床、壁、テーブルなどの平らな表面と、その輪郭とラベル |
| [メッシュ検出](/user-manual/xr/ar/mesh-detection/) | 物理演算やオクルージョンに使える、部屋とその家具の形状 |
| [深度センシング](/user-manual/xr/ar/depth-sensing/) | ピクセルごとの、現実世界までの距離 |
| [ライト推定](/user-manual/xr/ar/light-estimation/) | 部屋の光の方向、色、強さ |
| [カメラアクセス](/user-manual/xr/ar/camera-color/) | テクスチャとしてのカメラの画像 |
| [画像トラッキング](/user-manual/xr/ar/image-tracking/) | 用意した印刷画像の位置 |
| [DOMオーバーレイ](/user-manual/xr/ar/dom-overlay/) | スマートフォンのARビューの上に重ねるHTML |

すべてのARセッションは、ヒットテストとライト推定を要求します。それ以外の機能は`startXr()`のオプションで要求し、各ページで示しているように、セッションの開始後にその機能があるかを確認してください。どの機能を利用できるかは、デバイスによって大きく異なります。[プラットフォーム](/user-manual/xr/platforms/#ar-features)を参照してください。

## デバイスなしでのテスト {#testing-without-a-device}

MetaのImmersive Web Emulatorは、エミュレートしたMeta Quest 3をデスクトップブラウザー上に用意します。家具の置かれた部屋をいくつかの中から選ぶことができ、ARセッションでは、選んだ部屋の中でヒットテスト、アンカー、平面、メッシュ、深度の検出を行えます。このセクションの画像と動画も、このエミュレーターで作成しています。[テストとデバッグ](/user-manual/xr/testing/)を参照してください。

## iPhoneとiPadでのAR {#ar-on-iphone-and-ipad}

iPhoneとiPadでは、Safariを含むどのブラウザーもWebXRのARに対応していないため、これらのページの内容は当てはまりません。iPhoneやiPadでは、サードパーティのWeb ARフレームワークを使ってARを実現できます。[サードパーティのフレームワーク](/user-manual/xr/ar/third-party-frameworks/)を参照してください。

## 関連情報 {#see-also}

- [セッション](/user-manual/xr/sessions/) - セッションの開始、機能の要求、トラッキング空間
- [WebXR AR: Hit Test](/tutorials/webxr-ar-hit-test/)とその他の[WebXRチュートリアル](/tutorials/?q=webxr) - エディターでARアプリケーションを構築するチュートリアル
- [XRのサンプル](https://playcanvas.com/examples/#/xr/ar-basic) - エンジンのARサンプル
