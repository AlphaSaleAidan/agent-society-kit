guild: data (hard)
Implement solve.py using Python 3 standard library. Read one JSON value from stdin and print one JSON value to stdout.
Input a chronological array of events for a single security. Return [openLots, realizedGains]. Keep lots distinct in buy order, as [remainingQuantity, remainingTotalBasisCents]. Format both numbers as reduced fraction strings with positive denominator, omitting /1.
["buy", positiveIntegerQuantity, totalCostCents] opens a lot. All monetary inputs are nonnegative integers or decimal digit strings of arbitrary precision.
["sell", positiveIntegerQuantity, totalProceedsCents] consumes oldest lots first, removing exhausted ones. Consume basis proportionally to the fraction of each lot sold and retain exact remaining basis. Sales never exceed holdings.
Append one integer gain per sale: total proceeds minus total exact consumed basis, rounded once to nearest cent with ties away from zero. Never carry rounded figures into subsequent sales.
["split", numerator, denominator] multiplies each open quantity by this positive rational without changing total basis. ["undo"] reverses the most recent still-applied non-undo event including its gains, even if it had no visible effect; undo with empty history does nothing.
