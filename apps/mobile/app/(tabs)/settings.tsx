import { View, Text, ScrollView, StyleSheet, TouchableOpacity, Image, Alert } from 'react-native';
import { useRouter } from 'expo-router';
import { User, ShieldCheck, HelpCircle, LogOut, ChevronRight, Bell, Camera } from 'lucide-react-native';
import { useAuthStore } from '../../src/stores/auth.store';

export default function SettingsScreen() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      { text: 'Sign Out', style: 'destructive', onPress: async () => {
        await logout();
        router.replace('/(auth)/login');
      }}
    ]);
  };

  return (
    <ScrollView style={styles.container} contentContainerStyle={styles.scroll}>
      <View style={styles.profileSection}>
        <View style={styles.avatarWrap}>
          <View style={styles.avatar}>
            {user?.profilePhoto ? (
              <Image source={{ uri: user.profilePhoto }} style={styles.avatarImg} />
            ) : (
              <Text style={styles.avatarTxt}>{user?.name?.charAt(0).toUpperCase()}</Text>
            )}
          </View>
          <TouchableOpacity style={styles.cameraBtn}>
            <Camera color="white" size={16} />
          </TouchableOpacity>
        </View>
        <Text style={styles.name}>{user?.name}</Text>
        <Text style={styles.email}>{user?.email}</Text>
        <View style={styles.roleBadge}>
          <Text style={styles.roleText}>{user?.role}</Text>
        </View>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Account Settings</Text>
        <TouchableOpacity style={styles.row}>
          <View style={styles.rowLead}><User color="#9ca3af" size={20} /><Text style={styles.rowText}>Edit Profile</Text></View>
          <ChevronRight color="#4b5563" size={18} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.row}>
          <View style={styles.rowLead}><Bell color="#9ca3af" size={20} /><Text style={styles.rowText}>Notifications</Text></View>
          <ChevronRight color="#4b5563" size={18} />
        </TouchableOpacity>
        <TouchableOpacity style={styles.row}>
          <View style={styles.rowLead}><ShieldCheck color="#9ca3af" size={20} /><Text style={styles.rowText}>Privacy & Security</Text></View>
          <ChevronRight color="#4b5563" size={18} />
        </TouchableOpacity>
      </View>

      <View style={styles.section}>
        <Text style={styles.sectionLabel}>Support</Text>
        <TouchableOpacity style={styles.row}>
          <View style={styles.rowLead}><HelpCircle color="#9ca3af" size={20} /><Text style={styles.rowText}>Help Center</Text></View>
          <ChevronRight color="#4b5563" size={18} />
        </TouchableOpacity>
      </View>

      <TouchableOpacity onPress={handleLogout} style={[styles.row, styles.logoutRow]}>
        <View style={styles.rowLead}><LogOut color="#ef4444" size={20} /><Text style={[styles.rowText, styles.logoutText]}>Sign Out</Text></View>
      </TouchableOpacity>

      <Text style={styles.version}>HBMS Mobile v1.0.0 (Expo SDK 55)</Text>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24, paddingBottom: 64 },
  profileSection: { alignItems: 'center', marginBottom: 32 },
  avatarWrap: { position: 'relative', marginBottom: 16 },
  avatar: { width: 96, height: 96, borderRadius: 48, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center', shadowColor: '#6366f1', shadowOpacity: 0.3, shadowRadius: 12, shadowOffset: { width: 0, height: 4 } },
  avatarImg: { width: '100%', height: '100%', borderRadius: 48 },
  avatarTxt: { color: 'white', fontSize: 40, fontWeight: 'bold' },
  cameraBtn: { position: 'absolute', bottom: 0, right: 0, backgroundColor: '#1a1d27', width: 32, height: 32, borderRadius: 16, alignItems: 'center', justifyContent: 'center', borderWidth: 2, borderColor: '#0f1117' },
  name: { fontSize: 22, fontWeight: 'bold', color: 'white', marginBottom: 4 },
  email: { fontSize: 14, color: '#9ca3af', marginBottom: 12 },
  roleBadge: { backgroundColor: '#6366f120', paddingHorizontal: 12, paddingVertical: 4, borderRadius: 20, borderWidth: 1, borderColor: '#6366f140' },
  roleText: { color: '#818cf8', fontSize: 12, fontWeight: 'bold', textTransform: 'uppercase' },
  section: { marginBottom: 32, gap: 8 },
  sectionLabel: { fontSize: 12, fontWeight: 'bold', color: '#4b5563', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 8, paddingLeft: 12 },
  row: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, borderWeight: 1, borderColor: '#262b3d' },
  rowLead: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  rowText: { color: 'white', fontSize: 16, fontWeight: '500' },
  logoutRow: { marginTop: 8, borderWeight: 1, borderColor: '#ef444430', backgroundColor: '#ef444408' },
  logoutText: { color: '#ef4444' },
  version: { textAlign: 'center', color: '#374151', fontSize: 12, marginTop: 24 },
});
