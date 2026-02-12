import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Box,
  Chip,
  Button,
  IconButton,
} from '@mui/material';
import {
  Lightbulb as SuggestIcon,
  DragIndicator as DragIcon,
  Add as AddIcon,
} from '@mui/icons-material';
import mealApi from './mealApi';

const getDifficultyColor = (difficulty) => {
  switch (difficulty?.toLowerCase()) {
    case 'easy': return 'success';
    case 'medium': return 'warning';
    case 'hard': return 'error';
    default: return 'default';
  }
};

const MealCard = ({ meal, draggable = false, compact = false, onSuggest, onAddToPlan }) => {
  const [loading, setLoading] = React.useState(false);

  const handleSuggestVariations = async () => {
    setLoading(true);
    try {
      const variations = await mealApi.generateVariations(meal.id);
      if (onSuggest) {
        onSuggest(variations);
      }
    } catch (error) {
      console.error('Failed to generate variations:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleDragStart = (e) => {
    e.dataTransfer.setData('meal', JSON.stringify(meal));
  };

  if (compact) {
    return (
      <Card
        draggable={draggable}
        onDragStart={handleDragStart}
        sx={{
          cursor: draggable ? 'grab' : 'default',
          '&:active': { cursor: 'grabbing' },
          minHeight: 64,
          display: 'flex',
          alignItems: 'stretch',
          border: '1px solid',
          borderColor: 'divider',
          bgcolor: 'rgba(255, 252, 248, 0.9)',
        }}
      >
        <CardContent sx={{ p: 1.25, width: '100%', '&:last-child': { pb: 1.25 } }}>
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
            <Typography
              variant="subtitle2"
              fontWeight={800}
              noWrap
              title={meal.name}
              sx={{ flex: 1, lineHeight: 1.15 }}
            >
              {meal.name}
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
              {onAddToPlan && (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    onAddToPlan(meal);
                  }}
                  aria-label="Add to plan"
                >
                  <AddIcon fontSize="small" />
                </IconButton>
              )}
              {onSuggest && (
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    handleSuggestVariations();
                  }}
                  disabled={loading}
                  aria-label="Suggest variations"
                >
                  <SuggestIcon fontSize="small" />
                </IconButton>
              )}
            </Box>
          </Box>
          <Box sx={{ display: 'flex', gap: 0.5, mt: 0.75, flexWrap: 'wrap' }}>
            {!!meal.protein && (
              <Chip
                label={meal.protein}
                size="small"
                variant="outlined"
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            )}
            {!!meal.difficulty && (
              <Chip
                label={meal.difficulty}
                size="small"
                color={getDifficultyColor(meal.difficulty)}
                sx={{ height: 20, fontSize: '0.65rem' }}
              />
            )}
          </Box>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card
      draggable={draggable}
      onDragStart={handleDragStart}
      sx={{
        cursor: draggable ? 'grab' : 'default',
        '&:active': { cursor: 'grabbing' },
        position: 'relative',
        border: '1px solid',
        borderColor: 'divider',
        bgcolor: 'rgba(255, 252, 248, 0.95)',
      }}
    >
      {draggable && (
        <IconButton
          size="small"
          sx={{ position: 'absolute', top: 4, right: 4 }}
        >
          <DragIcon fontSize="small" />
        </IconButton>
      )}
      <CardContent>
        <Typography variant="h6" gutterBottom>
          {meal.name}
        </Typography>

        <Box sx={{ display: 'flex', gap: 1, mb: 2, flexWrap: 'wrap' }}>
          <Chip label={meal.protein} color="primary" variant="outlined" />
          <Chip label={meal.cuisine} color="secondary" variant="outlined" />
          <Chip
            label={meal.difficulty}
            color={getDifficultyColor(meal.difficulty)}
          />
        </Box>

        {meal.tags && meal.tags.length > 0 && (
          <Box sx={{ display: 'flex', gap: 0.5, mb: 2, flexWrap: 'wrap' }}>
            {meal.tags.map((tag, idx) => (
              <Chip key={idx} label={tag} size="small" />
            ))}
          </Box>
        )}

        <Button
          variant="outlined"
          size="small"
          startIcon={<SuggestIcon />}
          onClick={handleSuggestVariations}
          disabled={loading}
          fullWidth
        >
          {loading ? 'Generating...' : 'Suggest Variations'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default MealCard;
