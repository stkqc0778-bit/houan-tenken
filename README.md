# 方案定期点検アプリ（GitHub Pages ＋ Googleスプレッドシート版）

ログインなしで、PC・スマホのブラウザから使える版です。

- アプリ本体：GitHub Pages（無料）で公開します。
- 入力した測定結果・メモ・設定：Googleスプレッドシートに保存します。
- 過去の測定結果（Excel成績表 47ファイル・382回分、2026-11-30 時点）と方案図は、アプリに入っています。

> **注意：公開範囲**
> GitHub Pages のURLを知っている人は、社外の人も含めて誰でもアプリを見られます（顧客名・品番・測定値・方案図）。
> 書き込みは「入力用パスワード」を知っている人だけができます。

---

## フォルダーの中身

| ファイル | 内容 |
|---|---|
| `index.html` | アプリ本体 |
| `config.js` | 保存先（Google Apps Script のURL）の設定 |
| `data.json` | Excelから取り込んだ過去の測定結果 |
| `fig/` | 方案図（測定点番号入り）の画像 |
| `apps-script/Code.gs` | Googleスプレッドシートに保存するためのスクリプト |

---

## 手順1　Googleスプレッドシートを用意する（保存先）

1. Googleアカウントでログインし、Googleスプレッドシートを新規作成します。名前は「方案定期点検データ」などにします。
2. メニューの **拡張機能 → Apps Script** を開きます。
3. 最初から入っているコードを全部消し、`apps-script/Code.gs` の中身を貼り付けて保存します（💾）。
4. 左の歯車 **プロジェクトの設定** → 下の **スクリプト プロパティ** → **スクリプト プロパティを追加**
   - プロパティ：`WRITE_KEY`
   - 値：入力用パスワード（現場で共有するもの。例：`hoan2026`）
5. 右上の **デプロイ → 新しいデプロイ**
   - 種類の選択（歯車）：**ウェブアプリ**
   - 次のユーザーとして実行：**自分**
   - アクセスできるユーザー：**全員**
   - **デプロイ** を押し、表示される承認画面で自分のアカウントを選んで許可します（「安全ではないページ」と出たら「詳細」→「移動」）。
6. 表示された **ウェブアプリのURL**（`https://script.google.com/macros/s/……/exec`）をコピーします。

## 手順2　config.js にURLを書く

`config.js` をメモ帳で開き、`SCRIPT_URL: ""` の `""` の中に、手順1でコピーしたURLを貼り付けて保存します。

```js
window.HOAN_CONFIG = {
  SCRIPT_URL: "https://script.google.com/macros/s/xxxxxxxx/exec"
};
```

## 手順3　GitHub Pages で公開する

1. GitHub（https://github.com）でアカウントを作成し、ログインします。
2. 右上の **＋ → New repository**
   - Repository name：`hoan-check` など
   - **Public** を選択（無料プランで GitHub Pages を使うには Public が必要です）
   - **Create repository**
3. 作成したリポジトリの画面で **uploading an existing file**（または **Add file → Upload files**）を押し、このフォルダーの中身（`index.html`、`config.js`、`data.json`、`fig` フォルダー、`apps-script` フォルダー、`README.md`）をまとめてドラッグして **Commit changes** を押します。
4. **Settings → Pages**
   - Source：**Deploy from a branch**
   - Branch：**main**、フォルダー：**/(root)** → **Save**
5. 1〜2分待つと、`https://（ユーザー名）.github.io/hoan-check/` でアプリが開けるようになります。

## 手順4　QRコード・PC用ショートカット

公開したURLが決まったら、Claude にURLを伝えてください。QRコードとPC用ショートカットを作り直して、方案フォルダーに入れます。

---

## 使い方のメモ

- 初めて保存するときに、入力用パスワードを聞かれます。一度入れれば、その端末では次から聞かれません。
- 入力した内容は、Googleスプレッドシートの `records`（測定結果）、`settings`（交換基準などの設定）、`memos`（メモ）シートに1行ずつ保存されます。スプレッドシートを直接開いて確認・バックアップできます。
- 他の人の入力は、約1分ごと、またはページを開き直したときに反映されます。
- パスワードを変えるときは、スクリプト プロパティの `WRITE_KEY` を変更します（再デプロイは不要です）。
- `Code.gs` を書き換えたときは、**デプロイ → デプロイを管理 → 編集（鉛筆）→ バージョン：新バージョン → デプロイ** で更新します（URLは変わりません）。
- Excelの成績表や方案図を更新したときは、`data.json` と `fig/` の作り直しが必要です。Claude に依頼してください。
