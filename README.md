# ECON QUEST（経済指標RPGダッシュボード）

日経の「経済指標ダッシュボード」のような硬い指標一覧を、**RPGのステータス・図鑑・クエスト風**に読みやすく作り変えた個人用Webアプリです。

## 含まれるファイル構成
- `index.html` / `style.css` / `app.js`: ドット絵SVGアイコン・カテゴリ色分け・5タブ詳細図鑑モーダル・クイズEXP機能を備えたフロントエンド
- `data/indicators.json`: 指標データ本体（解説・凡例・相場感・更新タイミング・一般論・バフ/デバフ・リアルタイム解説・次の注目点・歴史・行間・統計の罠・クイズ・Wikipediaリンク）
- `scripts/update_indicators.py`: データ自動更新用Pythonスクリプト（サンプルとしてドル円レートの自動取得・更新を実装済み）
- `.github/workflows/update_data.yml`: 毎日自動更新＆手動実行（workflow_dispatch）用のGitHub Actions設定

## GitHub Pages での公開・運用手順
1. GitHubで新規リポジトリを作成し、このフォルダの中身（`.github` フォルダを含むすべて）をアップロード（push）します。
2. リポジトリの **Settings > Pages** を開き、Source を `Deploy from a branch`、Branch を `main` / `/ (root)` に設定して保存します。
3. 自動更新を有効にするため、**Settings > Actions > General** の `Workflow permissions` が `Read and write permissions` になっていることを確認します。
4. **Actions** タブから `Update Econ Quest Data` を選び、`Run workflow` を押すと即座にテスト実行できます。

## 指標の増やし方
`data/indicators.json` の `indicators` 配列に同じ形式のオブジェクトを追加するだけで、トップのカードと詳細図鑑モーダルに自動反映されます。
