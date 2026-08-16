import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, LayoutAnimation, Platform, UIManager, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import { scannerService } from '../services/scannerService';
import { openFoodFactsService } from '../services/openFoodFactsService';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ScannerScreen({ navigation }) {
  const [scanMode, setScanMode] = useState('barcode'); // 'barcode' or 'label'
  const [flashOn, setFlashOn] = useState(false);
  const [loading, setLoading] = useState(false);
  const [scanned, setScanned] = useState(false);

  // Camera permissions hook
  const [permission, requestPermission] = useCameraPermissions();

  // Animation values
  const laserTranslateY = useRef(new Animated.Value(0)).current;

  // Change modes with animation
  const handleModeChange = (mode) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setScanMode(mode);
    setScanned(false); // Reset scan state when switching modes
  };

  // Start laser loop animation
  useEffect(() => {
    laserTranslateY.setValue(0);
    const endVal = scanMode === 'barcode' ? 95 : 225;

    const anim = Animated.loop(
      Animated.sequence([
        Animated.timing(laserTranslateY, {
          toValue: endVal,
          duration: 1500,
          useNativeDriver: true,
        }),
        Animated.timing(laserTranslateY, {
          toValue: 5,
          duration: 1500,
          useNativeDriver: true,
        })
      ])
    );
    
    anim.start();
    return () => anim.stop();
  }, [scanMode]);

  // Real Barcode scanned trigger handler
  const handleBarcodeScanned = async ({ type, data }) => {
    setScanned(true);
    setLoading(true);
    try {
      // Fetch product details from real Open Food Facts API
      const result = await openFoodFactsService.fetchProductByBarcode(data);
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });
    } catch (error) {
      Alert.alert(
        "Product Not Found",
        "We couldn't find this product in the Open Food Facts database. Try scanning the nutrition label instead.",
        [{ text: "Scan Again", onPress: () => setScanned(false) }]
      );
    } finally {
      setLoading(false);
    }
  };

  // Simulated Trigger handler supporting real APIs
  const triggerScanResult = async (type, payload) => {
    setLoading(true);
    try {
      let result;
      if (type === 'barcode') {
        // Run API check for barcodes (even mock ones call the real API in this step!)
        // If payload is standard mock string, fall back to scannerService mock values
        if (payload.length > 5 && (payload.startsWith('890') || payload.startsWith('762') || payload.startsWith('544'))) {
          result = await openFoodFactsService.fetchProductByBarcode(payload);
        } else {
          result = await scannerService.scanBarcode(payload);
        }
      } else {
        result = await scannerService.scanLabel(payload);
      }
      
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });
    } catch (error) {
      Alert.alert(
        "Scan Resolution Error",
        "Unable to fetch product details from API. Please verify your network connection.",
        [{ text: "Retry", onPress: () => setScanned(false) }]
      );
    } finally {
      setLoading(false);
      setScanned(false);
    }
  };

  const handlePickFromGallery = () => {
    if (scanMode === 'barcode') {
      triggerScanResult('barcode', '7622300744611'); // Simulate scanning real Oreo cookies barcode
    } else {
      triggerScanResult('label', 'orange_juice'); // Simulate picking orange juice ingredients label
    }
  };

  // Render viewfinder overlay with real CameraView inside
  const renderCameraViewframe = () => {
    if (!permission) {
      return (
        <View style={styles.placeholderCamera}>
          <ActivityIndicator size="small" color={COLORS.primary} />
          <Text style={styles.placeholderCameraText}>Initializing camera...</Text>
        </View>
      );
    }

    if (!permission.granted) {
      return (
        <View style={styles.permissionCameraBox}>
          <Text style={styles.permissionEmoji}>📷</Text>
          <Text style={styles.permissionText}>Camera Access Required</Text>
          <TouchableOpacity style={styles.grantBtn} onPress={requestPermission}>
            <Text style={styles.grantBtnText}>Grant Access</Text>
          </TouchableOpacity>
        </View>
      );
    }

    return (
      <CameraView
        style={StyleSheet.absoluteFillObject}
        facing="back"
        barcodeScannerSettings={{
          barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'],
        }}
        onBarcodeScanned={scanned || scanMode !== 'barcode' ? undefined : handleBarcodeScanned}
        enableTorch={flashOn}
      />
    );
  };

  return (
    <View style={styles.container}>
      {/* Loading Overlay */}
      {loading && (
        <View style={styles.loadingOverlay}>
          <ActivityIndicator size="large" color={COLORS.primary} />
          <Text style={styles.loadingOverlayText}>Analyzing Product Details...</Text>
        </View>
      )}

      {/* Top Camera Controls bar */}
      <View style={styles.controlsBar}>
        <TouchableOpacity
          style={styles.controlBtn}
          onPress={() => navigation.goBack()}
          activeOpacity={0.7}
        >
          <Text style={styles.controlBtnText}>✕ Close</Text>
        </TouchableOpacity>
        
        <TouchableOpacity
          style={[styles.controlBtn, flashOn && styles.controlBtnActive]}
          onPress={() => setFlashOn(!flashOn)}
          activeOpacity={0.7}
        >
          <Text style={[styles.controlBtnText, flashOn && styles.controlBtnTextActive]}>
            {flashOn ? '⚡ Flash ON' : '⚡ Flash OFF'}
          </Text>
        </TouchableOpacity>
      </View>

      {/* Mode Tabs */}
      <View style={styles.modeTabsContainer}>
        <View style={styles.modeTabs}>
          <TouchableOpacity
            style={[styles.modeTab, scanMode === 'barcode' && styles.modeTabActive]}
            onPress={() => handleModeChange('barcode')}
            activeOpacity={0.8}
          >
            <Text style={[styles.modeTabText, scanMode === 'barcode' && styles.modeTabTextActive]}>
              Barcode Scan
            </Text>
          </TouchableOpacity>
          
          <TouchableOpacity
            style={[styles.modeTab, scanMode === 'label' && styles.modeTabActive]}
            onPress={() => handleModeChange('label')}
            activeOpacity={0.8}
          >
            <Text style={[styles.modeTabText, scanMode === 'label' && styles.modeTabTextActive]}>
              Food Label OCR
            </Text>
          </TouchableOpacity>
        </View>
      </View>

      {/* Scanning Viewfinder Frame Area */}
      <View style={styles.viewfinderWrapper}>
        <View style={[
          styles.viewfinder,
          scanMode === 'barcode' ? styles.viewfinderBarcode : styles.viewfinderLabel
        ]}>
          {/* Inject Camera View in viewfinder */}
          {renderCameraViewframe()}

          {/* Scanning box corners */}
          <View style={styles.cornerTopLeft} />
          <View style={styles.cornerTopRight} />
          <View style={styles.cornerBottomLeft} />
          <View style={styles.cornerBottomRight} />

          {/* Red line indicator for Barcode */}
          {scanMode === 'barcode' && <View style={styles.barcodeCenterLine} />}
          
          <Animated.View style={[
            styles.laserLine,
            scanMode === 'barcode' ? styles.laserRed : styles.laserGreen,
            { transform: [{ translateY: laserTranslateY }] }
          ]} />
        </View>

        <Text style={styles.instructionText}>
          {scanMode === 'barcode'
            ? 'Align barcode inside the frame to scan'
            : 'Position ingredients label text within the frame'}
        </Text>
      </View>

      {/* Interactive Mock simulation drawer at bottom */}
      <View style={styles.bottomSection}>
        <Text style={styles.simulationHeader}>Simulate Real API Barcode Scans</Text>
        
        <View style={styles.simulationActions}>
          {scanMode === 'barcode' ? (
            <>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '7622300744611')} // Oreo
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Oreo</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '8901058002317')} // Maggi Noodles
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Maggi</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '5449000000996')} // Coca-Cola
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Coke</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'orange_juice')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan OJ Label</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'potato_chips')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Chips Label</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'instant_noodles')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Noodle Label</Text>
              </TouchableOpacity>
            </>
          )}
        </View>

        <TouchableOpacity
          style={styles.galleryBtn}
          onPress={handlePickFromGallery}
          activeOpacity={0.8}
        >
          <Text style={styles.galleryBtnText}>🖼️ Choose image from gallery</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0F172A',
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(15, 23, 42, 0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 99,
  },
  loadingOverlayText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: FONTS.bold,
    marginTop: SPACING.md,
  },
  controlsBar: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.lg,
    paddingBottom: SPACING.sm,
    backgroundColor: 'rgba(15, 23, 42, 0.8)',
  },
  controlBtn: {
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 8,
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
  },
  controlBtnActive: {
    backgroundColor: '#FEF3C7',
  },
  controlBtnText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: FONTS.semibold,
  },
  controlBtnTextActive: {
    color: '#D97706',
  },
  modeTabsContainer: {
    alignItems: 'center',
    marginVertical: SPACING.sm,
  },
  modeTabs: {
    flexDirection: 'row',
    backgroundColor: 'rgba(255, 255, 255, 0.1)',
    borderRadius: 12,
    padding: 2,
    width: '85%',
  },
  modeTab: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    borderRadius: 10,
  },
  modeTabActive: {
    backgroundColor: COLORS.primary,
  },
  modeTabText: {
    color: '#94A3B8',
    fontSize: 13,
    fontWeight: FONTS.semibold,
  },
  modeTabTextActive: {
    color: '#FFFFFF',
    fontWeight: FONTS.bold,
  },
  viewfinderWrapper: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  viewfinder: {
    backgroundColor: '#020617',
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.15)',
    borderRadius: 16,
    position: 'relative',
    overflow: 'hidden',
  },
  viewfinderBarcode: {
    width: '85%',
    height: 110,
  },
  viewfinderLabel: {
    width: '80%',
    height: 240,
  },
  placeholderCamera: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E293B',
  },
  placeholderCameraText: {
    color: '#94A3B8',
    fontSize: 12,
    marginTop: 8,
  },
  permissionCameraBox: {
    ...StyleSheet.absoluteFillObject,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#1E293B',
    padding: SPACING.md,
  },
  permissionEmoji: {
    fontSize: 32,
    marginBottom: 8,
  },
  permissionText: {
    color: '#E2E8F0',
    fontSize: 12,
    fontWeight: FONTS.semibold,
    textAlign: 'center',
    marginBottom: 12,
  },
  grantBtn: {
    backgroundColor: COLORS.primary,
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 8,
  },
  grantBtnText: {
    color: '#FFFFFF',
    fontSize: 11,
    fontWeight: FONTS.bold,
  },
  cornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.primary,
    zIndex: 10,
  },
  cornerTopRight: {
    position: 'absolute',
    top: 0,
    right: 0,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.primary,
    zIndex: 10,
  },
  cornerBottomLeft: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.primary,
    zIndex: 10,
  },
  cornerBottomRight: {
    position: 'absolute',
    bottom: 0,
    right: 0,
    width: 20,
    height: 20,
    borderBottomWidth: 3,
    borderRightWidth: 3,
    borderColor: COLORS.primary,
    zIndex: 10,
  },
  barcodeCenterLine: {
    position: 'absolute',
    top: '50%',
    left: '5%',
    right: '5%',
    height: 1.5,
    backgroundColor: '#EF4444',
    opacity: 0.6,
    zIndex: 5,
  },
  laserLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
    zIndex: 8,
  },
  laserRed: {
    backgroundColor: '#EF4444',
    shadowColor: '#EF4444',
  },
  laserGreen: {
    backgroundColor: COLORS.success,
    shadowColor: COLORS.success,
  },
  instructionText: {
    color: '#94A3B8',
    fontSize: 12,
    fontWeight: FONTS.medium,
    marginTop: SPACING.md,
    textAlign: 'center',
    paddingHorizontal: SPACING.lg,
  },
  bottomSection: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
  },
  simulationHeader: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: FONTS.bold,
    textAlign: 'center',
    marginBottom: SPACING.sm,
  },
  simulationActions: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: SPACING.md,
  },
  simBtn: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.08)',
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: 'center',
    marginHorizontal: 4,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.05)',
  },
  simBtnText: {
    color: '#E2E8F0',
    fontSize: 11,
    fontWeight: FONTS.bold,
  },
  galleryBtn: {
    backgroundColor: 'rgba(255, 255, 255, 0.15)',
    paddingVertical: 12,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: SPACING.xs,
  },
  galleryBtnText: {
    color: '#FFFFFF',
    fontSize: 13,
    fontWeight: FONTS.semibold,
  },
});
export default ScannerScreen;
