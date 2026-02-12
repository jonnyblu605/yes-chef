import React, { useState, useEffect } from 'react';
import {
  Box,
  Paper,
  Typography,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemButton,
  IconButton,
  Divider,
  CircularProgress,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  TextField,
} from '@mui/material';
import {
  Refresh as RefreshIcon,
  Add as AddIcon,
  Close as CloseIcon,
} from '@mui/icons-material';
import MealCard from './MealCard';
import mealApi from './mealApi';

const SuggestionPanel = ({ suggestions, onAddToPlan, onRefresh, loading, onSaveNotes, days = [] }) => {
  const [selectedMeal, setSelectedMeal] = useState(null);
  const [researchMap, setResearchMap] = useState({});
  const [researchLoading, setResearchLoading] = useState({});
  const [notesDialog, setNotesDialog] = useState({ open: false, dayId: 'w1-monday', text: '' });

  useEffect(() => {
    setSelectedMeal(null);
    setResearchMap({});
  }, [suggestions]);

  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh();
    }
  };

  const handleAddToPlan = (meal) => {
    if (onAddToPlan) {
      onAddToPlan(meal);
    }
  };

  const buildNotesText = (meal, research) => {
    const lines = [];
    if (meal?.name) lines.push(`Meal: ${meal.name}`);
    if (research?.time) lines.push(`Time: ${research.time}`);
    if (Array.isArray(research?.ingredients) && research.ingredients.length > 0) {
      lines.push('Ingredients:');
      lines.push(research.ingredients.map((i) => `- ${i}`).join('\n'));
    }
    if (Array.isArray(research?.steps) && research.steps.length > 0) {
      lines.push('Steps:');
      lines.push(research.steps.map((s, idx) => `${idx + 1}. ${s}`).join('\n'));
    }
    return lines.join('\n');
  };

  const handleOpenNotes = (meal) => {
    const key = meal.id || meal.name;
    const research = researchMap[key];
    const text = buildNotesText(meal, research);
    setNotesDialog({ open: true, dayId: notesDialog.dayId || 'w1-monday', text });
  };

  const handleSaveNotes = () => {
    if (!onSaveNotes) return;
    onSaveNotes(notesDialog.dayId, notesDialog.text);
    setNotesDialog({ open: false, dayId: notesDialog.dayId, text: '' });
  };

  const handleResearch = async (meal) => {
    if (!meal) return;
    const key = meal.id || meal.name;
    setResearchLoading((prev) => ({ ...prev, [key]: true }));
    try {
      const result = meal?.id
        ? await mealApi.getMealResearch(meal.id)
        : await mealApi.getFreestyleResearch({
            name: meal.name,
            protein: meal.protein,
            cuisine: meal.cuisine,
          });
      setResearchMap((prev) => ({
        ...prev,
        [meal.id || meal.name]: result.research || { ingredients: [], steps: [], time: '' },
      }));
    } catch (error) {
      console.error('Failed to load research:', error);
    } finally {
      setResearchLoading((prev) => ({ ...prev, [key]: false }));
    }
  };

  return (
    <>
      <Paper sx={{ p: 2, height: '100%', display: 'flex', flexDirection: 'column', borderRadius: 3, boxShadow: '0 12px 26px rgba(76, 54, 40, 0.12)' }}>
        <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', mb: 2 }}>
          <Typography variant="h6">
            Sous Chef Suggestions
          </Typography>
          <IconButton onClick={handleRefresh} disabled={loading} size="small">
            {loading ? <CircularProgress size={20} /> : <RefreshIcon />}
          </IconButton>
        </Box>

        {suggestions && suggestions.length > 0 ? (
          <List sx={{ flex: 1, overflow: 'auto' }}>
            {suggestions.map((meal, index) => (
              <React.Fragment key={meal.id || index}>
                <ListItem
                  disablePadding
                  secondaryAction={
                    <IconButton
                      edge="end"
                      onClick={() => handleAddToPlan(meal)}
                      color="primary"
                    >
                      <AddIcon />
                    </IconButton>
                  }
                >
                  <ListItemButton
                    onClick={() => setSelectedMeal(selectedMeal === meal ? null : meal)}
                    selected={selectedMeal === meal}
                  >
                    <ListItemText
                      primary={meal.name}
                      secondary={
                        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5 }}>
                          <Chip label={meal.protein} size="small" variant="outlined" />
                          <Chip label={meal.difficulty} size="small" color={
                            meal.difficulty?.toLowerCase() === 'easy' ? 'success' :
                            meal.difficulty?.toLowerCase() === 'medium' ? 'warning' : 'error'
                          } />
                        </Box>
                      }
                    />
                  </ListItemButton>
                </ListItem>
                
                {selectedMeal === meal && (
                  <Box sx={{ px: 2, pb: 2 }}>
                    <MealCard meal={meal} compact />
                    {!!meal.description && (
                      <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                        {meal.description}
                      </Typography>
                    )}

                    {Array.isArray(meal.ingredients) && meal.ingredients.length > 0 && (
                      <Box sx={{ mt: 1 }}>
                        <Typography variant="caption" color="text.secondary">
                          Ingredients
                        </Typography>
                        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                          {meal.ingredients.slice(0, 12).map((ing) => (
                            <Chip key={ing} label={ing} size="small" variant="outlined" />
                          ))}
                        </Box>
                      </Box>
                    )}

                    {researchMap[meal.id || meal.name] && (
                      <Box sx={{ mt: 1.5 }}>
                        {!!researchMap[meal.id || meal.name].time && (
                          <Typography variant="caption" color="text.secondary">
                            Time: {researchMap[meal.id || meal.name].time}
                          </Typography>
                        )}
                        {Array.isArray(researchMap[meal.id || meal.name].ingredients) && researchMap[meal.id || meal.name].ingredients.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Research Ingredients
                            </Typography>
                            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5, mt: 0.5 }}>
                              {researchMap[meal.id || meal.name].ingredients.slice(0, 14).map((ing) => (
                                <Chip key={ing} label={ing} size="small" variant="outlined" />
                              ))}
                            </Box>
                          </Box>
                        )}
                        {Array.isArray(researchMap[meal.id || meal.name].steps) && researchMap[meal.id || meal.name].steps.length > 0 && (
                          <Box sx={{ mt: 1 }}>
                            <Typography variant="caption" color="text.secondary">
                              Steps
                            </Typography>
                            <Box component="ol" sx={{ pl: 2, m: 0, color: 'text.secondary' }}>
                              {researchMap[meal.id || meal.name].steps.map((step, idx) => (
                                <Typography component="li" variant="body2" key={idx} sx={{ mb: 0.5 }}>
                                  {step}
                                </Typography>
                              ))}
                            </Box>
                          </Box>
                        )}
                      </Box>
                    )}
                    <Box sx={{ mt: 1, display: 'flex', gap: 1 }}>
                      <Button
                        variant="outlined"
                        size="small"
                        onClick={() => handleResearch(meal)}
                        disabled={!!researchLoading[meal.id || meal.name]}
                        fullWidth
                      >
                        {researchLoading[meal.id || meal.name] ? 'Researching...' : 'Review/Research'}
                      </Button>
                      {researchMap[meal.id || meal.name] && (
                        <Button
                          variant="outlined"
                          size="small"
                          onClick={() => handleOpenNotes(meal)}
                          fullWidth
                        >
                          Save to Notes
                        </Button>
                      )}
                      <Button
                        variant="contained"
                        size="small"
                        startIcon={<AddIcon />}
                        onClick={() => handleAddToPlan(meal)}
                        fullWidth
                      >
                        Add to Plan
                      </Button>
                    </Box>
                  </Box>
                )}
                
                {index < suggestions.length - 1 && <Divider />}
              </React.Fragment>
            ))}
          </List>
        ) : (
          <Box sx={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', p: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              No suggestions yet
            </Typography>
            <Typography variant="caption" color="text.secondary">
              Use the Freestyle form or click "Suggest Variations" on a meal card to get AI-powered meal suggestions
            </Typography>
          </Box>
        )}
      </Paper>

      <Dialog open={notesDialog.open} onClose={() => setNotesDialog({ open: false, dayId: notesDialog.dayId, text: '' })} fullWidth maxWidth="sm">
        <DialogTitle>Save Research to Notes</DialogTitle>
        <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2, pt: 1 }}>
          <FormControl fullWidth size="small">
            <InputLabel id="notes-day-label">Day</InputLabel>
            <Select
              labelId="notes-day-label"
              label="Day"
              value={notesDialog.dayId}
              onChange={(e) => setNotesDialog((prev) => ({ ...prev, dayId: e.target.value }))}
            >
              {days.map((day) => (
                <MenuItem key={day.id} value={day.id}>
                  {day.label}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
          <TextField
            label="Notes"
            multiline
            minRows={6}
            value={notesDialog.text}
            onChange={(e) => setNotesDialog((prev) => ({ ...prev, text: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setNotesDialog((prev) => ({ ...prev, open: false }))}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveNotes} disabled={!notesDialog.text}>
            Save Notes
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default SuggestionPanel;
