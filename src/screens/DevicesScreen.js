import React, { useEffect, useState } from 'react';
import {
  View, Text, FlatList, TouchableOpacity, StyleSheet,
  RefreshControl, Modal, TextInput, Alert, StatusBar,
} from 'react-native';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { osEmoji, ago } from '../utils/helpers';
import { C } from '../utils/theme';

export default function DevicesScreen({ navigation }) {
  const { peers, setPeers, self, DISC } = useApp();
  const [refreshing, setRefreshing] = useState(false);
  const [scanning,   setScanning]   = useState(false);
  const [showAdd,    setShowAdd]    = useState(false);
  const [manIp,      setManIp]      = useState('');
  const [manName,    setManName]    = useState('');
  const [adding,     setAdding]     = useState(false);

  const load = async () => {
    if (!DISC) return;
    try {
      const r = await axios.get(`${DISC}/api/peers`);
      setPeers(r.data);
    } catch {}
  };

  useEffect(() => { load(); const id = setInterval(load, 4000); return () => clearInterval(id); }, [DISC]);

  const onRefresh = async () => { setRefreshing(true); await load(); setRefreshing(false); };

  const scan = async () => {
    setScanning(true);
    await new Promise(r => setTimeout(r, 2000));
    await load();
    setScanning(false);
  };

  const addManual = async () => {
    if (!manIp.trim()) return Alert.alert('Error', 'Enter an IP address');
    setAdding(true);
    try {
      await axios.post(`${DISC}/api/peers/manual`, { ip: manIp.trim(), name: manName.trim() || undefined });
      await load();
      setShowAdd(false); setManIp(''); setManName('');
    } catch { Alert.alert('Error', 'Could not reach that device'); }
    setAdding(false);
  };

  const remove = async id => {
    await axios.delete(`${DISC}/api/peers/${id}`).catch(() => {});
    setPeers(p => p.filter(x => x.id !== id));
  };

  const OsBadge = ({ os }) => (
    <Text style={s.osEmoji}>{osEmoji(os)}</Text>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg0}/>

      {/* Header */}
      <View style={s.hdr}>
        <View style={{ flex: 1 }}>
          <Text style={s.hdrTitle}>📡 Nearby Devices</Text>
          {self && (
            <Text style={s.hdrSub}>
              <Text style={{ color: C.grn }}>● </Text>
              {self.name} · {self.ip}
            </Text>
          )}
        </View>
        <TouchableOpacity style={s.addBtn} onPress={() => setShowAdd(true)}>
          <Text style={{ color: '#fff', fontWeight: '700' }}>+ Add IP</Text>
        </TouchableOpacity>
      </View>

      {/* Scan button */}
      <TouchableOpacity style={s.scanBtn} onPress={scan} disabled={scanning}>
        <Text style={s.scanBtnTxt}>
          {scanning ? '🔄  Scanning LAN…' : '📡  Scan LAN for Devices'}
        </Text>
      </TouchableOpacity>

      <FlatList
        data={peers}
        keyExtractor={i => i.id}
        contentContainerStyle={{ padding: 14, paddingTop: 10, gap: 10, flexGrow: 1 }}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh}
            tintColor={C.acc} colors={[C.acc]}/>
        }
        ListEmptyComponent={
          <View style={s.empty}>
            <Text style={s.emptyIco}>🔍</Text>
            <Text style={s.emptyTitle}>No devices found</Text>
            <Text style={s.emptyBody}>
              All devices on the same WiFi running ShareIt will appear here automatically.
            </Text>
          </View>
        }
        renderItem={({ item: p }) => (
          <View style={s.card}>
            <View style={s.cardTop}>
              <View style={s.av}><OsBadge os={p.os || p.platform}/></View>
              <View style={{ flex: 1 }}>
                <Text style={s.peerName}>{p.name}</Text>
                <Text style={s.peerIp}>{p.ip}:{p.port}</Text>
                <View style={s.badgeRow}>
                  <View style={[s.badge, { backgroundColor: 'rgba(0,223,168,.14)' }]}>
                    <Text style={{ color: C.grn, fontSize: 10, fontWeight:'700' }}>● Online</Text>
                  </View>
                  <View style={[s.badge, { backgroundColor: p.method==='manual' ? C.ambD : C.accD }]}>
                    <Text style={{ color: p.method==='manual' ? C.amb : C.acc, fontSize:10, fontWeight:'700' }}>
                      {p.method}
                    </Text>
                  </View>
                  {(p.os||p.platform) &&
                    <View style={[s.badge, { backgroundColor: C.bg3 }]}>
                      <Text style={{ color: C.t1, fontSize:10 }}>{p.os||p.platform}</Text>
                    </View>}
                </View>
                {p.seen && <Text style={s.since}>Last seen {ago(p.seen)}</Text>}
              </View>
            </View>
            <View style={s.actions}>
              <TouchableOpacity style={[s.actBtn, { flex:1 }]}
                onPress={() => navigation.navigate('Chat', { peer: p })}>
                <Text style={s.actBtnTxt}>💬  Chat</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.actBtn, s.actBtnPri, { flex:1 }]}
                onPress={() => navigation.navigate('Files', { peer: p })}>
                <Text style={[s.actBtnTxt, { color: '#fff' }]}>📁  Send File</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.actBtn, s.actBtnRed]}
                onPress={() => Alert.alert('Remove', `Remove ${p.name}?`,
                  [{ text:'Cancel' }, { text:'Remove', style:'destructive', onPress:() => remove(p.id) }])}>
                <Text style={{ color: C.red, fontSize: 16 }}>✕</Text>
              </TouchableOpacity>
            </View>
          </View>
        )}
      />

      {/* Add IP Modal */}
      <Modal visible={showAdd} transparent animationType="fade"
        onRequestClose={() => setShowAdd(false)}>
        <TouchableOpacity style={s.mask} activeOpacity={1} onPress={() => setShowAdd(false)}>
          <TouchableOpacity activeOpacity={1} style={s.modal}>
            <Text style={s.modalTitle}>➕ Add Device by IP</Text>
            <Text style={s.label}>IP Address *</Text>
            <TextInput
              style={s.input} placeholder="192.168.1.100"
              placeholderTextColor={C.t2} value={manIp}
              onChangeText={setManIp} keyboardType="numeric" autoFocus/>
            <Text style={s.label}>Nickname (optional)</Text>
            <TextInput
              style={s.input} placeholder="My Laptop"
              placeholderTextColor={C.t2} value={manName}
              onChangeText={setManName}/>
            <View style={s.mfoot}>
              <TouchableOpacity style={s.cancelBtn} onPress={() => setShowAdd(false)}>
                <Text style={{ color: C.t1 }}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[s.addBtn2, adding && { opacity:0.6 }]}
                onPress={addManual} disabled={adding}>
                <Text style={{ color:'#fff', fontWeight:'700' }}>
                  {adding ? 'Connecting…' : 'Add Device'}
                </Text>
              </TouchableOpacity>
            </View>
          </TouchableOpacity>
        </TouchableOpacity>
      </Modal>
    </View>
  );
}

const s = StyleSheet.create({
  root:    { flex:1, backgroundColor: C.bg0 },
  hdr: {
    flexDirection:'row', alignItems:'center',
    padding:16, paddingTop:50,
    backgroundColor: C.bg1,
    borderBottomWidth:1, borderColor: C.bdr,
  },
  hdrTitle: { fontSize:20, fontWeight:'800', color: C.t0 },
  hdrSub:   { fontSize:12, color: C.t1, marginTop:2 },
  addBtn: {
    backgroundColor: C.acc, paddingHorizontal:14,
    paddingVertical:8, borderRadius:9,
  },
  scanBtn: {
    margin:14, marginBottom:4,
    backgroundColor: C.bg2, borderWidth:1, borderColor: C.bdrHi,
    borderRadius:10, padding:13, alignItems:'center',
  },
  scanBtnTxt: { color: C.t0, fontWeight:'600', fontSize:14 },
  empty:      { alignItems:'center', paddingTop:60, paddingHorizontal:30 },
  emptyIco:   { fontSize:52, marginBottom:12 },
  emptyTitle: { fontSize:17, fontWeight:'700', color: C.t1, textAlign:'center' },
  emptyBody:  { fontSize:13, color: C.t2, textAlign:'center', marginTop:8, lineHeight:20 },
  card: {
    backgroundColor: C.bg1, borderRadius:14,
    borderWidth:1, borderColor: C.bdr, padding:16,
  },
  cardTop:    { flexDirection:'row', gap:12, marginBottom:14 },
  av: {
    width:48, height:48, borderRadius:24,
    backgroundColor: C.bg3, borderWidth:1, borderColor: C.bdr,
    alignItems:'center', justifyContent:'center',
  },
  osEmoji:    { fontSize:24 },
  peerName:   { fontSize:15, fontWeight:'700', color: C.t0 },
  peerIp:     { fontSize:11, color: C.t1, fontFamily:'monospace', marginTop:2 },
  badgeRow:   { flexDirection:'row', gap:6, marginTop:7, flexWrap:'wrap' },
  badge:      { paddingHorizontal:8, paddingVertical:3, borderRadius:100 },
  since:      { fontSize:10, color: C.t2, marginTop:5 },
  actions:    { flexDirection:'row', gap:8 },
  actBtn: {
    padding:11, borderRadius:9, alignItems:'center',
    backgroundColor: C.bg3, borderWidth:1, borderColor: C.bdrHi,
  },
  actBtnPri:  { backgroundColor: C.acc, borderColor: C.acc },
  actBtnRed:  { backgroundColor: C.redD, borderColor:'rgba(255,77,109,.24)', paddingHorizontal:14 },
  actBtnTxt:  { color: C.t0, fontWeight:'600', fontSize:13 },
  // Modal
  mask: {
    flex:1, backgroundColor:'rgba(0,0,0,.72)',
    justifyContent:'center', alignItems:'center', padding:20,
  },
  modal: {
    backgroundColor: C.bg2, borderRadius:16,
    borderWidth:1, borderColor: C.bdrHi,
    padding:24, width:'100%',
  },
  modalTitle: { fontSize:16, fontWeight:'700', color: C.t0, marginBottom:16 },
  label:  { fontSize:11, fontWeight:'700', textTransform:'uppercase',
    letterSpacing:.5, color: C.t1, marginBottom:5 },
  input: {
    backgroundColor: C.bg0, borderWidth:1, borderColor: C.bdr,
    borderRadius:9, padding:12, color: C.t0,
    fontFamily:'monospace', marginBottom:14,
  },
  mfoot:      { flexDirection:'row', justifyContent:'flex-end', gap:10, marginTop:4 },
  cancelBtn:  { padding:12 },
  addBtn2: {
    backgroundColor: C.acc, paddingHorizontal:18,
    paddingVertical:12, borderRadius:9,
  },
});
