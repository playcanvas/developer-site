---
title: ブラウザー開発ツール
description: Chrome と Firefox の開発者ツールでブレークポイントを設定し、変数を検査し、PlayCanvas の Script をステップ実行します。
---

PlayCanvasのスクリプトを作成するためには、ブラウザーの開発ツールにアクセスして使用する方法を知っていることが重要です。

Chrome、Firefoxや他のブラウザーでは、ブラウザーに直接組み込まれているDeveloper Toolがあります。通常、macOSでは<kbd>Option</kbd>+<kbd>Cmd</kbd>+<kbd>I</kbd>、Windowsでは<kbd>F12</kbd>キーを押すことでアクセスすることができます。またはブラウザーのメニューを使用して開発者ツールにアクセスすることができます。

### スクリプトのデバッグ

スクリプトをデバッグするためには、Developer Tools (Chrome)でSourcesタブを選択します。Sourcesペインの左上隅にあるアイコンをクリックして 'navigator' を開きます。以下のようなものが表示されるはずです：

![Debugger](/img/user-manual/debugging/chrome-debugger.webp)

Firefoxでは次のようになります：

![Firefox](/img/user-manual/debugging/firefox-debugger.webp)

ナビゲーターには、自身で書いたPlayCanvasスクリプトを含む、現在アクティブなタブで実行している全てのスクリプトがリストされます。ナビゲーターからスクリプトを探し、選択するとソースコードが開きます。これで、ブレイクポイントを設定してデバッグが行えます。

各ブラウザーには、JavaScriptをデバッグする方法の手順が詳述されています。これらのドキュメントをお読みください：[Chrome](https://developer.chrome.com/docs/devtools/javascript/), [Firefox](https://firefox-source-docs.mozilla.org/devtools-user/debugger/index.html), [Safari](https://developer.apple.com/safari/tools/), [Edge / Internet Explorer](https://docs.microsoft.com/en-us/microsoft-edge/devtools-guide-chromium/javascript/reference)。

:::note

実行しているappがデバッガーのブレイクポイントで一時停止された場合、そのappを起動するのに使用される他のブラウザー内ウィンドウ／タブ (PlayCanvas Code EditorまたはEditorなどを含む) も一時停止される可能性があります。

:::

### モバイルデバイスでのデバッグ

Androidでは、デスクトップChromeブラウザーのデベロッパーツールとUSBケーブルを介してモバイルChromeブラウザーに接続することができます。[Google Developer documentation](https://developer.chrome.com/docs/devtools/remote-debugging/)には、セットアップの詳細な手順が記載されています。

iOSデバッグには、Macへのアクセスが必要であり、[Appleが必要な手順](https://webkit.org/web-inspector/enabling-web-inspector/)を概説しています。

ChromeやSafariからWebビューに直接接続することができない状況（別のアプリ内のWebビューなど）や、Macにアクセスできない場合は、以下のライブラリとサービスをプロジェクトに追加することができます。

* [RemoteJS](https://remotejs.com/) - 開発者は、デスクトップブラウザーでコンソール出力をリモートで表示し、JSをコンソールで実行することができ、非常に強力です。コンソール出力には遅延や遅延がある場合があります。
* [vConsole](https://github.com/Tencent/vConsole) または [Eruda](https://github.com/liriliri/eruda) - ページに展開してコンソール出力、ネットワーク要求、ページの要素などを表示できるウィジェットDOMオブジェクトを追加します。
