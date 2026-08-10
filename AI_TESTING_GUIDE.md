# Testing AI Insights

## Quick Test

### 1. Setup
```bash
# Add API key to backend/.env
GEMINI_API_KEY=your_actual_key

# Restart backend
cd backend
npm run dev
```

### 2. Test via API (Optional)
```bash
# Get your auth token first by logging in
# Then test the endpoint:

curl -X GET http://localhost:5000/api/ai/insights \
  -H "Authorization: Bearer YOUR_TOKEN_HERE"
```

Expected response:
```json
{
  "success": true,
  "data": {
    "insights": [
      "Your spending is 15% higher than last month",
      "Food & Dining is your top expense category",
      "You're on track to stay within budget"
    ],
    "advice": "Consider setting weekly budgets for better control"
  }
}
```

### 3. Test via UI
1. Open app: http://localhost:8082
2. Login with your account
3. Go to Dashboard
4. Look for "AI Financial Insights" card
5. Should see 3-4 insights + advice

## Troubleshooting

### No insights showing?
- Check browser console for errors
- Verify GEMINI_API_KEY is set
- Check backend logs for API errors
- Ensure you have expense data

### "Loading" forever?
- Check network tab in browser
- Verify backend is running
- Check API key is valid
- Look for CORS errors

### Generic/Empty insights?
- Add more expense data
- Ensure expenses are in current month
- Check budget limits are set
- Verify categories are assigned

## Test Scenarios

### Scenario 1: New User (No Data)
- Expected: Generic insights or empty state
- Should handle gracefully

### Scenario 2: User with Expenses
- Expected: Personalized insights
- Should mention specific categories
- Should reference budget status

### Scenario 3: Over-Budget User
- Expected: Warning insights
- Should suggest corrective actions
- Should highlight problem areas

## Performance Testing

- First load: 2-5 seconds (AI processing)
- Subsequent loads: Same (no caching yet)
- Consider adding cache for production

## Error Handling

The system handles:
- ✅ Invalid API key
- ✅ Network failures
- ✅ Empty data sets
- ✅ Malformed AI responses
- ✅ Authentication errors

## Production Checklist

Before deploying:
- [ ] Valid Gemini API key set
- [ ] Error logging configured
- [ ] Rate limiting considered
- [ ] Caching strategy planned
- [ ] User feedback mechanism
- [ ] Analytics tracking added

## Monitoring

Watch for:
- API response times
- Error rates
- User engagement
- API quota usage
- Insight quality feedback
