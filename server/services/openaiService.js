const OpenAI = require('openai');

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY
});

const DEFAULT_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';

const openaiService = {
  async _createChatCompletion({ messages, max_tokens, temperature, response_format }) {
    try {
      return await openai.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        max_tokens,
        temperature,
        ...(response_format ? { response_format } : {}),
      });
    } catch (error) {
      const msg = String(error?.message || '');
      const shouldRetry =
        !!response_format &&
        (msg.toLowerCase().includes('response_format') ||
          msg.toLowerCase().includes('invalid') ||
          msg.toLowerCase().includes('unsupported'));

      if (!shouldRetry) throw error;

      // Retry without response_format for broader model compatibility.
      return await openai.chat.completions.create({
        model: DEFAULT_MODEL,
        messages,
        max_tokens,
        temperature,
      });
    }
  },
  async checkHealth() {
    try {
      if (!process.env.OPENAI_API_KEY) {
        return {
          available: false,
          error: 'OPENAI_API_KEY not set',
          service: 'OpenAI'
        };
      }

      // Minimal call to validate key/model
      await openai.chat.completions.create({
        model: DEFAULT_MODEL,
        messages: [{ role: 'user', content: 'ping' }],
        max_tokens: 1,
        temperature: 0
      });
      
      return {
        available: true,
        service: 'OpenAI',
        model: DEFAULT_MODEL
      };
    } catch (error) {
      return {
        available: false,
        error: error.message,
        service: 'OpenAI'
      };
    }
  },

  async generateVariations(meal) {
    try {
      const prompt = `Generate 3-5 creative variations of the following meal.

Original Meal: ${meal.name}
Protein: ${meal.protein}
Cuisine: ${meal.cuisine}
Difficulty: ${meal.difficulty}
Tags: ${meal.tags.join(', ')}
Suggested Sides: ${meal.sides.join(', ')}

For each variation, provide:
1. A creative name for the variation
2. What makes it different (key change from original)
3. Brief description
4. Recommended sides

Return a JSON object with a single key "variations" whose value is a JSON array. Each array item is an object with keys: name, difference, description, sides (array).

Example format:
{
  "variations": [
    {
      "name": "Variation Name",
      "difference": "Key change from original",
      "description": "Brief description of the dish",
      "sides": ["Side 1", "Side 2"]
    }
  ]
}

Only return valid JSON, no markdown formatting.`;

      const response = await this._createChatCompletion({
        messages: [
          {
            role: 'system',
            content: 'You are a meal planning assistant. Return only valid JSON, no markdown.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6,
        max_tokens: 1200,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      
      // Try to extract JSON from the response
      let variations;
      try {
        const parsed = JSON.parse(content);
        variations = Array.isArray(parsed) ? parsed : (parsed.variations || []);
      } catch (parseError) {
        try {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            variations = parsed.variations || [];
          } else {
            throw parseError;
          }
        } catch {
        // Fallback: create structured response from text
        variations = this._parseTextToVariations(content, meal);
        }
      }

      return {
        success: true,
        variations: variations.slice(0, 5)
      };
    } catch (error) {
      console.error('Error generating variations:', error);
      return {
        success: false,
        error: error.message,
        variations: []
      };
    }
  },

  async generateFreestyleSuggestions(criteria) {
    try {
      const { protein, occasion, timeConstraint, ingredients, preferences, count = 5 } = criteria;
      
      const prompt = `Generate ${count} meal suggestions based on the following criteria.

${protein ? `Protein Preference: ${protein}` : ''}
${occasion ? `Occasion: ${occasion}` : ''}
${timeConstraint ? `Time Constraint: ${timeConstraint}` : ''}
${ingredients ? `Requested Ingredients: ${ingredients}` : ''}
${preferences ? `Additional Preferences: ${preferences}` : ''}

For each meal suggestion, provide:
1. Name of the dish
2. Main protein/source
3. Cuisine type
4. Difficulty level (Easy, Medium, or Hard)
5. Brief description
6. Ingredients list (5-10 items, practical grocery-style)
6. Key tags (2-3 tags)
7. Recommended sides (2-3 sides)

Return a JSON object with a single key "suggestions" whose value is a JSON array. Each array item is an object with keys: name, protein, cuisine, difficulty, description, ingredients (array), tags (array), sides (array).

Example format:
{
  "suggestions": [
    {
      "name": "Dish Name",
      "protein": "Protein Type",
      "cuisine": "Cuisine Type",
      "difficulty": "Easy",
      "description": "Brief description",
      "ingredients": ["Ingredient 1", "Ingredient 2"],
      "tags": ["tag1", "tag2"],
      "sides": ["Side 1", "Side 2"]
    }
  ]
}

Only return valid JSON, no markdown formatting.`;

      const response = await this._createChatCompletion({
        messages: [
          {
            role: 'system',
            content: 'You are a meal planning assistant. Return only valid JSON, no markdown.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.6,
        max_tokens: 1600,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      
      let suggestions;
      try {
        const parsed = JSON.parse(content);
        suggestions = Array.isArray(parsed) ? parsed : (parsed.suggestions || []);
      } catch (parseError) {
        try {
          const jsonMatch = content.match(/\{[\s\S]*\}/);
          if (jsonMatch) {
            const parsed = JSON.parse(jsonMatch[0]);
            suggestions = parsed.suggestions || [];
          } else {
            throw parseError;
          }
        } catch {
          suggestions = this._parseTextToSuggestions(content);
        }
      }

      // Add unique IDs to suggestions
      const suggestionsWithIds = suggestions.map((suggestion, index) => ({
        id: `freestyle-${Date.now()}-${index}`,
        ...suggestion
      }));

      return {
        success: true,
        suggestions: suggestionsWithIds.slice(0, count)
      };
    } catch (error) {
      console.error('Error generating freestyle suggestions:', error);
      return {
        success: false,
        error: error.message,
        suggestions: []
      };
    }
  },

  async generateMealResearch(meal) {
    try {
      const { name, protein, cuisine } = meal || {};
      const prompt = `Provide cooking research for the following meal.

Meal: ${name || 'Meal'}
Protein: ${protein || 'Unknown'}
Cuisine: ${cuisine || 'Various'}

Return a JSON object with keys:
- ingredients: array of 8-14 practical grocery ingredients
- steps: array of 5-8 concise cooking steps
- time: total time estimate (string)

Only return valid JSON, no markdown formatting.`;

      const response = await this._createChatCompletion({
        messages: [
          {
            role: 'system',
            content: 'You are a helpful cooking assistant. Return only valid JSON, no markdown.'
          },
          { role: 'user', content: prompt }
        ],
        temperature: 0.4,
        max_tokens: 900,
        response_format: { type: 'json_object' },
      });

      const content = response.choices[0].message.content;
      let parsed;
      try {
        parsed = JSON.parse(content);
      } catch (error) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : {};
      }

      return {
        success: true,
        research: {
          ingredients: Array.isArray(parsed.ingredients) ? parsed.ingredients : [],
          steps: Array.isArray(parsed.steps) ? parsed.steps : [],
          time: parsed.time || ''
        }
      };
    } catch (error) {
      console.error('Error generating meal research:', error);
      return {
        success: false,
        error: error.message,
        research: { ingredients: [], steps: [], time: '' }
      };
    }
  },

  _parseTextToVariations(text, originalMeal) {
    // Simple fallback parser if JSON parsing fails
    const variations = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentVariation = null;
    
    for (const line of lines) {
      if (line.match(/^\d+\.|^Variation|^-|^\*/)) {
        if (currentVariation) {
          variations.push(currentVariation);
        }
        currentVariation = {
          name: line.replace(/^\d+\.|^Variation|^-|^\*/, '').trim(),
          difference: '',
          description: '',
          sides: []
        };
      } else if (currentVariation) {
        if (line.toLowerCase().includes('difference') || line.toLowerCase().includes('change')) {
          currentVariation.difference = line.replace(/.*?:/, '').trim();
        } else if (line.toLowerCase().includes('side')) {
          currentVariation.sides = line.replace(/.*?:/, '').trim().split(',').map(s => s.trim());
        } else {
          currentVariation.description += ' ' + line.trim();
        }
      }
    }
    
    if (currentVariation) {
      variations.push(currentVariation);
    }
    
    return variations.length > 0 ? variations : [{
      name: `${originalMeal.name} (Classic Style)`,
      difference: 'Prepared traditionally',
      description: `The classic ${originalMeal.name} you love`,
      sides: originalMeal.sides
    }];
  },

  _parseTextToSuggestions(text) {
    const suggestions = [];
    const lines = text.split('\n').filter(line => line.trim());
    
    let currentSuggestion = null;
    
    for (const line of lines) {
      if (line.match(/^\d+\.|^-|^\*/)) {
        if (currentSuggestion) {
          suggestions.push(currentSuggestion);
        }
        currentSuggestion = {
          name: line.replace(/^\d+\.|^-|^\*/, '').trim(),
          protein: '',
          cuisine: '',
          difficulty: 'Medium',
          description: '',
          tags: [],
          sides: []
        };
      } else if (currentSuggestion) {
        const lowerLine = line.toLowerCase();
        if (lowerLine.includes('protein')) {
          currentSuggestion.protein = line.replace(/.*?:/, '').trim();
        } else if (lowerLine.includes('cuisine')) {
          currentSuggestion.cuisine = line.replace(/.*?:/, '').trim();
        } else if (lowerLine.includes('difficulty')) {
          currentSuggestion.difficulty = line.replace(/.*?:/, '').trim();
        } else if (lowerLine.includes('tag')) {
          currentSuggestion.tags = line.replace(/.*?:/, '').trim().split(',').map(t => t.trim());
        } else if (lowerLine.includes('side')) {
          currentSuggestion.sides = line.replace(/.*?:/, '').trim().split(',').map(s => s.trim());
        } else {
          currentSuggestion.description += ' ' + line.trim();
        }
      }
    }
    
    if (currentSuggestion) {
      suggestions.push(currentSuggestion);
    }
    
    return suggestions;
  }
};

module.exports = openaiService;
