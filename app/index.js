import React, { useState, useEffect, useRef } from 'react';
import { StyleSheet, Text, View, Pressable, Animated, Platform, TextInput, ScrollView, Dimensions } from 'react-native';
import { auth } from '../firebaseConfig';
import { onAuthStateChanged, signInWithEmailAndPassword, createUserWithEmailAndPassword, signOut } from 'firebase/auth';
import { useRouter } from 'expo-router';
import FORME_UniversalScanner from '../components/FORME_UniversalScanner';

const { width } = Dimensions.get('window');

export default function Index() {
  const router = useRouter();

  const [isScanning, setIsScanning] = useState(false);
  const [user, setUser] = useState(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [showAuth, setShowAuth] = useState(false);

  const pulseAnim = useRef(new Animated.Value(1)).current;
  const lineAnim = useRef(new Animated.Value(0)).current;

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
      if (currentUser) {
        setShowAuth(false);
      }
    });
    return unsubscribe;
  }, []);

  useEffect(() => {
    Animated.loop(
      Animated.sequence([
        Animated.timing(pulseAnim, { toValue: 0.3, duration: 1500, useNativeDriver: true }),
        Animated.timing(pulseAnim, { toValue: 1, duration: 1500, useNativeDriver: true }),
      ])
    ).start();

    Animated.loop(
      Animated.timing(lineAnim, { toValue: 1, duration: 3000, useNativeDriver: true })
    ).start();
  }, [pulseAnim, lineAnim]);

  const translateY = lineAnim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, 300],
  });

  const handleCTA = () => {
    if (user) {
      setIsScanning(!isScanning);
    } else {
      setShowAuth(true);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#FFFFFF' }}>
      <ScrollView style={styles.container} contentContainerStyle={styles.contentContainer}>
        {/* Header Navigation */}
        <View style={styles.header}>
          <View style={styles.headerLeft}>
            <Text style={styles.logo}>[🌱] FORME</Text>
          </View>

          {Platform.OS === 'web' && width > 768 && (
            <View style={styles.navLinks}>
              <Pressable onPress={() => router.push('/journey')}>
                <Text style={styles.navLink}>OUR JOURNEY</Text>
              </Pressable>
              {['PROGRAMS', 'INSIGHTS', 'RESOURCES'].map((link) => (
                <Text key={link} style={styles.navLink}>{link}</Text>
              ))}
            </View>
          )}

          <View style={styles.headerRight}>
            {user && (
              <Pressable onPress={() => signOut(auth)} style={styles.logoutBtn}>
                <Text style={styles.logoutText}>LOGOUT</Text>
              </Pressable>
            )}
            <Pressable
              style={({ pressed }) => [styles.actionBtn, pressed && { opacity: 0.8 }]}
              onPress={handleCTA}
            >
              <Text style={styles.actionText}>{isScanning ? 'CLOSE SCANNER' : (user ? 'OPEN SCANNER' : 'START YOUR JOURNEY')}</Text>
            </Pressable>
          </View>
        </View>

        {/* Hero Section */}
        <View style={styles.hero}>
          {/* Viewfinder Graphic Area */}
          <View style={styles.viewfinderWrapper}>
            <View style={styles.targetBracket}>
              <Animated.View style={[StyleSheet.absoluteFill, { opacity: pulseAnim }]}>
                <View style={[styles.corner, styles.topLeft]} />
                <View style={[styles.corner, styles.topRight]} />
                <View style={[styles.corner, styles.bottomLeft]} />
                <View style={[styles.corner, styles.bottomRight]} />
              </Animated.View>

              <View style={styles.centerCircle} />
              <View style={styles.centerCrossHorizontal} />
              <View style={styles.centerCrossVertical} />

              <Animated.View style={[styles.scanLine, { transform: [{ translateY }] }]} />
            </View>

            {/* Floating Info Labels (Visible on wider screens) */}
            {width > 600 && (
              <>
                <View style={[styles.floatingLabel, styles.flTopLeft]}>
                  <Text style={styles.flTitle}>MACRO-NUTRIENT</Text>
                  <Text style={styles.flTitle}>PROFILE</Text>
                </View>
                <View style={[styles.floatingLabel, styles.flBottomLeft]}>
                  <Text style={styles.flTitle}>CALORIC EFFICIENCY</Text>
                  <View style={styles.flLine} />
                </View>
                <View style={[styles.floatingLabel, styles.flTopRight]}>
                  <Text style={styles.flTitle}>CALORIC EFFICIENCY:</Text>
                  <Text style={styles.flValue}>94%</Text>
                </View>
                <View style={[styles.floatingLabel, styles.flBottomRight]}>
                  <Text style={styles.flTitle}>NUTRIENT DENSITY</Text>
                  <Text style={styles.flTitle}>INDEX</Text>
                </View>
              </>
            )}
          </View>

          {/* Typography Hero */}
          <View style={styles.typographyBlock}>
            <Text style={styles.subTitle}>PRECISION NUTRITION. OPTIMIZED BIOLOGY.</Text>
            <Text style={styles.mainTitle}>FUEL YOUR POTENTIAL WITH</Text>
            <Text style={styles.mainTitle}>DATA-DRIVEN INSIGHTS.</Text>
          </View>
        </View>

        {/* 4-Column Feature Grid */}
        <View style={styles.featureGrid}>
          <View style={styles.featureCol}>
            <View style={styles.iconBox}><Text style={styles.iconAlt}>👁️</Text></View>
            <Text style={styles.fTitle}>A.I. MEAL SCANNING:</Text>
            <Text style={styles.fDesc}>Instant analysis with unparalleled accuracy.</Text>
          </View>
          <View style={styles.featureCol}>
            <View style={styles.iconBox}><Text style={styles.iconAlt}>📋</Text></View>
            <Text style={styles.fTitle}>PERSONALIZED PLANS:</Text>
            <Text style={styles.fDesc}>Tailored nutrition based on your unique biomarkers.</Text>
          </View>
          <View style={styles.featureCol}>
            <View style={styles.iconBox}><Text style={styles.iconAlt}>📈</Text></View>
            <Text style={styles.fTitle}>PERFORMANCE TRACKING:</Text>
            <Text style={styles.fDesc}>Monitor energy, recovery, and progress with clarity.</Text>
          </View>
          <View style={styles.featureCol}>
            <View style={styles.iconBox}><Text style={styles.iconAlt}>👩‍🔬</Text></View>
            <Text style={styles.fTitle}>EXPERT GUIDANCE:</Text>
            <Text style={styles.fDesc}>Access to certified nutritionists for comprehensive support.</Text>
          </View>
        </View>

        <View style={styles.footer}>
          <Text style={styles.footerText}>1.5PX PRECISION AESTHETIC | CROSS-PLATFORM ANALYTICS</Text>
        </View>
      </ScrollView>

      {/* Auth Modal Overlay */}
      {showAuth && !user && (
        <View style={styles.authContainer}>
          <View style={styles.authForm}>
            <Text style={styles.authTitle}>AUTHENTICATION</Text>

            <TextInput
              style={styles.authInput}
              placeholder="EMAIL ACCESS"
              placeholderTextColor="rgba(17,24,39,0.3)"
              value={email}
              onChangeText={setEmail}
              autoCapitalize="none"
              keyboardType="email-address"
            />
            <TextInput
              style={styles.authInput}
              placeholder="PASSWORD"
              placeholderTextColor="rgba(17,24,39,0.3)"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
            />

            {authError ? <Text style={styles.errorText}>[ERROR] {authError}</Text> : null}

            <View style={styles.authBtnRow}>
              <Pressable
                style={({ pressed }) => [styles.authBtn, pressed && { backgroundColor: 'rgba(17,24,39,0.05)' }]}
                onPress={async () => {
                  try {
                    setAuthError('');
                    await signInWithEmailAndPassword(auth, email, password);
                  } catch (e) { setAuthError(e.message); }
                }}
              >
                <Text style={styles.authBtnText}>LOGIN</Text>
              </Pressable>
              <Pressable
                style={({ pressed }) => [styles.authBtn, pressed && { backgroundColor: 'rgba(17,24,39,0.05)' }]}
                onPress={async () => {
                  try {
                    setAuthError('');
                    await createUserWithEmailAndPassword(auth, email, password);
                  } catch (e) { setAuthError(e.message); }
                }}
              >
                <Text style={styles.authBtnText}>SIGN UP</Text>
              </Pressable>
            </View>

            <Pressable style={styles.cancelBtn} onPress={() => setShowAuth(false)}>
              <Text style={styles.cancelText}>[ CANCEL ]</Text>
            </Pressable>
          </View>
        </View>
      )}

      {/* Scanner Mode Overlay */}
      {isScanning && user && (
        <View style={styles.scannerOverlay}>
          <FORME_UniversalScanner userId={user.uid} />
          <Pressable style={styles.scannerCloseBtn} onPress={() => setIsScanning(false)}>
            <Text style={styles.scannerCloseText}>[ CLOSE VIEW ]</Text>
          </Pressable>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    ...(Platform.OS === 'web' && { cursor: 'crosshair' })
  },
  contentContainer: {
    paddingBottom: 60,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: 24,
    paddingVertical: 24,
    borderBottomWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  logo: {
    color: '#111827',
    fontSize: 20,
    fontWeight: '900',
    letterSpacing: 2,
  },
  navLinks: {
    flexDirection: 'row',
    gap: 32,
  },
  navLink: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  headerRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 24,
  },
  logoutBtn: {
    paddingVertical: 8,
  },
  logoutText: {
    color: '#6B7280',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 1,
  },
  actionBtn: {
    backgroundColor: '#F59E0B',
    paddingVertical: 12,
    paddingHorizontal: 20,
    borderRadius: 4,
  },
  actionText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.5,
  },
  // Hero
  hero: {
    paddingTop: 60,
    paddingBottom: 40,
    alignItems: 'center',
  },
  viewfinderWrapper: {
    position: 'relative',
    width: 300,
    height: 300,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 60,
  },
  targetBracket: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
    alignItems: 'center',
  },
  corner: {
    position: 'absolute',
    width: 30,
    height: 30,
    borderColor: '#111827',
  },
  topLeft: { top: 0, left: 0, borderTopWidth: 1.5, borderLeftWidth: 1.5 },
  topRight: { top: 0, right: 0, borderTopWidth: 1.5, borderRightWidth: 1.5 },
  bottomLeft: { bottom: 0, left: 0, borderBottomWidth: 1.5, borderLeftWidth: 1.5 },
  bottomRight: { bottom: 0, right: 0, borderBottomWidth: 1.5, borderRightWidth: 1.5 },
  centerCircle: {
    position: 'absolute',
    width: 220,
    height: 220,
    borderRadius: 110,
    borderWidth: 1.5,
    borderColor: '#10B981',
    opacity: 0.8,
  },
  centerCrossHorizontal: {
    position: 'absolute',
    width: 260,
    height: 1.5,
    backgroundColor: 'rgba(16, 185, 129, 0.4)',
  },
  centerCrossVertical: {
    position: 'absolute',
    width: 1.5,
    height: 260,
    backgroundColor: 'rgba(16, 185, 129, 0.4)',
  },
  scanLine: {
    position: 'absolute',
    top: 0,
    left: '10%',
    width: '80%',
    height: 1.5,
    backgroundColor: '#10B981',
    shadowColor: '#10B981',
    shadowOffset: { width: 0, height: 0 },
    shadowOpacity: 0.8,
    shadowRadius: 10,
    elevation: 5,
  },
  // Floating Labels
  floatingLabel: {
    position: 'absolute',
  },
  flTitle: {
    color: '#6B7280',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 1,
    textAlign: 'right',
  },
  flValue: {
    color: '#111827',
    fontSize: 18,
    fontWeight: '900',
    marginTop: 4,
  },
  flLine: {
    height: 1.5,
    backgroundColor: '#10B981',
    width: 40,
    marginTop: 6,
  },
  flTopLeft: { top: 40, left: -140, alignItems: 'flex-end' },
  flBottomLeft: { bottom: 60, left: -140, alignItems: 'flex-end' },
  flTopRight: { top: 40, right: -150, alignItems: 'flex-start' },
  flBottomRight: { bottom: 60, right: -120, alignItems: 'flex-start' },
  // Typography Block
  typographyBlock: {
    alignItems: 'center',
    paddingHorizontal: 20,
    marginTop: 20,
  },
  subTitle: {
    color: '#111827',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 2,
    marginBottom: 16,
    textAlign: 'center',
  },
  mainTitle: {
    color: '#111827',
    fontSize: width > 768 ? 48 : 32,
    fontWeight: '900',
    letterSpacing: -1,
    lineHeight: width > 768 ? 56 : 40,
    textAlign: 'center',
  },
  // Feature Grid
  featureGrid: {
    flexDirection: width > 768 ? 'row' : 'column',
    justifyContent: 'space-between',
    paddingHorizontal: 60,
    paddingVertical: 60,
    gap: 40,
  },
  featureCol: {
    flex: 1,
    alignItems: 'flex-start',
  },
  iconBox: {
    width: 40,
    height: 40,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  iconAlt: {
    fontSize: 18,
  },
  fTitle: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1,
    marginBottom: 8,
  },
  fDesc: {
    color: '#6B7280',
    fontSize: 12,
    lineHeight: 18,
  },
  footer: {
    alignItems: 'center',
    paddingVertical: 40,
    borderTopWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  footerText: {
    color: '#6B7280',
    fontSize: 10,
    letterSpacing: 2,
  },
  // Auth Modal
  authContainer: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 255, 255, 0.95)',
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 50,
  },
  authForm: {
    width: '90%',
    maxWidth: 400,
    alignItems: 'center',
    padding: 40,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    backgroundColor: '#FFFFFF',
    shadowColor: 'rgba(0,0,0,0.05)',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 1,
    shadowRadius: 20,
    elevation: 10,
  },
  authTitle: {
    color: '#10B981',
    fontSize: 16,
    fontWeight: '900',
    letterSpacing: 8,
    marginBottom: 32,
  },
  authInput: {
    width: '100%',
    height: 48,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
    color: '#111827',
    paddingHorizontal: 16,
    marginBottom: 16,
    fontSize: 12,
    letterSpacing: 1,
    ...(Platform.OS === 'web' && { outlineStyle: 'none' })
  },
  authBtnRow: {
    flexDirection: 'row',
    gap: 16,
    width: '100%',
    marginTop: 16,
  },
  authBtn: {
    flex: 1,
    height: 48,
    justifyContent: 'center',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#111827',
  },
  authBtnText: {
    color: '#111827',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  },
  errorText: {
    color: '#EF4444',
    fontSize: 10,
    marginTop: 8,
    letterSpacing: 1,
  },
  cancelBtn: {
    marginTop: 24,
  },
  cancelText: {
    color: '#6B7280',
    fontSize: 10,
    fontWeight: '700',
    letterSpacing: 2,
  },
  // Scanner Overlay
  scannerOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: '#000000',
    zIndex: 100,
  },
  scannerCloseBtn: {
    position: 'absolute',
    top: 40,
    right: 40,
    padding: 12,
    backgroundColor: 'rgba(0,0,0,0.5)',
    borderWidth: 1.5,
    borderColor: '#FFFFFF',
    zIndex: 110,
  },
  scannerCloseText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 2,
  }
});
