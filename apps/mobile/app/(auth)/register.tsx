import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { UserPlus, User, Mail, Lock, Eye, EyeOff, Building2 } from 'lucide-react-native';
import { api } from '../../src/lib/api';

export default function RegisterScreen() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'TENANT' });
  const [show, setShow] = useState(false);
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post('/auth/register', form),
    onSuccess: () => {
      Alert.alert('Registration Successful', 'You can now sign in with your account.', [{ text: 'Go to Login', onPress: () => router.replace('/(auth)/login') }]);
    },
    onError: (err: any) => Alert.alert('Registration Failed', err.response?.data?.error ?? 'Something went wrong'),
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}><Building2 color="white" size={32} /></View>
          <Text style={styles.title}>Create Account</Text>
          <Text style={styles.subtitle}>Join the HBMS community</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputWrap}>
            <Text style={styles.label}>Full Name</Text>
            <View style={styles.inputContainer}>
              <User color="#9ca3af" size={18} style={styles.icon} />
              <TextInput value={form.name} onChangeText={t => setForm(f => ({ ...f, name: t }))} placeholder="Juan Dela Cruz" placeholderTextColor="#6b7280" style={styles.input} />
            </View>
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Mail color="#9ca3af" size={18} style={styles.icon} />
              <TextInput value={form.email} onChangeText={t => setForm(f => ({ ...f, email: t }))} keyboardType="email-address" autoCapitalize="none" placeholder="juan@example.com" placeholderTextColor="#6b7280" style={styles.input} />
            </View>
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock color="#9ca3af" size={18} style={styles.icon} />
              <TextInput value={form.password} onChangeText={t => setForm(f => ({ ...f, password: t }))} secureTextEntry={!show} placeholder="••••••••" placeholderTextColor="#6b7280" style={styles.input} />
              <TouchableOpacity onPress={() => setShow(!show)}><Eye color="#9ca3af" size={18} style={styles.eye} /></TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity onPress={() => mutate()} disabled={isPending} style={styles.btnPrimary}>
            {isPending ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Register Now</Text>}
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity><Text style={styles.linkText}>Sign In</Text></TouchableOpacity>
            </Link>
          </View>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 32 },
  logoBox: { width: 56, height: 56, backgroundColor: '#6366f1', borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginBottom: 16 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#9ca3af' },
  form: { backgroundColor: '#1a1d27', padding: 24, borderRadius: 24, borderWeight: 1, borderColor: '#262b3d' },
  inputWrap: { marginBottom: 16, gap: 8 },
  label: { fontSize: 14, fontWeight: '500', color: '#d1d5db' },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f1117', borderRadius: 12, borderWidth: 1, borderColor: '#262b3d' },
  icon: { paddingLeft: 12 },
  eye: { paddingRight: 12 },
  input: { flex: 1, height: 48, paddingHorizontal: 12, color: 'white', fontSize: 16 },
  btnPrimary: { height: 52, backgroundColor: '#6366f1', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  btnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#9ca3af' },
  linkText: { color: '#818cf8', fontWeight: 'bold' },
});
