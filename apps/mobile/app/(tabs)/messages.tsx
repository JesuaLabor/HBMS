import { useState, useEffect, useRef } from 'react';
import { View, Text, ScrollView, StyleSheet, TextInput, TouchableOpacity, Image, KeyboardAvoidingView, Platform, FlatList } from 'react-native';
import { useQuery } from '@tanstack/react-query';
import { Send, MessageSquare, ChevronLeft } from 'lucide-react-native';
import { io } from 'socket.io-client';
import { api } from '../../src/lib/api';
import { useAuthStore } from '../../src/stores/auth.store';

export default function MessagesScreen() {
  const { user, accessToken } = useAuthStore();
  const [active, setActive] = useState<any>(null);
  const [messages, setMessages] = useState<any[]>([]);
  const [text, setText] = useState('');
  const [conversations, setConversations] = useState<any[]>([]);
  const socketRef = useRef<any>(null);

  const { data: convData } = useQuery({
    queryKey: ['conversations/mobile'],
    queryFn: () => api.get('/messages/conversations').then(r => r.data.data),
  });

  useEffect(() => { if (convData) setConversations(convData); }, [convData]);

  useEffect(() => {
    if (!accessToken) return;
    const socket = io(process.env.EXPO_PUBLIC_API_URL?.replace('/api','') ?? '', { auth: { token: accessToken } });
    socketRef.current = socket;
    socket.on('message:received', (msg: any) => {
      setMessages(prev => [...prev, msg]);
    });
    return () => { socket.disconnect(); };
  }, [accessToken]);

  useEffect(() => {
    if (!active) return;
    api.get(`/messages/${active.id}`).then(r => setMessages(r.data.data));
  }, [active]);

  const send = () => {
    if (!text.trim() || !active) return;
    socketRef.current?.emit('message:send', { receiverId: active.id, content: text });
    setMessages(prev => [...prev, { senderId: user?.id, content: text, sentAt: new Date().toISOString(), id: Date.now() }]);
    setText('');
  };

  if (active) {
    return (
      <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : 'height'} style={styles.container} keyboardVerticalOffset={100}>
        <View style={styles.chatHeader}>
          <TouchableOpacity onPress={() => setActive(null)}><ChevronLeft color="white" size={24} /></TouchableOpacity>
          <View style={styles.chatHeaderInfo}>
            <View style={styles.miniAvatar}>
              <Text style={styles.avatarTxt}>{active.name?.charAt(0).toUpperCase()}</Text>
            </View>
            <Text style={styles.chatTitle}>{active.name}</Text>
          </View>
        </View>

        <FlatList
          data={messages}
          keyExtractor={(item) => String(item.id)}
          contentContainerStyle={styles.chatContent}
          renderItem={({ item }) => (
            <View style={[styles.msgBox, item.senderId === user?.id ? styles.msgRight : styles.msgLeft]}>
              <View style={[styles.msgBubble, item.senderId === user?.id ? styles.bubbleRight : styles.bubbleLeft]}>
                <Text style={[styles.msgText, item.senderId === user?.id ? styles.textRight : styles.textLeft]}>{item.content}</Text>
              </View>
            </View>
          )}
        />

        <View style={styles.inputArea}>
          <TextInput value={text} onChangeText={setText} placeholder="Type a message…" placeholderTextColor="#6b7280" style={styles.chatInput} />
          <TouchableOpacity onPress={send} style={styles.sendBtn}><Send color="white" size={20} /></TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView contentContainerStyle={styles.scroll}>
        <Text style={styles.title}>Messages</Text>

        {!conversations.length ? (
          <View style={styles.empty}>
            <MessageSquare color="#374151" size={48} />
            <Text style={styles.emptyText}>Start a conversation with management.</Text>
          </View>
        ) : (
          conversations.map((c: any) => (
            <TouchableOpacity key={c.partner.id} onPress={() => setActive(c.partner)} style={styles.convCard}>
              <View style={styles.avatar}>
                {c.partner.profilePhoto ? <Image source={{ uri: c.partner.profilePhoto }} style={styles.avatarImg} />
                  : <Text style={styles.avatarTxt}>{c.partner.name?.charAt(0).toUpperCase()}</Text>}
              </View>
              <View style={styles.convInfo}>
                <View style={styles.convHead}>
                  <Text style={styles.name}>{c.partner.name}</Text>
                  <Text style={styles.time}>{new Date(c.lastMessage?.sentAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</Text>
                </View>
                <Text style={styles.lastMsg} numberOfLines={1}>{c.lastMessage?.content}</Text>
              </View>
            </TouchableOpacity>
          ))
        )}
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0f1117' },
  scroll: { padding: 24 },
  title: { fontSize: 24, fontWeight: 'bold', color: 'white', marginBottom: 24 },
  convCard: { flexDirection: 'row', gap: 16, padding: 12, backgroundColor: '#1a1d27', borderRadius: 20, marginBottom: 12, borderWeight: 1, borderColor: '#262b3d' },
  avatar: { width: 52, height: 52, borderRadius: 26, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  avatarImg: { width: '100%', height: '100%', borderRadius: 26 },
  avatarTxt: { color: 'white', fontWeight: 'bold' },
  convInfo: { flex: 1, justifyContent: 'center' },
  convHead: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 },
  name: { fontSize: 16, fontWeight: 'bold', color: 'white' },
  time: { fontSize: 12, color: '#6b7280' },
  lastMsg: { fontSize: 14, color: '#9ca3af' },
  empty: { height: 300, alignItems: 'center', justifyContent: 'center', gap: 12 },
  emptyText: { color: '#6b7280', fontSize: 16, textAlign: 'center' },
  chatHeader: { flexDirection: 'row', alignItems: 'center', padding: 16, borderBottomWidth: 1, borderBottomColor: '#262b3d', gap: 12 },
  chatHeaderInfo: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  miniAvatar: { width: 32, height: 32, borderRadius: 16, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
  chatTitle: { fontSize: 18, fontWeight: 'bold', color: 'white' },
  chatContent: { padding: 16, gap: 12 },
  msgBox: { flexDirection: 'row', width: '100%' },
  msgLeft: { justifyContent: 'flex-start' },
  msgRight: { justifyContent: 'flex-end' },
  msgBubble: { paddingHorizontal: 16, paddingVertical: 10, borderRadius: 20, maxWidth: '80%' },
  bubbleLeft: { backgroundColor: '#1a1d27' },
  bubbleRight: { backgroundColor: '#6366f1' },
  msgText: { fontSize: 14 },
  textLeft: { color: 'white' },
  textRight: { color: 'white' },
  inputArea: { flexDirection: 'row', padding: 16, backgroundColor: '#1a1d27', borderTopWidth: 1, borderTopColor: '#262b3d', gap: 12, paddingBottom: Platform.OS === 'ios' ? 32 : 16 },
  chatInput: { flex: 1, backgroundColor: '#0f1117', borderRadius: 24, paddingHorizontal: 16, height: 44, color: 'white', borderWidth: 1, borderColor: '#262b3d' },
  sendBtn: { width: 44, height: 44, borderRadius: 22, backgroundColor: '#6366f1', alignItems: 'center', justifyContent: 'center' },
});
