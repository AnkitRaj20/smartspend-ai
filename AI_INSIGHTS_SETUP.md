# AI Insights Integration - Setup Guide

## Overview
SmartSpend AI now includes AI-powered financial insights using Google's Gemini API to provide personalized spending analysis and recommendations.

## Features
- **Smart Insights**: AI analyzes spending patterns and provides actionable insights
- **Budget Recommendations**: Personalized advice based on spending behavior
- **Category Analysis**: Identifies top spending categories and suggests optimizations
- **Real-time Updates**: Insights refresh based on current month's data

## Setup Instructions

### 1. Get Gemini API Key
1. Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. Sign in with your Google account
3. Click "Create API Key"
4. Copy the generated API key

### 2. Configure Backend
Add to `backend/.env`:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### 3. Restart Backend Server
```bash
cd backend
npm run dev
```

## API Endpoint

### GET /api/ai/insights
Returns AI-generated financial insights for the current user.

**Headers:**
- Authorization: Bearer {token}

**Response:**
```json
{
  "success": true,
  "data": {
    "insights": [
      "Your spending is 15% higher than last month",
      "Food & Dining is your top expense category at 35%",
      "You're on track to stay within budget this month"
    ],
    "advice": "Consider setting a weekly budget for dining out to reduce expenses"
  }
}
```

## Frontend Integration

The AI Insights component is automatically displayed on the Dashboard page. It:
- Fetches insights on page load
- Shows loading state while processing
- Displays insights in an attractive card format
- Handles errors gracefully

## Cost Considerations

Gemini API offers:
- **Free tier**: 60 requests per minute
- **Cost**: Free for moderate usage
- Each insight generation = 1 API call

## Customization

To modify insights, edit `backend/services/aiInsightsService.js`:
- Adjust the prompt for different insights
- Change the number of insights returned
- Add more financial data points

## Troubleshooting

**No insights showing:**
- Check GEMINI_API_KEY is set correctly
- Verify API key is active in Google AI Studio
- Check browser console for errors

**Slow response:**
- Gemini API typically responds in 2-5 seconds
- Consider caching insights for better UX

## Future Enhancements
- Spending predictions
- Savings goal recommendations
- Comparative analysis with similar users
- Monthly financial reports
