# Convex Integration Patterns - Best Practices

## Function Type Decision Matrix
```
External API Call → ACTION (useAction + manual state)
Database Read → QUERY (useQuery + auto-refresh)
Database Write → MUTATION (useMutation + optimistic updates)
```

## Code Patterns for Actions (External APIs)
```typescript
// Pattern: Action with manual state management
const getCalendarData = useAction(api.orthocalApi.getTodayCalendar);
const [data, setData] = useState(null);
const [loading, setLoading] = useState(false);
const [error, setError] = useState(null);

useEffect(() => {
  const fetchData = async () => {
    try {
      setLoading(true);
      setError(null);
      const result = await getCalendarData({ calendar: "gregorian" });
      setData(result);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  };
  fetchData();
}, [dependencies]);
```

## Code Patterns for Queries (Database)
```typescript
// Pattern: Query with auto-refresh
const prayerGoals = useQuery(api.prayer.getPrayerGoals);
// Automatically handles loading, error, and data states
// Real-time updates when database changes
```

## Code Patterns for Mutations (Database)
```typescript
// Pattern: Mutation with optimistic updates
const createGoal = useMutation(api.prayer.createPrayerGoal);
const handleCreate = (data) => {
  createGoal(data)
    .then(() => {
      // Success handling - queries auto-refresh
    })
    .catch((err) => {
      // Error handling
    });
};
```

## Orthodox Calendar API Integration
- All orthocal.info API calls must be actions
- Cannot use queries for fetch() operations
- Manual state management required for loading/error states
- Proper error handling with try/catch in useEffect

## Database Schema Patterns
```typescript
// Convex schema uses v.* validators
export default defineSchema({
  saintDays: defineTable({
    month: v.number(),
    day: v.number(),
    scrapeYear: v.number(),
    lastScraped: v.number(),
  }).index("by_month_day", ["month", "day"]),
});
```

## Common Migration Pitfalls Avoided
1. Using queries for external API calls (causes fetch() error)
2. Forgetting to add manual state management for actions
3. Not updating imports from tRPC to Convex
4. Missing error handling in action useEffect hooks
5. Not regenerating Convex types after schema changes