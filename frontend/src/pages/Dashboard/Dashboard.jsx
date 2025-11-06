import React, { useContext, useState } from 'react';
import { Routes, Route, Link, useLocation, useNavigate } from 'react-router-dom';
import './Dashboard.css';
import CreateInvoice from './CreateInvoice.jsx';
import ClientList from './ClientList.jsx';
import ItemList from './ItemList.jsx';
import InvoiceList from './InvoiceList.jsx';
import Profile from './Profile.jsx';
import InvoicePreview from './InvoicePreview.jsx';
import BusinessOverview from './BusinessOverview.jsx';
import ConfirmationModal from './ConfirmationModal.jsx';
import { UserProfileContext } from '../../context/UserProfileContext';
import LogoutOutlinedIcon from '@mui/icons-material/LogoutOutlined';
import CategoryOutlinedIcon from '@mui/icons-material/CategoryOutlined';
import Person2OutlinedIcon from '@mui/icons-material/Person2Outlined';
import PeopleOutlineOutlinedIcon from '@mui/icons-material/PeopleOutlineOutlined';
import AddOutlinedIcon from '@mui/icons-material/AddOutlined';
import DescriptionOutlinedIcon from '@mui/icons-material/DescriptionOutlined';
import PaletteOutlinedIcon from '@mui/icons-material/PaletteOutlined';
import BusinessOutlinedIcon from '@mui/icons-material/BusinessOutlined';
import ThemeSelector from './ThemeSelector.jsx';
import SpaceDashboardIcon from '@mui/icons-material/SpaceDashboard';
import MenuIcon from '@mui/icons-material/Menu';
import { Drawer, List, ListItem, ListItemIcon, ListItemText, Divider, Box, Typography, Avatar, useMediaQuery, useTheme } from '@mui/material';
import HamburgerIcon from './HamburgerIcon.jsx';
const Dashboard = () => {
  const { userProfile } = useContext(UserProfileContext);
  const location = useLocation();
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleLogout = () => {
    // Clear user session or token here
    localStorage.removeItem('token');
    // Redirect to login page or home
    navigate('/login');
  };

  const handleLogoutClick = () => {
    setShowLogoutModal(true);
  };

  const confirmLogout = () => {
    handleLogout();
    setShowLogoutModal(false);
  };

  const cancelLogout = () => {
    setShowLogoutModal(false);
  };

  // const isCreateInvoicePage = location.pathname === '/dashboard/create-invoice';

  const toggleSidebar = () => {
    setSidebarOpen(!sidebarOpen);
  };

  const closeSidebar = () => {
    setSidebarOpen(false);
  };

  return (
    <div className={`dashboard ${sidebarOpen ? 'sidebar-open' : ''}`}>
      {/* Mobile menu button */}
      {isMobile && (
        <button
          onClick={toggleSidebar}
          style={{
            position: 'fixed',
            top: '20px',
            right: sidebarOpen ? '20px' : 'auto',
            left: sidebarOpen ?  'auto' : '20px',
            zIndex: 1301,
            background: '#2c3e50',
            color: 'white',
            border: 'none',
            padding: '2px 4px',
            borderRadius: '5px',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            transition: 'left 0.3s ease, right 0.3s ease'
          }}
        >
          <HamburgerIcon isOpen={sidebarOpen} />
        </button>
      )}

      {/* Sidebar overlay for mobile */}
      {sidebarOpen && (
        <div
          className="sidebar-overlay show"
          onClick={closeSidebar}
        ></div>
      )}

      <div className={`sidebar ${sidebarOpen ? 'open' : ''}`}>
        {userProfile && userProfile.logo ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
            <img key={userProfile.logo} src={userProfile.logo.startsWith('/uploads') ? `http://localhost:5000${userProfile.logo}` : userProfile.logo} alt="Business Logo" style={{ width: '80px', height: '80px', objectFit: 'cover', borderRadius: '50%' }} />
            <div style={{ lineHeight: '25px' }}>
              <div style={{ fontWeight: '600', fontSize: '23px', color: '#ffffffff' }}>{userProfile.businessName || 'Company Name'}</div>
              <div style={{ fontSize: '16px', color: '#ffffffff' }}>{userProfile.phone || 'Phone Number'}</div>
            </div>
          </div>
        ) : (
          <h3>Business</h3>
        )}
        <ul>

          <li><Link to="/dashboard/business-overview" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><SpaceDashboardIcon/>Dashboard</Link></li>

          <li><Link to="/dashboard/create-invoice" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><AddOutlinedIcon />Create New Invoice</Link></li>

          <li><Link to="/dashboard/theme-selector" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><PaletteOutlinedIcon />Invoice Setting</Link></li>

          <li><Link to="/dashboard/invoice-list" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><DescriptionOutlinedIcon /> Invoice List</Link></li>

          <li><Link to="/dashboard/client-list" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><PeopleOutlineOutlinedIcon />Client List</Link></li>

          <li><Link to="/dashboard/item-list" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><CategoryOutlinedIcon />Item List</Link></li>



          <li><Link to="/dashboard/main" onClick={isMobile ? closeSidebar : undefined} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}><Person2OutlinedIcon />Profile</Link></li>
          <li>
            <button
              onClick={handleLogoutClick}
              className="sidebar-logout-button"
              style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '10px 0px 10px 22px', fontSize: '16px', color: '#db631a', textAlign: 'left', fontWeight: '600', width: '100%', display: 'flex', alignItems: 'center', gap: '10px' }}
            >
              <LogoutOutlinedIcon />
              Logout
            </button>
          </li>
        </ul>
      </div>
      <div className="main-content full-width">
        <Routes>
          <Route index element={<BusinessOverview />} />
          <Route path="business-overview" element={<BusinessOverview />} />
          <Route path="create-invoice" element={<CreateInvoice />} />
          <Route path="theme-selector" element={<ThemeSelector />} />
          <Route path="main" element={<Profile />} />
          <Route path="client-list" element={<ClientList />} />
          <Route path="item-list" element={<ItemList />} />
          <Route path="invoice-list" element={<InvoiceList />} />
          <Route path="invoice-preview/:id" element={<InvoicePreview />} />
          <Route path="*" element={<Profile />} />
        </Routes>
      </div>
      {showLogoutModal && (
        <ConfirmationModal
          message="Are you sure you want to logout?"
          onConfirm={confirmLogout}
          onCancel={cancelLogout}
        />
      )}
    </div>
  );
};

export default Dashboard;
