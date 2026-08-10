# 🤖 AI Insights Feature

## Overview

SmartSpend AI now includes intelligent financial insights powered by Google's Gemini AI. The system analyzes your spending patterns and provides personalized recommendations to help you manage your finances better.

## 🎯 What It Does

- **Analyzes** your monthly spending patterns
- **Identifies** top expense categories
- **Compares** spending against budget
- **Provides** 3-4 actionable insights
- **Recommends** specific actions to improve finances

## 🚀 Quick Setup (2 minutes)

1. **Get API Key**: Visit [Google AI Studio](https://makersuite.google.com/app/apikey)
2. **Add to .env**: `GEMINI_API_KEY=your_key_here`
3. **Restart**: `cd backend && npm run dev`
4. **Done!** Open Dashboard to see insights

## 📸 What You'll See

A beautiful gradient card on your Dashboard showing:
```
🌟 AI Financial Insights

📊 Your spending is 15% lower than last month
📊 Food & Dining accounts for 35% of expenses
📊 You're on track with ₹2,500 remaining

💡 Set weekly dining budget to maintain savings
```

## 🏗️ Architecture

```
Frontend (React)
    ↓
AIInsights Component
    ↓
GET /api/ai/insights
    ↓
aiInsightsController
    ↓
aiInsightsService
    ↓
Gemini AI API
    ↓
Personalized Insights
```

## 📁 Files Structure

```
backend/
├── services/aiInsightsService.js      # AI integration
├── controllers/aiInsightsController.js # Request handler
└── routes/aiInsights.js               # API endpoint

frontend/
└── src/components/AIInsights.tsx      # UI component
```

## 🔧 Configuration

### Environment Variables
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

### API Endpoint
```
GET /api/ai/insights
Authorization: Bearer {token}
```

### Response Format
```json
{
  "success": true,
  "data": {
    "insights": ["insight1", "insight2", "insight3"],
    "advice": "key recommendation"
  }
}
```

## 💰 Cost & Limits

- **Free Tier**: 60 requests/minute
- **Cost**: FREE for moderate usage
- **Response Time**: 2-5 seconds
- **Data Used**: Current month expenses only

## 🎨 Customization

### Change Number of Insights
Edit `backend/services/aiInsightsService.js`:
```javascript
const prompt = `Provide 5 insights...`; // Change from 3-4 to 5
```

### Modify Insight Style
Edit the prompt to change tone:
```javascript
const prompt = `Provide friendly/professional/casual insights...`;
```

### Add More Data Points
Include additional data in analysis:
```javascript
const prompt = `Analyze:
- Monthly spending
- Savings rate
- Investment goals
...`;
```

## 🧪 Testing

See [AI_TESTING_GUIDE.md](./AI_TESTING_GUIDE.md) for detailed testing instructions.

Quick test:
```bash
curl http://localhost:5000/api/ai/insights \
  -H "Authorization: Bearer YOUR_TOKEN"
```

## 📚 Documentation

- [Setup Guide](./AI_INSIGHTS_SETUP.md) - Detailed setup instructions
- [Quick Start](./QUICKSTART_AI.md) - Get started in 2 minutes
- [Examples](./AI_INSIGHTS_EXAMPLES.md) - See example insights
- [Testing](./AI_TESTING_GUIDE.md) - Test the feature
- [Implementation](./AI_IMPLEMENTATION_SUMMARY.md) - Technical details

## 🐛 Troubleshooting

**No insights showing?**
- Verify API key is set correctly
- Check backend logs for errors
- Ensure you have expense data

**Slow loading?**
- Normal: AI takes 2-5 seconds
- Consider adding caching

**Generic insights?**
- Add more expense data
- Ensure current month has transactions

## 🚀 Future Enhancements

- [ ] Cache insights (reduce API calls)
- [ ] Spending predictions
- [ ] Savings goal tracking
- [ ] Comparative analysis
- [ ] Monthly reports
- [ ] Budget optimization
- [ ] Investment suggestions

## 🤝 Contributing

To improve AI insights:
1. Modify prompt in `aiInsightsService.js`
2. Test with various data scenarios
3. Gather user feedback
4. Iterate on prompt engineering

## 📄 License

Part of SmartSpend AI - MIT License

## 🙏 Credits

- Powered by Google Gemini AI
- Built with ❤️ for better financial management
