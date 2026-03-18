import React, { useState } from 'react';
import {
  View, Text, TextInput, TouchableOpacity,
  StyleSheet, Alert, ActivityIndicator, ScrollView, StatusBar
} from 'react-native';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { C } from '../utils/theme';

export default function SetupScreen({ navigation }) {
  const { saveServer, setSelf } = useApp();
  const [ip,      setIp]      = useState('');
  const [loading, setLoading] = useState(false);

  const connect = async () => {
    const clean = ip.trim();
    if (!clean) return Alert.alert('Error', 'Please enter the server IP address.');
    setLoading(true);
    try {
      const res = await axios.get(`http://${clean}:5001/api/self`, { timeout: 4000 });
      await saveServer(clean);
      setSelf({ ...res.data, name: 'My Phone', isClient: true });
      navigation.replace('Main');
    } catch {
      Alert.alert(
        'Cannot Connect',
        `Could not reach ShareIt server at ${clean}.\n\nMake sure:\n• Your phone and PC are on the same WiFi\n• The backend is running (node server.js)\n• Windows Firewall allows port 5000`,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScrollView style={s.root} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <StatusBar barStyle="light-content" backgroundColor={C.bg0}/>

      <Text style={s.logo}>📡</Text>
      <Text style={s.title}>ShareIt</Text>
      <Text style={s.sub}>Local-network file & message sharing</Text>

      <View style={s.card}>
        <Text style={s.cardTitle}>Connect to your LAN server</Text>
        <Text style={s.label}>Server IP Address</Text>
        <TextInput
          style={s.input}
          placeholder="e.g. 192.168.1.10"
          placeholderTextColor={C.t2}
          value={ip}
          onChangeText={setIp}
          keyboardType="numeric"
          autoFocus
          returnKeyType="go"
          onSubmitEditing={connect}
        />
        <Text style={s.hint}>
          Run <Text style={s.mono}>ipconfig</Text> on Windows or{' '}
          <Text style={s.mono}>ifconfig</Text> on Mac to find the IP address.
        </Text>
        <TouchableOpacity style={[s.btn, loading && { opacity: 0.6 }]}
          onPress={connect} disabled={loading}>
          {loading
            ? <ActivityIndicator color="#fff"/>
            : <Text style={s.btnTxt}>Connect →</Text>}
        </TouchableOpacity>
      </View>

      <View style={s.infoBox}>
        <Text style={s.infoTitle}>How it works</Text>
        <Text style={s.infoLine}>📡  Auto-discovers devices on same WiFi</Text>
        <Text style={s.infoLine}>💬  Real-time messaging with typing indicators</Text>
        <Text style={s.infoLine}>📁  Send any file up to 500 MB</Text>
        <Text style={s.infoLine}>🔒  100% local – no internet required</Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:    { flex: 1, backgroundColor: C.bg0 },
  content: { alignItems: 'center', padding: 24, paddingTop: 60, paddingBottom: 40 },
  logo:    { fontSize: 64, marginBottom: 10 },
  title:   { fontSize: 32, fontWeight: '800', color: C.t0, letterSpacing: -0.5 },
  sub:     { fontSize: 15, color: C.t1, marginTop: 6, marginBottom: 36, textAlign: 'center' },
  card: {
    width: '100%', backgroundColor: C.bg1,
    borderRadius: 16, padding: 22,
    borderWidth: 1, borderColor: C.bdr, marginBottom: 20,
  },
  cardTitle: { fontSize: 15, fontWeight: '700', color: C.t0, marginBottom: 18 },
  label:     { fontSize: 11, fontWeight: '700', textTransform: 'uppercase',
    letterSpacing: 0.5, color: C.t1, marginBottom: 6 },
  input: {
    backgroundColor: C.bg0, borderWidth: 1, borderColor: C.bdr,
    borderRadius: 10, padding: 14, color: C.t0,
    fontSize: 18, fontFamily: 'monospace', marginBottom: 8,
  },
  hint:    { fontSize: 12, color: C.t2, marginBottom: 18, lineHeight: 18 },
  mono:    { fontFamily: 'monospace', color: C.t1 },
  btn: {
    backgroundColor: C.acc, borderRadius: 12,
    padding: 16, alignItems: 'center',
  },
  btnTxt: { color: '#fff', fontWeight: '700', fontSize: 16 },
  infoBox: {
    width: '100%', backgroundColor: C.bg1,
    borderRadius: 14, padding: 18,
    borderWidth: 1, borderColor: C.bdr,
  },
  infoTitle: { fontSize: 13, fontWeight: '700', color: C.t0, marginBottom: 12 },
  infoLine:  { fontSize: 13, color: C.t1, marginBottom: 8, lineHeight: 20 },
});
