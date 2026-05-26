# Mudra Bridge

[Mudra Link](https://mudra-band.com/products/mudra-link) (Bluetooth HID neural wristband) のジェスチャを [Even Realities G2](https://www.evenrealities.com/) スマートグラスへ転送する [Even Hub](https://hub.evenrealities.com/) プラグイン。

## アーキテクチャ

```
Mudra Link (BT HID Keyboard)
        ↓ WASD / Space
iPhone (Bluetooth HID)
        ↓
Even Realities App (iOS WKWebView)
        ↓ document.keydown
Mudra Bridge プラグイン (TS + Vite)
        ↓ @evenrealities/even_hub_sdk
Even G2 グラス (textContainerUpgrade)
```

## マッピング

| Mudra ジェスチャ (Keyboard Mode) | キー | 論理アクション |
|---|---|---|
| Pinch & Slide ↑ | `w` | ▲ up |
| Pinch & Slide ↓ | `s` | ▼ down |
| Pinch & Slide ← | `a` | ◀ left |
| Pinch & Slide → | `d` | ▶ right |
| Double Tap | `Space` | ● enter |

Mudra Gesture Mapper (Mac/Windows app) で上記の通り割当てる。プラグイン側は `src/main.ts` の `KEY_TO_ACTION` で論理アクションへ変換。

## セットアップ

### 必要環境

- Node.js 20+ (22+ 推奨)
- iPhone (iOS 16+) + Even Realities アプリ
- Even Realities G2 グラス (ペアリング済)
- Mudra Link wristband (iPhone と HID ペアリング、Keyboard Mode)
- 開発者登録 ([hub.evenrealities.com](https://hub.evenrealities.com/) で Developer name 設定)

### ローカル起動

```bash
npm install
npm run dev -- --host 0.0.0.0   # LAN 公開で実機テスト用
```

### QR生成 (実機サイドロード)

```bash
npx @evenrealities/evenhub-cli qr -u "http://$(ipconfig getifaddr en0):5173/"
```

QR を Even Realities アプリで読込む手順:
1. アプリ起動 → 右上のプロフィールアイコン
2. マイプラグイン → 自分の名前
3. **プロトタイプモード** ボタン → QR スキャン

### Simulator (Mac 単体での動作確認)

```bash
npm run sim   # Mac キーボード入力で WASD テスト可能
```

### `.ehpk` パッケージング (配布用)

```bash
npm run build
npx @evenrealities/evenhub-cli pack app.json dist -o mudra-bridge.ehpk
```

## 検証済み事項

- ✅ iOS WKWebView が外部 Bluetooth HID キーイベントを `document.keydown` まで配送する
- ✅ Mudra Link → iPhone → WebView → SDK → G2 のフルチェーン動作
- ✅ Even Hub 開発者ポータル経由の private 配布

## 既知の制約

- iOS WKWebView は外部 HID の Arrow/Tab/Esc 等の特殊キーを WebView に届けない (バグ回避のため英数字のみ使用)
- Mudra Link は同時に1デバイスのみ接続 (Mac で設定後は Forget → iPhone 再ペアリング必要)
- Mudra Link はモード切替 (Mouse🟢 / Keyboard🩷) 必須、Keyboard モードでないと WASD 発射されない

## 参考

- [Even Hub Developer Docs](https://hub.evenrealities.com/docs)
- [@evenrealities/even_hub_sdk](https://www.npmjs.com/package/@evenrealities/even_hub_sdk)
- [bigdra50/eveng2-demo](https://github.com/bigdra50/eveng2-demo) — 公式動作確認済みデモ
- [JayTheProdigy16/Prodilink](https://github.com/JayTheProdigy16/Prodilink) — Mudra Link BLE 直接制御 Python ライブラリ (発展案用)

## ライセンス

MIT
