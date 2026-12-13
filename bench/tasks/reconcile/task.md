guild: data (hard)
Write `reconcile.py`: `python3 reconcile.py bank.csv ledger.csv out.json`. Match each bank line to at most one ledger entry and each
ledger entry to at most one bank line:
- amounts equal to the cent (bank amounts are signed, ledger has a `type` debit/credit with positive amounts: debit = negative);
- dates within 3 days; when several candidates fit, prefer the closest date, then the one whose ledger `ref` appears in the bank
  `description` (case-insensitive), then the lower ledger id;
- a bank line may also match TWO ledger entries of the same sign whose amounts sum to it, on the same date as each other and within
  3 days of the bank line (split payments), only if no single-entry match exists for it.
Output `{"matched": [[bank_id, [ledger_ids...]], ...], "unmatched_bank": [...], "unmatched_ledger": [...]}`, ids as strings, every list
sorted. Process bank lines in date order then id. Then run it on the samples. Standard library only.
