---
title: 例
description: ドキュメント内で直接実行・編集できる、ライブのPlayCanvas Reactサンプル集です。
---

百聞は一見にしかず。以下の各サンプルはページ上でライブに動作し、自由に編集できます。コードを変更すると、シーンが即座に更新されます。コンポーネント、フック、アセットの読み込み、物理が、実際の PlayCanvas React アプリでどのように組み合わさるのかを確認できます。

<div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '20px', margin: '24px 0 40px' }}>
  <a className="card padding--md shadow--md" href="/user-manual/react/examples/model-viewer" style={{ color: 'inherit', textDecoration: 'none' }}>
    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>モデルビューアー</div>
    <div style={{ opacity: 0.8 }}>環境ライティング、シャドウキャッチャー、自動回転するオービットコントロールを備えた glb モデルを読み込みます。</div>
  </a>
  <a className="card padding--md shadow--md" href="/user-manual/react/examples/motion" style={{ color: 'inherit', textDecoration: 'none' }}>
    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>モーション</div>
    <div style={{ opacity: 0.8 }}>Motion アニメーションライブラリのスプリングを使って、エンティティとライトをアニメーションさせます。</div>
  </a>
  <a className="card padding--md shadow--md" href="/user-manual/react/examples/physics" style={{ color: 'inherit', textDecoration: 'none' }}>
    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>物理</div>
    <div style={{ opacity: 0.8 }}>ポインターを動かして、無重力空間にある剛体の集まりをかき乱します。</div>
  </a>
  <a className="card padding--md shadow--md" href="/user-manual/react/examples/text" style={{ color: 'inherit', textDecoration: 'none' }}>
    <div style={{ fontWeight: 700, fontSize: '1.1rem', marginBottom: '6px' }}>テキスト</div>
    <div style={{ opacity: 0.8 }}>Screen とテキスト Element を使い、font-tools の MSDF フォントで画面空間の UI テキストを表示します。</div>
  </a>
</div>

自分でも作ってみたいですか？[StackBlitz テンプレート](https://playcanvas-react.vercel.app/new)を使えば、数秒でプロジェクトを立ち上げられます。さらに多くのライブサンプルは、[インタラクティブなプレイグラウンド](https://playcanvas-react.vercel.app/examples)で確認できます。

PlayCanvas React は初めてですか？まずは[ガイド](/user-manual/react/guide)でシーンの構成方法を学び、その後[API リファレンス](/user-manual/react/api)を確認してみましょう。
