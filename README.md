# Korean Receipt Total Parser

A small, deterministic JavaScript parser for explicitly labeled totals in Korean receipt text. It does not perform OCR or accept receipt images.

```js
import { parseReceiptTotal } from "./index.mjs";

parseReceiptTotal("받은돈: 20,000원\n결제금액: 12,500원\n거스름돈: 7,500원");
// { status: "found", totalWon: 12500 }
```

- Only `결제금액`, `총액`, and `판매합계` (including a space between the words) at the beginning of a line can supply a candidate.
- An explicit amount must be a non-negative whole number in won, with optional commas and a currency marker. No totals are inferred from subtotals, taxes, cash received, or change.
- Repeated recognized labels must agree. A conflict, unreadable amount, or missing supported label returns `totalWon: null`, with status `conflict`, `unreadable`, or `not_found`.
- Formats such as wrapped labels, split tender, refunds, decimals, other currencies, and receipts presenting multiple competing totals require review. Use the result as a suggestion, not proof of payment.

Run `npm test` (Node 20+). All examples are synthetic; no receipt, personal record, OCR engine or network service is bundled.

## 한국어

이미 텍스트로 변환된 영수증에서 명시된 원화 결제금액만 읽습니다. 소계·받은 돈·거스름돈으로 추측하지 않고, 숫자가 불확실하거나 서로 다르면 직접 확인할 수 있도록 금액을 비워 둡니다.

Source preview. No redistribution license has been selected.
