import { View, Text, ScrollView, StyleSheet, TouchableOpacity, RefreshControl } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { CreditCard, Calendar, CheckCircle2, Clock, AlertCircle } from 'lucide-react-native';
import { api } from '../../src/lib/api';
import { useRouter } from 'expo-router';

const STATUS_CONFIG: Record<string, any> = {
  PAID:     { color: '#10b981', icon: CheckCircle2, label: 'Paid' },
  PENDING:  { color: '#f59e0b', icon: Clock,        label: 'Pending' },
  OVERDUE:  { color: '#ef4444', icon: AlertCircle,  label: 'Overdue' },
  FAILED:   { color: '#6b7280', icon: AlertCircle,  label: 'Failed' },
};

export default function PaymentsScreen() {
  const router = useRouter();
  const { data: payments = [], isLoading, refetch } = useQuery({
    queryKey: ['payments/tenant'],
    queryFn: () => api.get('/payments').then(r => r.data.data),
  });

  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scroll}
        refreshControl={<RefreshControl refreshing={isLoading} onRefresh={refetch} tintColor="#6366f1" />}
      >
        <Text style={styles.title}>Payment History</Text>

        {payments.length === 0 ? (
          <View style={styles.empty}>
            <CreditCard color="#374151" size={48} />
            <Text style={styles.emptyText}>No payment records found.</Text>
          </View>
        ) : (
          payments.map((p: any) => {
            const config = STATUS_CONFIG[p.status] || STATUS_CONFIG.FAILED;
            const Icon = config.icon;

            return (
              <TouchableOpacity 
                key={p.id} 
                style={styles.paymentCard}
                onPress={() => {
                  if (p.status !== 'PAID') {
                    router.push({
                      pathname: '/checkout',
                      params: { paymentId: p.id, amount: p.amount, description: `Rent for ${new Date(p.dueDate).toLocaleDateString()}` }
                    } as any);
                  }
                }}
              >
                <View style={styles.cardInfo}>
                  <Text style={styles.amount}>₱{p.amount.toLocaleString()}</Text>
                  <View style={styles.dateRow}>
                    <Calendar color="#9ca3af" size={12} />
                    <Text style={styles.dateText}>Due {new Date(p.dueDate).toLocaleDateString()}</Text>
                  </View>
                </View>
                <View style={[styles.statusBadge, { backgroundColor: config.color + '20' }]}>
                  <Icon color={config.color} size={14} />
                  <Text style={[styles.statusText, { color: config.color }]}>{config.label}</Text>
                </View>
              </TouchableOpacity>
            );
          })
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24, gap: 12 },
  title: { fontSize: 20, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  paymentCard: { backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', borderWidth: 1, borderColor: '#262b3d' },
  cardInfo: { gap: 4 },
  amount: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  dateRow: { flexDirection: 'row', alignItems: 'center', gap: 6 },
  dateText: { fontSize: 12, color: '#9ca3af' },
  statusBadge: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 10, paddingVertical: 6, borderRadius: 12 },
  statusText: { fontSize: 12, fontWeight: 'bold', textTransform: 'capitalize' },
  empty: { height: 300, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { color: '#6b7280', fontSize: 16 },
});
