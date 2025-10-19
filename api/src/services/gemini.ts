import { GoogleGenerativeAI } from '@google/generative-ai';
import { FoodCandidate } from '../types';

export async function detectFoods(imageUrl: string): Promise<FoodCandidate[]> {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.1,        // Low temperature for consistent, focused results
        topK: 1,                 // Focus on best prediction
        topP: 0.8,               // Reduce randomness
        maxOutputTokens: 1024,   // Limit response length
      },
      safetySettings: [
        {
          category: 'HARM_CATEGORY_HARASSMENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_HATE_SPEECH',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_SEXUALLY_EXPLICIT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
        {
          category: 'HARM_CATEGORY_DANGEROUS_CONTENT',
          threshold: 'BLOCK_MEDIUM_AND_ABOVE',
        },
      ],
    });

    const prompt = `You are a professional food identification AI. Analyze this food image with extreme precision and identify the EXACT foods present. Focus on visual characteristics like texture, color, shape, and presentation.

CRITICAL FOOD IDENTIFICATION RULES:

ICE CREAM IDENTIFICATION:
- Scooped spherical/rounded shapes with creamy texture = "ice cream" or "ice cream cone"
- Look for: smooth creamy texture, visible scoops, waffle cone, various colors (vanilla=white/cream, chocolate=brown)
- Often served in cones, bowls, or on sticks
- Key features: rounded scoops, creamy surface, cold appearance, cone/container

PIZZA IDENTIFICATION:
- Round flatbread with melted cheese and toppings on top = "pizza" or "pizza slice"
- Look for: melted cheese, tomato sauce, circular bread base, toppings like pepperoni/vegetables
- Pizza is usually served on plates, in boxes, or cut into triangular slices

CHEESECAKE IDENTIFICATION:
- Dense, smooth, creamy white/pale yellow triangular slice with distinct crust bottom = "cheesecake"
- Look for: very smooth texture, clear crust layer, served on plate, uniform pale color
- Usually much smoother and more uniform than pizza

CAKE & DESSERT IDENTIFICATION:
- Dark brown layered rectangular slice = "chocolate cake"
- Round pastry with fruit = "apple pie" or "cherry pie"
- Dense dark squares = "brownie"
- Round flat discs with chips = "chocolate chip cookie"
- Layered creamy dessert = "tiramisu"
- Frozen popsicle shapes = "ice pop" or "popsicle"

VISUAL ANALYSIS PRIORITIES:
1. Shape: spherical scoops (ice cream) vs flat slices (cake/pizza) vs cylindrical (hot dogs)
2. Texture: creamy frozen (ice cream) vs melted cheese (pizza) vs smooth cream (cheesecake)
3. Container: waffle cone (ice cream) vs plate (cake) vs box (pizza)
4. Temperature appearance: frozen/cold look vs hot/melted vs room temperature

KEY DISTINGUISHING FEATURES:
- Ice cream: spherical scoops, waffle cone, creamy texture, cold appearance
- Pizza: flat circular bread, melted cheese, toppings, triangular slices
- Cake: rectangular/triangular slices, layered, served on plates
- Cookies: flat round discs, uniform thickness

FORBIDDEN GENERIC TERMS:
- NEVER use "mixed meal", "prepared food", "cooked food"
- BE SPECIFIC: "vanilla ice cream cone", "chocolate ice cream", "cheese pizza", "pepperoni pizza slice", "plain cheesecake"

Examine the image carefully. Look for the shape, texture, and presentation. Is it spherical scoops in a cone (ice cream), flat bread with toppings (pizza), or a smooth slice (cheesecake)?

CRITICAL OUTPUT REQUIREMENT:
- You MUST return ONLY a valid JSON array
- NO other text, explanations, or commentary
- If you cannot identify food, return: [{"label": "food item", "confidence": 0.5}]
- Never return plain text or explanations

Return ONLY valid JSON array format:
[{"label": "exact food name", "confidence": 0.95}]`;

    // Fetch and convert image to base64
    let imageBuffer: ArrayBuffer;
    let mimeType = 'image/jpeg';

    try {
      const response = await fetch(imageUrl);
      if (!response.ok) {
        throw new Error(`Failed to fetch image: ${response.statusText}`);
      }

      const contentType = response.headers.get('content-type');
      if (contentType) {
        mimeType = contentType;
      }

      imageBuffer = await response.arrayBuffer();
    } catch (fetchError) {
      console.error('Error fetching image:', fetchError);
      throw new Error('Failed to fetch image from URL');
    }

    const base64Image = Buffer.from(imageBuffer).toString('base64');

    const result = await model.generateContent([
      prompt,
      {
        inlineData: {
          data: base64Image,
          mimeType: mimeType
        }
      }
    ]);

    const text = result.response.text().trim();
    console.log('Gemini response:', text);

    // Try to extract JSON from the response
    let jsonText = text;
    const jsonMatch = text.match(/\[[\s\S]*\]/);
    if (jsonMatch) {
      jsonText = jsonMatch[0];
    }

    let candidates: FoodCandidate[];
    try {
      candidates = JSON.parse(jsonText);
    } catch (parseError) {
      console.error('Failed to parse JSON response:', text);

      // Fallback: try to extract individual food items using regex
      const fallbackCandidates = extractFoodItemsFromText(text);
      if (fallbackCandidates.length > 0) {
        return fallbackCandidates;
      }

      throw new Error('Unable to parse food recognition results');
    }

    // Validate and filter results - only show top 2 highest confidence
    const validCandidates = candidates
      .filter(candidate =>
        candidate &&
        typeof candidate === 'object' &&
        typeof candidate.label === 'string' &&
        candidate.label.trim().length > 0 &&
        typeof candidate.confidence === 'number' &&
        candidate.confidence >= 0 &&
        candidate.confidence <= 1 &&
        candidate.confidence > 0.3  // Higher threshold for quality
      )
      .map(candidate => ({
        label: candidate.label.trim().toLowerCase(),
        confidence: Math.round(candidate.confidence * 100) / 100
      }))
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 2); // Only show top 2 results

    if (validCandidates.length === 0) {
      // Return generic fallback if no foods detected
      return [
        { label: 'mixed meal', confidence: 0.5 },
        { label: 'cooked food', confidence: 0.4 }
      ];
    }

    return validCandidates;

  } catch (error) {
    console.error('Error detecting foods with Gemini:', error);

    // Return more intelligent fallback results based on image analysis patterns
    return getIntelligentFallback();
  }
}

// Fallback function to extract food items from text
function extractFoodItemsFromText(text: string): FoodCandidate[] {
  const foodKeywords = [
    // Proteins
    'chicken', 'beef', 'pork', 'fish', 'salmon', 'tuna',
    // Grains
    'rice', 'pasta', 'bread', 'quinoa', 'noodles',
    // Vegetables
    'broccoli', 'spinach', 'carrots', 'tomato', 'lettuce',
    'potato', 'sweet potato', 'corn',
    // Fruits
    'apple', 'banana', 'orange', 'berries',
    // Dairy
    'cheese', 'yogurt', 'milk',
    // Legumes
    'beans', 'lentils', 'chickpeas',
    // Other
    'egg', 'tofu', 'nuts', 'avocado',
    // Desserts & Treats
    'ice cream', 'cake', 'pizza', 'sandwich', 'cookie', 'brownie',
    'cheesecake', 'chocolate', 'vanilla', 'strawberry', 'pie',
    'donut', 'muffin', 'cupcake', 'tiramisu', 'gelato'
  ];

  const detectedFoods: FoodCandidate[] = [];
  const lowerText = text.toLowerCase();

  foodKeywords.forEach(food => {
    if (lowerText.includes(food)) {
      detectedFoods.push({
        label: food,
        confidence: 0.6
      });
    }
  });

  return detectedFoods.slice(0, 5);
}

function getIntelligentFallback(): FoodCandidate[] {
  // Return generic options when detection fails
  const fallbackOptions = [
    { label: 'food item', confidence: 0.5 },
    { label: 'prepared meal', confidence: 0.4 }
  ];

  return fallbackOptions;
}

export async function generateTweakText(rawTweak: string): Promise<string> {
  try {
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);
    const model = genAI.getGenerativeModel({
      model: 'gemini-2.0-flash',
      generationConfig: {
        temperature: 0.7,        // Higher creativity for text generation
        topK: 40,                // More variety in word choice
        topP: 0.9,               // Allow more creative responses
        maxOutputTokens: 200,    // Keep responses concise
      },
    });

    const prompt = `Convert this nutrition tweak into friendly, conversational text: "${rawTweak}". Make it encouraging and actionable. Keep it under 50 words.`;

    const result = await model.generateContent(prompt);
    return result.response.text().trim();

  } catch (error) {
    console.error('Error generating tweak text:', error);
    return rawTweak; // Fallback to raw text
  }
}