import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, Animated, LayoutAnimation, Platform, UIManager } from 'react-native';
import { COLORS, FONTS, SPACING, SHADOWS } from '../utils/theme';
import { scannerService } from '../services/scannerService';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

export default function ScannerScreen({ navigation }) {
  const [scanMode, setScanMode] = useState('barcode'); // 'barcode' or 'label'
  const [flashOn, setFlashOn] = useState(false);
  const [loading, setLoading] = useState(false);

  // Animation values
  const laserTranslateY = useRef(new Animated.Value(0)).current;

  // Change modes with animation
  const handleModeChange = (mode) => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setScanMode(mode);
  };

  // Start laser loop animation
  useEffect(() => {
    laserTranslateY.setValue(0);
    
    // Viewfinder dimensions: Barcode height is 110, Label height is 240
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

  const triggerScanResult = async (type, payload) => {
    setLoading(true);
    try {
      let result;
      if (type === 'barcode') {
        result = await scannerService.scanBarcode(payload);
      } else {
        result = await scannerService.scanLabel(payload);
      }
      navigation.navigate('ProductAnalysis', {
        productName: result.productName,
        scanData: result.scanData
      });
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handlePickFromGallery = () => {
    if (scanMode === 'barcode') {
      triggerScanResult('barcode', '8901207034123'); // Simulate Cracker barcode scan
    } else {
      triggerScanResult('label', 'orange_juice'); // Simulate Orange juice label scan
    }
  };

  return (
    <View style={styles.container}>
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
        <Text style={styles.simulationHeader}>Simulate Detection Triggers</Text>
        
        <View style={styles.simulationActions}>
          {scanMode === 'barcode' ? (
            <>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '8901030922633')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Granola</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '8901207034123')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Cracker</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('barcode', '8901452908765')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Wafers</Text>
              </TouchableOpacity>
            </>
          ) : (
            <>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'orange_juice')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Orange Juice</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'potato_chips')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Potato Chips</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={styles.simBtn}
                onPress={() => triggerScanResult('label', 'instant_noodles')}
                activeOpacity={0.7}
              >
                <Text style={styles.simBtnText}>Scan Noodles</Text>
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
    backgroundColor: 'rgba(255, 255, 255, 0.02)',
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
  cornerTopLeft: {
    position: 'absolute',
    top: 0,
    left: 0,
    width: 20,
    height: 20,
    borderTopWidth: 3,
    borderLeftWidth: 3,
    borderColor: COLORS.primary,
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
  },
  barcodeCenterLine: {
    position: 'absolute',
    top: '50%',
    left: '5%',
    right: '5%',
    height: 1.5,
    backgroundColor: '#EF4444',
    opacity: 0.6,
  },
  laserLine: {
    position: 'absolute',
    left: 0,
    right: 0,
    height: 3,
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
