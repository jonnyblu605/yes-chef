import React from 'react';
import {
  Box,
  Paper,
  Typography,
  Chip,
  TextField,
  IconButton,
  Card,
  CardContent,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
} from '@mui/material';
import {
  Delete as DeleteIcon,
} from '@mui/icons-material';

const days = [
  { id: 'w1-monday', label: 'Week 1 Monday', short: 'Mon', week: 1 },
  { id: 'w1-tuesday', label: 'Week 1 Tuesday', short: 'Tue', week: 1 },
  { id: 'w1-wednesday', label: 'Week 1 Wednesday', short: 'Wed', week: 1 },
  { id: 'w1-thursday', label: 'Week 1 Thursday', short: 'Thu', week: 1 },
  { id: 'w1-friday', label: 'Week 1 Friday', short: 'Fri', week: 1 },
  { id: 'w1-saturday', label: 'Week 1 Saturday', short: 'Sat', week: 1 },
  { id: 'w1-sunday', label: 'Week 1 Sunday', short: 'Sun', week: 1 },
  { id: 'w2-monday', label: 'Week 2 Monday', short: 'Mon', week: 2 },
  { id: 'w2-tuesday', label: 'Week 2 Tuesday', short: 'Tue', week: 2 },
  { id: 'w2-wednesday', label: 'Week 2 Wednesday', short: 'Wed', week: 2 },
  { id: 'w2-thursday', label: 'Week 2 Thursday', short: 'Thu', week: 2 },
  { id: 'w2-friday', label: 'Week 2 Friday', short: 'Fri', week: 2 },
  { id: 'w2-saturday', label: 'Week 2 Saturday', short: 'Sat', week: 2 },
  { id: 'w2-sunday', label: 'Week 2 Sunday', short: 'Sun', week: 2 },
];

const getDifficultyColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'success';
    case 'medium': return 'warning';
    case 'hard': return 'error';
    default: return 'default';
  }
};

const WeeklyPlanner = ({ plan, onAddMeal, onRemoveMeal, onUpdateNotes }) => {
  const [notesDialog, setNotesDialog] = React.useState({ open: false, dayId: null, value: '' });
  const handleDragOver = (e) => {
    e.preventDefault();
  };

  const handleDrop = (dayId, e) => {
    e.preventDefault();
    const mealData = e.dataTransfer.getData('meal');
    const sourceData = e.dataTransfer.getData('meal-source');
    if (mealData) {
      const meal = JSON.parse(mealData);
      if (onAddMeal) {
        onAddMeal(dayId, meal);
      }

      if (sourceData) {
        try {
          const { sourceDay, sourceIndex } = JSON.parse(sourceData);
          if (sourceDay && typeof sourceIndex === 'number' && onRemoveMeal) {
            onRemoveMeal(sourceDay, sourceIndex);
          }
        } catch (error) {
          // Ignore malformed drag source data.
        }
      }
    }
  };

  const handleOpenNotes = (dayId, currentValue) => {
    setNotesDialog({ open: true, dayId, value: currentValue || '' });
  };

  const handleCloseNotes = () => {
    setNotesDialog({ open: false, dayId: null, value: '' });
  };

  const handleSaveNotes = () => {
    if (notesDialog.dayId && onUpdateNotes) {
      onUpdateNotes(notesDialog.dayId, notesDialog.value);
    }
    handleCloseNotes();
  };

  const handleDragStart = (dayId, index, meal) => (e) => {
    e.dataTransfer.setData('meal', JSON.stringify(meal));
    e.dataTransfer.setData('meal-source', JSON.stringify({ sourceDay: dayId, sourceIndex: index }));
    e.dataTransfer.effectAllowed = 'move';
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      {[1, 2].map((weekNum) => (
        <Box key={weekNum}>
          <Typography variant="subtitle1" sx={{ mb: 1, fontWeight: 700 }}>
            Week {weekNum}
          </Typography>

          <Box
            sx={{
              display: 'grid',
              gridTemplateColumns: {
                xs: '1fr',
                sm: 'repeat(2, minmax(0, 1fr))',
                md: 'repeat(7, minmax(0, 1fr))',
              },
              gap: 2,
            }}
          >
            {days.filter((d) => d.week === weekNum).map((day) => {
              const dayPlan = plan[day.id] || { meals: [], notes: '' };

              return (
                <Paper
                  key={day.id}
                  elevation={1}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(day.id, e)}
                  sx={{
                    p: 1.5,
                    minHeight: 240,
                    bgcolor: 'background.paper',
                    border: '1px solid',
                    borderColor: 'divider',
                    borderRadius: 2,
                    boxShadow: 'none',
                    '&:hover': {
                      bgcolor: 'rgba(255, 244, 232, 0.7)',
                    },
                  }}
                >
                  <Typography
                    variant="subtitle2"
                    align="center"
                    sx={{
                      mb: 1,
                      fontWeight: 700,
                      textTransform: 'none',
                      fontSize: '0.8rem',
                      letterSpacing: '0.02em',
                    }}
                  >
                    {day.short}
                  </Typography>

              <Box
                sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  gap: 1,
                  minHeight: 110,
                }}
              >
                {dayPlan.meals.length === 0 ? (
                    <Box
                      sx={{
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        border: '2px dashed',
                        borderColor: 'divider',
                        borderRadius: 2,
                        p: 1,
                        bgcolor: 'rgba(255, 252, 248, 0.8)',
                      }}
                    >
                    <Typography variant="caption" color="text.secondary" align="center">
                      Drop meals here
                    </Typography>
                  </Box>
                ) : (
                  dayPlan.meals.map((meal, idx) => (
                    <Card
                      key={`${meal.id || meal.name}-${idx}`}
                      variant="outlined"
                      draggable
                      onDragStart={handleDragStart(day.id, idx, meal)}
                      sx={{ position: 'relative', cursor: 'grab', '&:active': { cursor: 'grabbing' } }}
                    >
                      <CardContent sx={{ p: 1, '&:last-child': { pb: 1 } }}>
                        <Box sx={{ display: 'flex', alignItems: 'flex-start' }}>
                          <Typography
                            variant="body2"
                            fontWeight="medium"
                            sx={{
                              fontSize: '0.75rem',
                              lineHeight: 1.2,
                              mr: 3,
                            }}
                          >
                            {meal.name}
                          </Typography>
                          <IconButton
                            size="small"
                            onClick={() => onRemoveMeal && onRemoveMeal(day.id, idx)}
                            sx={{ position: 'absolute', top: 2, right: 2, p: 0.5 }}
                            aria-label="Remove meal"
                          >
                            <DeleteIcon fontSize="small" />
                          </IconButton>
                        </Box>

                        <Box sx={{ display: 'flex', gap: 0.5, mt: 0.5, flexWrap: 'wrap' }}>
                          {!!meal.protein && (
                            <Chip
                              label={meal.protein}
                              size="small"
                              variant="outlined"
                              sx={{ height: 20, fontSize: '0.6rem' }}
                            />
                          )}
                          {!!meal.difficulty && (
                            <Chip
                              label={meal.difficulty}
                              size="small"
                              color={getDifficultyColor(meal.difficulty)}
                              sx={{ height: 20, fontSize: '0.6rem' }}
                            />
                          )}
                        </Box>
                      </CardContent>
                    </Card>
                  ))
                )}
              </Box>

                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleOpenNotes(day.id, dayPlan.notes)}
                    sx={{ mt: 1 }}
                    fullWidth
                  >
                    {dayPlan.notes ? 'Edit Notes' : 'Add Notes'}
                  </Button>
                </Paper>
              );
            })}
          </Box>
        </Box>
      ))}

      <Dialog open={notesDialog.open} onClose={handleCloseNotes} fullWidth maxWidth="sm">
        <DialogTitle>Day Notes</DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Notes"
            fullWidth
            multiline
            minRows={4}
            value={notesDialog.value}
            onChange={(e) => setNotesDialog((prev) => ({ ...prev, value: e.target.value }))}
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseNotes}>Cancel</Button>
          <Button variant="contained" onClick={handleSaveNotes}>Save</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default WeeklyPlanner;
