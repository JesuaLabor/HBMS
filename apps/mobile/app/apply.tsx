import { useState } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Alert, ActivityIndicator, KeyboardAvoidingView, Platform } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { User, Mail, Phone, Calendar, Upload, FileText, ChevronRight, Check } from 'lucide-react-native';
import { api } from '../../src/lib/api';

export default function ApplyScreen() {
  const { propertyId, propertyName } = useLocalSearchParams();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [form, setForm] = useState({
    fullName: '',
    email: '',
    phone: '',
    emergencyContact: '',
    leaseDuration: '6',
    status: 'STUDENT',
  });

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post(`/applications`, { ...form, propertyId }),
    onSuccess: () => {
      Alert.alert('Application Submitted!', 'Management will review your application and contact you soon.', [
        { text: 'Got it', onPress: () => router.replace('/(tabs)/discovery') }
      ]);
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.error ?? 'Failed to submit application'),
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Apply for {propertyName}</Text>
          <View style={styles.progressRow}>
            {[1, 2, 3].map((s) => (
              <View key={s} style={[styles.dot, step >= s ? styles.dotActive : styles.dotInactive]} />
            ))}
          </View>
        </View>

        {step === 1 && (
          <View style={styles.step}>
            <Text style={styles.stepTitle}>Step 1: Personal Information</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Full Name</Text>
              <TextInput value={form.fullName} onChangeText={t => setForm(f => ({ ...f, fullName: t }))} placeholder="Juan Dela Cruz" placeholderTextColor="#6b7280" style={styles.input} />
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Phone Number</Text>
              <TextInput value={form.phone} onChangeText={t => setForm(f => ({ ...f, phone: t }))} placeholder="0912 345 6789" placeholderTextColor="#6b7280" keyboardType="phone-pad" style={styles.input} />
            </View>
            <TouchableOpacity onPress={() => setStep(2)} style={styles.nextBtn}>
              <Text style={styles.nextBtnText}>Continue</Text>
              <ChevronRight color="white" size={20} />
            </TouchableOpacity>
          </View>
        )}

        {step === 2 && (
          <View style={styles.step}>
            <Text style={styles.stepTitle}>Step 2: Occupation & Period</Text>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Current Status</Text>
              <View style={styles.selectRow}>
                {['STUDENT', 'PROFESSIONAL'].map(s => (
                  <TouchableOpacity key={s} onPress={() => setForm(f => ({...f, status: s}))} style={[styles.selectBtn, form.status === s && styles.selectActive]}>
                    <Text style={[styles.selectText, form.status === s && styles.selectTextActive]}>{s}</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.inputWrap}>
              <Text style={styles.label}>Lease Duration (Months)</Text>
              <View style={styles.selectRow}>
                {['6', '12', '24'].map(d => (
                  <TouchableOpacity key={d} onPress={() => setForm(f => ({...f, leaseDuration: d}))} style={[styles.selectBtn, form.leaseDuration === d && styles.selectActive]}>
                    <Text style={[styles.selectText, form.leaseDuration === d && styles.selectTextActive]}>{d} Months</Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
            <View style={styles.row}>
              <TouchableOpacity onPress={() => setStep(1)} style={styles.backBtn}><Text style={styles.backBtnText}>Back</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => setStep(3)} style={[styles.nextBtn, { flex: 1 }]}>
                <Text style={styles.nextBtnText}>Last Step</Text>
                <ChevronRight color="white" size={20} />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {step === 3 && (
          <View style={styles.step}>
            <Text style={styles.stepTitle}>Step 3: Documents Upload</Text>
            <Text style={styles.stepDesc}>Please upload clear photos of the following requirements.</Text>
            
            <TouchableOpacity style={styles.uploadBox}>
              <FileText color="#6366f1" size={32} />
              <View style={styles.uploadInfo}>
                <Text style={styles.uploadTitle}>Valid Government ID</Text>
                <Text style={styles.uploadSub}>UMID, Passport, Driver's License, etc.</Text>
              </View>
              <Upload color="#9ca3af" size={20} />
            </TouchableOpacity>

            <TouchableOpacity style={styles.uploadBox}>
              <FileText color="#6366f1" size={32} />
              <View style={styles.uploadInfo}>
                <Text style={styles.uploadTitle}>Proof of Enrollment/Employment</Text>
                <Text style={styles.uploadSub}>School ID, COE, or recent payslip.</Text>
              </View>
              <Upload color="#9ca3af" size={20} />
            </TouchableOpacity>

            <View style={styles.row}>
              <TouchableOpacity onPress={() => setStep(2)} style={styles.backBtn}><Text style={styles.backBtnText}>Back</Text></TouchableOpacity>
              <TouchableOpacity onPress={() => mutate()} disabled={isPending} style={[styles.submitBtn, { flex: 1 }]}>
                {isPending ? <ActivityIndicator color="white" /> : (
                  <>
                    <Text style={styles.submitText}>Submit Application</Text>
                    <Check color="white" size={20} />
                  </>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24, paddingTop: 64 },
  header: { marginBottom: 32 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 12 },
  progressRow: { flexDirection: 'row', gap: 8 },
  dot: { height: 6, flex: 1, borderRadius: 3 },
  dotActive: { backgroundColor: '#6366f1' },
  dotInactive: { backgroundColor: '#262b3d' },
  step: { gap: 24 },
  stepTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  stepDesc: { color: '#9ca3af', fontSize: 14 },
  inputWrap: { gap: 8 },
  label: { fontSize: 14, color: '#d1d5db', fontWeight: '500' },
  input: { backgroundColor: '#1a1d27', padding: 16, borderRadius: 16, color: 'white', borderWidth: 1, borderColor: '#262b3d' },
  row: { flexDirection: 'row', gap: 12, alignItems: 'center' },
  nextBtn: { height: 56, backgroundColor: '#6366f1', borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  nextBtnText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
  backBtn: { height: 56, paddingHorizontal: 24, justifyContent: 'center' },
  backBtnText: { color: '#9ca3af', fontSize: 16 },
  selectRow: { flexDirection: 'row', gap: 12 },
  selectBtn: { flex: 1, height: 48, backgroundColor: '#1a1d27', borderRadius: 12, alignItems: 'center', justifyContent: 'center', borderWidth: 1, borderColor: '#262b3d' },
  selectActive: { backgroundColor: '#6366f120', borderColor: '#6366f1' },
  selectText: { color: '#9ca3af', fontWeight: '600' },
  selectTextActive: { color: '#818cf8' },
  uploadBox: { flexDirection: 'row', alignItems: 'center', gap: 16, backgroundColor: '#1a1d27', padding: 20, borderRadius: 20, borderWidth: 1, borderColor: '#262b3d', borderStyle: 'dashed' },
  uploadInfo: { flex: 1 },
  uploadTitle: { color: 'white', fontWeight: '600', fontSize: 14, marginBottom: 2 },
  uploadSub: { color: '#6b7280', fontSize: 12 },
  submitBtn: { height: 56, backgroundColor: '#10b981', borderRadius: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8 },
  submitText: { color: 'white', fontWeight: 'bold', fontSize: 16 },
});
