# 🚀 Quick Start - AI Insights

## Get Your Gemini API Key (2 minutes)

1. Go to: https://makersuite.google.com/app/apikey
2. Sign in with Google
3. Click "Create API Key"
4. Copy the key

## Add to Your Project

Open `backend/.env` and replace:
```env
GEMINI_API_KEY=your_gemini_api_key_here
```

With your actual key:
```env
GEMINI_API_KEY=AIzaSy...your_actual_key
```

## Restart Backend

```bash
cd backend
npm run dev
```

## Test It

1. Open your app at http://localhost:8080
2. Login to your account
3. Go to Dashboard
4. You'll see "AI Financial Insights" card with personalized advice

## That's It! 🎉

The AI will analyze your:
- Monthly spending patterns
- Budget usage
- Top expense categories
- And provide actionable recommendations

---

**Note:** Gemini API is FREE for moderate usage (60 requests/min)
