---
name: doc-sync-advisor
description: git pushの前にドキュメント更新を提案。コード変更を分析し、LLMで関連ドキュメントを自動マッピング。具体的な修正文を生成します。
allowed-tools: Read, Write, Edit, Bash, Glob, Grep
user-invocable: true
argument-hint: [オプション: --auto-approve]
---

# Doc Sync Advisor

git pushの前にドキュメント更新を提案するSkillです。LLMを使って：
- コードとドキュメントの自動マッピング
- 影響範囲の特定
- 具体的な修正文の生成

## Context Validation

### 変更ファイルの検出
- Staged files: !`git diff --cached --name-only 2>/dev/null || echo "No staged changes"`
- Changed files: !`git diff --name-only 2>/dev/null || echo "No changes"`

### マッピングファイルの確認
- Mapping file: @~/.claude/skills/doc-sync-advisor/mappings/code-doc-mapping.json

**注意**: マッピングファイルが存在しない場合、このSkillが自動生成します。

## Task: ドキュメント更新の提案

### フェーズ1: マッピングの確認と生成

#### 1.1 マッピングファイルの確認
`~/.claude/skills/doc-sync-advisor/mappings/code-doc-mapping.json` が存在するか確認してください。

存在しない場合：

1. **プロジェクトの構造を分析**:
   - コードファイルをリストアップ（Glob使用）
   - ドキュメントファイルをリストアップ（Glob使用）

2. **LLMで自動マッピングを生成**:
   以下の情報をもとに、コードとドキュメントの関連性を推論してください：
   - ファイル名の類似性
   - ディレクトリ構造
   - ドキュメント内のコード参照
   - 命名規則のパターン

3. **マッピングファイルを作成**:
   以下のJSON形式で保存してください：
   ```json
   {
     "version": "1.0.0",
     "lastUpdated": "YYYY-MM-DD",
     "mappings": [
       {
         "codePattern": "src/**/*.ts",
         "relatedDocs": ["docs/api/*.md", "README.md"],
         "priority": "high",
         "analysisRules": {
           "checkPublicAPI": true,
           "checkExamples": true
         }
       }
     ]
   }
   ```

#### 1.2 マッピングの表示
生成されたマッピングをユーザーに表示し、確認を求めてください。

### フェーズ2: 変更分析

#### 2.1 変更されたファイルの取得
```bash
git diff --cached --name-only
```
または、引数が指定されている場合は `$ARGUMENTS` を使用します。

#### 2.2 各ファイルの差分を取得
変更されたファイルごとに：
```bash
git diff --cached <filename>
```

#### 2.3 LLMで変更内容を分析
各ファイルのgit diffを分析し、以下を特定してください：
- 追加されたクラス/関数/メソッド
- 変更されたAPI（シグネチャ変更）
- 削除された機能
- 変更の意図（リファクタリング、新機能、バグ修正など）

### フェーズ3: 影響を受けるドキュメントの特定

#### 3.1 マッピングを使用
マッピングファイルの `codePattern` を使って、変更されたファイルに関連するドキュメントを特定してください。

#### 3.2 動的マッピング（補完）
マッピングに存在しない場合でも、LLMで以下を分析：
- ドキュメント内で変更されたクラス/関数名が言及されているか
- READMEやチュートリアルに影響があるか
- APIドキュメントの更新が必要か

### フェーズ4: 具体的な修正文の生成

**重要**: 単なる警告ではなく、**具体的な修正文**を生成してください。

#### 4.1 各ドキュメントに対して

影響を受ける各ドキュメントについて：

1. **ドキュメントの存在確認**（Read使用）

   **ドキュメントが存在する場合：**
   - 現在の記述を読み込む
   - 次のステップ（修正文生成）へ進む

   **ドキュメントが存在しない場合：**

   a. **変更の重要度を判定**:
      - **大きな変更**（新機能、公開API、新しいクラス/モジュール）
        → 新しいドキュメントの作成を提案
      - **小さな変更**（ヘルパー関数、内部実装、マイナーな追加）
        → README.mdや既存のまとめドキュメントに小さく追記を提案

   b. **新規ドキュメント作成の提案**（大きな変更の場合）:
      ```markdown
      ## 📄 docs/api/export.md（新規作成推奨）

      ### 🟡 High - 新機能のドキュメントが必要

      **理由**:
      `src/features/export.ts` に新しいエクスポート機能が追加されましたが、
      対応するドキュメントが存在しません。

      **推奨される新規ドキュメント内容**:

      \```markdown
      # エクスポート機能

      ## 概要
      データをCSV/JSON形式でエクスポートできます。

      ## 使い方
      \```typescript
      import { exportData } from './features/export';

      const result = await exportData(data, 'csv');
      \```

      ## API仕様
      - `exportData(data: any[], format: 'csv' | 'json'): Promise<string>`
      - ...
      \```

      **所要時間**: 約15分
      ```

   c. **まとめドキュメントへの追記提案**（小さな変更の場合）:
      ```markdown
      ## 📄 README.md（小さく追記）

      ### 🟢 Low - ユーティリティ関数の追記

      **理由**:
      `src/utils/formatDate.ts` に新しいヘルパー関数 `formatRelativeTime()` が
      追加されました。大きな機能ではないため、README.mdに小さく追記することを推奨します。

      **推奨される追記箇所**:
      README.mdの「ユーティリティ関数」セクション（存在しない場合は作成）

      **追記内容**:
      > - `formatRelativeTime(date)`: 相対時間形式で表示（例: "2時間前"）

      **所要時間**: 約1分
      ```

2. **LLMで修正文を生成**（ドキュメントが存在する場合）:
   - 「ここをこう書き換えてください：」形式
   - 変更前と変更後を明示
   - 具体的な文章を提示

3. **優先度を判定**:
   - **Critical**: 公開APIの変更、破壊的変更
   - **High**: 新機能、重要な変更、新規ドキュメント作成
   - **Medium**: 内部実装の変更
   - **Low**: リファクタリング、コメント変更、小さな追記

#### 4.2 修正提案の例

**例1: ドキュメントが存在する場合**

```markdown
## 📄 docs/api/user.md

### 🔴 Critical - 公開API変更

**行 42-45**: ユーザー認証メソッドのシグネチャが変更されました

**現在の記述**:
> `authenticate(username, password)` メソッドを使用してログインします。

**推奨される修正**:
> `authenticate(credentials)` メソッドを使用してログインします。`credentials` オブジェクトは `{username: string, password: string, options?: AuthOptions}` の形式です。

**理由**:
`src/auth/authenticator.ts` で、引数が個別のパラメータからcredentialsオブジェクトに変更されました（git diff参照）。

**所要時間**: 約3分
```

**例2: ドキュメントが存在しない場合（大きな変更）**

```markdown
## 📄 docs/features/notifications.md（新規作成推奨）

### 🟡 High - 新機能のドキュメントが必要

**理由**:
`src/features/notifications.ts` に通知機能が追加されましたが、対応するドキュメントが存在しません。

**推奨される新規ドキュメント**:

\```markdown
# 通知機能

## 概要
アプリ内通知とプッシュ通知をサポートします。

## 使い方

\```typescript
import { sendNotification } from './features/notifications';

await sendNotification({
  userId: '123',
  title: 'お知らせ',
  message: '新しいメッセージがあります',
  type: 'info'
});
\```

## API仕様
（git diffから自動生成された詳細な仕様）
\```

**所要時間**: 約15分
```

**例3: ドキュメントが存在しない場合（小さな変更）**

```markdown
## 📄 README.md（小さく追記）

### 🟢 Low - ユーティリティ関数の追記

**理由**:
`src/utils/string.ts` にヘルパー関数 `truncate()` が追加されました。

**推奨される追記箇所**:
README.mdの「ユーティリティ関数」セクション

**追記内容**:
> - `truncate(text, maxLength)`: テキストを指定された長さで切り詰め

**所要時間**: 約1分
```

### フェーズ5: 結果の表示

#### 5.1 サマリーの表示

```markdown
# 📝 ドキュメント更新の提案

## 変更サマリー
- 変更されたファイル: 5個
- 影響を受けるドキュメント: 3個
- Critical: 1件
- High: 2件
- Medium: 1件

## 提案リスト
[上記のような詳細な提案を列挙]
```

#### 5.2 自動適用オプション

`--auto-approve` 引数が指定されている場合：
1. Low/Mediumの修正を自動適用（Edit使用）
2. Critical/Highはユーザー確認を求める

指定されていない場合：
- すべての提案を表示
- 「これらの修正を適用しますか？」と確認

### フェーズ6: マッピングの更新

新しいファイルや削除されたファイルがある場合、マッピングを更新してください：

```json
{
  "lastUpdated": "YYYY-MM-DD",
  "mappings": [...]
}
```

## Instructions

1. **マッピングを確認/生成** - 初回実行時は自動生成
2. **変更ファイルを分析** - git diffから影響範囲を特定
3. **関連ドキュメントを特定** - マッピング + LLM推論
4. **具体的な修正文を生成** - 「こう書き換えてください」形式
5. **優先度別に提示** - Critical/High/Medium/Low
6. **ユーザー確認** - 自動適用または手動レビュー
7. **マッピングを更新** - 新規/削除ファイルの反映

## Output Format

優先度別にグループ化し、各提案には：
- ドキュメントパス
- 変更箇所の行番号
- 現在の記述
- 推奨される修正文
- 変更理由
- 所要時間見積もり

## 注意事項

- **言語非依存**: git diffベースで動作（Python, TypeScript, Goなど対応）
- **LLM活用**: マッピング生成と修正文生成にLLMを積極的に使用
- **人間の最終確認**: すべての提案は人間がレビュー
- **安全第一**: Critical変更は必ずユーザー確認

このSkillを実行することで、ドキュメントとコードの同期を保ち、品質を向上させます。

### フェーズ7: push許可フラグの設定

ドキュメント同期チェックが完了したら（修正適用後、または修正不要と判断した後）、以下のコマンドでフラグファイルを設定してください：

```bash
git rev-parse HEAD > .claude/.doc-sync-verified
```

このフラグは `check-git-push.sh` hookが参照し、現在のHEADコミットに対してdoc-sync-advisorが実行済みであることを示します。
新しいコミットが作られるとフラグは無効になり、再度doc-sync-advisorの実行が必要になります。
