import React, { useContext, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { UserProfileContext } from '../../context/UserProfileContext';
import { Card, CardContent, Typography, Grid, Box, Avatar, LinearProgress, Chip, Button } from '@mui/material';
import ReceiptIcon from '@mui/icons-material/Receipt';
import PeopleIcon from '@mui/icons-material/People';
import InventoryIcon from '@mui/icons-material/Inventory';
import AttachMoneyIcon from '@mui/icons-material/AttachMoney';
import CurrencyRupeeIcon from '@mui/icons-material/CurrencyRupee';
import TrendingUpIcon from '@mui/icons-material/TrendingUp';
import AddIcon from '@mui/icons-material/Add';
import BusinessIcon from '@mui/icons-material/Business';
import './BusinessOverview.css';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import PostAddRoundedIcon from '@mui/icons-material/PostAddRounded';


const BusinessOverview = () => {
  const { userProfile } = useContext(UserProfileContext);
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalInvoices: 0,
    totalClients: 0,
    totalItems: 0,
    totalRevenue: 0,
    pendingInvoices: 0,
    totalReceivedAmount: 0,
    totalBalanceAmount: 0,
  });
  const [recentActivities, setRecentActivities] = useState([
    {
      type: 'invoice',
      title: 'Invoice #INV-042 created',
      details: '2 hours ago • ₹2,450.00',
      timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
    },
    {
      type: 'client',
      title: 'New client added: TechCorp Inc.',
      details: '1 day ago',
      timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
    },
    {
      type: 'invoice',
      title: 'Payment received',
      details: '2 days ago • $1,200.00',
      timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    },
  ]);



  // Fetch real stats from API
  useEffect(() => {
    const fetchStats = async () => {
      const token = localStorage.getItem('token');
      if (!token) {
        console.error('Authentication failed. Please log in.');
        return;
      }

      try {
        // Fetch invoices
        const invoicesResponse = await fetch('http://localhost:5000/api/invoices', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const invoicesData = invoicesResponse.ok ? await invoicesResponse.json() : { invoices: [] };
        const invoices = invoicesData.invoices || [];
        console.log('Fetched invoices:', invoices);

        // Fetch clients
        const clientsResponse = await fetch('http://localhost:5000/api/auth/client', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const clientsData = clientsResponse.ok ? await clientsResponse.json() : { parties: [] };
        const clients = clientsData.parties || [];
        console.log('Fetched clients:', clients);

        // Fetch items
        const itemsResponse = await fetch('http://localhost:5000/api/items', {
          headers: { Authorization: `Bearer ${token}` },
        });
        const itemsData = itemsResponse.ok ? await itemsResponse.json() : { items: [] };
        const items = itemsData.items || itemsData;
        console.log('Fetched items:', items);

        // Calculate total revenue from invoices
        const totalRevenue = invoices.reduce((sum, invoice) => sum + (parseFloat(invoice.total_amount) || 0), 0);
        console.log('Calculated total revenue:', totalRevenue);

        // Calculate total received amount from invoices
        const totalReceivedAmount = invoices.reduce((sum, invoice) => sum + (parseFloat(invoice.amount_received) || 0), 0);
        console.log('Calculated total received amount:', totalReceivedAmount);

        // Calculate total balance amount from invoices
        const totalBalanceAmount = invoices.reduce((sum, invoice) => sum + (parseFloat(invoice.balance_amount) || 0), 0);
        console.log('Calculated total balance amount:', totalBalanceAmount);

        // Calculate pending invoices (assuming balance_amount > 0 means pending)
        const pendingInvoices = invoices.filter(invoice => (invoice.balance_amount || 0) > 0).length;
        console.log('Calculated pending invoices:', pendingInvoices);

        // Generate recent activities from invoices and clients
        const activities = [];
        const sortedInvoices = invoices.sort((a, b) => new Date(b.created_at || b.date) - new Date(a.created_at || a.date));
        const recentInvoices = sortedInvoices.slice(0, 3);
        recentInvoices.forEach(invoice => {
          activities.push({
            type: 'invoice',
            title: `Invoice #${invoice.invoice_number || invoice.id} created`,
            details: `${new Date(invoice.created_at || invoice.date).toLocaleDateString()} • ₹${parseFloat(invoice.total_amount).toLocaleString('en-IN')}`,
            timestamp: new Date(invoice.created_at || invoice.date),
          });
        });

        const sortedClients = clients.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
        const recentClients = sortedClients.slice(0, 2);
        recentClients.forEach(client => {
          activities.push({
            type: 'client',
            title: `New client added: ${client.party_name}`,
            details: new Date(client.created_at).toLocaleDateString(),
            timestamp: new Date(client.created_at),
          });
        });

        // Sort activities by timestamp and take top 4
        const sortedActivities = activities.sort((a, b) => b.timestamp - a.timestamp).slice(0, 4);
        // If no activities from API, use fallback
        if (sortedActivities.length === 0) {
          setRecentActivities([
            {
              type: 'invoice',
              title: 'Invoice #INV-042 created',
              details: '2 hours ago • ₹2,450.00',
              timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
            },
            {
              type: 'client',
              title: 'New client added: TechCorp Inc.',
              details: '1 day ago',
              timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
            },
            {
              type: 'invoice',
              title: 'Payment received',
              details: '2 days ago • $1,200.00',
              timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
            },
          ]);
        } else {
          setRecentActivities(sortedActivities);
        }

        setStats({
          totalInvoices: invoices.length,
          totalClients: clients.length,
          totalItems: items.length,
          totalRevenue,
          pendingInvoices,
          totalReceivedAmount,
          totalBalanceAmount,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
        // Fallback to simulated data
        setStats({
          totalInvoices: 42,
          totalClients: 15,
          totalItems: 78,
          totalRevenue: 12500,
          pendingInvoices: 8,
          totalReceivedAmount: 10000,
          totalBalanceAmount: 2500,
        });
        // Fallback activities
        setRecentActivities([
          {
            type: 'invoice',
            title: 'Invoice #INV-042 created',
            details: '2 hours ago • ₹2,450.00',
            timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000),
          },
          {
            type: 'client',
            title: 'New client added: TechCorp Inc.',
            details: '1 day ago',
            timestamp: new Date(Date.now() - 24 * 60 * 60 * 1000),
          },
          {
            type: 'invoice',
            title: 'Payment received',
            details: '2 days ago • $1,200.00',
            timestamp: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
          },
        ]);
      }
    };

    fetchStats();
  }, []);



  const statCards = [
    {
      title: 'Total Revenue',
      value: stats.totalRevenue.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      icon: <CurrencyRupeeIcon />,
      color: '#10b981',
      bgColor: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
      progress: 85
    },
    {
      title: 'Total Received',
      value: stats.totalReceivedAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      icon: <CurrencyRupeeIcon />,
      color: '#0ea5e9',
      bgColor: 'linear-gradient(135deg, #0ea5e9 0%, #0284c7 100%)',
      progress: 80
    },
    {
      title: 'Total Balance',
      value: stats.totalBalanceAmount.toLocaleString('en-IN', { style: 'currency', currency: 'INR' }),
      icon: <TrendingUpIcon />,
      color: '#dc2626',
      bgColor: 'linear-gradient(135deg, #dc2626 0%, #b91c1c 100%)',
      progress: 20
    },
    {
      title: 'Active Clients',
      value: stats.totalClients,
      icon: <PeopleIcon />,
      color: '#14b8a6',
      bgColor: 'linear-gradient(135deg, #14b8a6 0%, #0f766e 100%)',
      progress: 65
    },
    {
      title: 'Invoices Created',
      value: stats.totalInvoices,
      icon: <ReceiptIcon />,
      color: '#8b5cf6',
      bgColor: 'linear-gradient(135deg, #8b5cf6 0%, #7c3aed 100%)',
      progress: 90
    },
    {
      title: 'Items Managed',
      value: stats.totalItems,
      icon: <InventoryIcon />,
      color: '#f59e0b',
      bgColor: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
      progress: 75
    },
  ];

  const handleQuickAction = (action) => {
    if (action === 'Create Invoice') {
      navigate('/dashboard/create-invoice');
    } else if (action === 'View Clients') {
      navigate('/dashboard/client-list');
    } else if (action === 'View Items') {
      navigate('/dashboard/item-list');
    } else if (action === 'View Invoices') {
      navigate('/dashboard/invoice-list');
    }
  };
  const quickActions = [
    { label: 'Create Invoice', icon: <PostAddRoundedIcon />, color: '#10b981' },
    { label: 'View Invoices', icon: <TrendingUpIcon />, color: '#8b5cf6' },
    { label: 'View Clients', icon: <PeopleIcon />, color: '#3b82f6' },
    { label: 'View Items', icon: <InventoryIcon />, color: '#f59e0b' },
  ];
  return (
    <Box className="business-overview-light" sx={{ minHeight: '100vh', p: 3 }}>
      {/* Header Section */}
      <Box sx={{ mb: 4 }}>
        <Typography variant="h3" sx={{ color: '#1e293b', fontWeight: 'bold', mb: 1,  fontSize:'1.5rem' }}>
          Dashboard
        </Typography>
        <Typography variant="h6" sx={{ color: '#64748b', fontSize:'1.09rem' }}>
          Welcome back {/*<strong>{userProfile.businessName}</strong>*/} ! Here's business overview.
        </Typography>
      </Box>

      {/* Business Info Card */}
      {userProfile && (
        <Card className="clean-card" sx={{ mb: 4 }}>
          <CardContent sx={{ p: 3 }}>
            <Box display="flex" alignItems="center" justifyContent="space-between">
              <Box display="flex" alignItems="center">
                <Avatar
                  src={userProfile.logo ? (userProfile.logo.startsWith('/uploads') ? `http://localhost:5000${userProfile.logo}` : userProfile.logo) : undefined}
                  sx={{ width: 64, height: 64, mr: 3, border: '2px solid #3b82f6' }}
                >
                  <BusinessIcon sx={{ fontSize: 32 }} />
                </Avatar>
                <Box>
                  <Typography variant="h5" sx={{ color: '#1e293b', fontWeight: 'bold', mb: 1 }}>
                    {userProfile.businessName || 'Your Business'}
                  </Typography>
                  <Typography variant="body1" sx={{ color: '#64748b' }}>
                    {userProfile.phone || 'Phone: N/A'} | {userProfile.businessEmail || 'Email: N/A'}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </CardContent>
        </Card>
      )}

      {/* Stats Grid */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        {statCards.map((card, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={index}>
            <Card sx={{
              height: '100%',
              background: card.bgColor,
              color: 'white',
              borderRadius: 3,
              position: 'relative',
              overflow: 'hidden',
              '&::before': {
                content: '""',
                position: 'absolute',
                top: 0,
                right: 0,
                width: '100px',
                height: '100px',
                background: 'rgba(255, 255, 255, 0.1)',
                borderRadius: '50%',
                transform: 'translate(30px, -30px)',
              }
            }}>
              <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Avatar sx={{ bgcolor: 'rgba(255, 255, 255, 0.2)', width: 48, height: 48 }}>
                    {card.icon}
                  </Avatar>
                  <Typography variant="h3" sx={{ fontWeight: 'bold' , fontSize:'1.5rem' }}>
                    {card.value}
                  </Typography>
                </Box>
                <Typography variant="h6"sx={{ mb: 2, fontWeight: '600' }}>
                  {card.title}
                </Typography>
                <Box>
                  <LinearProgress
                    variant="determinate"
                    value={card.progress}
                    sx={{
                      height: 6,
                      borderRadius: 3,
                      backgroundColor: 'rgba(255, 255, 255, 0.2)',
                      '& .MuiLinearProgress-bar': {
                        backgroundColor: 'white',
                        borderRadius: 3,
                      }
                    }}
                  />
                  <Typography variant="caption" sx={{ color: 'rgba(255, 255, 255, 0.8)', mt: 1, display: 'block' }}>
                    {card.progress}% of target
                  </Typography>
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Bottom Section */}
      <Grid container spacing={3}>
        {/* Recent Activity */}
        <Grid size={{ xs: 12, md: 4 }}>
          <Card className="clean-card">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#1e293b', mb: 3, fontWeight: 'bold' }}>
                Recent Activity
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {recentActivities.length > 0 ? (
                  recentActivities.map((activity, index) => (
                    <Box
                      key={index}
                      className="activity-item-light"
                    >
                      <Typography variant="subtitle1" sx={{ color: '#1e293b', fontWeight: '600' }}>
                        {activity.title}
                      </Typography>
                      <Typography variant="body2" sx={{ color: '#64748b' }}>
                        {activity.details}
                      </Typography>
                    </Box>
                  ))
                ) : (
                  <Box className="activity-item-light">
                    <Typography variant="body2" sx={{ color: '#64748b' }}>
                      No recent activities
                    </Typography>
                  </Box>
                )}
              </Box>
            </CardContent>
          </Card>
        </Grid>

        {/* Quick Actions */}
        <Grid size={{ xs: 12, md: 3 }}>
          <Card className="clean-card">
            <CardContent sx={{ p: 3 }}>
              <Typography variant="h6" sx={{ color: '#1e293b', mb: 3, fontWeight: 'bold' }}>
                Quick Actions
              </Typography>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                {quickActions.map((action, index) => (
                  <Button
                    key={index}
                    variant="contained"
                    startIcon={action.icon}
                    onClick={() => handleQuickAction(action.label)}
                    sx={{
                      background: `linear-gradient(135deg, ${action.color} 0%, ${action.color}dd 100%)`,
                      color: 'white',
                      borderRadius: 2,
                      py: 1.5,
                      textTransform: 'none',
                      fontWeight: '600',
                      '&:hover': {
                        background: `linear-gradient(135deg, ${action.color}dd 0%, ${action.color} 100%)`,
                        transform: 'translateY(-2px)',
                        boxShadow: '0 8px 25px rgba(0, 0, 0, 0.3)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {action.label}
                  </Button>
                ))}
              </Box>
              <Box sx={{ mt: 3, p: 2, borderRadius: 2, background: 'rgba(16, 185, 129, 0.1)', border: '1px solid rgba(16, 185, 129, 0.3)' }}>
                <Typography variant="body2" sx={{ color: '#10b981', fontWeight: '600' }}>
                  Pending Invoices: {stats.pendingInvoices}
                </Typography>
                <Typography variant="caption" sx={{ color: '#64748b' }}>
                  Requires attention
                </Typography>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>


    </Box>
  );
};

export default BusinessOverview;
