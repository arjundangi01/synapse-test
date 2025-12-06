/**
 * Template Rules Utility
 * Handles normalization, deduplication, and conflict resolution for template rules
 */

export interface TemplateRuleInput {
  type: string;
  enabled: boolean;
  config?: Record<string, any>;
  priority?: number;
}

export interface NormalizedTemplateRule {
  type: string;
  enabled: boolean;
  config: Record<string, any>;
  priority: number;
}

const VALID_RULE_TYPES = [
  "SIDEBAR_NAVIGATION",
  "SPLIT_PANEL",
  "THREE_PANEL",
  "TOC",
  "WRITING_MODE",
  "CANVAS_MODE",
  "MIXED_MODE",
  "STRUCTURED_FORM",
  "VERSION_CONTROL",
  "LOCKING",
  "REVIEW_WORKFLOW",
  "COMPLIANCE_CHECK",
  "TAGGING",
  "CROSS_REFERENCES",
  "REPO_LINKING",
  "DESIGN_EMBED",
  "LIVE_PREVIEW",
  "EXPORT",
  "ACCESSIBILITY",
] as const;

/**
 * Normalize rule type to UPPER_SNAKE_CASE
 */
export function normalizeRuleType(type: string): string {
  // If already in correct format, return as is
  if (VALID_RULE_TYPES.includes(type as any)) {
    return type;
  }

  // Convert kebab-case or snake-case to UPPER_SNAKE_CASE
  const normalized = type.toUpperCase().replace(/-/g, "_").replace(/ /g, "_");

  // Check if normalized value is valid
  if (VALID_RULE_TYPES.includes(normalized as any)) {
    return normalized;
  }

  // Return original if can't normalize (will be filtered out)
  return type;
}

/**
 * Resolve content mode conflicts by converting WRITING_MODE + CANVAS_MODE to MIXED_MODE
 */
function resolveContentModeConflicts(
  rules: NormalizedTemplateRule[]
): NormalizedTemplateRule[] {
  const enabledRules = rules.filter((r) => r.enabled);
  const hasWriting = enabledRules.some((r) => r.type === "WRITING_MODE");
  const hasCanvas = enabledRules.some((r) => r.type === "CANVAS_MODE");
  const hasMixed = enabledRules.some((r) => r.type === "MIXED_MODE");

  // If both WRITING_MODE and CANVAS_MODE are enabled, convert to MIXED_MODE
  if (hasWriting && hasCanvas && !hasMixed) {
    // Remove WRITING_MODE and CANVAS_MODE
    const filtered = rules.filter(
      (r) => r.type !== "WRITING_MODE" && r.type !== "CANVAS_MODE"
    );

    // Add MIXED_MODE with highest priority from the removed rules
    const writingRule = enabledRules.find((r) => r.type === "WRITING_MODE");
    const canvasRule = enabledRules.find((r) => r.type === "CANVAS_MODE");
    const maxPriority = Math.max(
      writingRule?.priority || 0,
      canvasRule?.priority || 0
    );

    // Merge configs from both rules
    const mergedConfig = {
      ...(writingRule?.config || {}),
      ...(canvasRule?.config || {}),
    };

    filtered.push({
      type: "MIXED_MODE",
      enabled: true,
      config: mergedConfig,
      priority: maxPriority,
    });

    return filtered;
  }

  return rules;
}

/**
 * Resolve layout conflicts - only one layout rule can be enabled
 */
function resolveLayoutConflicts(
  rules: NormalizedTemplateRule[]
): NormalizedTemplateRule[] {
  const enabledRules = rules.filter((r) => r.enabled);
  const layoutRules = enabledRules.filter((r) =>
    ["SIDEBAR_NAVIGATION", "SPLIT_PANEL", "THREE_PANEL"].includes(r.type)
  );

  if (layoutRules.length <= 1) {
    return rules;
  }

  // Keep the one with highest priority, or first one if priorities are equal
  const sortedLayoutRules = [...layoutRules].sort(
    (a, b) => (b.priority || 0) - (a.priority || 0)
  );
  const keepRule = sortedLayoutRules[0];

  // Remove all layout rules except the one to keep
  const filtered = rules.filter(
    (r) =>
      !["SIDEBAR_NAVIGATION", "SPLIT_PANEL", "THREE_PANEL"].includes(r.type) ||
      r.type === keepRule.type
  );

  return filtered;
}

/**
 * Deduplicate rules by type - keep the one with highest priority
 */
function deduplicateRules(
  rules: NormalizedTemplateRule[]
): NormalizedTemplateRule[] {
  const ruleMap = new Map<string, NormalizedTemplateRule>();

  for (const rule of rules) {
    const existing = ruleMap.get(rule.type);
    if (!existing) {
      ruleMap.set(rule.type, rule);
    } else {
      // Keep the one with higher priority, or keep existing if priorities are equal
      const existingPriority = existing.priority || 0;
      const newPriority = rule.priority || 0;
      if (newPriority > existingPriority) {
        ruleMap.set(rule.type, rule);
      } else if (newPriority === existingPriority) {
        // If priorities are equal, merge configs and keep enabled if either is enabled
        ruleMap.set(rule.type, {
          ...existing,
          enabled: existing.enabled || rule.enabled,
          config: { ...existing.config, ...rule.config },
        });
      }
    }
  }

  return Array.from(ruleMap.values());
}

/**
 * Process and normalize template rules
 * - Normalizes rule types
 * - Filters invalid rules
 * - Deduplicates by type
 * - Resolves conflicts (content modes, layouts)
 * - Returns clean, valid rules
 */
export function processTemplateRules(
  rules: TemplateRuleInput[]
): NormalizedTemplateRule[] {
  // Step 1: Normalize and filter rules
  const normalizedRules: NormalizedTemplateRule[] = rules
    .map((rule) => {
      const normalizedType = normalizeRuleType(rule.type);

      // Filter out invalid rule types
      if (!VALID_RULE_TYPES.includes(normalizedType as any)) {
        return null;
      }

      return {
        type: normalizedType,
        enabled: rule.enabled,
        config: rule.config || {},
        priority: rule.priority || 0,
      };
    })
    .filter((rule): rule is NormalizedTemplateRule => rule !== null);

  // Step 2: Deduplicate rules by type
  const deduplicated = deduplicateRules(normalizedRules);

  // Step 3: Resolve content mode conflicts (WRITING_MODE + CANVAS_MODE -> MIXED_MODE)
  const contentResolved = resolveContentModeConflicts(deduplicated);

  // Step 4: Resolve layout conflicts (only one layout rule)
  const layoutResolved = resolveLayoutConflicts(contentResolved);

  // Step 5: Final deduplication after conflict resolution
  const finalRules = deduplicateRules(layoutResolved);

  // Step 6: Sort by priority (higher priority first)
  return finalRules.sort((a, b) => (b.priority || 0) - (a.priority || 0));
}

/**
 * Validate rules for conflicts (returns errors if any)
 */
export function validateTemplateRules(rules: NormalizedTemplateRule[]): {
  valid: boolean;
  errors: string[];
} {
  const errors: string[] = [];
  const enabledRules = rules.filter((r) => r.enabled);

  // Check layout rules
  const layoutRules = enabledRules.filter((r) =>
    ["SIDEBAR_NAVIGATION", "SPLIT_PANEL", "THREE_PANEL"].includes(r.type)
  );
  if (layoutRules.length > 1) {
    errors.push(
      "Multiple layout rules cannot be enabled simultaneously. Choose one: SIDEBAR_NAVIGATION, SPLIT_PANEL, or THREE_PANEL"
    );
  }

  // Check content mode rules
  const contentModeRules = enabledRules.filter((r) =>
    ["WRITING_MODE", "CANVAS_MODE", "MIXED_MODE", "STRUCTURED_FORM"].includes(
      r.type
    )
  );
  if (
    contentModeRules.length > 1 &&
    !enabledRules.some((r) => r.type === "MIXED_MODE")
  ) {
    // Check if it's WRITING_MODE + CANVAS_MODE (should be auto-converted)
    const hasWriting = enabledRules.some((r) => r.type === "WRITING_MODE");
    const hasCanvas = enabledRules.some((r) => r.type === "CANVAS_MODE");
    if (hasWriting && hasCanvas) {
      // This should have been auto-converted, but if not, it's an error
      errors.push(
        "WRITING_MODE and CANVAS_MODE cannot be enabled together. Use MIXED_MODE instead."
      );
    } else {
      errors.push(
        "Multiple content mode rules conflict (use MIXED_MODE to combine)"
      );
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}
