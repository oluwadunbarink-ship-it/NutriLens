import { useMemo, useState, useEffect, useCallback } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput } from 'react-native';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/theme-context';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { Sheet } from '@/components/Sheet';
import { SegmentedControl } from '@/components/SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import { searchFoods, POPULAR_FOODS, FOOD_DB, foodToFoodItem, type FoodDBItem } from '@/lib/food-db';
import { createMeal, getFavorites, toggleFavorite, recordRecentFood, getRecentFoods as getRecentFoodsFromStore } from '@/lib/services';
import type { MealType } from '@/lib/types';
import { Search, Star, Plus, History, Flame, X } from 'lucide-react-native';

function getDefaultMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snacks';
}

export default function SearchScreen() {
  const { colors } = useTheme();
  const queryClient = useQueryClient();

  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState<FoodDBItem | null>(null);
  const [multiplier, setMultiplier] = useState(1);
  const [mealType, setMealType] = useState<MealType>(getDefaultMealType());
  const [saving, setSaving] = useState(false);
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      return getFavorites().map((f) => f.name.toLowerCase());
    } catch {
      return [];
    }
  });
  const [recent, setRecent] = useState<ReturnType<typeof getRecentFoodsFromStore>>(() => {
    try {
      return getRecentFoodsFromStore();
    } catch {
      return [];
    }
  });
  const [toast, setToast] = useState<string | null>(null);

  // Auto-dismiss toast
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 2500);
    return () => clearTimeout(t);
  }, [toast]);

  const results = useMemo(() => {
    const q = query.trim();
    if (!q) return POPULAR_FOODS;
    return searchFoods(q);
  }, [query]);

  const isFav = useCallback((name: string) => favorites.includes(name.toLowerCase()), [favorites]);

  const handleToggleFavorite = (item: FoodDBItem) => {
    const added = toggleFavorite({
      name: item.name,
      emoji: item.emoji,
      serving_size: item.serving_size,
      serving_unit: item.serving_unit,
      calories: item.calories,
      protein: item.protein,
      carbs: item.carbs,
      fat: item.fat,
    });
    setFavorites((prev) => (added ? [item.name.toLowerCase(), ...prev] : prev.filter((n) => n !== item.name.toLowerCase())));
    setToast(added ? 'Added to favorites ★' : 'Removed from favorites');
  };

  const openLog = (item: FoodDBItem) => {
    setSelected(item);
    setMultiplier(1);
  };

  const handleLog = async () => {
    if (!selected) return;
    setSaving(true);
    try {
      const base = foodToFoodItem(selected);
      const item = {
        ...base,
        portion_size: Math.round(base.portion_size * multiplier * 10) / 10,
        calories: Math.round(base.calories * multiplier),
        protein: Math.round(base.protein * multiplier * 10) / 10,
        carbs: Math.round(base.carbs * multiplier * 10) / 10,
        fat: Math.round(base.fat * multiplier * 10) / 10,
      };
      await createMeal(mealType, 'manual', [item]);
      recordRecentFood({
        name: selected.name,
        emoji: selected.emoji,
        serving_size: selected.serving_size,
        serving_unit: selected.serving_unit,
        calories: selected.calories,
        protein: selected.protein,
        carbs: selected.carbs,
        fat: selected.fat,
      });
      setRecent(() => getRecentFoodsFromStore());
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      setSelected(null);
      setToast('Meal logged ✓');
    } catch (e: unknown) {
      const msg = e instanceof Error ? e.message : 'Something went wrong';
      setToast(msg);
    } finally {
      setSaving(false);
    }
  };

  const adjustMultiplier = (delta: number) => {
    setMultiplier((m) => Math.min(4, Math.max(0.25, Math.round((m + delta) * 4) / 4)));
  };

  return (
    <View style={[styles.container, { backgroundColor: colors.bg }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text style={[styles.title, { color: colors.text }]}>Food Search</Text>
        <Text style={[styles.subtitle, { color: colors.textSecondary }]}>Find a food, adjust the portion, and log it</Text>

        <View style={[styles.searchBar, { backgroundColor: colors.bgCard, borderColor: colors.border }]}>
          <Search size={18} color={colors.textTertiary} />
          <TextInput
            value={query}
            onChangeText={setQuery}
            placeholder="Search 100+ foods…"
            placeholderTextColor={colors.textTertiary}
            style={[styles.searchInput, { color: colors.text }]}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
            accessibilityLabel="Search foods"
          />
          {query.length > 0 ? (
            <Pressable onPress={() => setQuery('')} hitSlop={8} accessibilityLabel="Clear search">
              <X size={16} color={colors.textTertiary} />
            </Pressable>
          ) : null}
        </View>

        {/* Recent */}
        {!query && recent.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <History size={16} color={colors.textSecondary} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Recent</Text>
            </View>
            <Card style={styles.rowCardWrap}>
              {recent.map((f, i) => (
                <View key={`${f.name}-${i}`}>
                  <Pressable style={styles.row} onPress={() => setSelected(resolveSavedFood(f))} accessibilityRole="button">
                    <View style={[styles.rowIcon, { backgroundColor: colors.bgGlassLight }]}>
                      <Text style={{ fontSize: 20 }}>{f.emoji || '🍽️'}</Text>
                    </View>
                    <View style={styles.rowInfo}>
                      <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                        {f.name}
                      </Text>
                      <Text style={[styles.rowMacros, { color: colors.textTertiary }]}>
                        {f.serving_size} {f.serving_unit} · {f.calories} kcal
                      </Text>
                    </View>
                    <Pressable
                      onPress={() => setSelected(resolveSavedFood(f))}
                      style={[styles.logBtn, { backgroundColor: colors.primarySoft }]}
                      accessibilityLabel={`Log ${f.name}`}
                    >
                      <Plus size={18} color={colors.primary} />
                    </Pressable>
                  </Pressable>
                  {i < recent.length - 1 && <View style={[styles.divider, { backgroundColor: colors.border }]} />}
                </View>
              ))}
            </Card>
          </View>
        )}

        {/* Favorites — horizontal */}
        {!query && favorites.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Star size={16} color={colors.warning} />
              <Text style={[styles.sectionTitle, { color: colors.text }]}>Favorites</Text>
            </View>
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.favScroll}>
              {favorites.map((name) => {
                const fav = FOOD_DB.find((f) => f.name.toLowerCase() === name);
                if (!fav) return null;
                return (
                  <Pressable
                    key={name}
                    onPress={() => openLog(fav)}
                    style={[styles.favChip, { backgroundColor: colors.bgCard, borderColor: colors.border }]}
                  >
                    <Text style={{ fontSize: 22 }}>{fav.emoji}</Text>
                    <Text style={[styles.favName, { color: colors.text }]} numberOfLines={1}>
                      {fav.name}
                    </Text>
                    <Text style={[styles.favCal, { color: colors.textTertiary }]}>{fav.calories} kcal</Text>
                  </Pressable>
                );
              })}
            </ScrollView>
          </View>
        )}

        {/* Popular / Results */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Flame size={16} color={colors.primary} />
            <Text style={[styles.sectionTitle, { color: colors.text }]}>{query ? `${results.length} results` : 'Popular Foods'}</Text>
          </View>
          {results.length === 0 ? (
            <Card style={styles.emptyCard}>
              <Text style={{ fontSize: 28 }}>🔍</Text>
              <Text style={[styles.emptyText, { color: colors.textSecondary }]}>No foods found for "{query}". Try a different search.</Text>
            </Card>
          ) : (
            results.map((item) => (
              <Pressable key={item.id} onPress={() => openLog(item)} accessibilityRole="button">
                <Card style={styles.rowCard}>
                  <View style={styles.row}>
                    <View style={[styles.rowIcon, { backgroundColor: colors.bgGlassLight }]}>
                      <Text style={{ fontSize: 22 }}>{item.emoji}</Text>
                    </View>
                    <View style={styles.rowInfo}>
                      <Text style={[styles.rowName, { color: colors.text }]} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <Text style={[styles.rowMacros, { color: colors.textTertiary }]} numberOfLines={1}>
                        {item.serving_size} {item.serving_unit} · P {item.protein}g · C {item.carbs}g · F {item.fat}g
                      </Text>
                    </View>
                    <Pressable onPress={() => handleToggleFavorite(item)} hitSlop={8} style={styles.favBtn} accessibilityLabel="Toggle favorite">
                      <Star size={18} color={isFav(item.name) ? colors.warning : colors.textTertiary} fill={isFav(item.name) ? colors.warning : 'transparent'} />
                    </Pressable>
                    <Pressable onPress={() => openLog(item)} style={[styles.logBtn, { backgroundColor: colors.primarySoft }]} accessibilityLabel="Log">
                      <Plus size={18} color={colors.primary} />
                    </Pressable>
                  </View>
                </Card>
              </Pressable>
            ))
          )}
        </View>
      </ScrollView>

      {/* Log Sheet */}
      <Sheet visible={!!selected} onClose={() => setSelected(null)} title={selected?.name || 'Log Food'}>
        {selected && (
          <>
            <View style={styles.sheetServing}>
              <Text style={{ fontSize: 40 }}>{selected.emoji}</Text>
              <Text style={[styles.servingText, { color: colors.textSecondary }]}>
                {multiplier} × {selected.serving_size} {selected.serving_unit}
              </Text>
            </View>

            <View style={styles.multiplierRow}>
              <Pressable onPress={() => adjustMultiplier(-0.25)} style={[styles.multBtn, { backgroundColor: colors.bgGlassLight }]} accessibilityLabel="Decrease portion">
                <Text style={{ fontSize: 22, color: colors.textSecondary }}>−</Text>
              </Pressable>
              <Text style={[styles.multLabel, { color: colors.text }]}>{multiplier} servings</Text>
              <Pressable onPress={() => adjustMultiplier(0.25)} style={[styles.multBtn, { backgroundColor: colors.bgGlassLight }]} accessibilityLabel="Increase portion">
                <Plus size={18} color={colors.textSecondary} />
              </Pressable>
            </View>

            {[
              { label: 'Calories', value: Math.round(selected.calories * multiplier), unit: 'kcal', color: colors.primary },
              { label: 'Protein', value: Math.round(selected.protein * multiplier * 10) / 10, unit: 'g', color: colors.protein },
              { label: 'Carbs', value: Math.round(selected.carbs * multiplier * 10) / 10, unit: 'g', color: colors.carbs },
              { label: 'Fat', value: Math.round(selected.fat * multiplier * 10) / 10, unit: 'g', color: colors.fat },
            ].map((macro) => (
              <View key={macro.label} style={styles.macroRow}>
                <Text style={[styles.macroLabel, { color: colors.textSecondary }]}>{macro.label}</Text>
                <Text style={[styles.macroValue, { color: macro.color }]}>
                  {macro.value} {macro.unit}
                </Text>
              </View>
            ))}

            <View style={{ height: spacing.md }} />
            <Text style={[styles.sheetLabel, { color: colors.textSecondary }]}>Meal Type</Text>
            <SegmentedControl
              segments={[
                { label: 'Breakfast', value: 'breakfast' },
                { label: 'Lunch', value: 'lunch' },
                { label: 'Dinner', value: 'dinner' },
                { label: 'Snack', value: 'snacks' },
              ]}
              selectedValue={mealType}
              onSelect={(v) => setMealType(v as MealType)}
            />

            <Button
              label={`Log ${Math.round(selected.calories * multiplier)} kcal`}
              onPress={handleLog}
              loading={saving}
              size="lg"
              icon={<Flame size={18} color="#fff" />}
              style={{ marginTop: spacing.lg }}
            />
          </>
        )}
      </Sheet>

      {toast ? (
        <View style={[styles.toast, { backgroundColor: colors.text }]}>
          <Text style={[styles.toastText, { color: colors.bg }]}>{toast}</Text>
        </View>
      ) : null}
    </View>
  );
}

function resolveSavedFood(f: { name: string; serving_size: number; serving_unit: string; calories: number; protein: number; carbs: number; fat: number; emoji?: string }) {
  const match = FOOD_DB.find((x) => x.name.toLowerCase() === f.name.toLowerCase()) || searchFoods(f.name)[0];
  if (match) return match;
  return {
    id: f.name.toLowerCase().replace(/\s+/g, '-'),
    name: f.name,
    emoji: f.emoji || '🍽️',
    category: 'snacks' as const,
    serving_size: f.serving_size,
    serving_unit: f.serving_unit,
    calories: f.calories,
    protein: f.protein,
    carbs: f.carbs,
    fat: f.fat,
  };
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  searchBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md,
    borderRadius: radius.lg,
    borderWidth: 1,
    marginBottom: spacing.lg,
  },
  searchInput: { flex: 1, ...typography.body },
  section: { marginBottom: spacing.lg },
  sectionHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, marginBottom: spacing.sm },
  sectionTitle: { ...typography.bodyMedium, fontWeight: '700' },
  rowCard: { marginBottom: spacing.sm },
  rowCardWrap: { overflow: 'hidden' },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, paddingVertical: spacing.xs },
  rowIcon: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  rowInfo: { flex: 1, marginRight: spacing.xs },
  rowName: { ...typography.bodyMedium, fontWeight: '600' },
  rowMacros: { ...typography.small, marginTop: 2 },
  favBtn: { padding: spacing.xs },
  logBtn: { width: 36, height: 36, borderRadius: radius.sm, alignItems: 'center', justifyContent: 'center' },
  divider: { height: 1, marginVertical: spacing.sm },
  favScroll: { gap: spacing.md, paddingBottom: spacing.xs },
  favChip: { width: 120, borderRadius: radius.lg, borderWidth: 1, padding: spacing.md, alignItems: 'center' },
  favName: { ...typography.small, fontWeight: '600', marginTop: spacing.sm, textAlign: 'center' },
  favCal: { ...typography.micro, marginTop: 2 },
  emptyCard: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xxl },
  emptyText: { ...typography.body, textAlign: 'center' },
  sheetServing: { alignItems: 'center', gap: spacing.xs, marginBottom: spacing.base },
  servingText: { ...typography.body, fontWeight: '600' },
  multiplierRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: spacing.lg, marginBottom: spacing.lg },
  multBtn: { width: 44, height: 44, borderRadius: radius.md, alignItems: 'center', justifyContent: 'center' },
  multLabel: { ...typography.bodyMedium, fontWeight: '700', minWidth: 110, textAlign: 'center' },
  macroRow: { flexDirection: 'row', justifyContent: 'space-between', paddingVertical: spacing.sm },
  macroLabel: { ...typography.body },
  macroValue: { ...typography.bodyMedium, fontWeight: '700' },
  sheetLabel: { ...typography.small, fontWeight: '600', marginBottom: spacing.sm },
  toast: {
    position: 'absolute',
    bottom: spacing.xxl,
    alignSelf: 'center',
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    borderRadius: radius.pill,
    zIndex: 10,
    shadowColor: '#000',
    shadowOpacity: 0.15,
    shadowRadius: 10,
    elevation: 6,
  },
  toastText: { ...typography.small, fontWeight: '700' },
});
