import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Paper,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Button,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Snackbar,
  Alert,
} from '@mui/material';
import {
  Search as SearchIcon,
  ExpandMore as ExpandMoreIcon,
} from '@mui/icons-material';
import WeeklyPlanner from './WeeklyPlanner';
import FreestyleForm from './FreestyleForm';
import SuggestionPanel from './SuggestionPanel';
import MealCard from './MealCard';
import mealApi from './mealApi';

const plannerDays = [
  { id: 'w1-monday', label: 'Week 1 - Monday' },
  { id: 'w1-tuesday', label: 'Week 1 - Tuesday' },
  { id: 'w1-wednesday', label: 'Week 1 - Wednesday' },
  { id: 'w1-thursday', label: 'Week 1 - Thursday' },
  { id: 'w1-friday', label: 'Week 1 - Friday' },
  { id: 'w1-saturday', label: 'Week 1 - Saturday' },
  { id: 'w1-sunday', label: 'Week 1 - Sunday' },
  { id: 'w2-monday', label: 'Week 2 - Monday' },
  { id: 'w2-tuesday', label: 'Week 2 - Tuesday' },
  { id: 'w2-wednesday', label: 'Week 2 - Wednesday' },
  { id: 'w2-thursday', label: 'Week 2 - Thursday' },
  { id: 'w2-friday', label: 'Week 2 - Friday' },
  { id: 'w2-saturday', label: 'Week 2 - Saturday' },
  { id: 'w2-sunday', label: 'Week 2 - Sunday' },
];

const Home = ({ meals: initialMeals, onSavePlan, activePlan }) => {
  const [favorites, setFavorites] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [proteinFilter, setProteinFilter] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('');
  const [filteredMeals, setFilteredMeals] = useState([]);
  const [weeklyPlan, setWeeklyPlan] = useState({
    'w1-monday': { meals: [], notes: '' },
    'w1-tuesday': { meals: [], notes: '' },
    'w1-wednesday': { meals: [], notes: '' },
    'w1-thursday': { meals: [], notes: '' },
    'w1-friday': { meals: [], notes: '' },
    'w1-saturday': { meals: [], notes: '' },
    'w1-sunday': { meals: [], notes: '' },
    'w2-monday': { meals: [], notes: '' },
    'w2-tuesday': { meals: [], notes: '' },
    'w2-wednesday': { meals: [], notes: '' },
    'w2-thursday': { meals: [], notes: '' },
    'w2-friday': { meals: [], notes: '' },
    'w2-saturday': { meals: [], notes: '' },
    'w2-sunday': { meals: [], notes: '' },
  });
  const [suggestions, setSuggestions] = useState([]);
  const [suggestionLoading, setSuggestionLoading] = useState(false);
  const [planName, setPlanName] = useState('');
  const [favoritesOpen, setFavoritesOpen] = useState(false);
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });

  useEffect(() => {
    if (favorites.length === 0) return;
    // Seed suggestions with a few random favorites so the panel isn't empty.
    handleRefreshSuggestions();
  }, [favorites.length]);

  useEffect(() => {
    if (initialMeals) {
      setFavorites(initialMeals);
    }
  }, [initialMeals]);

  useEffect(() => {
    let filtered = [...favorites];
    
    if (searchQuery) {
      filtered = filtered.filter(meal =>
        meal.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        meal.cuisine?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        meal.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }
    
    if (proteinFilter) {
      filtered = filtered.filter(meal => (meal.protein || '').toLowerCase().includes(proteinFilter.toLowerCase()));
    }
    
    if (difficultyFilter) {
      filtered = filtered.filter(meal => meal.difficulty === difficultyFilter);
    }
    
    setFilteredMeals(filtered);
  }, [favorites, searchQuery, proteinFilter, difficultyFilter]);

  const handleAddMealToDay = (day, meal) => {
    setWeeklyPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        meals: [...prev[day].meals, meal],
      },
    }));
  };

  const handleRemoveMealFromDay = (day, mealIndex) => {
    setWeeklyPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        meals: prev[day].meals.filter((_, idx) => idx !== mealIndex),
      },
    }));
  };

  const handleUpdateDayNotes = (day, notes) => {
    setWeeklyPlan(prev => ({
      ...prev,
      [day]: {
        ...prev[day],
        notes,
      },
    }));
  };

  const handleSuggestions = (newSuggestions) => {
    setSuggestions(newSuggestions);
    setSuggestionLoading(false);
  };

  const handleRefreshSuggestions = async () => {
    setSuggestionLoading(true);
    try {
      const results = await Promise.all(
        Array.from({ length: 5 }).map(async () => {
          const res = await mealApi.getRandomMeal({});
          return res.meal;
        }),
      );
      setSuggestions(results.filter(Boolean));
    } catch (error) {
      console.error('Failed to refresh suggestions:', error);
    } finally {
      setSuggestionLoading(false);
    }
  };

  const handleAddSuggestionToPlan = (meal) => {
    setWeeklyPlan(prev => ({
      ...prev,
      'w1-monday': {
        ...prev['w1-monday'],
        meals: [...prev['w1-monday'].meals, meal],
      },
    }));
  };

  const handleAddFavoriteToPlan = (meal) => {
    const dayOrder = plannerDays.map((day) => day.id);
    const targetDay = dayOrder.find((dayId) => (weeklyPlan[dayId]?.meals || []).length === 0) || 'w1-monday';
    setWeeklyPlan((prev) => ({
      ...prev,
      [targetDay]: {
        ...prev[targetDay],
        meals: [...(prev[targetDay]?.meals || []), meal],
      },
    }));
  };

  const handleSaveNotesForDay = (dayId, text) => {
    setWeeklyPlan((prev) => ({
      ...prev,
      [dayId]: {
        ...prev[dayId],
        notes: prev[dayId].notes
          ? `${prev[dayId].notes}\n\n${text}`
          : text,
      },
    }));
  };

  const handleSaveWeeklyPlan = async () => {
    if (onSavePlan) {
      try {
        const saved = await onSavePlan({
          id: activePlan?.id,
          name: planName || activePlan?.name || `Weekly Plan ${new Date().toLocaleDateString()}`,
          days: weeklyPlan,
          createdAt: activePlan?.createdAt || new Date().toISOString(),
        });
        if (saved?.days) {
          setWeeklyPlan(saved.days);
        }
        if (saved?.name) {
          setPlanName(saved.name);
        }
        setToast({ open: true, message: 'Plan saved successfully', severity: 'success' });
      } catch (error) {
        console.error('Failed to save plan:', error);
        setToast({ open: true, message: 'Failed to save plan', severity: 'error' });
      }
    }
  };

  const handleAddToFavorites = async (meal) => {
    try {
      const created = await mealApi.addMeal({
        name: meal.name,
        protein: meal.protein,
        cuisine: meal.cuisine,
        difficulty: meal.difficulty,
        tags: meal.tags || [],
        sides: meal.sides || [],
        ingredients: meal.ingredients || [],
      });
      setFavorites((prev) => [...prev, created]);
      setToast({ open: true, message: `Added "${created.name}" to Favorites`, severity: 'success' });
      return created;
    } catch (error) {
      console.error('Failed to add meal to favorites:', error);
      const status = error?.response?.status;
      if (status === 409) {
        setToast({ open: true, message: 'Meal already exists in Favorites', severity: 'warning' });
      } else {
        setToast({ open: true, message: 'Failed to add meal to Favorites', severity: 'error' });
      }
      throw error;
    }
  };

  const proteins = [...new Set(favorites.map(m => m.protein).filter(Boolean))];
  const difficulties = [...new Set(favorites.map(m => m.difficulty).filter(Boolean))];

  useEffect(() => {
    if (!activePlan) return;
    if (activePlan.days) {
      setWeeklyPlan(activePlan.days);
    } else if (activePlan.meals) {
      setWeeklyPlan(activePlan.meals);
    }
    setPlanName(activePlan.name || '');
  }, [activePlan]);

  return (
    <Box>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', lg: 'minmax(760px, 1fr) 360px' },
          gap: 3,
          alignItems: 'start',
        }}
      >
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2.5 }}>
          {/* Planner (top) */}
          <Paper sx={{ p: 2.5, borderRadius: 3, boxShadow: '0 14px 30px rgba(76, 54, 40, 0.12)' }}>
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2, gap: 2, flexWrap: 'wrap' }}>
              <Box>
                <Typography variant="h5" sx={{ fontWeight: 800, lineHeight: 1.1 }}>
                  Planner
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Two-week view. Drag meals from Favorites into any day.
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', gap: 1 }}>
                <TextField
                  size="small"
                  placeholder="Plan name"
                  value={planName}
                  onChange={(e) => setPlanName(e.target.value)}
                />
                <Button variant="contained" onClick={handleSaveWeeklyPlan}>
                  Save Plan
                </Button>
              </Box>
            </Box>

            <WeeklyPlanner
              plan={weeklyPlan}
              onAddMeal={handleAddMealToDay}
              onRemoveMeal={handleRemoveMealFromDay}
              onUpdateNotes={handleUpdateDayNotes}
            />
          </Paper>

          {/* Freestyle + Suggestions (side by side) */}
          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(340px, 1fr))' },
              gap: 2,
              alignItems: 'stretch',
            }}
          >
            <FreestyleForm onSuggestions={handleSuggestions} onAddToFavorites={handleAddToFavorites} />

            <Box sx={{ height: 520 }}>
              <SuggestionPanel
                suggestions={suggestions}
                onAddToPlan={handleAddSuggestionToPlan}
                onRefresh={handleRefreshSuggestions}
                loading={suggestionLoading}
                onSaveNotes={handleSaveNotesForDay}
                days={plannerDays}
              />
            </Box>
          </Box>
        </Box>

        {/* Right - Favorites (collapsible) */}
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Accordion expanded={favoritesOpen} onChange={() => setFavoritesOpen((v) => !v)}>
            <AccordionSummary
              expandIcon={<ExpandMoreIcon />}
              sx={{ bgcolor: 'rgba(255, 247, 238, 0.75)', borderRadius: 3 }}
            >
              <Box sx={{ display: 'flex', flexDirection: 'column' }}>
                <Typography variant="subtitle1" sx={{ fontWeight: 800 }}>
                  Favorites
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  Search, then expand to browse
                </Typography>
              </Box>
            </AccordionSummary>
            <AccordionDetails sx={{ p: 2.5, pt: 2 }}>
              <TextField
                fullWidth
                size="small"
                placeholder="Search meals..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                sx={{ mb: 2 }}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon />
                    </InputAdornment>
                  ),
                }}
              />

              <Box sx={{ display: 'flex', gap: 1.5, mb: 2 }}>
                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>Protein</InputLabel>
                  <Select
                    value={proteinFilter}
                    onChange={(e) => setProteinFilter(e.target.value)}
                    label="Protein"
                  >
                    <MenuItem value="">All</MenuItem>
                    {proteins.map((p) => (
                      <MenuItem key={p} value={p}>
                        {p}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>

                <FormControl size="small" sx={{ flex: 1 }}>
                  <InputLabel>Difficulty</InputLabel>
                  <Select
                    value={difficultyFilter}
                    onChange={(e) => setDifficultyFilter(e.target.value)}
                    label="Difficulty"
                  >
                    <MenuItem value="">All</MenuItem>
                    {difficulties.map((d) => (
                      <MenuItem key={d} value={d}>
                        {d}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Box>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1.25,
                  maxHeight: 520,
                  overflow: 'auto',
                  pr: 0.5,
                  '&::-webkit-scrollbar': {
                    width: 8,
                  },
                  '&::-webkit-scrollbar-thumb': {
                    backgroundColor: 'rgba(120, 96, 77, 0.3)',
                    borderRadius: 999,
                  },
                  '& > .MuiCard-root': {
                    boxShadow: 'none',
                  },
                }}
              >
                {filteredMeals.length === 0 ? (
                  <Typography variant="body2" color="text.secondary" align="center">
                    No meals found
                  </Typography>
                ) : (
                  filteredMeals.map((meal) => (
                    <MealCard
                      key={meal.id}
                      meal={meal}
                      compact
                      draggable
                      onAddToPlan={handleAddFavoriteToPlan}
                      onSuggest={(result) => {
                        if (result?.meal && Array.isArray(result?.variations)) {
                          const base = result.meal;
                          const mapped = result.variations.map((v, idx) => ({
                            id: `${base.id}-var-${idx}`,
                            name: v.name || `Variation ${idx + 1}`,
                            protein: base.protein,
                            cuisine: base.cuisine,
                            difficulty: base.difficulty,
                            description: v.description || v.difference || '',
                            tags: base.tags || [],
                            sides: Array.isArray(v.sides) ? v.sides : base.sides || [],
                          }));
                          setSuggestions(mapped);
                          return;
                        }

                        const items = result?.variations || result;
                        setSuggestions(Array.isArray(items) ? items : []);
                      }}
                    />
                  ))
                )}
              </Box>
            </AccordionDetails>
          </Accordion>
        </Box>
      </Box>

      <Snackbar
        open={toast.open}
        autoHideDuration={2500}
        onClose={() => setToast((t) => ({ ...t, open: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert
          onClose={() => setToast((t) => ({ ...t, open: false }))}
          severity={toast.severity}
          variant="filled"
          sx={{ width: '100%' }}
        >
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
};

export default Home;
