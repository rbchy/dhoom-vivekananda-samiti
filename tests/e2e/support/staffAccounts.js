// The three staff roles the login tests cover. Passwords are for the fake Supabase only
// (see data.js ACCOUNTS) — never put a real password here.
export const STAFF = [
  { role: 'admin', email: 'admin@example.com', password: 'correct-horse', userId: 'user-main-admin', label: 'Main Admin / প্রধান অ্যাডমিন' },
  { role: 'accounts_admin', email: 'accounts@example.com', password: 'accounts-pass', userId: 'user-accounts-admin', label: 'Accounts Admin / হিসাব অ্যাডমিন' },
  { role: 'secretary', email: 'secretary@example.com', password: 'secretary-pass', userId: 'user-secretary', label: 'Secretary / সম্পাদক' }
]
