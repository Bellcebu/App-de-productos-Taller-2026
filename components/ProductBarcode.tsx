import { ThemedText } from '@/components/themed-text';
import { useColorScheme } from '@/hooks/use-color-scheme';
import Ionicons from '@expo/vector-icons/Ionicons';
import { Image } from 'expo-image';
import React from 'react';
import { Platform, StyleSheet, View } from 'react-native';

interface ProductBarcodeProps {
    code?: string;
}

export default function ProductBarcode({ code }: ProductBarcodeProps) {
    const isDark = useColorScheme() === 'dark';

    if (!code) return null;

    return (
        <View style={styles.section}>
            <View style={styles.sectionHeader}>
                <Ionicons name="barcode-outline" size={18} color="#007A4B" style={{ marginRight: 6 }} />
                <ThemedText style={styles.sectionTitle}>Código de barras</ThemedText>
            </View>
            <View style={[styles.barcodeBox, isDark && styles.darkBarcodeBox]}>
                <View style={styles.imageWrapper}>
                    <Image
                        source={{ uri: `https://bwipjs-api.metafloor.com/?bcid=code128&text=${code}&scale=2&includetext=false` }}
                        style={styles.barcodeImage}
                        contentFit="contain"
                    />
                </View>
                <ThemedText style={styles.barcodeNumber} lightColor="#687076" darkColor="#9BA1A6">
                    {code}
                </ThemedText>
            </View>
        </View>
    );
}

const styles = StyleSheet.create({
    section: {
        marginBottom: 24
    },
    sectionHeader: {
        flexDirection: 'row',
        alignItems: 'center',
        marginBottom: 10
    },
    sectionTitle: {
        fontSize: 16,
        fontWeight: '700'
    },
    barcodeBox: {
        backgroundColor: '#F5F5F7',
        borderRadius: 16,
        paddingVertical: 20,
        paddingHorizontal: 16,
        alignItems: 'center',
    },
    darkBarcodeBox: {
        backgroundColor: '#2C2C2E'
    },
    imageWrapper: {
        backgroundColor: '#FFFFFF',
        paddingVertical: 10,
        paddingHorizontal: 1,
        borderRadius: 8,
        alignItems: 'center',
        justifyContent: 'center',
    },
    barcodeImage: {
        width: 110,
        height: 50
    },
    barcodeNumber: {
        marginTop: 12,
        fontSize: 13,
        letterSpacing: 2,
        fontFamily: Platform.OS === 'ios' ? 'Courier' : 'monospace',
    },
});