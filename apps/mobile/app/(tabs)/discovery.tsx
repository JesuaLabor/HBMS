import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, TextInput } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Search, MapPin, BedDouble, Filter, ChevronRight, Star } from 'lucide-react-native';
import { api } from '../../src/lib/api';

export default function DiscoveryScreen() {
  const [search, setSearch] = useState('');

  const { data: properties = [], isLoading } = useQuery({
    queryKey: ['properties/public'],
    queryFn: () => api.get('/properties').then(r => r.data.data),
  });

  const filtered = properties.filter((p: any) => 
    p.name.toLowerCase().includes(search.toLowerCase()) || 
    p.address.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.searchBar}>
          <Search color="#9ca3af" size={18} />
          <TextInput
            style={styles.searchInput}
            placeholder="Search by area or property name…"
            placeholderTextColor="#6b7280"
            value={search}
            onChangeText={setSearch}
          />
        </View>
        <TouchableOpacity style={styles.filterBtn}>
          <Filter color="white" size={20} />
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Explore Boarding Houses</Text>
        <Text style={styles.subtitle}>{filtered.length} properties found nearby</Text>

        <View style={styles.grid}>
          {filtered.map((p: any) => (
            <TouchableOpacity key={p.id} style={styles.propCard}>
              <View style={styles.imageWrap}>
                <Image
                  source={{ uri: p.photos?.[0] || 'https://images.unsplash.com/photo-1555854817-5b2247a8175f?q=80&w=640' }}
                  style={styles.image}
                />
                <View style={styles.priceTag}>
                  <Text style={styles.priceText}>From ₱{p.rooms?.[0]?.price?.toLocaleString() || '4k'}</Text>
                </View>
              </View>
              
              <View style={styles.cardContent}>
                <View style={styles.row}>
                  <Text style={styles.propName}>{p.name}</Text>
                  <View style={styles.rating}>
                    <Star color="#f59e0b" fill="#f59e0b" size={12} />
                    <Text style={styles.ratingText}>4.8</Text>
                  </View>
                </View>
                
                <View style={styles.locationRow}>
                  <MapPin color="#9ca3af" size={12} />
                  <Text style={styles.locationText} numberOfLines={1}>{p.address}</Text>
                </View>

                <View style={styles.amenities}>
                  {(p.rooms?.[0]?.amenities?.slice(0, 3) || ['WiFi', 'Laundry', 'Study']).map((a: string) => (
                    <View key={a} style={styles.amenityBadge}><Text style={styles.amenityText}>{a}</Text></View>
                  ))}
                </View>
              </View>
            </TouchableOpacity>
          ))}
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  header: { flexDirection: 'row', padding: 24, paddingBottom: 12, gap: 12 },
  searchBar: { flex: 1, height: 48, backgroundColor: '#1a1d27', borderRadius: 12, flexDirection: 'row', alignItems: 'center', paddingHorizontal: 12, borderWidth: 1, borderColor: '#262b3d' },
  searchInput: { flex: 1, color: 'white', paddingHorizontal: 8 },
  filterBtn: { width: 48, height: 48, backgroundColor: '#6366f1', borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  scroll: { padding: 24, paddingTop: 12 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  subtitle: { fontSize: 14, color: '#9ca3af', marginBottom: 24 },
  grid: { gap: 20 },
  propCard: { backgroundColor: '#1a1d27', borderRadius: 24, overflow: 'hidden', borderWidth: 1, borderColor: '#262b3d' },
  imageWrap: { position: 'relative', height: 200 },
  image: { width: '100%', height: '100%' },
  priceTag: { position: 'absolute', bottom: 12, left: 12, backgroundColor: '#0f1117cc', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  priceText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  cardContent: { padding: 16 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 },
  propName: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  rating: { flexDirection: 'row', alignItems: 'center', gap: 4, backgroundColor: '#f59e0b20', paddingHorizontal: 8, paddingVertical: 3, borderRadius: 8 },
  ratingText: { color: '#f59e0b', fontSize: 12, fontWeight: 'bold' },
  locationRow: { flexDirection: 'row', alignItems: 'center', gap: 6, marginBottom: 12 },
  locationText: { color: '#9ca3af', fontSize: 13, flex: 1 },
  amenities: { flexDirection: 'row', gap: 8 },
  amenityBadge: { backgroundColor: '#6366f115', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 6 },
  amenityText: { color: '#818cf8', fontSize: 10, fontWeight: '600' },
});
