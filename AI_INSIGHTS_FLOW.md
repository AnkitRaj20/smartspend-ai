# AI Insights - System Flow

## User Journey

```
User Opens Dashboard
        ↓
AIInsights Component Mounts
        ↓
useEffect Hook Triggers
        ↓
fetchInsights() Called
        ↓
API Request: GET /api/ai/insights
        ↓
Backend: authenticate middleware
        ↓
Backend: aiInsightsController.getAIInsights()
        ↓
Query Database for:
  - Current month expenses
  - Budget limits
  - Category totals
        ↓
aiInsightsService.generateInsights()
        ↓
Build AI Prompt with:
  - Monthly spent: ₹X
  - Budget limit: ₹Y
  - Top categories
  - Transaction count
        ↓
Call Gemini AI API
        ↓
AI Processes Data (2-5 sec)
        ↓
AI Returns JSON:
  {
    insights: [...],
    advice: "..."
  }
        ↓
Parse & Validate Response
        ↓
Return to Frontend
        ↓
Update Component State
        ↓
Render Insights Card
        ↓
User Sees Personalized Advice! ✨
```

## Data Flow

```
┌─────────────────┐
│   PostgreSQL    │
│   Database      │
└────────┬────────┘
         │
         │ Query expenses,
         │ budget, categories
         ↓
┌─────────────────┐
│  Controller     │
│  Aggregates     │
│  Data           │
└────────┬────────┘
         │
         │ Pass financial
         │ summary
         ↓
┌─────────────────┐
│  AI Service     │
│  Builds Prompt  │
└────────┬────────┘
         │
         │ API Request
         ↓
┌─────────────────┐
│  Gemini AI      │
│  Analyzes &     │
│  Generates      │
└────────┬────────┘
         │
         │ JSON Response
         ↓
┌─────────────────┐
│  Frontend       │
│  Displays       │
│  Insights       │
└─────────────────┘
```

## Component Hierarchy

```
Dashboard.tsx
    │
    ├── Header
    ├── Stats Cards
    ├── Budget Progress
    ├── Bank Accounts
    │
    ├── AIInsights.tsx  ← NEW!
    │   │
    │   ├── Loading State (Loader2)
    │   │
    │   ├── Insights Card
    │   │   ├── Header (Sparkles icon)
    │   │   ├── Insight 1
    │   │   ├── Insight 2
    │   │   ├── Insight 3
    │   │   └── Advice (highlighted)
    │   │
    │   └── Error Handling
    │
    ├── ExpenseAnalytics
    ├── Recent Transactions
    └── Category Breakdown
```

## API Request/Response

### Request
```http
GET /api/ai/insights HTTP/1.1
Host: localhost:5000
Authorization: Bearer eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### Response
```json
{
  "success": true,
  "data": {
    "insights": [
      "Your spending is 15% lower than last month - great job!",
      "Food & Dining accounts for 35% of your expenses",
      "You're on track to stay within budget this month"
    ],
    "advice": "Consider setting a weekly budget for dining out"
  }
}
```

## State Management

```javascript
// Component State
const [insights, setInsights] = useState(null);
const [loading, setLoading] = useState(false);

// Lifecycle
useEffect(() => {
  fetchInsights(); // On mount
}, []);

// Fetch Function
const fetchInsights = async () => {
  setLoading(true);
  try {
    const response = await fetch(...);
    const data = await response.json();
    setInsights(data.data);
  } catch (error) {
    console.error(error);
  } finally {
    setLoading(false);
  }
};
```

## Error Handling Flow

```
API Call
    ↓
Try Block
    ↓
Success? ──Yes──→ Update State → Render Insights
    │
    No
    ↓
Catch Block
    ↓
Log Error
    ↓
Set insights = null
    ↓
Component Renders Nothing
(Graceful degradation)
```

## Security Flow

```
Request
    ↓
CORS Check
    ↓
Rate Limiting
    ↓
JWT Validation
    ↓
User Authentication
    ↓
Fetch User's Data Only
    ↓
Generate Insights
    ↓
Return to Authenticated User
```

## Performance Considerations

```
First Load:
  Database Query: ~100ms
  AI Processing: 2-5 seconds
  Total: ~2-5 seconds

Optimization Ideas:
  1. Cache insights (5-15 min)
  2. Background refresh
  3. Optimistic UI
  4. Skeleton loading
```

## Integration Points

```
┌──────────────────────────────────────┐
│         SmartSpend AI App            │
├──────────────────────────────────────┤
│                                      │
│  ┌────────────┐    ┌─────────────┐  │
│  │ Dashboard  │───→│ AI Insights │  │
│  └────────────┘    └─────────────┘  │
│                           │          │
│                           ↓          │
│                    ┌─────────────┐  │
│                    │  Backend    │  │
│                    │  API        │  │
│                    └──────┬──────┘  │
│                           │          │
└───────────────────────────┼──────────┘
                            │
                            ↓
                    ┌─────────────┐
                    │  Gemini AI  │
                    │  (External) │
                    └─────────────┘
```
