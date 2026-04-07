import { View, Text, ScrollView, StyleSheet, Image, TouchableOpacity, Dimensions } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useQuery } from '@tanstack/react-query';
import { BedDouble, Bath, Wifi, LucideIcon, MapPin, ChevronLeft, ShieldCheck, Zap, HandHeart } from 'lucide-react-native';
import { api } from '../../src/lib/api';

const { width } = Dimensions.get('window');

const AMENITY_ICONS: Record<string, LucideIcon> = {
  'Wifi': Wifi,
  'Private Bath': Bath,
  'Aircon': Zap,
  'Water Heater': HandHeart,
};

export default function RoomDetailsScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();

  const { data: property } = useQuery({
    queryKey: ['property', id],
    queryFn: () => api.get(`/properties/${id}`).then(r => r.data.data),
  });

  if (!property) return null;

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.hero}>
          <Image 
            source={{ uri: property.photos?.[0] || 'https://images.unsplash.com/photo-1555854817-5b2247a8175f?q=80&w=800' }} 
            style={styles.heroImg} 
          />
          <TouchableOpacity onPress={() => router.back()} style={styles.backBtn}>
            <ChevronLeft color="white" size={24} />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          <View style={styles.header}>
            <Text style={styles.title}>{property.name}</Text>
            <View style={styles.location}>
              <MapPin color="#6366f1" size={16} />
              <Text style={styles.locationText}>{property.address}</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <Text style={styles.sectionTitle}>Overview</Text>
          <Text style={styles.description}>{property.description || "Premium boarding house located in a peaceful neighborhood. Ideal for students and young professionals. Features 24/7 security and high-speed internet."}</Text>

          <Text style={styles.sectionTitle}>Amenities</Text>
          <View style={styles.amenitiesGrid}>
            {(['Wifi', 'Private Bath', 'Aircon', 'Water Heater']).map((name) => {
              const Icon = AMENITY_ICONS[name] || ShieldCheck;
              return (
                <View key={name} style={styles.amenityItem}>
                  <View style={styles.amenityIcon}><Icon color="#6366f1" size={20} /></View>
                  <Text style={styles.amenityText}>{name}</Text>
                </View>
              );
            })}
          </View>

          <View style={styles.houseRules}>
            <Text style={styles.sectionTitle}>House Rules</Text>
            <View style={styles.rule}><Text style={styles.ruleBullet}>•</Text><Text style={styles.ruleText}>Curfew: 10:00 PM</Text></View>
            <View style={styles.rule}><Text style={styles.ruleBullet}>•</Text><Text style={styles.ruleText}>Strictly no smoking</Text></View>
            <View style={styles.rule}><Text style={styles.ruleBullet}>•</Text><Text style={styles.ruleText}>Guests allowed until 8 PM</Text></View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <View style={styles.priceInfo}>
          <Text style={styles.priceLabel}>Monthly Rent</Text>
          <Text style={styles.price}>₱{property.rooms?.[0]?.price?.toLocaleString() || '4,500'}</Text>
        </View>
        <TouchableOpacity 
          style={styles.applyBtn}
          onPress={() => router.push({ pathname: '/apply', params: { propertyId: property.id, propertyName: property.name } } as any)}
        >
          <Text style={styles.applyBtnText}>Apply Now</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { paddingBottom: 150 },
  hero: { height: 350, position: 'relative' },
  heroImg: { width: '100%', height: '100%' },
  backBtn: { position: 'absolute', top: 60, left: 24, backgroundColor: 'rgba(0,0,0,0.5)', width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center' },
  content: { padding: 24, paddingBottom: 40 },
  header: { gap: 8, marginBottom: 24 },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white' },
  location: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  locationText: { color: '#9ca3af', fontSize: 16 },
  divider: { height: 1, backgroundColor: '#262b3d', marginBottom: 24 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 16, marginTop: 8 },
  description: { color: '#9ca3af', fontSize: 15, lineHeight: 22, marginBottom: 24 },
  amenitiesGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 32 },
  amenityItem: { width: (width - 60) / 2, backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, flexDirection: 'row', alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#262b3d' },
  amenityIcon: { width: 36, height: 36, backgroundColor: '#6366f115', borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  amenityText: { color: '#d1d5db', fontSize: 14, fontWeight: '500' },
  houseRules: { gap: 8 },
  rule: { flexDirection: 'row', gap: 12 },
  ruleBullet: { color: '#6366f1', fontSize: 18 },
  ruleText: { color: '#9ca3af', fontSize: 14 },
  footer: { position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#1a1d27', padding: 24, paddingBottom: 44, paddingHorizontal: 32, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderTopWidth: 1, borderTopColor: '#262b3d' },
  priceInfo: { gap: 2 },
  priceLabel: { color: '#9ca3af', fontSize: 12 },
  price: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  applyBtn: { backgroundColor: '#6366f1', paddingHorizontal: 32, height: 56, borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  applyBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});
