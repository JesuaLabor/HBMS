import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Building2, BedDouble, Calendar, CreditCard, ChevronRight } from 'lucide-react-native';
import { api } from '../../src/lib/api';
import { useAuthStore } from '../../src/stores/auth.store';

export default function DashboardScreen() {
  const { user } = useAuthStore();

  const { data: tenantInfo } = useQuery({
    queryKey: ['tenant/me'],
    queryFn: () => api.get('/tenants/me').then(r => r.data.data),
    enabled: !!user,
  });

  const { data: payments } = useQuery({
    queryKey: ['payments/tenant'],
    queryFn: () => api.get('/payments').then(r => r.data.data),
    enabled: !!tenantInfo,
  });

  const nextPayment = payments?.find((p: any) => p.status === 'PENDING' || p.status === 'OVERDUE');

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.header}>
        <View style={styles.profile}>
          <View style={styles.avatar}>
            {user?.profilePhoto ? (
              <Image source={{ uri: user.profilePhoto }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarTxt}>{user?.name?.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <View>
            <Text style={styles.greeting}>Hello, {user?.name?.split(' ')[0]}</Text>
            <Text style={styles.status}>Active Tenant</Text>
          </View>
        </View>
      </View>

      {/* Current Room Card */}
      <View style={styles.card}>
        <View style={styles.cardHeader}>
          <View style={styles.iconCircle}>
            <Building2 color="#6366f1" size={20} />
          </View>
          <Text style={styles.cardTitle}>Current Room</Text>
        </View>
        {tenantInfo ? (
          <View style={styles.roomContent}>
            <View style={styles.roomMain}>
              <Text style={styles.roomNumber}>Room {tenantInfo.room?.roomNumber}</Text>
              <Text style={styles.roomType}>{tenantInfo.room?.type}</Text>
            </View>
            <View style={styles.leaseInfo}>
              <View style={styles.infoRow}>
                <Calendar color="#9ca3af" size={14} />
                <Text style={styles.infoText}>Ends {new Date(tenantInfo.leaseEnd).toLocaleDateString()}</Text>
              </View>
              <View style={styles.infoRow}>
                <CreditCard color="#9ca3af" size={14} />
                <Text style={styles.infoText}>₱{tenantInfo.room?.price?.toLocaleString()}/month</Text>
              </View>
            </View>
          </View>
        ) : (
          <Text style={styles.emptyText}>No active lease found.</Text>
        )}
      </View>

      {/* Next Payment Card */}
      {nextPayment && (
        <View style={[styles.card, styles.paymentCard]}>
          <View style={styles.cardHeader}>
            <View style={[styles.iconCircle, styles.paymentIcon]}>
              <CreditCard color="#f59e0b" size={20} />
            </View>
            <Text style={styles.cardTitle}>Next Payment</Text>
          </View>
          <View style={styles.paymentContent}>
            <View>
              <Text style={styles.paymentAmount}>₱{nextPayment.amount.toLocaleString()}</Text>
              <Text style={styles.paymentDue}>Due: {new Date(nextPayment.dueDate).toLocaleDateString()}</Text>
            </View>
            <TouchableOpacity style={styles.payBtn}>
              <Text style={styles.payBtnText}>Pay Now</Text>
            </TouchableOpacity>
          </View>
        </View>
      )}

      {/* Quick Actions */}
      <Text style={styles.sectionTitle}>Quick Actions</Text>
      <View style={styles.actions}>
        <TouchableOpacity style={styles.actionBtn}>
          <View style={[styles.actionIcon, { backgroundColor: '#fee2e2' }]}>
            <ChevronRight color="#ef4444" size={24} />
          </View>
          <Text style={styles.actionText}>Report Issue</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.actionBtn}>
          <View style={[styles.actionIcon, { backgroundColor: '#e0e7ff' }]}>
            <ChevronRight color="#6366f1" size={24} />
          </View>
          <Text style={styles.actionText}>Messages</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24, paddingBottom: 40 },
  header: { marginBottom: 24 },
  profile: { flexDirection: 'row', alignItems: 'center', gap: 16 },
  avatar: { width: 56, height: 56, borderRadius: 28, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: '100%', height: '100%', borderRadius: 28 },
  avatarTxt: { color: 'white', fontSize: 24, fontWeight: 'bold' },
  greeting: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  status: { color: '#9ca3af', fontSize: 14 },
  card: { backgroundColor: '#1a1d27', borderRadius: 24, padding: 20, marginBottom: 20, borderWidth: 1, borderColor: '#262b3d' },
  cardHeader: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 16 },
  iconCircle: { width: 40, height: 40, borderRadius: 12, backgroundColor: '#6366f120', alignItems: 'center', justifyContent: 'center' },
  cardTitle: { fontSize: 16, fontWeight: '600', color: 'white' },
  roomContent: { gap: 12 },
  roomMain: { gap: 4 },
  roomNumber: { fontSize: 28, fontWeight: 'bold', color: 'white' },
  roomType: { fontSize: 16, color: '#9ca3af' },
  leaseInfo: { flexDirection: 'row', gap: 16, marginTop: 4 },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  infoText: { fontSize: 14, color: '#9ca3af' },
  emptyText: { color: '#6b7280', textAlign: 'center', marginVertical: 12 },
  paymentCard: { borderColor: '#f59e0b40' },
  paymentIcon: { backgroundColor: '#f59e0b20' },
  paymentContent: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  paymentAmount: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  paymentDue: { fontSize: 14, color: '#f59e0b', marginTop: 4 },
  payBtn: { backgroundColor: '#f59e0b', paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  payBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  sectionTitle: { fontSize: 18, fontWeight: 'bold', color: 'white', marginTop: 12, marginBottom: 16 },
  actions: { flexDirection: 'row', gap: 16 },
  actionBtn: { flex: 1, backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, alignItems: 'center', gap: 12, borderWidth: 1, borderColor: '#262b3d' },
  actionIcon: { width: 48, height: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center' },
  actionText: { fontSize: 14, fontWeight: '600', color: 'white' },
});
