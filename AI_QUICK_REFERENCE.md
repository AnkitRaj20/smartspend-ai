# 🎯 AI Insights - Quick Reference Card

## 🚀 Setup (2 Minutes)
```bash
# 1. Get API Key
https://makersuite.google.com/app/apikey

# 2. Add to backend/.env
GEMINI_API_KEY=your_key_here

# 3. Restart
cd backend && npm run dev
```

## 📍 Key Files

### Backend
- `services/aiInsightsService.js` - AI logic
- `controllers/aiInsightsController.js` - Handler
- `routes/aiInsights.js` - Endpoint

### Frontend
- `src/components/AIInsights.tsx` - UI

## 🔌 API Endpoint
```
GET /api/ai/insights
Authorization: Bearer {token}
```

## 📊 Response Format
```json
{
  "success": true,
  "data": {
    "insights": ["...", "...", "..."],
    "advice": "..."
  }
}
```

## 🎨 UI Location
Dashboard → AI Financial Insights Card

## 💰 Cost
FREE (60 requests/min)

## 📚 Documentation
- `AI_INTEGRATION_COMPLETE.md` - Start here!
- `QUICKSTART_AI.md` - Quick setup
- `AI_INSIGHTS_README.md` - Full docs
- `AI_TESTING_GUIDE.md` - Testing
- `AI_DEPLOYMENT_CHECKLIST.md` - Deploy

## 🐛 Troubleshooting

**No insights?**
- Check API key in .env
- Verify backend running
- Check browser console

**Slow loading?**
- Normal: 2-5 seconds
- AI processing time

**Generic insights?**
- Add more expense data
- Ensure current month has transactions

## ✨ Features
✅ Personalized insights
✅ Budget analysis
✅ Category breakdown
✅ Actionable advice
✅ Beautiful UI
✅ Secure & private

## 🎯 What Users See
```
🌟 AI Financial Insights

📊 Insight 1
📊 Insight 2
📊 Insight 3

💡 Key Recommendation
```

## 🔧 Customization
Edit `aiInsightsService.js` prompt to:
- Change insight count
- Modify tone/style
- Add more data points
- Adjust recommendations

## 📈 Next Steps
1. Get API key
2. Add to .env
3. Restart backend
4. Test on Dashboard
5. Deploy to production

## 🎉 Status
✅ Fully implemented
✅ Ready to use
✅ Well documented
✅ Production ready

---
**Need help?** Check `AI_INTEGRATION_COMPLETE.md`
