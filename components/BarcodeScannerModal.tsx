import Ionicons from '@expo/vector-icons/Ionicons';
import { CameraView, useCameraPermissions } from 'expo-camera';
import React, { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Modal,
  Pressable,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface BarcodeScannerModalProps {
  visible: boolean;
  onClose: () => void;
  onProductScanned: (code: string) => void;
}

export default function BarcodeScannerModal({
  visible,
  onClose,
  onProductScanned,
}: BarcodeScannerModalProps) {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [scannedCode, setScannedCode] = useState<string | null>(null);

  // Reset scanner state when modal opens/closes
  useEffect(() => {
    if (visible) {
      setScanned(false);
      setScannedCode(null);
    }
  }, [visible]);

  const handleBarcodeScanned = ({ data }: { data: string }) => {
    setScanned(true);
    setScannedCode(data);
    onProductScanned(data);
    onClose();
  };

  const handleConfirmProduct = () => {
    if (scannedCode) {
      onProductScanned(scannedCode);
      onClose();
    }
  };

  const renderContent = () => {
    if (!permission) {
      return (
        <View style={styles.centered}>
          <ActivityIndicator size="large" color="#007A4B" />
          <Text style={styles.statusText}>Iniciando cámara...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <SafeAreaView style={styles.permissionContainer}>
          <View style={styles.permissionContent}>
            <View style={styles.iconWrapper}>
              <Ionicons name="camera-outline" size={48} color="#007A4B" />
            </View>
            <Text style={styles.permissionTitle}>Permiso de Cámara</Text>
            <Text style={styles.permissionDesc}>
              Para poder escanear el código de barras de los productos, necesitamos acceso a la cámara de tu dispositivo.
            </Text>
            <Pressable style={styles.button} onPress={requestPermission}>
              <Text style={styles.buttonText}>Conceder Permiso</Text>
            </Pressable>
            <Pressable style={styles.textButton} onPress={onClose}>
              <Text style={styles.textButtonText}>Cancelar</Text>
            </Pressable>
          </View>
        </SafeAreaView>
      );
    }

    return (
      <View style={styles.cameraWrapper}>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          onBarcodeScanned={scanned ? undefined : handleBarcodeScanned}
        />

        {/* ── CAMERA OVERLAY GRID ── */}
        <View style={styles.overlayContainer}>
          {/* Top Bar */}
          <View style={styles.overlayHeader}>
            <Pressable style={styles.closeBtn} onPress={onClose}>
              <Ionicons name="close" size={26} color="#FFF" />
            </Pressable>
            <Text style={styles.headerTitle}>Escanear Producto</Text>
            <View style={{ width: 40 }} />
          </View>

          {/* Center frame */}
          <View style={styles.middleRow}>
            <View style={styles.outerFill} />
            <View style={styles.reticleContainer}>
              <View style={styles.reticleFrame}>
                {/* Reticle Corner Markers */}
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />

                {scanned && (
                  <View style={styles.scannedBanner}>
                    <Ionicons name="checkmark-circle" size={24} color="#FFF" style={{ marginRight: 6 }} />
                    <Text style={styles.scannedText}>Código Detectado</Text>
                  </View>
                )}
              </View>
            </View>
            <View style={styles.outerFill} />
          </View>

          {/* Bottom Controls */}
          <View style={styles.bottomContainer}>
            <Text style={styles.instructions}>
              Alinea el código de barras dentro del recuadro
            </Text>
          </View>
        </View>
      </View>
    );
  };

  return (
    <Modal
      visible={visible}
      animationType="slide"
      presentationStyle="fullScreen"
      onRequestClose={onClose}
    >
      <View style={styles.container}>{renderContent()}</View>
    </Modal>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  centered: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#000000',
  },
  statusText: {
    color: '#FFF',
    marginTop: 14,
    fontSize: 15,
  },
  permissionContainer: {
    flex: 1,
    backgroundColor: '#FFF',
    justifyContent: 'center',
  },
  permissionContent: {
    paddingHorizontal: 30,
    alignItems: 'center',
  },
  iconWrapper: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: '#E8F5E9',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 24,
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: '800',
    color: '#11181C',
    marginBottom: 12,
    textAlign: 'center',
  },
  permissionDesc: {
    fontSize: 15,
    color: '#687076',
    textAlign: 'center',
    lineHeight: 22,
    marginBottom: 36,
  },
  button: {
    backgroundColor: '#007A4B',
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    width: '100%',
    alignItems: 'center',
    shadowColor: '#007A4B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  buttonText: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  textButton: {
    marginTop: 16,
    paddingVertical: 8,
  },
  textButtonText: {
    color: '#687076',
    fontSize: 15,
    fontWeight: '600',
  },
  cameraWrapper: {
    flex: 1,
    position: 'relative',
  },
  overlayContainer: {
    position: 'absolute',
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-between',
  },
  overlayHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 54,
    paddingHorizontal: 16,
    paddingBottom: 16,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  closeBtn: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.15)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  headerTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
  },
  middleRow: {
    flex: 1,
    flexDirection: 'row',
  },
  outerFill: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  reticleContainer: {
    width: 280,
    height: 200,
    alignSelf: 'center',
  },
  reticleFrame: {
    width: '100%',
    height: '100%',
    position: 'relative',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 24,
    height: 24,
    borderColor: '#007A4B',
  },
  topLeft: {
    top: 0,
    left: 0,
    borderLeftWidth: 4,
    borderTopWidth: 4,
    borderTopLeftRadius: 8,
  },
  topRight: {
    top: 0,
    right: 0,
    borderRightWidth: 4,
    borderTopWidth: 4,
    borderTopRightRadius: 8,
  },
  bottomLeft: {
    bottom: 0,
    left: 0,
    borderLeftWidth: 4,
    borderBottomWidth: 4,
    borderBottomLeftRadius: 8,
  },
  bottomRight: {
    bottom: 0,
    right: 0,
    borderRightWidth: 4,
    borderBottomWidth: 4,
    borderBottomRightRadius: 8,
  },
  scannedBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#007A4B',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  scannedText: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
  },
  bottomContainer: {
    backgroundColor: 'rgba(0,0,0,0.6)',
    paddingBottom: 48,
    paddingHorizontal: 24,
    paddingTop: 24,
    alignItems: 'center',
  },
  instructions: {
    color: '#FFF',
    fontSize: 14,
    textAlign: 'center',
    marginBottom: 20,
    fontWeight: '500',
    opacity: 0.9,
  },
  actionsRow: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  retryBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 12,
    justifyContent: 'center',
  },
  retryBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '600',
  },
  submitBtn: {
    flexDirection: 'row',
    backgroundColor: '#007A4B',
    paddingVertical: 14,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    shadowColor: '#007A4B',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 3,
  },
  disabledSubmitBtn: {
    backgroundColor: '#1E1E1E',
    shadowOpacity: 0,
    elevation: 0,
  },
  submitBtnText: {
    color: '#FFF',
    fontSize: 15,
    fontWeight: '700',
  },
});
