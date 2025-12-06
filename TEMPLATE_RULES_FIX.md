# Template Rules Validation Fix

## Problem

When creating a template with both `WRITING_MODE` and `CANVAS_MODE`, the system was throwing a conflict error instead of automatically converting them to `MIXED_MODE`.

## Solution

Implemented a comprehensive rule processing system that:

1. **Normalizes** rule types (converts kebab-case to UPPER_SNAKE_CASE)
2. **Deduplicates** rules by type (keeps highest priority)
3. **Resolves conflicts** automatically:
   - `WRITING_MODE` + `CANVAS_MODE` → `MIXED_MODE`
   - Multiple layout rules → Keeps highest priority one
4. **Validates** final rules before saving

## Implementation

### New Utility: `lib/utils/template-rules.ts`

- `processTemplateRules()`: Main function that processes rules
- `normalizeRuleType()`: Converts rule types to standard format
- `resolveContentModeConflicts()`: Auto-converts WRITING + CANVAS to MIXED
- `resolveLayoutConflicts()`: Resolves multiple layout rules
- `deduplicateRules()`: Removes duplicate rules
- `validateTemplateRules()`: Validates final rules

### Updated Files

1. **`services/template.service.ts`**

   - Uses `processTemplateRules()` before creating/updating templates
   - Validates rules before saving
   - Handles all edge cases

2. **`app/templates/new/page.tsx`**

   - Processes rules before sending to API
   - Shows helpful UI message when rules will be auto-converted
   - Better user feedback

3. **`store/use-template-store.ts`**
   - Updated compatibility checker to handle auto-conversion
   - Better conflict detection

## How It Works

### Example: User selects WRITING_MODE + CANVAS_MODE

**Before:**

```json
{
  "rules": [
    { "type": "WRITING_MODE", "enabled": true },
    { "type": "CANVAS_MODE", "enabled": true }
  ]
}
```

❌ Error: "Multiple content mode rules conflict"

**After:**

```json
{
  "rules": [
    { "type": "MIXED_MODE", "enabled": true, "config": {...} }
  ]
}
```

✅ Automatically converted to MIXED_MODE

### Example: Duplicate rules

**Before:**

```json
{
  "rules": [
    { "type": "SIDEBAR_NAVIGATION", "enabled": true, "priority": 1 },
    { "type": "sidebar-navigation", "enabled": true, "priority": 2 }
  ]
}
```

**After:**

```json
{
  "rules": [{ "type": "SIDEBAR_NAVIGATION", "enabled": true, "priority": 2 }]
}
```

✅ Deduplicated, keeps highest priority

## Edge Cases Handled

1. ✅ Duplicate rules (same type, different format)
2. ✅ WRITING_MODE + CANVAS_MODE → MIXED_MODE
3. ✅ Multiple layout rules → Keep highest priority
4. ✅ Invalid rule types → Filtered out
5. ✅ Rules with same priority → Merged configs
6. ✅ Empty rules array → Handled gracefully
7. ✅ Disabled rules → Preserved but not validated for conflicts

## Testing

To test the fix:

1. Create a template with both `WRITING_MODE` and `CANVAS_MODE`
2. Should see info message: "Writing Mode and Canvas Mode will be automatically combined into Mixed Mode"
3. Template should be created successfully with `MIXED_MODE` rule
4. Document created from template should have both writing and canvas capabilities

## Benefits

- ✅ No more conflict errors for valid combinations
- ✅ Automatic rule optimization
- ✅ Better user experience with helpful messages
- ✅ Consistent rule format across the system
- ✅ Handles all edge cases gracefully
