import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { FileText, ChevronLeft, CheckCircle2, ShieldCheck, Download } from 'lucide-react-native';

export default function LeaseAgreementScreen() {
  const { leaseId } = useLocalSearchParams();
  const router = useRouter();

  const handleSign = () => {
    Alert.alert('Digital Signature', 'By clicking confirm, you agree to the terms and conditions outlined in this lease agreement.', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Confirm & Sign', onPress: () => {
        Alert.alert('Success', 'Lease signed successfully! You can now proceed to move-in.');
        router.back();
      }}
    ]);
  };

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <TouchableOpacity onPress={() => router.back()}><ChevronLeft color="white" size={24} /></TouchableOpacity>
        <Text style={styles.title}>Lease Agreement</Text>
        <TouchableOpacity><Download color="#6366f1" size={20} /></TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.docCard}>
          <View style={styles.docHeader}>
            <View style={styles.iconBox}><FileText color="#6366f1" size={32} /></View>
            <View>
              <Text style={styles.docTitle}>Room 204 Lease</Text>
              <Text style={styles.docSub}>Standard Boarding House Contract</Text>
            </View>
          </View>

          <View style={styles.divider} />

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>1. PARTIES</Text>
            <Text style={styles.text}>This lease agreement is made between HBMS Management (Landlord) and the Tenant for the use of the specified premises.</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>2. RENT & DEPOSIT</Text>
            <Text style={styles.text}>The monthly rent is ₱4,500.00, payable on or before the 5th of each month. A security deposit of one (1) month rent is required before move-in.</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>3. DURATION</Text>
            <Text style={styles.text}>The lease shall be for a fixed term of six (6) months, starting from the effective date of move-in.</Text>
          </View>

          <View style={styles.section}>
            <Text style={styles.sectionHeading}>4. RESPONSIBILITIES</Text>
            <Text style={styles.text}>The tenant shall maintain the room in a clean and safe condition. Any damage beyond normal wear and tear will be deducted from the security deposit.</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.badges}>
            <View style={styles.infoBadge}><ShieldCheck color="#10b981" size={14} /><Text style={styles.badgeText}>Legally Binding</Text></View>
            <View style={styles.infoBadge}><CheckCircle2 color="#10b981" size={14} /><Text style={styles.badgeText}>Secure Digital ID</Text></View>
          </View>
        </View>
      </ScrollView>

      <View style={styles.footer}>
        <TouchableOpacity onPress={handleSign} style={styles.signBtn}>
          <Text style={styles.signBtnText}>Apply Digital Signature</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', padding: 24, paddingTop: 64, backgroundColor: '#1a1d27', borderBottomWidth: 1, borderBottomColor: '#262b3d' },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  scroll: { padding: 24, paddingBottom: 150 },
  docCard: { backgroundColor: '#1a1d27', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#262b3d' },
  docHeader: { flexDirection: 'row', alignItems: 'center', gap: 16, marginBottom: 24 },
  iconBox: { width: 56, height: 56, backgroundColor: '#6366f115', borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  docTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  docSub: { fontSize: 13, color: '#9ca3af' },
  divider: { height: 1, backgroundColor: '#262b3d', marginVertical: 24 },
  section: { marginBottom: 20, gap: 8 },
  sectionHeading: { fontSize: 14, fontWeight: 'bold', color: 'white', letterSpacing: 1 },
  text: { fontSize: 14, color: '#9ca3af', lineHeight: 22 },
  badges: { flexDirection: 'row', gap: 12, justifyContent: 'center' },
  infoBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, backgroundColor: '#10b98115', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 10 },
  badgeText: { color: '#10b981', fontSize: 11, fontWeight: 'bold' },
  footer: { position: 'absolute', bottom: 0, width: '100%', backgroundColor: '#0f1117', padding: 24, paddingBottom: 44, borderTopWidth: 1, borderTopColor: '#262b3d' },
  signBtn: { height: 60, backgroundColor: '#6366f1', borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  signBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
});
