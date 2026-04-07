import { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator, Alert, ScrollView, Platform, Image } from 'react-native';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Wrench, Plus, ChevronRight, X, AlertCircle, Camera } from 'lucide-react-native';
import { api } from '../../src/lib/api';
import * as ImagePicker from 'expo-image-picker';

const STATUS_COLOR: Record<string, string> = {
  OPEN:        '#ef4444',
  IN_PROGRESS: '#f59e0b',
  RESOLVED:    '#10b981',
};

export default function MaintenanceScreen() {
  const qc = useQueryClient();
  const [showNew, setShowNew] = useState(false);
  const [form, setForm] = useState({ title: '', description: '' });
  const [images, setImages] = useState<ImagePicker.ImagePickerAsset[]>([]);

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsMultipleSelection: true,
      quality: 0.8,
    });
    if (!result.canceled) setImages(prev => [...prev, ...result.assets].slice(0, 5));
  };

  const { data: requests = [], isLoading } = useQuery({
    queryKey: ['maintenance/tenant'],
    queryFn: () => api.get('/maintenance').then(r => r.data.data),
  });

  const { mutate, isPending } = useMutation({
    mutationFn: () => {
      const formData = new FormData();
      formData.append('title', form.title);
      formData.append('description', form.description);
      formData.append('roomId', 'dummy-room-id');
      
      images.forEach((img, index) => {
        formData.append('photos', {
          uri: img.uri,
          name: `photo-${index}.jpg`,
          type: 'image/jpeg',
        } as any);
      });

      return api.post('/maintenance', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['maintenance/tenant'] });
      setShowNew(false);
      setForm({ title: '', description: '' });
      setImages([]);
      Alert.alert('Success', 'Maintenance request submitted.');
    },
    onError: (err: any) => Alert.alert('Error', err.response?.data?.error ?? 'Failed to submit request'),
  });

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <View style={styles.header}>
          <Text style={styles.title}>Maintenance</Text>
          <TouchableOpacity onPress={() => setShowNew(true)} style={styles.addBtn}>
            <Plus color="white" size={20} />
            <Text style={styles.addBtnText}>Report Issue</Text>
          </TouchableOpacity>
        </View>

        {requests.length === 0 ? (
          <View style={styles.empty}>
            <Wrench color="#374151" size={48} />
            <Text style={styles.emptyText}>No requests filed yet.</Text>
          </View>
        ) : (
          requests.map((r: any) => (
            <TouchableOpacity key={r.id} style={styles.itemCard}>
              <View style={styles.itemHeader}>
                <Text style={styles.itemTitle}>{r.title}</Text>
                <View style={[styles.badge, { backgroundColor: STATUS_COLOR[r.status] + '20' }]}>
                  <Text style={[styles.badgeText, { color: STATUS_COLOR[r.status] }]}>{r.status.replace('_', ' ')}</Text>
                </View>
              </View>
              <Text style={styles.itemDesc} numberOfLines={2}>{r.description}</Text>
              <Text style={styles.itemDate}>{new Date(r.createdAt).toLocaleDateString()}</Text>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>

      {showNew && (
        <View style={styles.modalOverlay}>
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Report New Issue</Text>
              <TouchableOpacity onPress={() => setShowNew(false)}><X color="#9ca3af" size={24} /></TouchableOpacity>
            </View>

            <View style={styles.form}>
              <View style={styles.inputWrap}>
                <Text style={styles.label}>Issue Title</Text>
                <TextInput value={form.title} onChangeText={(t) => setForm(f => ({ ...f, title: t }))} placeholder="e.g. Broken faucet, Light flicker" placeholderTextColor="#6b7280" style={styles.input} />
              </View>
              <View style={styles.inputWrap}>
                <Text style={styles.label}>Description</Text>
                <TextInput value={form.description} onChangeText={(t) => setForm(f => ({ ...f, description: t }))} placeholder="Describe the issue in detail…" placeholderTextColor="#6b7280" multiline numberOfLines={4} textAlignVertical="top" style={[styles.input, styles.textArea]} />
              </View>

              <View style={styles.imageSection}>
                <Text style={styles.label}>Photos ({images.length}/5)</Text>
                <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.imageRow}>
                  <TouchableOpacity onPress={pickImage} style={styles.pickBtn}>
                    <Camera color="#6366f1" size={24} />
                  </TouchableOpacity>
                  {images.map((img, idx) => (
                    <View key={idx} style={styles.imageWrap}>
                      <Image source={{ uri: img.uri }} style={styles.preview} />
                      <TouchableOpacity onPress={() => setImages(prev => prev.filter((_, i) => i !== idx))} style={styles.removeBtn}>
                        <X color="white" size={12} />
                      </TouchableOpacity>
                    </View>
                  ))}
                </ScrollView>
              </View>

              <TouchableOpacity onPress={() => mutate()} disabled={isPending} style={styles.submitBtn}>
                {isPending ? <ActivityIndicator color="white" /> : <Text style={styles.submitBtnText}>Submit Request</Text>}
              </TouchableOpacity>
            </View>
          </View>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24, paddingBottom: 40 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white' },
  addBtn: { backgroundColor: '#6366f1', flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 16, paddingVertical: 10, borderRadius: 12 },
  addBtnText: { color: 'white', fontWeight: 'bold', fontSize: 14 },
  itemCard: { backgroundColor: '#1a1d27', padding: 16, borderRadius: 20, marginBottom: 12, borderWidth: 1, borderColor: '#262b3d' },
  itemHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  itemTitle: { fontSize: 16, fontWeight: 'bold', color: 'white' },
  itemDesc: { fontSize: 14, color: '#9ca3af', marginBottom: 12 },
  itemDate: { fontSize: 12, color: '#6b7280' },
  badge: { paddingHorizontal: 8, paddingVertical: 4, borderRadius: 8 },
  badgeText: { fontSize: 10, fontWeight: 'bold' },
  empty: { height: 300, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { color: '#6b7280', fontSize: 16 },
  modalOverlay: { position: 'absolute', inset: 0, backgroundColor: 'rgba(0,0,0,0.7)', justifyContent: 'flex-end' },
  modal: { backgroundColor: '#1a1d27', padding: 24, borderTopLeftRadius: 32, borderTopRightRadius: 32, paddingBottom: Platform.OS === 'ios' ? 48 : 24 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 },
  modalTitle: { fontSize: 20, fontWeight: 'bold', color: 'white' },
  form: { gap: 16 },
  inputWrap: { gap: 8 },
  label: { fontSize: 14, fontWeight: '500', color: '#d1d5db' },
  input: { backgroundColor: '#0f1117', borderRadius: 12, borderWidth: 1, borderColor: '#262b3d', padding: 12, color: 'white', fontSize: 16 },
  textArea: { height: 100 },
  imageSection: { gap: 12 },
  imageRow: { flexDirection: 'row', gap: 12 },
  pickBtn: { width: 80, height: 80, backgroundColor: '#0f1117', borderRadius: 12, borderWidth: 1, borderColor: '#262b3d', borderStyle: 'dashed', alignItems: 'center', justifyContent: 'center' },
  imageWrap: { position: 'relative' },
  preview: { width: 80, height: 80, borderRadius: 12 },
  removeBtn: { position: 'absolute', top: -6, right: -6, backgroundColor: '#ef4444', width: 20, height: 20, borderRadius: 10, alignItems: 'center', justifyContent: 'center' },
  submitBtn: { height: 52, backgroundColor: '#6366f1', borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginTop: 8 },
  submitBtnText: { color: 'white', fontSize: 16, fontWeight: 'bold' },
});
