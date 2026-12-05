import React, { useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { router } from 'expo-router';
import { CameraView, useCameraPermissions } from 'expo-camera';
import ScreenHeader from '@/components/ScreenHeader';
import SimpleButton from '@/components/SimpleButton';
import { colors, cardShadow, spacing } from '@/constants/theme';

const barcodeTypes = ['ean13', 'ean8', 'upc_a', 'upc_e', 'code128', 'qr'];

export default function ScannerScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  // El variable da bey7faz el flash sh8al wala ma2fool.
  const [flashOn, setFlashOn] = useState(false);
  // useRef 3ashan el scan may7salsh marteen wara ba3d.
  const hasScanned = useRef(false);

  function toggleFlash() {
    setFlashOn(!flashOn);
  }

  function handleBarcodeScanned(result) {
    if (hasScanned.current || !result.data) {
      return;
    }
    hasScanned.current = true;
    setFlashOn(false);

    router.replace({
      pathname: '/add-item',
      params: { scannedBarcode: String(result.data) },
    });
  }

  function enterManually() {
    router.back();
  }

  function renderCameraArea() {
    if (!permission) {
      return (
        <View style={styles.messageBox}>
          <ActivityIndicator color={colors.surface} />
          <Text style={styles.messageText}>Checking camera permission...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.messageBox}>
          <Text style={styles.messageTitle}>Camera access needed</Text>
          <Text style={styles.messageText}>
            {permission.canAskAgain
              ? 'Allow the camera so the app can read the barcode.'
              : 'Camera access is off. Turn it on from your phone settings, or enter the item manually.'}
          </Text>
          {permission.canAskAgain ? (
            <SimpleButton
              title="Allow Camera"
              variant="secondary"
              onPress={requestPermission}
              style={styles.permissionButton}
            />
          ) : null}
        </View>
      );
    }

    return (
      <>
        <CameraView
          style={StyleSheet.absoluteFill}
          facing="back"
          enableTorch={flashOn}
          barcodeScannerSettings={{ barcodeTypes }}
          onBarcodeScanned={handleBarcodeScanned}
        />

        <TouchableOpacity
          style={[styles.flashButton, flashOn && styles.flashButtonActive]}
          onPress={toggleFlash}
          activeOpacity={0.7}
          accessibilityLabel={flashOn ? 'Turn flash off' : 'Turn flash on'}
        >
          <Text style={styles.flashText}>{flashOn ? 'ON' : 'F'}</Text>
        </TouchableOpacity>

        <View style={styles.scanningFrame} pointerEvents="none" />
      </>
    );
  }

  return (
    <View style={styles.container}>
      <ScreenHeader title="Scan Barcode" showBack={true} />

      <View style={styles.content}>
        <View style={styles.viewfinder}>{renderCameraArea()}</View>

        <Text style={styles.instructionText}>
          Point the camera at the barcode. The barcode number will be filled in for you.
        </Text>

        <TouchableOpacity
          style={styles.manualLinkContainer}
          onPress={enterManually}
        >
          <Text style={styles.manualLinkText}>Enter manually</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    flex: 1,
    paddingHorizontal: spacing.screen,
    paddingBottom: spacing.screen,
    alignItems: 'center',
  },
  viewfinder: {
    width: '100%',
    height: 360,
    backgroundColor: colors.primaryDark,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    overflow: 'hidden',
    ...cardShadow,
  },
  messageBox: {
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  messageTitle: {
    fontSize: 18,
    fontWeight: '800',
    color: colors.surface,
    marginBottom: 8,
  },
  messageText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.primarySoft,
    textAlign: 'center',
    marginTop: 8,
  },
  permissionButton: {
    marginTop: 16,
    alignSelf: 'stretch',
  },
  flashButton: {
    position: 'absolute',
    top: 14,
    right: 14,
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  flashButtonActive: {
    backgroundColor: colors.accent,
  },
  flashText: {
    fontSize: 13,
    fontWeight: 'bold',
    color: colors.primaryDark,
  },
  scanningFrame: {
    width: '78%',
    height: 140,
    borderWidth: 2,
    borderStyle: 'dashed',
    borderColor: colors.surface,
    borderRadius: 18,
  },
  instructionText: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.mutedText,
    marginVertical: spacing.md,
    textAlign: 'center',
  },
  manualLinkContainer: {
    minHeight: 44,
    justifyContent: 'center',
    paddingHorizontal: 12,
  },
  manualLinkText: {
    fontSize: 15,
    color: colors.primary,
    fontWeight: '600',
    textDecorationLine: 'underline',
  },
});
