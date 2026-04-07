import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, KeyboardAvoidingView, Platform, ScrollView } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import { Building2, Mail, Lock, Eye, EyeOff } from 'lucide-react-native';
import { api } from '../src/lib/api';
import { useAuthStore } from '../../src/stores/auth.store';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [show, setShow] = useState(false);
  const { setAuth } = useAuthStore();
  const router = useRouter();

  const { mutate, isPending } = useMutation({
    mutationFn: () => api.post('/auth/login', { email, password }),
    onSuccess: async ({ data }) => {
      await setAuth(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      if (data.data.user.role === 'TENANT') {
        router.replace('/(tabs)');
      } else {
        router.replace('/(tabs)'); // Or show warning dashboard intended for owners
      }
    },
    onError: (err: any) => Alert.alert('Login Failed', err.response?.data?.error ?? 'Something went wrong'),
  });

  const { mutate: googleLogin, isPending: isGooglePending } = useMutation({
    mutationFn: (idToken: string) => api.post('/auth/google', { idToken }),
    onSuccess: async ({ data }) => {
      await setAuth(data.data.user, data.data.tokens.accessToken, data.data.tokens.refreshToken);
      router.replace('/(tabs)');
    },
    onError: () => Alert.alert('Error', 'Google login failed'),
  });

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.logoContainer}>
          <View style={styles.logoBox}>
            <Building2 color="white" size={36} />
          </View>
          <Text style={styles.title}>Welcome back</Text>
          <Text style={styles.subtitle}>Sign in to your HBMS account</Text>
        </View>

        <View style={styles.form}>
          <View style={styles.inputWrap}>
            <Text style={styles.label}>Email Address</Text>
            <View style={styles.inputContainer}>
              <Mail color="#9ca3af" size={18} style={styles.icon} />
              <TextInput value={email} onChangeText={setEmail} keyboardType="email-address" autoCapitalize="none" placeholder="you@example.com" placeholderTextColor="#6b7280" style={styles.input} />
            </View>
          </View>

          <View style={styles.inputWrap}>
            <Text style={styles.label}>Password</Text>
            <View style={styles.inputContainer}>
              <Lock color="#9ca3af" size={18} style={styles.icon} />
              <TextInput value={password} onChangeText={setPassword} secureTextEntry={!show} placeholder="••••••••" placeholderTextColor="#6b7280" style={styles.input} />
              <TouchableOpacity onPress={() => setShow(!show)} style={styles.eyeBtn}>
                {show ? <EyeOff color="#9ca3af" size={18} /> : <Eye color="#9ca3af" size={18} />}
              </TouchableOpacity>
            </View>
          </View>

          <TouchableOpacity onPress={() => mutate()} disabled={isPending || isGooglePending} style={styles.btnPrimary}>
            {isPending ? <ActivityIndicator color="white" /> : <Text style={styles.btnText}>Sign In</Text>}
          </TouchableOpacity>

          <View style={styles.dividerBox}>
            <View style={styles.divider} />
            <Text style={styles.dividerText}>OR</Text>
            <View style={styles.divider} />
          </View>

          <TouchableOpacity 
            onPress={() => googleLogin('mock-google-id-token')} 
            disabled={isGooglePending} 
            style={styles.btnGoogle}
          >
            <View style={styles.googleIconBox}><Text style={styles.googleG}>G</Text></View>
            <Text style={styles.btnGoogleText}>Continue with Google</Text>
          </TouchableOpacity>

          <View style={styles.footer}>
            <Text style={styles.footerText}>Don't have an account? </Text>
            <Link href="/(auth)/register" asChild>
              <TouchableOpacity><Text style={styles.linkText}>Sign Up</Text></TouchableOpacity>
            </Link>
          </View>
        </View>

        {/* Demo credentials info */}
        <View style={styles.demoBox}>
          <Text style={styles.demoTitle}>Demo Tenant Account</Text>
          <Text style={styles.demoText}>Email: <Text style={styles.demoValue}>tenant@hbms.ph</Text></Text>
          <Text style={styles.demoText}>Pass: <Text style={styles.demoValue}>Tenant@1234</Text></Text>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { flexGrow: 1, padding: 24, justifyContent: 'center' },
  logoContainer: { alignItems: 'center', marginBottom: 40 },
  logoBox: { width: 64, height: 64, backgroundColor: '#6366f1', borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginBottom: 16, shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 10, shadowOffset: { width: 0, height: 4 } },
  title: { fontSize: 28, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  subtitle: { fontSize: 16, color: '#9ca3af' },
  form: { width: '100%', backgroundColor: '#1a1d27', padding: 24, borderRadius: 24, borderWidth: 1, borderColor: '#262b3d' },
  inputWrap: { marginBottom: 20 },
  label: { fontSize: 14, fontWeight: '500', color: '#d1d5db', marginBottom: 8 },
  inputContainer: { flexDirection: 'row', alignItems: 'center', backgroundColor: '#0f1117', borderRadius: 12, borderWidth: 1, borderColor: '#262b3d' },
  icon: { paddingLeft: 12 },
  input: { flex: 1, height: 48, paddingHorizontal: 12, color: 'white', fontSize: 16 },
  eyeBtn: { padding: 12 },
  btnPrimary: { height: 52, backgroundColor: '#6366f1', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 12, shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 8, shadowOffset: { width: 0, height: 4 } },
  btnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
  footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
  footerText: { color: '#9ca3af' },
  linkText: { color: '#818cf8', fontWeight: 'bold' },
  dividerBox: { flexDirection: 'row', alignItems: 'center', marginVertical: 24, gap: 12 },
  divider: { flex: 1, height: 1, backgroundColor: '#262b3d' },
  dividerText: { fontSize: 10, fontWeight: 'black', color: '#4b5563', letterSpacing: 1 },
  btnGoogle: { height: 52, backgroundColor: 'white', borderRadius: 12, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 12, shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 4, shadowOffset: { width: 0, height: 2 } },
  googleIconBox: { width: 24, height: 24, backgroundColor: '#ef4444', borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  googleG: { color: 'white', fontWeight: 'black', fontSize: 14 },
  btnGoogleText: { color: '#111827', fontSize: 15, fontWeight: 'bold' },
  demoBox: { marginTop: 32, padding: 16, backgroundColor: '#1a1d27', borderRadius: 16, borderWidth: 1, borderColor: '#262b3d' },
  demoTitle: { fontSize: 14, fontWeight: 'bold', color: '#818cf8', marginBottom: 4 },
  demoText: { fontSize: 12, color: '#9ca3af' },
  demoValue: { color: '#d1d5db' },
});
