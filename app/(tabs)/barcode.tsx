import { useEffect, useRef, useState } from 'react';
import { StyleSheet, View, Text, ScrollView, Pressable, TextInput, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { useQueryClient } from '@tanstack/react-query';
import { useTheme } from '@/lib/theme-context';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { SegmentedControl } from '@/components/SegmentedControl';
import { radius, spacing, typography } from '@/lib/theme';
import { foodByBarcode, foodToFoodItem, type FoodDBItem } from '@/lib/food-db';
import { createMeal, recordRecentFood } from '@/lib/services';
import type { MealType } from '@/lib/types';
import { ScanBarcode, Search, Loader, Check } from 'lucide-react-native';

function getDefaultMealType(): MealType {
  const hour = new Date().getHours();
  if (hour < 11) return 'breakfast';
  if (hour < 15) return 'lunch';
  if (hour < 21) return 'dinner';
  return 'snacks';
}

export default function BarcodeScreen() {
  const { colors } = useTheme();
  const router = useRouter();
  const queryClient = useQueryClient();
  const [permission, requestPermission] = useCameraPermissions();
  const [code, setCode] = useState('');
  const [manualCode, setManualCode] = useState('');
  const [result, setResult] = useState<FoodDBItem | null>(null);
  const [notFound, setNotFound] = useState(false);
  const [checking, setChecking] = useState(false);
  const [mealType, setMealType] = useState<MealType>(getDefaultMealType());
  const [saving, setSaving] = useState(false);
  const isWeb = Platform.OS === 'web';
  const scannedRef = useRef(false);

  const handleCode = (raw: string | null) => {
    if (!raw) return;
    const normalized = raw.trim();
    if (!normalized) return;
    setCode(normalized);
    const match = foodByBarcode(normalized);
    if (match) {
      setResult(match);
      setNotFound(false);
      scannedRef.current = true;
    } else {
      setResult(null);
      setNotFound(true);
    }
  };

  useEffect(() => {
    if (!isWeb && permission && !permission.granted) {
      requestPermission();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const handleBarcodeScanned = (scan: BarcodeScanningResult) => {
    if (scannedRef.current || !scan.data) return;
    scannedRef.current = true;
    handleCode(scan.data);
  };

  const handleManualLookup = () => {
    setChecking(true);
    setTimeout(() => {
      handleCode(manualCode);
      setChecking(false);
    }, 250);
  };

  const handleLog = async () => {
    if (!result) return;
    setSaving(true);
    try {
      const item = foodToFoodItem(result);
      await createMeal(mealType, 'barcode', [item]);
      recordRecentFood({
        name: result.name,
        emoji: result.emoji,
        serving_size: result.serving_size,
        serving_unit: result.serving_unit,
        calories: result.calories,
        protein: result.protein,
        carbs: result.carbs,
        fat: result.fat,
      });
      queryClient.invalidateQueries({ queryKey: ['meals'] });
      setResult(null);
      setCode('');
      setManualCode('');
    } catch (e: any) {
      setCode(e.message || 'Failed to log');
    } finally {
      setSaving(false);
    }
  };

  const resetScanner = () => {
    scannedRef.current = false;
    setResult(null);
    setNotFound(false);
    setCode('');
  };

  return (
    <ScrollView
      style={[styles.container, { backgroundColor: colors.bg }]}
      contentContainerStyle={styles.content}
      keyboardShouldPersistTaps="handled"
    >
      <Text style={[styles.title, { color: colors.text }]}>Scan Barcode</Text>
      <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
        Point your camera at a product barcode
      </Text>

      {/* Camera area */}
      {!isWeb ? (
        <View style={[styles.cameraWrap, { borderColor: colors.border }]}>
          {!permission?.granted ? (
            <View style={styles.cameraFallback}>
              <ScanBarcode size={40} color={colors.textTertiary} />
              <Text style={[styles.cameraHint, { color: colors.textSecondary }]}>
                Camera access is needed to scan barcodes.
              </Text>
              <Button label="Grant Permission" onPress={() => requestPermission()} variant="secondary" size="sm" style={{ maxWidth: 220 }} />
            </View>
          ) : (
            <>
              <CameraView
                style={styles.camera}
                facing="back"
                barcodeScannerSettings={{
                  barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'code39'],
                }}
                onBarcodeScanned={handleBarcodeScanned}
              />
              <View style={[styles.scanOverlay, { borderColor: 'rgba(52,211,153,0.7)' }]} />
              <View style={styles.scanHint}>
                <Loader size={14} color="#fff" />
                <Text style={styles.scanHintText}>{code ? `Code: ${code}` : 'Align the barcode inside the frame'}</Text>
              </View>
            </>
          )}
        </View>
      ) : (
        <Card style={styles.webCard}>
          <View style={styles.webIcon}>
            <ScanBarcode size={32} color={colors.primary} />
          </View>
          <Text style={[styles.webTitle, { color: colors.text }]}>Enter a barcode manually</Text>
          <Text style={[styles.webDesc, { color: colors.textSecondary }]}>
            Camera barcode scanning is available in the mobile app. On the web, type
            the product code (found under the barcode) below.
          </Text>
          <TextInput
            value={manualCode}
            onChangeText={setManualCode}
            placeholder="e.g. 04900000617378"
            placeholderTextColor={colors.textTertiary}
            keyboardType="numeric"
            style={[styles.manualInput, { color: colors.text, borderColor: colors.border, backgroundColor: colors.bgGlassLight }]}
          />
          <Button
            label="Look up product"
            onPress={handleManualLookup}
            loading={checking}
            size="lg"
            icon={<Search size={18} color="#fff" />}
          />
        </Card>
      )}

      {/* Result */}
      {result && (
        <Card style={styles.resultCard}>
          <View style={styles.resultHeader}>
            <Text style={{ fontSize: 34 }}>{result.emoji}</Text>
            <View style={styles.resultInfo}>
              <Text style={[styles.resultName, { color: colors.text }]}>{result.name}</Text>
              <Text style={[styles.resultMeta, { color: colors.textTertiary }]}>
                {result.serving_size} {result.serving_unit} per serving
              </Text>
            </View>
          </View>
          <View style={[styles.resultMacros, { backgroundColor: colors.bgGlassLight }]}>
            <View style={styles.macroItem}>
              <Text style={[styles.macroLabel, { color: colors.textTertiary }]}>Calories</Text>
              <Text style={[styles.macroValue, { color: colors.primary }]}>{result.calories}</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={[styles.macroLabel, { color: colors.textTertiary }]}>Protein</Text>
              <Text style={[styles.macroValue, { color: colors.protein }]}>{result.protein}g</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={[styles.macroLabel, { color: colors.textTertiary }]}>Carbs</Text>
              <Text style={[styles.macroValue, { color: colors.carbs }]}>{result.carbs}g</Text>
            </View>
            <View style={styles.macroItem}>
              <Text style={[styles.macroLabel, { color: colors.textTertiary }]}>Fat</Text>
              <Text style={[styles.macroValue, { color: colors.fat }]}>{result.fat}g</Text>
            </View>
          </View>

          <Text style={[styles.mealLabel, { color: colors.textSecondary }]}>Meal Type</Text>
          <SegmentedControl
            segments={[
              { label: 'Bfast', value: 'breakfast' },
              { label: 'Lunch', value: 'lunch' },
              { label: 'Dinner', value: 'dinner' },
              { label: 'Snack', value: 'snacks' },
            ]}
            selectedValue={mealType}
            onSelect={(v) => setMealType(v as MealType)}
          />

          <View style={styles.resultActions}>
            <Button
              label={`Log ${result.calories} kcal`}
              onPress={handleLog}
              loading={saving}
              size="lg"
              icon={<Check size={18} color="#fff" />}
              style={{ flex: 1 }}
            />
            <Pressable onPress={resetScanner} style={[styles.rescanBtn, { borderColor: colors.border }]}>
              <Text style={[styles.rescanText, { color: colors.textSecondary }]}>Scan another</Text>
            </Pressable>
          </View>
        </Card>
      )}

      {notFound && (
        <Card style={styles.notFoundCard}>
          <Text style={{ fontSize: 30 }}>❓</Text>
          <Text style={[styles.notFoundTitle, { color: colors.text }]}>Product not found</Text>
          <Text style={[styles.notFoundDesc, { color: colors.textSecondary }]}>
            We don't have "{code}" in our demo database. Search for the food by name instead.
          </Text>
          <Button
            label="Search by name"
            onPress={() => router.push('/(tabs)/search')}
            variant="secondary"
            size="md"
            icon={<Search size={18} color={colors.text} />}
          />
          {!isWeb && (
            <Pressable onPress={resetScanner} style={styles.tryAgain}>
              <Text style={[styles.tryAgainText, { color: colors.primary }]}>Try scanning again</Text>
            </Pressable>
          )}
        </Card>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1 },
  content: { padding: spacing.base, paddingBottom: spacing.xxxl },
  title: { ...typography.heading, fontWeight: '700' },
  subtitle: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  cameraWrap: {
    height: 360,
    borderRadius: radius.xl,
    borderWidth: 1,
    overflow: 'hidden',
    marginBottom: spacing.lg,
  },
  camera: { flex: 1 },
  cameraFallback: { flex: 1, alignItems: 'center', justifyContent: 'center', gap: spacing.md, padding: spacing.xl },
  cameraHint: { ...typography.body, textAlign: 'center' },
  scanOverlay: {
    position: 'absolute',
    top: '35%',
    left: '15%',
    right: '15%',
    height: 90,
    borderRadius: radius.md,
    borderWidth: 2,
  },
  scanHint: {
    position: 'absolute',
    bottom: spacing.base,
    alignSelf: 'center',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: 'rgba(0,0,0,0.55)',
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  scanHintText: { ...typography.small, color: '#fff', fontWeight: '600' },
  webCard: { marginBottom: spacing.lg },
  webIcon: {
    width: 64,
    height: 64,
    borderRadius: radius.lg,
    backgroundColor: 'rgba(52,211,153,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.md,
  },
  webTitle: { ...typography.subheading, fontWeight: '700' },
  webDesc: { ...typography.body, marginTop: spacing.xs, marginBottom: spacing.lg },
  manualInput: {
    ...typography.body,
    borderWidth: 1,
    borderRadius: radius.md,
    paddingHorizontal: spacing.base,
    paddingVertical: spacing.md + 2,
    marginBottom: spacing.md,
    letterSpacing: 1,
  },
  resultCard: { marginBottom: spacing.lg },
  resultHeader: { flexDirection: 'row', alignItems: 'center', gap: spacing.base, marginBottom: spacing.base },
  resultInfo: { flex: 1 },
  resultName: { ...typography.subheading, fontWeight: '700' },
  resultMeta: { ...typography.small, marginTop: 2 },
  resultMacros: {
    flexDirection: 'row',
    borderRadius: radius.md,
    padding: spacing.base,
    justifyContent: 'space-between',
    marginBottom: spacing.base,
  },
  macroItem: { alignItems: 'center', gap: 4 },
  macroLabel: { ...typography.micro },
  macroValue: { ...typography.bodyMedium, fontWeight: '700' },
  mealLabel: { ...typography.small, fontWeight: '600', marginBottom: spacing.sm },
  resultActions: { flexDirection: 'row', alignItems: 'center', gap: spacing.md, marginTop: spacing.lg },
  rescanBtn: { paddingHorizontal: spacing.base, paddingVertical: spacing.base, borderRadius: radius.md, borderWidth: 1 },
  rescanText: { ...typography.small, fontWeight: '600' },
  notFoundCard: { alignItems: 'center', gap: spacing.sm, paddingVertical: spacing.xl },
  notFoundTitle: { ...typography.subheading, fontWeight: '700' },
  notFoundDesc: { ...typography.body, textAlign: 'center' },
  tryAgain: { marginTop: spacing.sm, padding: spacing.sm },
  tryAgainText: { ...typography.small, fontWeight: '700' },
});