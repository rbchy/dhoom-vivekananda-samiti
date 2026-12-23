// The same bKash / Nagad / bank transaction ID or cheque number entered twice would count the
// same money twice. Before an entry with a reference is saved or verified, look for that
// reference in every accounts table and let the staff member decide.
import { supabase } from './supabaseClient'

const PLACES = [
  { table: 'donations', column: 'transaction_ref', label: 'Donation' },
  { table: 'subscription_payments', column: 'transaction_ref', label: 'Subscription payment' },
  { table: 'income_entries', column: 'reference', label: 'Other income' },
  { table: 'expense_entries', column: 'reference', label: 'Expense' }
]

// Entries that already use this reference, apart from the entry itself ({ table, id }).
// Rejected donations are left out: their money was never received.
export async function findTransactionRef(reference, { table = null, id = null } = {}) {
  const ref = String(reference || '').trim()
  if (!ref) return []
  const found = await Promise.all(PLACES.map(async place => {
    const { data, error } = await supabase.from(place.table).select('*').eq(place.column, ref)
    if (error || !data) return []
    return data
      .filter(row => !(place.table === table && row.id === id))
      .filter(row => !(place.table === 'donations' && row.status === 'rejected'))
      .map(row => ({ label: place.label, date: String(row.donated_on || row.paid_on || row.entry_date || row.expense_date || '').slice(0, 10), amount: row.amount, currency: row.currency }))
  }))
  return found.flat()
}

// true = go on saving / verifying. Asks only when the reference is already used.
export async function confirmUniqueRef(reference, self = {}) {
  const used = await findTransactionRef(reference, self)
  if (!used.length) return true
  const lines = used.slice(0, 5).map(u => `• ${u.label} ${u.date} — ${u.currency === 'USD' ? '$' : '৳'}${u.amount}`).join('\n')
  return window.confirm(`Transaction ID / reference "${String(reference).trim()}" is already used:\n${lines}\n\nThe same money may be counted twice. Save anyway?\nএই ট্রানজেকশন আইডি আগেই ব্যবহার হয়েছে। তবুও সংরক্ষণ করবেন?`)
}
