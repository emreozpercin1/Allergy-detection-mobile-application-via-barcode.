import React, { useState, useEffect } from 'react';
import { StyleSheet, Text, View, TouchableOpacity, ScrollView } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const ALLERGEN_LIST = [
  { id: 'milk', label: 'Süt ve Süt Ürünleri' },
  { id: 'gluten', label: 'Gluten / Buğday' },
  { id: 'nuts', label: 'Kuruyemiş' },
  { id: 'egg', label: 'Yumurta' },
  { id: 'soy', label: 'Soya' },
  { id: 'fish', label: 'Balık / Deniz Ürünleri' }
];

export default function ExploreScreen() {
  const [selected, setSelected] = useState<string[]>([]);

  useEffect(() => {
    const load = async () => {
      const saved = await AsyncStorage.getItem('user_allergens');
      if (saved) setSelected(JSON.parse(saved));
    };
    load();
  }, []);

  const toggle = async (id: string) => {
    let newList = selected.includes(id) ? selected.filter(x => x !== id) : [...selected, id];
    setSelected(newList);
    await AsyncStorage.setItem('user_allergens', JSON.stringify(newList));
  };

  return (
    <ScrollView style={styles.container}>
      <Text style={styles.title}>Alerjen Filtrelerim</Text>
      <Text style={styles.subtitle}>Taramada kontrol edilecek maddeleri seçin:</Text>
      {ALLERGEN_LIST.map(item => (
        <TouchableOpacity 
          key={item.id} 
          onPress={() => toggle(item.id)}
          style={[styles.btn, selected.includes(item.id) && styles.selected]}
        >
          <Text style={[styles.btnText, selected.includes(item.id) && styles.whiteText]}>
            {item.label} {selected.includes(item.id) ? '✓' : ''}
          </Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 25, backgroundColor: '#fff' },
  title: { fontSize: 28, fontWeight: 'bold', marginTop: 40, color: '#2c3e50' },
  subtitle: { fontSize: 16, color: '#7f8c8d', marginBottom: 25 },
  btn: { padding: 18, backgroundColor: '#f8f9fa', borderRadius: 15, marginBottom: 12, borderWidth: 1, borderColor: '#eee' },
  selected: { backgroundColor: '#3498db', borderColor: '#2980b9' },
  btnText: { fontSize: 18, color: '#2c3e50' },
  whiteText: { color: '#fff', fontWeight: 'bold' }
});