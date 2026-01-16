import React, { useState } from 'react';
import { StyleSheet, Text, View, Button, SafeAreaView, Alert, TouchableOpacity } from 'react-native';
import { CameraView, useCameraPermissions, BarcodeScanningResult } from 'expo-camera';
import axios from 'axios';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useFocusEffect } from 'expo-router';

export default function HomeScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [scanned, setScanned] = useState(false);
  const [result, setResult] = useState<any>(null);
  const [userAllergens, setUserAllergens] = useState<string[]>([]);

  useFocusEffect(
    React.useCallback(() => {
      const load = async () => {
        const saved = await AsyncStorage.getItem('user_allergens');
        if (saved) setUserAllergens(JSON.parse(saved));
      };
      load();
    }, [])
  );

  const handleBarCodeScanned = async (scanningResult: BarcodeScanningResult) => {
    if (scanned) return;
    setScanned(true);
    
    try {
      const response = await axios.post(process.env.EXPO_PUBLIC_API_URL+"/analyze", {
        barcode: scanningResult.data,
        allergens: userAllergens
      });
      setResult(response.data);
    } catch (err) {
      Alert.alert("Hata", "Sunucuya bağlanılamadı.");
      setScanned(false);
    }
  };

  if (!permission?.granted) {
    return <View style={styles.center}><Button onPress={requestPermission} title="Kamera İzni Ver" /></View>;
  }

  // Renk belirleme mantığı
  const getBorderColor = () => {
    if (result?.status === "unknown") return "#f1c40f"; // Sarı
    return result?.safe ? "#2ecc71" : "#e74c3c"; // Yeşil veya Kırmızı
  };

  return (
    <SafeAreaView style={styles.container}>
      <CameraView
        style={StyleSheet.absoluteFillObject}
        onBarcodeScanned={scanned ? undefined : handleBarCodeScanned}
      />

      {scanned && result && (
        <View style={[styles.resultCard, { borderColor: getBorderColor() }]}>
          <Text style={styles.productName}>{result.name}</Text>
          
          {result.status === "unknown" ? (
            <View>
              <Text style={styles.unknownText}>⚠️ BİLİNMİYOR</Text>
              <Text style={styles.infoText}>Bu ürünün içerik bilgisine ulaşılamadı. Lütfen paketi kontrol edin.</Text>
            </View>
          ) : (
            <View>
              <Text style={[styles.statusText, { color: result.safe ? '#2ecc71' : '#e74c3c' }]}>
                {result.safe ? "✅ GÜVENLİ" : "❌ RİSKLİ!"}
              </Text>
              {!result.safe && (
                <Text style={styles.dangerText}>Tespit Edilen: {result.detected.join(', ')}</Text>
              )}
            </View>
          )}
          
          <TouchableOpacity style={styles.btn} onPress={() => { setScanned(false); setResult(null); }}>
            <Text style={styles.btnText}>YENİDEN TARA</Text>
          </TouchableOpacity>
        </View>
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#000' },
  center: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  resultCard: { position: 'absolute', bottom: 40, left: 20, right: 20, backgroundColor: '#fff', padding: 20, borderRadius: 20, borderWidth: 6, alignItems: 'center' },
  productName: { fontSize: 18, fontWeight: 'bold', color: '#333' },
  statusText: { fontSize: 26, fontWeight: 'bold', marginVertical: 10 },
  unknownText: { fontSize: 22, fontWeight: 'bold', color: '#f39c12', textAlign: 'center', marginVertical: 10 },
  infoText: { textAlign: 'center', color: '#666', marginBottom: 15 },
  dangerText: { color: '#e74c3c', fontWeight: 'bold', textAlign: 'center', marginBottom: 10 },
  btn: { backgroundColor: '#34495e', padding: 12, borderRadius: 10, width: '100%' },
  btnText: { color: '#fff', textAlign: 'center', fontWeight: 'bold' }
});