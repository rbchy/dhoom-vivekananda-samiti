
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { supabase } from "../lib/supabaseClient";

import EventsManagement from "./EventsManagement";
import TempleContent from "./TempleContent";
import GalleryManagement from "./GalleryManagement";
import AnnouncementsManagement from "./AnnouncementsManagement";
import EventCatalogManagement from "./EventCatalogManagement";
import DonationsManagement from "./DonationsManagement";
import SubscriptionsManagement from "./SubscriptionsManagement";
import WorshipScheduleManagement from "./WorshipScheduleManagement";
import FinanceManagement from "./FinanceManagement";
import TempleInfoManagement from "./TempleInfoManagement";
import MessagesManagement from "./MessagesManagement";
import HighlightsManagement from "./HighlightsManagement";
import SmritiStambhaManagement from './SmritiStambhaManagement';
import VisitsManagement from './VisitsManagement';
import BhavadharaManagement from './BhavadharaManagement';
import DonorHonoursManagement from './DonorHonoursManagement';
import OfficialsManagement from './OfficialsManagement';

import ApprovalsManagement from "./ApprovalsManagement";
import MyRequests from "./MyRequests";
import StaffManagement from "./StaffManagement";
import { STAFF_ROLES, REQUEST_SENT_EVENT, fetchStaffRole, setCurrentStaffRole } from "../lib/staff";
import "./AdminDashboard.css";
import BackToTopButton from "../components/BackToTopButton";

// Which dashboard sections each role sees.
const CONTENT_PANELS = ["temple", "events", "gallery", "announcements", "catalog", "worship", "info", "highlights", "smriti", "visits", "bhavadhara", "officials", "donorboard"];
const ACCOUNTS_PANELS = ["donations", "subscriptions", "finance"];
const PANELS_BY_ROLE = {
  admin: [...CONTENT_PANELS, ...ACCOUNTS_PANELS, "messages", "approvals", "staff"],
  accounts_admin: [...ACCOUNTS_PANELS, "approvals"],
  secretary: [...CONTENT_PANELS, ...ACCOUNTS_PANELS, "myrequests"],
};

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePanel, setActivePanel] = useState(null);
  // "← Back to Dashboard Menu" inside a section: close the section and show the dashboard menu again
  useEffect(() => {
    function backToMenu() {
      setActivePanel(null);
      requestAnimationFrame(() => document.getElementById("admin-menu")?.scrollIntoView({ behavior: "smooth", block: "start" }));
    }
    window.addEventListener("admin:back-to-menu", backToMenu);
    return () => window.removeEventListener("admin:back-to-menu", backToMenu);
  }, []);
  const [role, setRole] = useState(null);
  const [notice, setNotice] = useState("");

  // Secretary: show a short confirmation whenever a change is sent for approval
  useEffect(() => {
    let timer;
    const onSent = () => {
      setNotice("Sent for approval — it goes live after the admin approves. / অনুমোদনের জন্য পাঠানো হয়েছে।");
      clearTimeout(timer);
      timer = setTimeout(() => setNotice(""), 6000);
    };
    window.addEventListener(REQUEST_SENT_EVENT, onSent);
    return () => { window.removeEventListener(REQUEST_SENT_EVENT, onSent); clearTimeout(timer); };
  }, []);

  // Check authenticated admin
  useEffect(() => {
    let mounted = true;

    const checkAdmin = async () => {
      try {
        const {
          data: { user },
          error,
        } = await supabase.auth.getUser();

        if (error || !user) {
          if (mounted) {
            navigate("/admin/login", { replace: true });
          }
          return;
        }

        const staffRole = await fetchStaffRole(user.id);
        if (!staffRole) {
          await supabase.auth.signOut();
          if (mounted) navigate("/admin/login", { replace: true });
          return;
        }
        setCurrentStaffRole(staffRole);

        if (mounted) {
          setRole(staffRole);
          setAdmin(user);
        }
      } catch (error) {
        console.error("Authentication error:", error);

        if (mounted) {
          navigate("/admin/login", { replace: true });
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    };

    checkAdmin();

    return () => {
      mounted = false;
    };
  }, [navigate]);

  // Admin logout
  const handleLogout = async () => {
    try {
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      setCurrentStaffRole(null);
      navigate("/admin/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error.message);
      alert("Unable to logout. Please try again.");
    }
  };

  // Loading screen
  if (loading) {
    return (
      <div className="admin-loading">
        <div className="admin-loader"></div>
        <p>Loading Admin Dashboard...</p>
      </div>
    );
  }

  // Prevent dashboard from rendering without authentication
  if (!admin) {
    return null;
  }

  return (
    <div className="admin-dashboard">

      {/* Dashboard Header */}
      <header className="admin-dashboard-header">

        <div className="admin-header-left admin-header-brand">
          <img className="admin-header-emblem" src={`${import.meta.env.BASE_URL}emblem.svg`} alt="" />
          <div>
            <h1>Dhoom Vivekananda Samiti — Administration</h1>
            <p>Management Dashboard</p>
          </div>
        </div>

        <div className="admin-header-right">
          <div className="admin-user-info">
            <span className="admin-user-icon">👤</span>

            <div>
              <strong>{STAFF_ROLES[role]?.en} / {STAFF_ROLES[role]?.bn}</strong>
              <small>{admin.email}</small>
            </div>
          </div>

          <button type="button" className="admin-main-site-btn" onClick={() => navigate('/')}>
            ← Back to Main Site
          </button>

          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>

      </header>

      {/* Dashboard Welcome */}
      <section className="admin-welcome">
        <h2>Welcome to Temple Admin Panel</h2>
        <p>
          Manage temple information, events, gallery images,
          and announcements from one place.
        </p>
      </section>

      {role === "secretary" && <p className="role-banner" role="note">Secretary mode: every add, edit or delete is sent for approval — content to the Main Admin, accounts to the Accounts Admin. Track them in “My Requests”. / আপনার সব পরিবর্তন অনুমোদনের জন্য যাবে।</p>}
      {role === "admin" && <p className="role-banner" role="note">Accounts sections (Donations, Subscriptions, Income &amp; Expenditure) are view-only for the Main Admin; the Accounts Admin keeps them. / হিসাব শুধু দেখার জন্য।</p>}
      {notice && <p className="role-notice" role="status">{notice}</p>}

      <section className="admin-management-selector" id="admin-menu" aria-label="Management sections">
        {[['temple', '🏛️ Temple Content', 'Update temple information'], ['events', '📅 Events', 'Add, edit, publish, and delete events'], ['gallery', '🖼️ Gallery', 'Manage gallery images'], ['announcements', '📢 Announcements', 'Manage temple notices'], ['catalog', '📋 Yearly Event List', 'Names used in the Events drop-down'], ['donations', '💰 Donations', 'Office entry, verify online donations'], ['subscriptions', '🔁 Monthly Subscriptions', 'Subscribers and monthly payments'], ['worship', '🕉️ Worship Schedule', 'Daily / weekly worship and temple hours'], ['finance', '📊 Income & Expenditure', 'Ledger, expenses, reports'], ['info', '📇 Temple Info & Contacts', 'Banner message, address, Panjika, committee'], ['highlights', '🪔 Mission & Deities', 'About section cards'], ['smriti', '🕯️ Smriti Stambha / স্মৃতিস্তম্ভ', 'Founders of the Samiti'], ['visits', '🙏 Holy Visits / পুণ্য আগমন', 'Visits of senior monks and the memories of devotees'], ['bhavadhara', '🌏 Bhavadhara / ভাবধারা', 'Ramakrishna–Vivekananda organisations worldwide'], ['officials', '👥 Samiti Committee / সমিতির কমিটি', 'Officials and members with photo and term'], ['donorboard', '🏅 Honoured Donors / দাতা সম্মাননা', 'Honour board of major donors (with their consent)'], ['messages', '✉️ Messages', 'Messages from the website'], ['approvals', '✅ Approvals / অনুমোদন', 'Approve or reject requests from the secretary'], ['myrequests', '📨 My Requests / আমার অনুরোধ', 'Changes you sent for approval'], ['staff', '👥 Staff & Roles / কর্মী ও ভূমিকা', 'Who can use this panel, and how']].filter(([key]) => (PANELS_BY_ROLE[role] || []).includes(key)).map(([key, label, description]) => <button type="button" className={activePanel === key ? 'management-selector-btn active' : 'management-selector-btn'} onClick={() => setActivePanel(activePanel === key ? null : key)} key={key} aria-expanded={activePanel === key}><strong>{label}</strong><span>{description}</span></button>)}
      </section>

      {activePanel === 'temple' && <section className="admin-dashboard-section" id="temple-content"><div className="admin-section-heading"><h2>🏛️ Temple Content Management</h2><p>Update temple information in English and Bengali.</p></div><TempleContent /></section>}
      {activePanel === 'events' && <section className="admin-dashboard-section" id="events-management"><div className="admin-section-heading"><h2>📅 Events Management</h2><p>Create, update, publish, and delete temple events.</p></div><EventsManagement /></section>}
      {activePanel === 'gallery' && <section className="admin-dashboard-section" id="gallery-management"><div className="admin-section-heading"><h2>🖼️ Gallery Management</h2><p>Add, edit, publish, and delete gallery images.</p></div><GalleryManagement /></section>}
      {activePanel === 'announcements' && <section className="admin-dashboard-section" id="announcements-management"><div className="admin-section-heading"><h2>📢 Announcements Management</h2><p>Create and publish important temple notices.</p></div><AnnouncementsManagement /></section>}

      {activePanel === 'catalog' && <section className="admin-dashboard-section" id="event-catalog-management"><div className="admin-section-heading"><h2>📋 Yearly Event List / বার্ষিক অনুষ্ঠান-তালিকা</h2><p>Add, edit or hide the event names that appear in the Events form.</p></div><EventCatalogManagement /></section>}
      {activePanel === 'donations' && <section className="admin-dashboard-section" id="donations-management"><div className="admin-section-heading"><h2>💰 Donations / দান</h2><p>Record donations received at the office and verify online donations.</p></div><DonationsManagement /></section>}
      {activePanel === 'subscriptions' && <section className="admin-dashboard-section" id="subscriptions-management"><div className="admin-section-heading"><h2>🔁 Monthly Subscriptions / মাসিক চাঁদা</h2><p>Approve subscribers and record each month's payment.</p></div><SubscriptionsManagement /></section>}

      {activePanel === 'worship' && <section className="admin-dashboard-section" id="worship-management"><div className="admin-section-heading"><h2>🕉️ Worship Schedule / পূজার সময়সূচি</h2><p>Daily and weekly worship times shown on the website.</p></div><WorshipScheduleManagement /></section>}
      {activePanel === 'finance' && <section className="admin-dashboard-section" id="finance-management"><div className="admin-section-heading"><h2>📊 Income & Expenditure / আয়-ব্যয়</h2><p>Every taka and dollar in one ledger: donations, subscriptions, other income and expenses.</p></div><FinanceManagement /></section>}
      {activePanel === 'info' && <section className="admin-dashboard-section" id="info-management"><div className="admin-section-heading"><h2>📇 Temple Info & Contacts / মন্দিরের তথ্য</h2><p>Address, phone, email, Panjika link and committee contacts.</p></div><TempleInfoManagement /></section>}
      {activePanel === 'highlights' && <section className="admin-dashboard-section" id="highlights-management"><div className="admin-section-heading"><h2>🪔 Mission & Deities / লক্ষ্য ও দেবদেবী</h2><p>Cards shown in the About part of the website.</p></div><HighlightsManagement /></section>}
      {activePanel === 'smriti' && <section className="admin-dashboard-section" id="smriti-management"><div className="admin-section-heading"><h2>🕯️ Smriti Stambha / স্মৃতিস্তম্ভ</h2><p>Add the founders of the Samiti — the people who gave their time and dedication to build it. / সমিতির প্রতিষ্ঠাতাদের নাম যোগ করুন।</p></div><SmritiStambhaManagement /></section>}
      {activePanel === 'visits' && <section className="admin-dashboard-section" id="visits-management"><div className="admin-section-heading"><h2>🙏 Holy Visits / পুণ্য আগমন</h2><p>Visits of senior monks of the Ramakrishna Order, and the memories disciples and devotees send from the website.</p></div><VisitsManagement /></section>}
      {activePanel === 'bhavadhara' && <section className="admin-dashboard-section" id="bhavadhara-management"><div className="admin-section-heading"><h2>🌏 Bhavadhara Directory / বিশ্বজুড়ে ভাবধারা</h2><p>Organisations sent from the website wait here for approval; you can also add them directly.</p></div><BhavadharaManagement /></section>}
      {activePanel === 'officials' && <section className="admin-dashboard-section" id="officials-management"><div className="admin-section-heading"><h2>👥 Samiti Committee / সমিতির কমিটি</h2><p>Officials and executive members shown on the website's committee page.</p></div><OfficialsManagement /></section>}
      {activePanel === 'donorboard' && <section className="admin-dashboard-section" id="donor-honours-management"><div className="admin-section-heading"><h2>🏅 Honoured Donors / দাতা সম্মাননা</h2><p>The honour board of major donors, shown only with the donor's consent.</p></div><DonorHonoursManagement /></section>}
      {activePanel === 'messages' && <section className="admin-dashboard-section" id="messages-management"><div className="admin-section-heading"><h2>✉️ Messages / বার্তা</h2><p>Messages sent from the website contact form.</p></div><MessagesManagement /></section>}

      {activePanel === 'approvals' && role !== 'secretary' && <section className="admin-dashboard-section" id="approvals-management"><div className="admin-section-heading"><h2>✅ Approvals / অনুমোদন</h2><p>{role === 'accounts_admin' ? 'Accounts changes requested by the secretary.' : 'Website content changes requested by the secretary.'} Check the details, then approve or reject.</p></div><ApprovalsManagement /></section>}
      {activePanel === 'myrequests' && role === 'secretary' && <section className="admin-dashboard-section" id="my-requests"><div className="admin-section-heading"><h2>📨 My Requests / আমার অনুরোধ</h2><p>Every change you sent, and whether it was approved.</p></div><MyRequests /></section>}
      {activePanel === 'staff' && role === 'admin' && <section className="admin-dashboard-section" id="staff-management"><div className="admin-section-heading"><h2>👥 Staff &amp; Roles / কর্মী ও ভূমিকা</h2><p>Main Admin, Accounts Admin or Secretary.</p></div><StaffManagement /></section>}

      {/* Back to the dashboard menu (keeps the open form and its unsaved text) */}
      <BackToTopButton label="Dashboard menu" targetId="admin-menu" showAfter={400} />

      {/* Dashboard Footer */}
      <footer className="admin-dashboard-footer">
        <p>
          © {new Date().getFullYear()} RbcTcsWorld · All rights reserved.
          All Rights Reserved.
        </p>
      </footer>

    </div>
  );
};

export default AdminDashboard;
