import { useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, Linking } from 'react-native';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { CreditCard, ShieldCheck, ChevronRight, CheckCircle2 } from 'lucide-react-native';
import { api } from '../src/lib/api';

export default function CheckoutScreen({ route, navigation }: any) {
  const { paymentId, amount, description } = route.params || {};
  const qc = useQueryClient();

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post(`/payments/${paymentId}/intent`),
    onSuccess: (res) => {
      const checkoutUrl = res.data.data.attributes.next_action?.redirect?.url;
      if (checkoutUrl) {
        Linking.openURL(checkoutUrl);
        Alert.alert('Payment Initialized', 'Follow the instructions on the PayMongo secure checkout page.', [
          { text: 'Done', onPress: () => {
             qc.invalidateQueries({ queryKey: ['payments/tenant'] });
             navigation.goBack();
          }}
        ]);
      } else {
        Alert.alert('Payment Pending', 'Checkout session created. Please refresh your history in a moment.');
      }
    },
    onError: (err: any) => Alert.alert('Payment Error', err.response?.data?.error ?? 'Failed to initialize checkout'),
  });

  return (
    <View style={styles.container}>
      <View style={styles.card}>
        <Text style={styles.title}>Payment Checkout</Text>
        <Text style={styles.desc}>{description || 'Monthly Rent Payment'}</Text>
        
        <View style={styles.amountBox}>
          <Text style={styles.label}>Total Amount</Text>
          <Text style={styles.amount}>₱{(amount || 0).toLocaleString()}</Text>
        </View>

        <View style={styles.infoRow}>
          <ShieldCheck color="#10b981" size={16} />
          <Text style={styles.infoText}>Secure payment powered by PayMongo</Text>
        </View>

        <View style={styles.methods}>
          <Text style={styles.methodTitle}>Available Methods</Text>
          <View style={styles.methodRow}>
            <View style={styles.badge}><Text style={styles.badgeText}>GCash</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>PayMaya</Text></View>
            <View style={styles.badge}><Text style={styles.badgeText}>Credit Card</Text></View>
          </View>
        </View>
      </View>

      <TouchableOpacity onPress={() => mutate()} disabled={isPending} style={styles.payBtn}>
        {isPending ? <ActivityIndicator color="white" /> : (
          <View style={styles.btnContent}>
            <Text style={styles.payBtnText}>Proceed to Secure Payment</Text>
            <ChevronRight color="white" size={20} />
          </View>
        )}
      </TouchableOpacity>

      <TouchableOpacity onPress={() => navigation.goBack()} style={styles.cancelBtn}>
        <Text style={styles.cancelText}>Cancel</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117', padding: 24, justifyContent: 'center' },
  card: { backgroundColor: '#1a1d27', padding: 24, borderRadius: 32, borderWidth: 1, borderColor: '#262b3d', marginBottom: 24 },
  title: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 8 },
  desc: { fontSize: 14, color: '#9ca3af', marginBottom: 24 },
  amountBox: { backgroundColor: '#0f1117', padding: 20, borderRadius: 20, alignItems: 'center', marginBottom: 20 },
  label: { fontSize: 12, color: '#6b7280', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 4 },
  amount: { fontSize: 32, fontWeight: 'bold', color: 'white' },
  infoRow: { flexDirection: 'row', alignItems: 'center', gap: 8, justifyContent: 'center', marginBottom: 24 },
  infoText: { color: '#10b981', fontSize: 12, fontWeight: '500' },
  methods: { gap: 12 },
  methodTitle: { fontSize: 12, fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase' },
  methodRow: { flexDirection: 'row', gap: 8 },
  badge: { backgroundColor: '#262b3d', paddingHorizontal: 12, paddingVertical: 6, borderRadius: 8 },
  badgeText: { color: '#9ca3af', fontSize: 10, fontWeight: 'bold' },
  payBtn: { height: 60, backgroundColor: '#6366f1', borderRadius: 20, alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  btnContent: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  payBtnText: { color: 'white', fontSize: 18, fontWeight: 'bold' },
  cancelBtn: { marginTop: 16, alignItems: 'center' },
  cancelText: { color: '#6b7280', fontSize: 16 },
});
