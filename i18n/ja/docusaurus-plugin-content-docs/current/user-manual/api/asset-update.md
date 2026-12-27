---
title: アセット - Update asset
description: "PUT /api/assets/:idでテキストベースのAssetファイル内容を更新し、対応するScript、HTML、CSS、JSON、シェーダー、テキストタイプを扱います。"
---

## ルートURL

```none
PUT https://playcanvas.com/api/assets/:assetId
```

## 説明

既存のアセットのファイルを更新します。

:::note

現在、このエンドポイントは `script`、`html`、`css`、`text`、`shader`、`json` のタイプのアセットの更新のみをサポートしています。

:::

**他のREST APIエンドポイントとは異なり、アップデートアセットエンドポイントはデータを `multipart/form-data` で送信することが必要です。**

## 例

```sh
curl -H "Authorization: Bearer {accessToken}" -X PUT -F 'pow2={pow2}' -F 'file=@./script.js' "https://playcanvas.com/api/assets/{assetId}"
```

## パラメーター

| 名前        | タイプ       | 必須  | デフォルト   | 説明                                                                                    |
| --------- | --------- | :-: | :-----: | ------------------------------------------------------------------------------------- |
| `assetId` | `number`  | ✔️  | —       | アセットID。 |
| `file`    | `file`    | ✔️  | —       | アセットファイルの更新に使用するデータ。 |
| `pow2`    | `boolean` |     | `false` | テクスチャでのみ使用します。テクスチャのサイズを2のべき乗にリサイズするかどうか（true / false）。 |

## レスポンススキーマ

```none
ステータス:200
```

```json
{
    "id": int,
    "modifiedAt": date,
    "createdAt": date,
    "state": "ready" | "processing" | "error",
    "name": string,
    "type": string,
    "scope":{
        "type": string,
        "id": int
    },
    "source": bool,
    "sourceId": bool,
    "tags": list of strings,
    "preload": bool,
    "data": {
        ... asset data
    },
    "file": {
        "hash": string,
        "filename": string,
        "size": int,
        "url": string
    },
    "parent": int
}
```

## エラー

| コード | 説明                |
| ---- | -------------------------- |
| 401  | Unauthorized |
| 403  | Forbidden |
| 404  | Project or Asset not found |
| 429  | Too many requests |

## レート制限

このルートは[アセット](/user-manual/api#rate-limiting)のレート制限を使用します。
