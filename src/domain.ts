export type Kind = 'purchase' | 'refund' | 'repayment' | 'fee' | 'interest';
export type Transaction = { id: string; accountId: string; date: string; merchant: string; category: string; currency: string; amountMinor: number; kind: Kind };
export function netSpending(rows: Transaction[], currency: string): number {
  return rows.filter(r => r.currency === currency && r.kind !== 'repayment').reduce((sum,r) => sum + (r.kind === 'refund' ? -r.amountMinor : r.amountMinor),0);
}
export function money(amount: number,currency: string) {
  const format = new Intl.NumberFormat('en-DE',{style:'currency',currency});
  return format.format(amount / 10 ** (format.resolvedOptions().maximumFractionDigits ?? 2));
}
export function categoryTotals(rows: Transaction[], currency: string) {
  const categories = [...new Set(rows.filter(r=>r.currency===currency && r.kind!=='repayment').map(r=>r.category))];
  return categories.map(category=>({category,amount:netSpending(rows.filter(r=>r.category===category),currency)})).sort((a,b)=>b.amount-a.amount);
}
