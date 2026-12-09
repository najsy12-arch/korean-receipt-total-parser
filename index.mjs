const FINAL_LABEL = /^(결제[ \t]*금액|판매[ \t]*합계|총[ \t]*액)(?=$|[ \t:₩￦+0-9-])/u;
const AMOUNT = /^[ \t]*(?::[ \t]*)?(?:[₩￦][ \t]*)?(0|[1-9]\d*|[1-9]\d{0,2}(?:,\d{3})+)[ \t]*(?:원|KRW)?$/iu;

const noTotal = (status) => ({ status, totalWon: null });

/**
 * Extract an explicit non-negative KRW receipt total.
 * This operates on already-readable text, not images or PDFs.
 * Only supported labels at the start of a line can provide candidates.
 */
export function parseReceiptTotal(text) {
  if (typeof text !== "string") throw new TypeError("Receipt text must be a string.");
  const candidates = new Set();
  let invalid = false;
  for (const rawLine of text.split(/\r\n?|\n/u)) {
    const line = rawLine.normalize("NFKC").trim();
    const label = FINAL_LABEL.exec(line);
    if (!label) continue;
    const amountMatch = AMOUNT.exec(line.slice(label[0].length));
    if (!amountMatch) {
      invalid = true;
      continue;
    }
    const amount = Number(amountMatch[1].replaceAll(",", ""));
    if (!Number.isSafeInteger(amount)) {
      invalid = true;
      continue;
    }
    candidates.add(amount);
  }

  if (candidates.size > 1) return noTotal("conflict");
  if (invalid) return noTotal("unreadable");
  if (candidates.size === 0) return noTotal("not_found");
  return { status: "found", totalWon: candidates.values().next().value };
}
