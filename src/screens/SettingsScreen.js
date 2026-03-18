import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Alert, ScrollView, StatusBar, TextInput,
} from 'react-native';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { C } from '../utils/theme';

export default function SettingsScreen({ navigation }) {
  const { self, serverIp, saveServer, API, DISC } = useApp();
  const [nodeUp, setNodeUp] = useState(false);
  const [discUp, setDiscUp] = useState(false);
  const [newIp,  setNewIp]  = useState(serverIp || '');

  useEffect(() => {
    if (!API) return;
    axios.get(`${API}/health`).then(() => setNodeUp(true)).catch(() => setNodeUp(false));
    axios.get(`${DISC}/health`).then(() => setDiscUp(true)).catch(() => setDiscUp(false));
  }, [API, DISC]);

  const changeServer = () => {
    Alert.alert('Change Server', 'Connect to a different ShareIt server?', [
      { text:'Cancel' },
      { text:'Change', onPress: async () => {
        await saveServer(newIp);
        navigation.replace('Setup');
      }},
    ]);
  };

  const SvcRow = ({ label, sub, up }) => (
    <View style={s.row}>
      <View>
        <Text style={s.rowLabel}>{label}</Text>
        <Text style={s.rowSub}>{sub}</Text>
      </View>
      <View style={[s.badge, { backgroundColor: up ? C.grnD : C.bg3 }]}>
        <Text style={{ color: up ? C.grn : C.t2, fontSize:11, fontWeight:'700' }}>
          {up ? '● Running' : '○ Offline'}
        </Text>
      </View>
    </View>
  );

  const InfoRow = ({ label, value }) => (
    <View style={s.row}>
      <Text style={s.rowSub}>{label}</Text>
      <Text style={s.rowVal}>{value}</Text>
    </View>
  );

  return (
    <ScrollView style={s.root} contentContainerStyle={{ paddingBottom:40 }}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg0}/>

      <View style={s.hdr}>
        <Text style={s.hdrTitle}>⚙️ Settings</Text>
      </View>

      {/* Server connection */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Server Connection</Text>
        <Text style={s.label}>Connected Server IP</Text>
        <TextInput
          style={s.input}
          value={newIp}
          onChangeText={setNewIp}
          keyboardType="numeric"
          placeholder="192.168.1.10"
          placeholderTextColor={C.t2}
        />
        <TouchableOpacity style={s.changeBtn} onPress={changeServer}>
          <Text style={{ color:'#fff', fontWeight:'700' }}>Reconnect to New Server</Text>
        </TouchableOpacity>
      </View>

      {/* Services */}
      <View style={s.card}>
        <Text style={s.cardTitle}>Service Status</Text>
        <SvcRow label="Node.js Backend"          sub="HTTP + Socket.IO · Port 5000" up={nodeUp}/>
        <SvcRow label="Python Discovery Service" sub="UDP Broadcast · Port 5001"   up={discUp}/>
      </View>

      {/* Device */}
      {self && (
        <View style={s.card}>
          <Text style={s.cardTitle}>Server Device Info</Text>
          <InfoRow label="Name"      value={self.name}/>
          <InfoRow label="IP"        value={self.ip}/>
          <InfoRow label="Platform"  value={self.os || self.platform || '—'}/>
          <InfoRow label="Node ID"   value={self.id || self.node_id || '—'}/>
        </View>
      )}

      {/* Setup reminder */}
      <View style={s.card}>
        <Text style={s.cardTitle}>📋 Quick Setup Reminder</Text>
        <Text style={s.codeLabel}># On Windows/Mac — run these 3 commands:</Text>
        <View style={s.codeBox}>
          <Text style={s.codeLine}>python discovery_service.py</Text>
          <Text style={s.codeLine}>node server.js</Text>
          <Text style={s.codeLine}>HOST=0.0.0.0 npm start</Text>
        </View>
        <Text style={s.codeLabel}># Then on Android — open Chrome and go to:</Text>
        <View style={s.codeBox}>
          <Text style={[s.codeLine, { color: C.grn }]}>http://{serverIp}:3000</Text>
        </View>
      </View>

      {/* About */}
      <View style={s.card}>
        <Text style={s.cardTitle}>About ShareIt</Text>
        <Text style={s.about}>
          ShareIt is a 100% local-network file and message sharing app. No internet required,
          no accounts, no cloud. All data stays on your devices.{'\n\n'}
          Built with React Native (mobile), React (web), Node.js + Socket.IO (backend),
          and Python (LAN discovery).
        </Text>
      </View>
    </ScrollView>
  );
}

const s = StyleSheet.create({
  root:  { flex:1, backgroundColor: C.bg0 },
  hdr: {
    padding:16, paddingTop:50,
    backgroundColor: C.bg1, borderBottomWidth:1, borderColor: C.bdr,
    marginBottom:14,
  },
  hdrTitle: { fontSize:20, fontWeight:'800', color: C.t0 },
  card: {
    backgroundColor: C.bg1, borderRadius:14, borderWidth:1,
    borderColor: C.bdr, marginHorizontal:14, marginBottom:12, padding:16,
  },
  cardTitle: { fontSize:13, fontWeight:'700', color: C.t0, marginBottom:14 },
  label: { fontSize:11, fontWeight:'700', textTransform:'uppercase',
    letterSpacing:.5, color: C.t1, marginBottom:5 },
  input: {
    backgroundColor: C.bg0, borderWidth:1, borderColor: C.bdr,
    borderRadius:9, padding:12, color: C.t0, fontFamily:'monospace', marginBottom:12,
  },
  changeBtn: {
    backgroundColor: C.acc, borderRadius:9,
    padding:13, alignItems:'center',
  },
  row: {
    flexDirection:'row', justifyContent:'space-between', alignItems:'center',
    paddingVertical:10, borderBottomWidth:1, borderColor: C.bdr,
  },
  rowLabel: { fontSize:13, fontWeight:'500', color: C.t0 },
  rowSub:   { fontSize:11, color: C.t1, marginTop:1 },
  rowVal:   { fontFamily:'monospace', fontSize:12, color: C.t0 },
  badge:    { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
  codeLabel:{ fontSize:11, color: C.t2, marginBottom:6, marginTop:4 },
  codeBox: {
    backgroundColor: C.bg0, borderRadius:8, borderWidth:1,
    borderColor: C.bdr, padding:12, marginBottom:10,
  },
  codeLine: { fontFamily:'monospace', fontSize:12, color: C.t1, lineHeight:22 },
  about:    { fontSize:13, color: C.t1, lineHeight:20 },
});
