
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
import DisciplesBlogManagement from './DisciplesBlogManagement';
import SiteFeedbackManagement from './SiteFeedbackManagement';
import SiteVisitsManagement from './SiteVisitsManagement';

import ApprovalsManagement from "./ApprovalsManagement";
import MyRequests from "./MyRequests";
import StaffManagement from "./StaffManagement";
import { STAFF_ROLES, REQUEST_SENT_EVENT, fetchStaffRole, setCurrentStaffRole } from "../lib/staff";
import "./AdminDashboard.css";
import BackToTopButton from "../components/BackToTopButton";
import FormWorkspace from "../components/FormWorkspace";
import { PANEL_HELP } from "./adminHelp";

// Which dashboard sections each role sees.
const CONTENT_PANELS = ["temple", "events", "gallery", "announcements", "catalog", "worship", "info", "highlights", "smriti", "visits", "bhavadhara", "officials", "donorboard"];
const ACCOUNTS_PANELS = ["donations", "subscriptions", "finance"];
const PANELS_BY_ROLE = {
  admin: [...CONTENT_PANELS, ...ACCOUNTS_PANELS, "messages", "disciples", "feedback", "sitevisits", "approvals", "staff"],
  accounts_admin: [...ACCOUNTS_PANELS, "approvals"],
  secretary: [...CONTENT_PANELS, ...ACCOUNTS_PANELS, "sitevisits", "myrequests"],
};

// Each section: icon, title, short description and the component that holds its form.
const PANELS = {
  temple: { icon: "🏛️", title: "Temple Content Management / মন্দিরের বিষয়বস্তু", desc: "Update temple information in English and Bengali.", Component: TempleContent, id: "temple-content" },
  events: { icon: "📅", title: "Events Management / অনুষ্ঠান", desc: "Create, update, publish, and delete temple events.", Component: EventsManagement, id: "events-management" },
  gallery: { icon: "🖼️", title: "Gallery Management / ছবির গ্যালারি", desc: "Add, edit, publish, and delete gallery images.", Component: GalleryManagement, id: "gallery-management" },
  announcements: { icon: "📢", title: "Announcements Management / ঘোষণা", desc: "Create and publish important temple notices.", Component: AnnouncementsManagement, id: "announcements-management" },
  catalog: { icon: "📋", title: "Yearly Event List / বার্ষিক অনুষ্ঠান-তালিকা", desc: "Add, edit or hide the event names that appear in the Events form.", Component: EventCatalogManagement, id: "event-catalog-management" },
  donations: { icon: "💰", title: "Donations / দান", desc: "Record donations received at the office and verify online donations.", Component: DonationsManagement, id: "donations-management" },
  subscriptions: { icon: "🔁", title: "Monthly Subscriptions / মাসিক চাঁদা", desc: "Approve subscribers and record each month's payment.", Component: SubscriptionsManagement, id: "subscriptions-management" },
  worship: { icon: "🕉️", title: "Worship Schedule / পূজার সময়সূচি", desc: "Daily and weekly worship times shown on the website.", Component: WorshipScheduleManagement, id: "worship-management" },
  finance: { icon: "📊", title: "Income & Expenditure / আয়-ব্যয়", desc: "Every taka and dollar in one ledger: donations, subscriptions, other income and expenses.", Component: FinanceManagement, id: "finance-management" },
  info: { icon: "📇", title: "Temple Info & Contacts / মন্দিরের তথ্য", desc: "Address, phone, email, Panjika link and committee contacts.", Component: TempleInfoManagement, id: "info-management" },
  highlights: { icon: "🪔", title: "Mission & Deities / লক্ষ্য ও দেবদেবী", desc: "Cards shown in the About part of the website.", Component: HighlightsManagement, id: "highlights-management" },
  smriti: { icon: "🕯️", title: "Smriti Stambha / স্মৃতিস্তম্ভ", desc: "Add the founders of the Samiti — the people who gave their time and dedication to build it. / সমিতির প্রতিষ্ঠাতাদের নাম যোগ করুন।", Component: SmritiStambhaManagement, id: "smriti-management" },
  visits: { icon: "🙏", title: "Holy Visits / পুণ্য আগমন", desc: "Visits of senior monks of the Ramakrishna Order, and the memories disciples and devotees send from the website.", Component: VisitsManagement, id: "visits-management" },
  bhavadhara: { icon: "🌏", title: "Bhavadhara Directory / বিশ্বজুড়ে ভাবধারা", desc: "Organisations sent from the website wait here for approval; you can also add them directly.", Component: BhavadharaManagement, id: "bhavadhara-management" },
  officials: { icon: "👥", title: "Samiti Committee / সমিতির কমিটি", desc: "Officials and executive members shown on the website's committee page.", Component: OfficialsManagement, id: "officials-management" },
  donorboard: { icon: "🏅", title: "Honoured Donors / দাতা সম্মাননা", desc: "The honour board of major donors, shown only with the donor's consent.", Component: DonorHonoursManagement, id: "donor-honours-management" },
  disciples: { icon: "🙏", title: "Disciples & Blog / শিষ্য নিবন্ধন ও ব্লগ", desc: "Registrations from the Disciple / Member Registration page, and devotees' comments and advice for the blog.", Component: DisciplesBlogManagement, id: "disciples-blog-management" },
  feedback: { icon: "💬", title: "Website feedback / ওয়েবসাইট নিয়ে মতামত", desc: "Stars and comments (typed or spoken) from the Feedback tab on every page, with the page and the kind of device. Private.", Component: SiteFeedbackManagement, id: "site-feedback-management" },
  sitevisits: { icon: "👁️", title: "Visitors / দর্শক", desc: "How many people open the website each day, and which pages they read.", Component: SiteVisitsManagement, id: "site-visits-management" },
  messages: { icon: "✉️", title: "Messages / বার্তা", desc: "Messages sent from the website contact form.", Component: MessagesManagement, id: "messages-management" },
  approvals: { icon: "✅", title: "Approvals / অনুমোদন", desc: role => `${role === "accounts_admin" ? "Accounts changes requested by the secretary." : "Website content changes requested by the secretary."} Check the details, then approve or reject.`, Component: ApprovalsManagement, id: "approvals-management", allow: role => role !== "secretary" },
  myrequests: { icon: "📨", title: "My Requests / আমার অনুরোধ", desc: "Every change you sent, and whether it was approved.", Component: MyRequests, id: "my-requests", allow: role => role === "secretary" },
  staff: { icon: "👥", title: "Staff & Roles / কর্মী ও ভূমিকা", desc: "Main Admin, Accounts Admin or Secretary.", Component: StaffManagement, id: "staff-management", allow: role => role === "admin" },
};

// Dashboard menu: one table, one row per group of sections.
const MENU_ITEMS = {
  temple: ["🏛️", "Temple Content", "মন্দিরের বিষয়বস্তু", "Update temple information"],
  events: ["📅", "Events", "অনুষ্ঠান", "Add, edit, publish and delete events"],
  catalog: ["📋", "Yearly Event List", "বার্ষিক তালিকা", "Names used in the Events drop-down"],
  gallery: ["🖼️", "Gallery", "গ্যালারি", "Manage gallery images"],
  announcements: ["📢", "Announcements", "ঘোষণা", "Manage temple notices"],
  worship: ["🕉️", "Worship Schedule", "পূজার সময়সূচি", "Daily / weekly worship and temple hours"],
  info: ["📇", "Temple Info & Contacts", "মন্দিরের তথ্য", "Banner message, address, Panjika, committee"],
  highlights: ["🪔", "Mission & Deities", "লক্ষ্য ও দেবদেবী", "About section cards"],
  smriti: ["🕯️", "Smriti Stambha", "স্মৃতিস্তম্ভ", "Founders of the Samiti"],
  visits: ["🙏", "Holy Visits", "পুণ্য আগমন", "Visits of senior monks, devotees' memories"],
  bhavadhara: ["🌏", "Bhavadhara", "ভাবধারা", "Ramakrishna–Vivekananda organisations worldwide"],
  officials: ["👥", "Samiti Committee", "সমিতির কমিটি", "Officials and members with photo and term"],
  donorboard: ["🏅", "Honoured Donors", "দাতা সম্মাননা", "Honour board of major donors (with consent)"],
  donations: ["💰", "Donations", "দান", "Office entry, verify online donations"],
  subscriptions: ["🔁", "Monthly Subscriptions", "মাসিক চাঁদা", "Subscribers and monthly payments"],
  finance: ["📊", "Income & Expenditure", "আয়-ব্যয়", "Ledger, expenses, reports"],
  messages: ["✉️", "Messages", "বার্তা", "Messages from the website"],
  disciples: ["📿", "Disciples & Blog", "শিষ্য ও ব্লগ", "Registrations, devotees' comments and advice"],
  feedback: ["💬", "Website feedback", "ওয়েবসাইট মতামত", "Stars and comments about the website"],
  sitevisits: ["👁️", "Visitors", "দর্শক", "How many people visit the website"],
  approvals: ["✅", "Approvals", "অনুমোদন", "Approve or reject the secretary's requests"],
  myrequests: ["📨", "My Requests", "আমার অনুরোধ", "Changes you sent for approval"],
  staff: ["🧑‍💼", "Staff & Roles", "কর্মী ও ভূমিকা", "Who can use this panel, and how"],
};
const MENU_GROUPS = [
  { key: "site", label: "Website", bn: "ওয়েবসাইট", items: ["temple", "events", "catalog", "gallery", "announcements", "worship", "info", "highlights"] },
  { key: "heritage", label: "Samiti & Heritage", bn: "সমিতি ও ঐতিহ্য", items: ["smriti", "visits", "bhavadhara", "officials", "donorboard"] },
  { key: "accounts", label: "Accounts", bn: "হিসাব", items: ["donations", "subscriptions", "finance"] },
  { key: "admin", label: "Administration", bn: "প্রশাসন", items: ["messages", "disciples", "feedback", "sitevisits", "approvals", "myrequests", "staff"] },
];

const AdminDashboard = () => {
  const navigate = useNavigate();

  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activePanel, setActivePanel] = useState(null);
  // "← Back to Dashboard Menu" inside a section: close the section and show the dashboard menu again
  useEffect(() => {
    function backToMenu() {
      setActivePanel(null);
      window.scrollTo({ top: 0 });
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

  const panel = activePanel && PANELS[activePanel];
  const openPanel = panel && (!panel.allow || panel.allow(role)) && (PANELS_BY_ROLE[role] || []).includes(activePanel)
    ? { key: activePanel, ...panel, help: PANEL_HELP[activePanel] || [] }
    : null;
  const closePanel = () => window.dispatchEvent(new Event("admin:back-to-menu"));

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
    <div className={openPanel ? "admin-dashboard has-workspace" : "admin-dashboard"} style={{ "--fw-bg": `url("${import.meta.env.BASE_URL}images/ramakrishna-mandir-watercolor.webp")` }}>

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

      {role === "secretary" && <p className="role-banner" role="note">Secretary mode: every add, edit or delete is sent for approval — content to the Main Admin, accounts to the Accounts Admin. Track them in “My Requests”. / আপনার সব পরিবর্তন অনুমোদনের জন্য যাবে।</p>}
      {role === "admin" && <p className="role-banner" role="note">Accounts sections (Donations, Subscriptions, Income &amp; Expenditure) are view-only for the Main Admin; the Accounts Admin keeps them. / হিসাব শুধু দেখার জন্য।</p>}
      {notice && <p className="role-notice" role="status">{notice}</p>}

      {!openPanel && <section className="admin-menu" id="admin-menu" aria-label="Management sections">
        <p className="admin-menu-hint">Choose a section to open it / কাজের অংশটি বেছে নিন</p>
        <table className="admin-menu-table">
          <tbody>
            {MENU_GROUPS.map(group => ({ ...group, items: group.items.filter(key => (PANELS_BY_ROLE[role] || []).includes(key)) })).filter(group => group.items.length).map(group => (
              <tr key={group.key} className={`menu-group-${group.key}`}>
                <th scope="row"><span>{group.label}</span><small>{group.bn}</small></th>
                <td>
                  <div className="admin-menu-grid">
                    {group.items.map(key => {
                      const [icon, label, bn, description] = MENU_ITEMS[key];
                      return <button type="button" key={key} className={activePanel === key ? "menu-tile active" : "menu-tile"} onClick={() => setActivePanel(activePanel === key ? null : key)} aria-expanded={activePanel === key} title={description}>
                        <span className="menu-tile-icon" aria-hidden="true">{icon}</span>
                        <span className="menu-tile-text"><strong>{label}</strong><small>{bn}</small></span>
                      </button>;
                    })}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>}

      {openPanel && <FormWorkspace key={openPanel.key} id={openPanel.id} icon={openPanel.icon} title={openPanel.title} subtitle={typeof openPanel.desc === 'function' ? openPanel.desc(role) : openPanel.desc} help={openPanel.help} onExit={closePanel}>
        <openPanel.Component />
      </FormWorkspace>}

      {/* Back to the dashboard menu (keeps the open form and its unsaved text) */}
      <BackToTopButton label={openPanel ? "Top / উপরে" : "Dashboard menu"} targetId={openPanel ? openPanel.id : "admin-menu"} showAfter={400} />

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
