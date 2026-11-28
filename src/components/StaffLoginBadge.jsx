import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { UserRound } from 'lucide-react'
import { supabase } from '../lib/supabaseClient'
import { STAFF_ROLES, fetchStaffRole } from '../lib/staff'

// The login area of the website header. Shows "Admin Login" to visitors; when a staff member is
// signed in on this browser it shows who it is (e-mail and role) and opens the admin dashboard.
export default function StaffLoginBadge({ language, loginLabel, onNavigate }) {
  const [staff, setStaff] = useState(null) // { email, role }

  useEffect(() => {
    let active = true
    async function show(session) {
      const user = session?.user
      if (!user) { if (active) setStaff(null); return }
      let role = null
      try { role = await fetchStaffRole(user.id) } catch { role = null }
      if (active) setStaff({ email: user.email || '', role })
    }
    supabase.auth.getSession().then(({ data }) => show(data?.session))
    const { data } = supabase.auth.onAuthStateChange((_event, session) => { show(session) })
    return () => { active = false; data?.subscription?.unsubscribe() }
  }, [])

  if (!staff) return <Link className="admin-link" to="/admin/login" onClick={onNavigate}>{loginLabel}</Link>
  const role = STAFF_ROLES[staff.role]
  const roleText = role ? (language === 'bn' ? role.bn : role.en) : (language === 'bn' ? 'লগইন করা আছে' : 'Signed in')
  const title = `${staff.email}${role ? ` — ${role.en} / ${role.bn}` : ''}`
  return <Link className="admin-link staff-badge" to="/admin/dashboard" onClick={onNavigate} title={title} aria-label={`${title} — ${language === 'bn' ? 'অ্যাডমিন প্যানেল খুলুন' : 'open the admin dashboard'}`}>
    <UserRound size={15} strokeWidth={2.2} aria-hidden="true" />
    <span className="staff-badge-text"><b>{roleText}</b><small>{staff.email}</small></span>
  </Link>
}
