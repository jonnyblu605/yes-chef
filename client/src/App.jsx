import React, { useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  Tabs,
  Tab,
  Container,
  Chip,
  IconButton,
  Button,
} from '@mui/material';
import {
  Restaurant as RestaurantIcon,
  CheckCircle as OnlineIcon,
  Error as OfflineIcon,
} from '@mui/icons-material';
import Home from './Home';
import mealApi from './mealApi';

const TabPanel = ({ children, value, index }) => {
  return value === index ? (
    <Box sx={{ py: 3 }}>
      {children}
    </Box>
  ) : null;
};

const App = () => {
  const [currentTab, setCurrentTab] = useState(0);
  const [meals, setMeals] = useState([]);
  const [plans, setPlans] = useState([]);
  const [aiStatus, setAiStatus] = useState('checking');
  const [activePlan, setActivePlan] = useState(null);

  useEffect(() => {
    loadMeals();
    loadPlans();
    checkAIStatus();

    const interval = setInterval(checkAIStatus, 30000);
    return () => clearInterval(interval);
  }, []);

  const loadMeals = async () => {
    try {
      const data = await mealApi.getMeals();
      setMeals(data);
    } catch (error) {
      console.error('Failed to load meals:', error);
    }
  };

  const loadPlans = async () => {
    try {
      const data = await mealApi.getPlans();
      setPlans(data);
    } catch (error) {
      console.error('Failed to load plans:', error);
    }
  };

  const checkAIStatus = async () => {
    try {
      await mealApi.checkAIStatus();
      setAiStatus('online');
    } catch (error) {
      setAiStatus('offline');
    }
  };

  const handleTabChange = (event, newValue) => {
    setCurrentTab(newValue);
  };

  const handleSavePlan = async (plan) => {
    try {
      const saved = plan.id
        ? await mealApi.updatePlan(plan.id, plan)
        : await mealApi.savePlan(plan);
      setPlans((prev) => {
        const index = prev.findIndex((p) => p.id === saved.id);
        if (index === -1) return [...prev, saved];
        const next = [...prev];
        next[index] = saved;
        return next;
      });
      setActivePlan(saved);
      return saved;
    } catch (error) {
      console.error('Failed to save plan:', error);
      throw error;
    }
  };

  const handleDeletePlan = async (planId) => {
    try {
      await mealApi.deletePlan(planId);
      setPlans((prev) => prev.filter((plan) => plan.id !== planId));
      setActivePlan((prev) => (prev?.id === planId ? null : prev));
    } catch (error) {
      console.error('Failed to delete plan:', error);
    }
  };

  const handleSelectPlan = (plan) => {
    setActivePlan(plan);
    setCurrentTab(0);
  };

  return (
    <Box
      sx={{
        flexGrow: 1,
        minHeight: '100vh',
        position: 'relative',
        overflow: 'hidden',
        '&::before': {
          content: '""',
          position: 'absolute',
          top: -140,
          right: -180,
          width: 360,
          height: 360,
          background: 'radial-gradient(circle, rgba(197, 107, 68, 0.18) 0%, rgba(197, 107, 68, 0) 70%)',
          zIndex: 0,
        },
        '&::after': {
          content: '""',
          position: 'absolute',
          bottom: -200,
          left: -160,
          width: 420,
          height: 420,
          background: 'radial-gradient(circle, rgba(122, 139, 109, 0.18) 0%, rgba(122, 139, 109, 0) 70%)',
          zIndex: 0,
        },
        '& > *': {
          position: 'relative',
          zIndex: 1,
        },
      }}
    >
      <AppBar position="sticky" elevation={0}>
        <Toolbar>
          <RestaurantIcon sx={{ mr: 2, fontSize: 28 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            Yes Chef!
          </Typography>
          <Chip
            icon={aiStatus === 'online' ? <OnlineIcon /> : <OfflineIcon />}
            label={aiStatus === 'online' ? 'AI Online' : 'AI Offline'}
            color={aiStatus === 'online' ? 'success' : 'error'}
            variant="outlined"
            size="small"
            sx={{ bgcolor: 'rgba(255, 255, 255, 0.7)' }}
          />
        </Toolbar>
        <Tabs
          value={currentTab}
          onChange={handleTabChange}
          textColor="inherit"
          indicatorColor="secondary"
          sx={{ px: 2 }}
        >
          <Tab label="Home" />
          <Tab label="My Plans" />
        </Tabs>
      </AppBar>

      <Container maxWidth="xl" sx={{ py: 4 }}>
        <TabPanel value={currentTab} index={0}>
          <Home
            meals={meals}
            onSavePlan={handleSavePlan}
            activePlan={activePlan}
          />
        </TabPanel>
        
        <TabPanel value={currentTab} index={1}>
          <Typography variant="h4" gutterBottom>
            My Meal Plans
          </Typography>
          {plans.length === 0 ? (
            <Typography variant="body1" color="text.secondary">
              No saved plans yet. Create your first meal plan from the Home tab!
            </Typography>
          ) : (
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              {plans.map((plan) => (
                <Box key={plan.id} sx={{ p: 2.5, bgcolor: 'background.paper', borderRadius: 3, border: '1px solid', borderColor: 'divider' }}>
                  <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                    <Box>
                      <Typography variant="h6">{plan.name || `Plan from ${new Date(plan.createdAt).toLocaleDateString()}`}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {Object.values(plan.days || {}).filter(day => day.meals?.length > 0).length} days with meals
                      </Typography>
                    </Box>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      <Button variant="outlined" onClick={() => handleSelectPlan(plan)}>
                        Load
                      </Button>
                      <Button
                        variant="outlined"
                        color="error"
                        onClick={() => {
                          if (window.confirm('Delete this plan?')) {
                            handleDeletePlan(plan.id);
                          }
                        }}
                      >
                        Delete
                      </Button>
                    </Box>
                  </Box>
                </Box>
              ))}
            </Box>
          )}
        </TabPanel>
      </Container>
    </Box>
  );
};

export default App;
