import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { WebView } from 'react-native-webview';

const WEB_URL = process.env.EXPO_PUBLIC_SITE_URL?.trim();

export default function App() {
  if (!WEB_URL) {
    return (
      <View style={styles.center}>
        <Text style={styles.title}>MedCare (Expo Go)</Text>
        <Text style={styles.body}>
          أنشئ ملفًا باسم .env داخل مجلد expo-go-wrapper يحتوي على السطر التالي
          (غيّر العنوان إلى IP جهازك الذي يشغّل Next):
        </Text>
        <Text style={styles.code}>
          EXPO_PUBLIC_SITE_URL=http://192.168.1.100:3000
        </Text>
        <Text style={styles.body}>
          ثم أعد تشغيل: npm start
        </Text>
        <StatusBar style="auto" />
      </View>
    );
  }

  return (
    <View style={styles.flex}>
      <StatusBar style="dark" />
      <WebView
        source={{ uri: WEB_URL }}
        style={styles.flex}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" />
          </View>
        )}
        allowsBackForwardNavigationGestures
        setSupportMultipleWindows={false}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
    backgroundColor: '#fff',
  },
  center: {
    flex: 1,
    backgroundColor: '#fff',
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: '600',
    marginBottom: 8,
  },
  body: {
    fontSize: 15,
    textAlign: 'center',
    lineHeight: 22,
  },
  code: {
    fontSize: 14,
    fontFamily: 'monospace',
    textAlign: 'center',
    marginVertical: 8,
  },
  loading: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#fff',
  },
});
