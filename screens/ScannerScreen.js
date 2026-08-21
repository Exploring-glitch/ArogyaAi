import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, LayoutAnimation, Platform, UIManager, ActivityIndicator, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { useIsFocused } from '@react-navigation/native';
import * as ImagePicker from 'expo-image-picker';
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
  const [loadingMessage, setLoadingMessage] = useState('Analyzing Product Details...');
  const [scanned, setScanned] = useState(false);
  const [lastBarcode, setLastBarcode] = useState(null); // Displays scanned barcode temporarily

  // Camera permissions hook
  const [permission, requestPermission] = useCameraPermissions();
  
  // Track screen focus state to auto-reset scanning lock
  const isFocused = useIsFocused();

  // Animation values
  const laserTranslateY = useRef(new Animated.Value(0)).current;

  // Reset scanner state when screen gets refocused
  useEffect(() => {
    if (isFocused) {
      console.log('[SCANNER] Scanner Screen is now focused. Resetting scanned state to false.');
      setScanned(false);
      setLastBarcode(null);
    }
  }, [isFocused]);

  // Change modes with animation
  const handleModeChange = (mode) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setScanMode(mode);
    setScanned(false);
    setLastBarcode(null);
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
    if (scanned) return; // Prevent duplicate rapid scans
    
    setScanned(true);
    setLastBarcode(data);
    
    console.log(`[SCANNER] Barcode detected: ${data}`);
    console.log(`[SCANNER] Fetching product: ${data}`);
    
    setLoading(true);
    try {
      let result;
      try {
        // Try calling the real API first
        result = await openFoodFactsService.fetchProductByBarcode(data);
      } catch (apiError) {
        console.warn(`[SCANNER] Real API lookup failed: ${apiError.message}. Trying mock database fallback.`);
        // Fall back to scannerService mock values (e.g. Oreo/Maggi/Granola fallback)
        result = await scannerService.scanBarcode(data);
      }

      console.log(`[NAVIGATION] Opening Product Analysis: ${result.productName}`);
      setFlashOn(false);
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });
    } catch (error) {
      console.error(`[SCANNER] Both API and Mock lookup failed: ${error.message}`);
      Alert.alert(
        "Product Not Found",
        "We couldn't find this product. Try scanning the nutrition label instead.",
        [{ text: "Scan Again", onPress: () => {
          setScanned(false);
          setLastBarcode(null);
        } }]
      );
    } finally {
      setLoading(false);
    }
  };

  // Simulated Trigger handler supporting real APIs
  const triggerScanResult = async (type, payload) => {
    setScanned(true);
    if (type === 'barcode') {
      setLastBarcode(payload);
      console.log(`[SCANNER] Barcode detected (Simulated): ${payload}`);
      console.log(`[SCANNER] Fetching product: ${payload}`);
    } else {
      console.log(`[SCANNER] Label OCR detected (Simulated): ${payload}`);
    }
    
    setLoading(true);
    try {
      let result;
      if (type === 'barcode') {
        try {
          // Try calling the real API first
          result = await openFoodFactsService.fetchProductByBarcode(payload);
        } catch (apiError) {
          console.log(`[SCANNER] API lookup failed, falling back to mock database: ${apiError.message}`);
          // Fall back to scannerService mock values (e.g. Oreo/Maggi/Granola fallback)
          result = await scannerService.scanBarcode(payload);
        }
      } else {
        result = await scannerService.scanLabel(payload);
      }
      
      console.log(`[NAVIGATION] Opening Product Analysis: ${result.productName}`);
      setFlashOn(false);
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });
    } catch (error) {
      console.error(`[SCANNER] Scanning failed: ${error.message}`);
      Alert.alert(
        "Scan Resolution Error",
        "Unable to fetch product details. Please verify your network connection.",
        [{
          text: "Retry", onPress: () => {
            setScanned(false);
            setLastBarcode(null);
          }
        }]
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePickFromGallery = async () => {
    if (scanMode === 'barcode') {
      triggerScanResult('barcode', '7622300744611'); // Simulate scanning real Oreo cookies barcode (mock)
      return;
    }

    // OCR mode - trigger image picker options
    Alert.alert(
      "Analyze Food Label",
      "Capture or choose an ingredients label image:",
      [
        {
          text: "📷 Take Photo",
          onPress: () => launchRealImagePicker(true)
        },
        {
          text: "🖼️ Choose from Gallery",
          onPress: () => launchRealImagePicker(false)
        },
        {
          text: "Cancel",
          style: "cancel"
        }
      ]
    );
  };

  const launchRealImagePicker = async (useCamera) => {
    try {
      let permissionResult;
      if (useCamera) {
        permissionResult = await ImagePicker.requestCameraPermissionsAsync();
      } else {
        permissionResult = await ImagePicker.requestMediaLibraryPermissionsAsync();
      }

      if (!permissionResult.granted) {
        Alert.alert(
          "Permission Required", 
          `ArogyaAi needs access to your ${useCamera ? 'camera' : 'gallery'} to scan food labels.`
        );
        return;
      }

      let pickerResult;
      if (useCamera) {
        pickerResult = await ImagePicker.launchCameraAsync({
          allowsEditing: true,
          quality: 0.8,
        });
      } else {
        pickerResult = await ImagePicker.launchImageLibraryAsync({
          mediaTypes: ['images'],
          allowsEditing: true,
          quality: 0.8,
        });
      }

      if (pickerResult.canceled || !pickerResult.assets || pickerResult.assets.length === 0) {
        return;
      }

      const selectedAsset = pickerResult.assets[0];
      if (!selectedAsset || !selectedAsset.uri) {
        throw new Error('No valid image selected.');
      }
      await processImageAnalysis(selectedAsset.uri);

    } catch (pickerErr) {
      console.error('[PICKER ERROR]', pickerErr.message);
      Alert.alert("Scanner Error", "Failed to select image.");
    }
  };

  const processImageAnalysis = async (imageUri) => {
    if (loading) return; // Prevent duplicate execution

    setLoading(true);
    setLoadingMessage("🔍 Reading food label...");

    try {
      // Brief timeout to let the UI update and display the "Reading food label..." message
      await new Promise(resolve => setTimeout(resolve, 800));

      setLoadingMessage("🧠 Analyzing nutrition & ingredients...");
      
      const result = await scannerService.scanLabelImage(imageUri);
      
      console.log(`[NAVIGATION] Opening Product Analysis: ${result.productName}`);
      setFlashOn(false);
      
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });

    } catch (analysisErr) {
      console.error('[IMAGE ANALYSIS ERROR]', analysisErr.message);
      Alert.alert(
        "Analysis Failed",
        "Unable to read the food label. Please try taking a clearer photo."
      );
    } finally {
      setLoading(false);
      setLoadingMessage("Analyzing Product Details..."); // reset state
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
          <Text style={styles.loadingOverlayText}>{loadingMessage}</Text>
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
        
        {/* Scanned Barcode Overlay text */}
        {lastBarcode && (
          <View style={styles.barcodeDisplayBox}>
            <Text style={styles.barcodeDisplayText}>Scanned Barcode: {lastBarcode}</Text>
          </View>
        )}
      </View>

      {/* Action panel at bottom */}
      <View style={styles.bottomSection}>
        <TouchableOpacity
          style={styles.galleryBtn}
          onPress={handlePickFromGallery}
          activeOpacity={0.8}
        >
          <Text style={styles.galleryBtnText}>
            {scanMode === 'barcode'
              ? '🖼️ Choose Barcode Image from Gallery'
              : '📷 Scan Food Label (Gallery / Camera)'}
          </Text>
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
  barcodeDisplayBox: {
    backgroundColor: 'rgba(239, 68, 68, 0.15)',
    borderWidth: 1,
    borderColor: '#EF4444',
    borderRadius: 8,
    paddingVertical: 6,
    paddingHorizontal: 12,
    marginTop: SPACING.md,
  },
  barcodeDisplayText: {
    color: '#FCA5A5',
    fontSize: 12,
    fontWeight: FONTS.bold,
  },
  bottomSection: {
    backgroundColor: 'rgba(15, 23, 42, 0.95)',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.1)',
    paddingHorizontal: SPACING.md,
    paddingTop: SPACING.md,
    paddingBottom: SPACING.lg,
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
