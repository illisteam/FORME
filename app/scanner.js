import { StyleSheet, View, Text, Pressable } from 'react-native';
import { router } from 'expo-router';
import FORME_UniversalScanner from '../components/FORME_UniversalScanner';

export default function ScannerScreen() {
  return (
    <View style={styles.container}>
      {/* Scanner Header */}
      <View style={styles.header}>
        <Pressable onPress={() => router.back()} style={styles.backBtn}>
          <Text style={styles.backText}>[ CLOSE ]</Text>
        </Pressable>
        <Text style={styles.title}>UNIVERSAL SCANNER</Text>
        <View style={{ width: 60 }} />
      </View>

      {/* Camera Component */}
      <View style={styles.cameraContainer}>
        <FORME_UniversalScanner userId="demo_user_01" />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#000',
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 24,
    paddingTop: 48,
    borderBottomWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.15)',
    zIndex: 10,
  },
  backBtn: {
    padding: 8,
  },
  backText: {
    color: '#888',
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 2,
  },
  title: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '900',
    letterSpacing: 4,
  },
  cameraContainer: {
    flex: 1,
  }
});
