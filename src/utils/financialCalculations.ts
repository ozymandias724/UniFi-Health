// Inputs are normalized reported amounts, not raw IPEDS missing-value codes.
// Derived negative amounts (including -1, -2 and -3) remain valid.
function isFiniteAmount(value: number | null): value is number {
  return value !== null && Number.isFinite(value);
}

function finiteResult(value: number): number | null {
  return Number.isFinite(value) ? value : null;
}

export function getNetAssets(assets: number | null, liabilities: number | null): number | null {
  return isFiniteAmount(assets) && isFiniteAmount(liabilities)
    ? finiteResult(assets - liabilities)
    : null;
}

// Returns a percentage, not a fractional ratio.
export function getLiabilitiesAssetsRatio(liabilities: number | null, assets: number | null): number | null {
  return isFiniteAmount(liabilities) && liabilities >= 0 && isFiniteAmount(assets) && assets > 0
    ? finiteResult((liabilities / assets) * 100)
    : null;
}

export function getAmountPerFte(amount: number | null, fte: number | null): number | null {
  return isFiniteAmount(amount) && isFiniteAmount(fte) && fte > 0
    ? finiteResult(amount / fte)
    : null;
}

export function getRevenueBalance(revenue: number | null, expenses: number | null): number | null {
  return isFiniteAmount(revenue) && isFiniteAmount(expenses)
    ? finiteResult(revenue - expenses)
    : null;
}
