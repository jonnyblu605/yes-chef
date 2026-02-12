import React, { useState } from 'react';
import {
  Box,
  Paper,
  Typography,
  TextField,
  Button,
  Grid,
  Chip,
  Autocomplete,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
} from '@mui/material';
import {
  Send as SendIcon,
  AddCircleOutline as AddIcon,
} from '@mui/icons-material';
import mealApi from './mealApi';

const proteins = ['Chicken', 'Beef', 'Pork', 'Fish', 'Vegetarian'];
const timeOptions = [
  '15 minutes',
  '30 minutes',
  '45 minutes',
  '1 hour',
  '1.5 hours',
  '2+ hours',
];
const preferenceOptions = [
  'Low Carb',
  'High Protein',
  'Vegetarian',
  'Vegan',
  'Gluten Free',
  'Dairy Free',
  'Spicy',
  'Kid Friendly',
  'Meal Prep Friendly',
  'One Pot',
];

const FreestyleForm = ({ onSuggestions, onAddToFavorites }) => {
  const [protein, setProtein] = useState('');
  const [occasion, setOccasion] = useState('');
  const [timeConstraint, setTimeConstraint] = useState('');
  const [ingredients, setIngredients] = useState('');
  const [preferences, setPreferences] = useState([]);
  const [loading, setLoading] = useState(false);
  const [lastSuggestions, setLastSuggestions] = useState([]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const result = await mealApi.generateFreestyle({
        protein,
        occasion,
        timeConstraint,
        ingredients,
        preferences,
      });
      if (onSuggestions) {
        const items = result?.suggestions || [];
        onSuggestions(items);
        setLastSuggestions(items);
      }
    } catch (error) {
      console.error('Failed to generate freestyle suggestions:', error);
      if (onSuggestions) {
        onSuggestions([]);
      }
      setLastSuggestions([]);
    } finally {
      setLoading(false);
    }
  };

  const handleAddMeal = async (meal) => {
    if (!onAddToFavorites) return;
    try {
      await onAddToFavorites(meal);
    } catch (error) {
      console.error('Failed to add meal to favorites:', error);
    }
  };

  const isValid = protein && occasion && timeConstraint;

  return (
    <Paper sx={{ p: 3, height: 'fit-content', borderRadius: 3, boxShadow: '0 12px 26px rgba(76, 54, 40, 0.12)' }}>
      <Typography variant="h6" gutterBottom>
        Freestyle Meal Request
      </Typography>
      <Typography variant="body2" color="text.secondary" gutterBottom>
        Tell us what you're in the mood for and we'll suggest meals
      </Typography>

      <Box component="form" onSubmit={handleSubmit} sx={{ mt: 2 }}>
        <Grid container spacing={2}>
          <Grid item xs={12}>
            <Autocomplete
              freeSolo
              options={proteins}
              value={protein}
              onChange={(e, newValue) => setProtein(newValue || '')}
              onInputChange={(e, newValue) => setProtein(newValue || '')}
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Protein"
                  placeholder="Select or type protein"
                  required
                />
              )}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Occasion"
              placeholder="e.g., Date night, Family dinner, Quick lunch"
              value={occasion}
              onChange={(e) => setOccasion(e.target.value)}
              required
            />
          </Grid>

          <Grid item xs={12}>
            <FormControl fullWidth required>
              <InputLabel id="time-constraint-label">Time Constraint</InputLabel>
              <Select
                labelId="time-constraint-label"
                value={timeConstraint}
                label="Time Constraint"
                onChange={(e) => setTimeConstraint(e.target.value)}
              >
                <MenuItem value="">
                  <em>Select time...</em>
                </MenuItem>
                {timeOptions.map((t) => (
                  <MenuItem key={t} value={t}>
                    {t}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>

          <Grid item xs={12}>
            <Autocomplete
              multiple
              freeSolo
              options={preferenceOptions}
              value={preferences}
              onChange={(e, newValue) => setPreferences(newValue)}
              renderTags={(value, getTagProps) =>
                value.map((option, index) => (
                  <Chip
                    variant="outlined"
                    label={option}
                    size="small"
                    {...getTagProps({ index })}
                    key={option}
                  />
                ))
              }
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Preferences"
                  placeholder="Select or type preferences"
                />
              )}
            />
          </Grid>

          <Grid item xs={12}>
            <TextField
              fullWidth
              label="Requested Ingredients"
              placeholder="e.g., bell peppers, jasmine rice, spinach"
              value={ingredients}
              onChange={(e) => setIngredients(e.target.value)}
              helperText="Optional: ingredients you'd like to use up or include"
            />
          </Grid>

          <Grid item xs={12}>
            <Button
              type="submit"
              variant="contained"
              fullWidth
              startIcon={<SendIcon />}
              disabled={!isValid || loading}
            >
              {loading ? 'Generating...' : 'Get Suggestions'}
            </Button>
          </Grid>
        </Grid>
      </Box>

      {lastSuggestions.length > 0 && (
        <Box sx={{ mt: 2 }}>
          <Typography variant="caption" color="text.secondary">
            Add a suggestion to Favorites
          </Typography>
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1, mt: 1 }}>
            {lastSuggestions.map((meal, idx) => (
              <Box
                key={meal.id || `${meal.name}-${idx}`}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  gap: 1,
                  p: 1,
                  borderRadius: 1,
                  border: '1px solid',
                  borderColor: 'divider',
                }}
              >
                <Box sx={{ minWidth: 0 }}>
                  <Typography variant="body2" fontWeight={700} noWrap title={meal.name}>
                    {meal.name}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" noWrap>
                    {meal.protein || 'Protein'} · {meal.cuisine || 'Cuisine'}
                  </Typography>
                </Box>
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<AddIcon />}
                  onClick={() => handleAddMeal(meal)}
                >
                  Add
                </Button>
              </Box>
            ))}
          </Box>
        </Box>
      )}
    </Paper>
  );
};

export default FreestyleForm;
