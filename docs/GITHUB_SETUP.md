# GitHubへの初回登録

## 登録前の状態

このフォルダー全体をGitリポジトリとして扱います。`dist/` と `tests/` を含め、`.gitignore` が秘密情報・ローカル出力・評価JSONを除外します。初回登録時に `dist/` を除外しないでください。

```sh
git status
git log -1 --oneline
npm test
```

`main` ブランチに初期コミットがあることを確認します。以後の変更は内容を確認してコミットしてください。

## 空のリポジトリを作る

GitHubで新規リポジトリを作成します。名前の例は `NoelArk` です。公開範囲を選び、README・.gitignore・ライセンスの自動生成は付けずに空の状態で作成します。これらを別に生成すると、ローカルの初期コミットとは別の履歴ができます。

独自部分のライセンスは現在未設定です。採用するライセンスが決まった場合は、対応する `LICENSE` とREADMEの記載を追加してください。

## 登録先を設定して送信する

プロジェクトのフォルダーで実行します。以下のURLを、作成したリポジトリの実際のURLに置き換えてください。

```sh
git remote add origin https://github.com/YOUR_ACCOUNT/NoelArk.git
git remote -v
git push -u origin main
```

`origin` が既にある場合は `git remote -v` で登録先を確認します。別のURLが設定されていた場合は、そのままpushせず、意図した登録先に合わせてください。

GitHubから認証を求められた場合は、利用中のGit認証機能でサインインします。トークンをソースコードやリポジトリURLに埋め込まないでください。

## 登録後

GitHub上のREADMEとファイル一覧を確認し、Actionsの `Tests` でWindows / Ubuntuのテスト結果を確認します。ローカルのテスト成功と、GitHub上のCI成功はそれぞれ確認してください。

この準備にはWebサイトのデプロイ設定は含めていません。静的サイトとして配信する場合の対象は `dist/` です。

## 設定の参照元

- [GitHub: ローカルのコードをGitHubへ追加](https://docs.github.com/en/migrations/importing-source-code/using-the-command-line-to-import-source-code/adding-locally-hosted-code-to-github)
- [Node.jsのリリース状況](https://nodejs.org/en/about/previous-releases)
- [actions/checkout v7.0.1](https://github.com/actions/checkout/releases/tag/v7.0.1)
- [actions/setup-node v7.2.0](https://github.com/actions/setup-node/releases/tag/v7.2.0)

ワークフローのActionsは上記リリースのコミットSHAで固定しています。
