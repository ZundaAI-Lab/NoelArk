# GitHubの運用手順

登録先は [ZundaAI-Lab/NoelArk](https://github.com/ZundaAI-Lab/NoelArk)、通常の開発ブランチは `main` です。

## ソースを取得する

```sh
git clone https://github.com/ZundaAI-Lab/NoelArk.git
cd NoelArk
npm run dev
```

Node.js 24以上を使用します。依存パッケージのインストールやビルドは不要です。

## 変更を確認して登録する

```sh
git status
git diff
npm test
```

変更内容を確認し、必要なファイルだけをコミットしてpushしてください。`dist/` はゲーム本体のソースを含むので登録対象です。評価JSON、秘密情報、ローカル出力は登録しないでください。`.gitignore` の設定だけで、すべての秘密情報を検出できるわけではありません。

push後は、GitHub Actionsの `Tests` でWindows / Ubuntuの両方が成功していることを確認します。画面・操作の変更がある場合は、ブラウザーで実際に遊んで確認してください。

## リリースを作成する

1. `package.json` のバージョンと、対象バージョンのリリースノートを揃えます。
2. 自動テストと必要なブラウザー確認を行い、リリース対象をコミットします。
3. 対象コミットにタグを作成し、GitHubへpushします。
4. タグからZIPを作り、展開した内容でも起動・テストを確認します。
5. GitHub Releasesに紹介文・主な機能・起動方法・保存の説明を記載し、ZIP、`SHA256SUMS.txt`、`build-report.txt` を添付します。
6. READMEとリリースノートのダウンロードリンクを確認します。

初回版のZIP作成例です。実行場所はリポジトリのルートです。ZIPをリポジトリ内に混ぜないよう、出力先を親フォルダーにしています。

```sh
git archive --format=zip --prefix=NoelArk/ --output=../NoelArk_v01_00_00.zip v1.0.0
```

独自部分のライセンスは未設定です。採用するライセンスが決まった場合は、対応する `LICENSE` とREADMEの記載を追加してください。

## 自動テストの設定

ワークフローは [.github/workflows/test.yml](../.github/workflows/test.yml) にあります。Node.jsのバージョンは [.node-version](../.node-version) で指定します。GitHub Actionsの参照先はコミットSHAで固定しています。

## ブラウザー版の公開

[本編](https://zundaai-lab.github.io/NoelArk/)と[評価画面](https://zundaai-lab.github.io/NoelArk/play-review.html)をGitHub Pagesで配信します。公開元はGitHub Actionsです。`main` へのpush後、WindowsとUbuntuのテストが両方成功すると、同じコミットの `dist/` の内容を公開します。Pull Requestとタグのpushではテストだけを実行します。

画像、CSS、JavaScriptは `/NoelArk/` 以下で読み込めるように相対パスで指定してください。公開後は本編で散策を開始し、評価画面でゲームを選択できることを確認します。
