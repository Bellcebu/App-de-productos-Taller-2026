import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import Ionicons from '@expo/vector-icons/Ionicons';
import React from 'react';
import { StyleSheet, View } from 'react-native';


export function formatNum(val?: number, decimals = 1): string {
    if (val === undefined || val === null) return '—';
    return val % 1 === 0 ? `${val}` : val.toFixed(decimals);
}

export function formatUnit(val?: number, unit = 'g'): string {
    const formatted = formatNum(val);
    return formatted === '—' ? '—' : `${formatted}${unit}`;
}


function NutrientRow({ label, value }: { label: string; value: string }) {
    const isDark = useColorScheme() === 'dark';
    return (
        <View style={[rowStyles.row, isDark && rowStyles.darkRow]}>
            <ThemedText style={rowStyles.label}>{label}</ThemedText>
            <ThemedText style={rowStyles.value}>{value}</ThemedText>
        </View>
    );
}

function SubNutrientRow({ label, value }: { label: string; value: string }) {
    const isDark = useColorScheme() === 'dark';
    return (
        <View style={[rowStyles.row, rowStyles.sub, isDark && rowStyles.darkRow]}>
            <ThemedText style={[rowStyles.label, rowStyles.subLabel]} lightColor="#687076" darkColor="#8A9099">
                {label}
            </ThemedText>
            <ThemedText style={rowStyles.value}>{value}</ThemedText>
        </View>
    );
}


interface NutritionalTableProps {
    nutriments: any;
    servingSize?: string;
}

export default function NutritionalTable({ nutriments, servingSize }: NutritionalTableProps) {
    const isDark = useColorScheme() === 'dark';

    if (!nutriments) return null;

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name="bar-chart" size={18} color="#007A4B" style={{ marginRight: 6 }} />
                <ThemedText style={styles.sectionTitle}>
                    Valores nutricionales{servingSize ? ` (por ${servingSize})` : ' (por 100g)'}
                </ThemedText>
            </View>

            <View style={[styles.tableHeader, isDark && styles.darkTableHeader]}>
                <ThemedText style={styles.tableHeaderText} lightColor="#687076" darkColor="#9BA1A6">Nutriente</ThemedText>
                <ThemedText style={styles.tableHeaderText} lightColor="#687076" darkColor="#9BA1A6">por 100g</ThemedText>
            </View>

            <NutrientRow
                label="Energía"
                value={`${formatNum(nutriments.energy_kcal_100g ?? (nutriments.energy_100g ? Math.round(nutriments.energy_100g / 4.184) : undefined), 0)} kcal / ${formatNum(nutriments.energy_100g, 0)} kJ`}
            />
            <NutrientRow label="Grasas" value={formatUnit(nutriments.fat_100g)} />
            <SubNutrientRow label="de las cuales saturadas" value={formatUnit(nutriments.saturated_fat_100g)} />
            <NutrientRow label="Carbohidratos" value={formatUnit(nutriments.carbohydrates_100g)} />
            <SubNutrientRow label="de los cuales azúcares" value={formatUnit(nutriments.sugars_100g)} />
            {nutriments.fiber_100g !== undefined && (
                <NutrientRow label="Fibra" value={formatUnit(nutriments.fiber_100g)} />
            )}
            <NutrientRow label="Proteínas" value={formatUnit(nutriments.proteins_100g)} />
            <NutrientRow label="Sal" value={formatUnit(nutriments.salt_100g)} />
        </View>
    );
}

const styles = StyleSheet.create({
    section: { marginBottom: 24 },
    sectionHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
    sectionTitle: { fontSize: 16, fontWeight: '700' },
    tableHeader: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 6,
        backgroundColor: '#F5F5F7',
        borderRadius: 8,
        marginBottom: 4,
    },
    darkTableHeader: { backgroundColor: '#2C2C2E' },
    tableHeaderText: { fontSize: 11, fontWeight: '600', textTransform: 'uppercase', letterSpacing: 0.5 },
});

const rowStyles = StyleSheet.create({
    row: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        paddingHorizontal: 12,
        paddingVertical: 10,
        borderBottomWidth: 1,
        borderBottomColor: '#F0F0F0',
    },
    darkRow: { borderBottomColor: '#2A2A2A' },
    sub: { paddingLeft: 24 },
    label: { fontSize: 14, flex: 1 },
    subLabel: { fontSize: 13 },
    value: { fontSize: 14, fontWeight: '600' },
});