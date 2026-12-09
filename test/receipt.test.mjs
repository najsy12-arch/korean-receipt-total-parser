import assert from "node:assert/strict";
import test from "node:test";
import { parseReceiptTotal } from "../index.mjs";

test("reads an explicit total without confusing cash tendered or change", () => {
  assert.deepEqual(parseReceiptTotal("받은돈: 20,000원\n결제금액: ₩12,500\n거스름돈: 7,500원"),
    { status: "found", totalWon: 12500 });
});
test("accepts a selling total and common label/colon/currency spacing", () => {
  assert.deepEqual(parseReceiptTotal("판매 합계 ： １２,３４０ 원"), { status: "found", totalWon: 12340 });
  assert.deepEqual(parseReceiptTotal("총 액\t12340 KRW"), { status: "found", totalWon: 12340 });
});
test("accepts duplicate labels only when amounts agree", () => {
  assert.deepEqual(parseReceiptTotal("결제금액: 4000\r\n총액: 4,000원"), { status: "found", totalWon: 4000 });
  assert.deepEqual(parseReceiptTotal("결제금액: 4000\n총액: 5000"), { status: "conflict", totalWon: null });
});
test("does not guess when only subtotal, tax, tender, change or generic 합계 are present", () => {
  assert.deepEqual(parseReceiptTotal("소계 1800\n부가세 200\n합계 2000\n받은금액 5000\n거스름돈 3000"),
    { status: "not_found", totalWon: null });
});
test("does not pick among multiple numbers or silently ignore a damaged total", () => {
  for (const bad of ["총액: 12,00원", "총액: 1000 2000", "총액: -1000", "총액-1000", "총액:", "총액: 1O,000"]) {
    assert.deepEqual(parseReceiptTotal(bad), { status: "unreadable", totalWon: null });
    assert.deepEqual(parseReceiptTotal("판매합계 999\n" + bad), { status: "unreadable", totalWon: null });
  }
});
test("rejects unsafe integer values and unrelated labels", () => {
  assert.deepEqual(parseReceiptTotal("총액 9007199254740992"), { status: "unreadable", totalWon: null });
  assert.deepEqual(parseReceiptTotal("현금결제금액 5000\n총액할인 1000"), { status: "not_found", totalWon: null });
});
test("preserves an explicit zero and rejects non-string inputs", () => {
  assert.deepEqual(parseReceiptTotal("총액: 0원"), { status: "found", totalWon: 0 });
  assert.throws(() => parseReceiptTotal(null), TypeError);
});
