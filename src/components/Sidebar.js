import React from 'react';
import { NavLink } from 'react-router-dom';
import { LuHouse, LuActivity, LuFolderOpen, LuPalette, LuUserRound, LuBookmark } from 'react-icons/lu';
import Logo from '../assets/dlogo.png';
import { useAuth } from '../context/AuthContext';
import { getCurrentDay } from '../utils/planDay';
import './Layout.css';

const MOBILE_TABS = [
  { to: '/dashboard', label: 'Home', icon: LuHouse },
  { to: '/growth-plan', label: 'Plan', icon: LuActivity },
  { to: '/niche-toolkit', label: 'Toolkit', icon: LuFolderOpen },
  { to: '/brand-studio', label: 'Studio', icon: LuPalette },
  { to: '/profile', label: 'Profile', icon: LuUserRound },
];

const Sidebar = () => {
  const { profile } = useAuth();

  const firstName = profile?.first_name || 'there';
  const nicheName = profile?.niches?.name || 'No niche';
  const currentDay = getCurrentDay(profile?.plan_start_date);
  const initial = firstName.charAt(0).toUpperCase();

  return (
    <>
    <aside className="sidebar">
      <div className="sidebar-header">
        <img src={Logo} alt="Stratos HQ" className="brand-logo" />
      </div>

      <div className="sidebar-menu">
        <p className="menu-label">DAILY</p>
        <NavLink to="/dashboard" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"></path><polyline points="9 22 9 12 15 12 15 22"></polyline></svg>
          Dashboard
        </NavLink>
        <NavLink to="/growth-plan" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"></polyline></svg>
          Growth Plan
        </NavLink>

        <p className="menu-label mt-6">RESOURCES</p>
        <NavLink to="/categories" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7"></rect><rect x="14" y="3" width="7" height="7"></rect><rect x="14" y="14" width="7" height="7"></rect><rect x="3" y="14" width="7" height="7"></rect></svg>
          Categories
        </NavLink>
        <NavLink to="/niche-toolkit" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
          Niche Toolkit
        </NavLink>
        <NavLink to="/Resources" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z"></path></svg>
          Resources
        </NavLink>
<NavLink to="/brand-studio" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"></polygon></svg>
          Brand Studio
          <span className="menu-soon menu-new">New</span>
        </NavLink>
        <NavLink to="/niche-toolkit?filter=saved" className="menu-item">
          <LuBookmark aria-hidden="true" />
          Saved tools
        </NavLink>

        <p className="menu-label mt-6">ACCOUNT</p>
        <NavLink to="/profile" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
          Profile
        </NavLink>
        <NavLink to="/settings" className={({ isActive }) => isActive ? "menu-item active" : "menu-item"}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"></circle><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z"></path></svg>
          Settings
        </NavLink>
      </div>

      <div className="sidebar-footer">
        <NavLink to="/profile" className="user-profile">
          <div className="avatar">{initial}</div>
          <div className="user-info">
            <h4>{firstName}</h4>
            <p>{nicheName} · Day {currentDay}</p>
          </div>
          <div className="profile-arrow">
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="9 18 15 12 9 6"></polyline></svg>
          </div>
        </NavLink>
        <NavLink to="/dashboard" className="back-home-link">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="19" y1="12" x2="5" y2="12"></line><polyline points="12 19 5 12 12 5"></polyline></svg>
          Back to home
        </NavLink>
      </div>
    </aside>

    {/* Phones: bottom tab bar (the sidebar menu is hidden on small screens) */}
    <nav className="mobile-tabbar" aria-label="App">
      {MOBILE_TABS.map(({ to, label, icon: Icon }) => (
        <NavLink key={to} to={to} className={({ isActive }) => `mobile-tab${isActive ? ' active' : ''}`}>
          <Icon aria-hidden="true" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
    </>
  );
};

export default Sidebar;