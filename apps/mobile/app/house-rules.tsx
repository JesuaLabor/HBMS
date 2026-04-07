import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Linking } from 'react-native';
import { useRouter } from 'expo-router';
import { ChevronLeft, Phone, Mail, MapPin, Info, ShieldCheck, Clock } from 'lucide-react-native';

export default function HouseRulesScreen() {
  const router = useRouter();

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><ChevronLeft color="white" size={24} /></TouchableOpacity>
        <Text style={styles.title}>Property Info</Text>
        <View style={{ width: 24 }} />
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Contact Directory</Text>
          <TouchableOpacity onPress={() => Linking.openURL('tel:+639123456789')} style={styles.contactCard}>
            <View style={styles.iconBox}><Phone color="#6366f1" size={20} /></View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>Landlord / Owner</Text>
              <Text style={styles.contactSub}>+63 912 345 6789</Text>
            </View>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => Linking.openURL('tel:+639987654321')} style={styles.contactCard}>
            <View style={styles.iconBox}><Phone color="#10b981" size={20} /></View>
            <View style={styles.contactInfo}>
              <Text style={styles.contactName}>On-site Manager</Text>
              <Text style={styles.contactSub}>+63 998 765 4321</Text>
            </View>
          </TouchableOpacity>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>House Rules</Text>
          <View style={styles.ruleCard}>
            <View style={styles.ruleItem}>
              <Clock color="#6366f1" size={18} />
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>Curfew Hours</Text>
                <Text style={styles.ruleDesc}>Gates close at 10:00 PM. Please notify management for late entries.</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.ruleItem}>
              <ShieldCheck color="#6366f1" size={18} />
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>Safety & Security</Text>
                <Text style={styles.ruleDesc}>Strictly no unauthorized guests beyond 8:00 PM. Keep your room locked.</Text>
              </View>
            </View>
            <View style={styles.divider} />
            <View style={styles.ruleItem}>
              <Info color="#6366f1" size={18} />
              <View style={styles.ruleContent}>
                <Text style={styles.ruleTitle}>Cleanliness</Text>
                <Text style={styles.ruleDesc}>Dispose of trash properly in designated bins. Clean common areas after use.</Text>
              </View>
            </View>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 64, backgroundColor: '#1a1d27', borderBottomWidth: 1, borderBottomColor: '#262b3d' },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  scroll: { padding: 24 },
  section: { marginBottom: 32 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginBottom: 16 },
  contactCard: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#262b3d' },
  iconBox: { width: 44, height: 44, backgroundColor: '#0f1117', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginRight: 16 },
  contactInfo: { flex: 1 },
  contactName: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  contactSub: { color: '#9ca3af', fontSize: 13, marginTop: 2 },
  ruleCard: { backgroundColor: '#1a1d27', borderRadius: 24, padding: 20, borderWidth: 1, borderColor: '#262b3d' },
  ruleItem: { flexDirection: 'row', gap: 16, paddingVertical: 12 },
  ruleContent: { flex: 1, gap: 4 },
  ruleTitle: { color: 'white', fontWeight: 'bold', fontSize: 15 },
  ruleDesc: { color: '#9ca3af', fontSize: 13, lineHeight: 20 },
  divider: { height: 1, backgroundColor: '#262b3d', marginVertical: 4 },
});
