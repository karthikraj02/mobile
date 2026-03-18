import React, { useState, useEffect } from 'react';
import {
  View, Text, TouchableOpacity, StyleSheet,
  Alert, ActivityIndicator, FlatList, StatusBar,
} from 'react-native';
import DocumentPicker from 'react-native-document-picker';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { fmtBytes, fmtDate, fileEmoji } from '../utils/helpers';
import { C } from '../utils/theme';

export default function FilesScreen({ route, navigation }) {
  const { peer } = route.params || {};
  const { self, transfers, setTransfers, API } = useApp();
  const [sending,  setSending]  = useState(false);
  const [recvd,    setRecvd]    = useState([]);
  const [tab,      setTab]      = useState('send');
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    if (API) axios.get(`${API}/api/files`).then(r => setRecvd(r.data)).catch(() => {});
  }, [transfers, API]);

  const pickAndSend = async () => {
    if (!peer) return Alert.alert('No Device', 'Go back and select a device first.');
    let files;
    try {
      files = await DocumentPicker.pick({
        type:         [DocumentPicker.types.allFiles],
        allowMultiSelection: true,
      });
    } catch (e) {
      if (DocumentPicker.isCancel(e)) return;
      return Alert.alert('Error', e.message);
    }

    setSending(true);
    for (const f of files) {
      setProgress(0);
      const fd = new FormData();
      fd.append('file', { uri: f.uri, type: f.type || 'application/octet-stream', name: f.name });
      fd.append('targetIp',   peer.ip);
      fd.append('targetPort', String(peer.port || 5000));
      fd.append('targetName', peer.name);
      fd.append('fromId',     self?.ip   || API);
      fd.append('fromName',   self?.name || 'Mobile User');

      try {
        await axios.post(`${API}/api/send-file`, fd, {
          headers: { 'Content-Type': 'multipart/form-data' },
          timeout: 180000,
          onUploadProgress: p => setProgress(Math.round(p.loaded / p.total * 100)),
        });
        Alert.alert('✅ Sent!', `${f.name} sent to ${peer.name}`);
      } catch (e) {
        Alert.alert('❌ Failed', `${f.name}: ${e.message}`);
      }
    }
    setSending(false); setProgress(0);
  };

  const delFile = async name => {
    await axios.delete(`${API}/api/files/${name}`).catch(() => {});
    setRecvd(r => r.filter(f => f.name !== name));
  };

  const TabBtn = ({ k, label }) => (
    <TouchableOpacity
      style={[s.tabBtn, tab === k && s.tabBtnActive]}
      onPress={() => setTab(k)}>
      <Text style={[s.tabBtnTxt, tab === k && { color:'#fff' }]}>{label}</Text>
    </TouchableOpacity>
  );

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg0}/>

      {/* Header */}
      <View style={s.hdr}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={{ padding:4, marginRight:6 }}>
          <Text style={{ color: C.acc, fontSize:24 }}>‹</Text>
        </TouchableOpacity>
        <View style={{ flex:1 }}>
          <Text style={s.hdrTitle}>📁 File Transfer</Text>
          {peer && <Text style={s.hdrSub}>→ {peer.name} ({peer.ip})</Text>}
        </View>
      </View>

      {/* Tabs */}
      <View style={s.tabs}>
        <TabBtn k="send"    label={`Send`}/>
        <TabBtn k="recv"    label={`Received (${recvd.length})`}/>
        <TabBtn k="history" label={`History (${transfers.length})`}/>
      </View>

      {tab === 'send' && (
        <View style={s.sendWrap}>
          {peer ? (
            <View style={s.targetCard}>
              <Text style={s.targetLabel}>Sending to</Text>
              <View style={s.targetRow}>
                <View style={s.targetAv}>
                  <Text style={{ color:'#fff', fontWeight:'700' }}>
                    {peer.name.slice(0,2).toUpperCase()}
                  </Text>
                </View>
                <View>
                  <Text style={s.targetName}>{peer.name}</Text>
                  <Text style={s.targetIp}>{peer.ip}:{peer.port}</Text>
                </View>
              </View>
            </View>
          ) : (
            <View style={s.noTarget}>
              <Text style={{ color: C.t1 }}>Go to Devices and tap 📁 to select a target.</Text>
            </View>
          )}

          <TouchableOpacity
            style={[s.pickBtn, (sending || !peer) && { opacity:0.5 }]}
            onPress={pickAndSend} disabled={sending || !peer}>
            {sending ? (
              <View style={{ alignItems:'center', gap:10 }}>
                <ActivityIndicator color="#fff" size="large"/>
                <Text style={s.pickBtnTxt}>{progress}%</Text>
                <View style={s.progBar}>
                  <View style={[s.progFill, { width:`${progress}%` }]}/>
                </View>
              </View>
            ) : (
              <>
                <Text style={{ fontSize:44 }}>📤</Text>
                <Text style={s.pickBtnTxt}>Pick & Send Files</Text>
                <Text style={s.pickBtnSub}>Tap to browse · any type · up to 500 MB</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      {tab === 'recv' && (
        <FlatList
          data={recvd}
          keyExtractor={i => i.name}
          contentContainerStyle={{ padding:14, gap:8, flexGrow:1 }}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={{ fontSize:44 }}>📭</Text>
              <Text style={s.emptyTxt}>No files received yet</Text>
            </View>
          }
          renderItem={({ item: f }) => (
            <View style={s.fi}>
              <Text style={{ fontSize:26 }}>{fileEmoji(f.name)}</Text>
              <View style={{ flex:1 }}>
                <Text style={s.fiName} numberOfLines={1}>{f.name}</Text>
                <Text style={s.fiMeta}>{fmtBytes(f.size)} · {fmtDate(f.modified)}</Text>
              </View>
              <TouchableOpacity
                style={s.delBtn}
                onPress={() => Alert.alert('Delete', `Delete ${f.name}?`,
                  [{ text:'Cancel' }, { text:'Delete', style:'destructive', onPress:() => delFile(f.name) }])}>
                <Text style={{ color: C.red }}>✕</Text>
              </TouchableOpacity>
            </View>
          )}
        />
      )}

      {tab === 'history' && (
        <FlatList
          data={transfers}
          keyExtractor={(_, i) => i.toString()}
          contentContainerStyle={{ padding:14, gap:8, flexGrow:1 }}
          ListEmptyComponent={
            <View style={s.empty}>
              <Text style={{ fontSize:44 }}>📋</Text>
              <Text style={s.emptyTxt}>No transfers yet</Text>
            </View>
          }
          renderItem={({ item: t }) => (
            <View style={s.fi}>
              <Text style={{ fontSize:24 }}>{fileEmoji(t.fileName)}</Text>
              <View style={{ flex:1 }}>
                <Text style={s.fiName} numberOfLines={1}>{t.fileName}</Text>
                <Text style={s.fiMeta}>
                  {fmtBytes(t.size)} · {t.direction === 'sent' ? `→ ${t.toName}` : `← ${t.fromName}`}
                </Text>
                {t.progress != null && t.progress >= 0 && t.progress < 100 && (
                  <View style={[s.progBar, { marginTop:6 }]}>
                    <View style={[s.progFill, { width:`${t.progress}%` }]}/>
                  </View>
                )}
              </View>
              <View style={[s.statusBadge,
                { backgroundColor: t.status==='done' ? C.grnD : C.ambD }]}>
                <Text style={{ color: t.status==='done' ? C.grn : C.amb, fontSize:11, fontWeight:'700' }}>
                  {t.status === 'done' ? '✓' : `${t.progress||0}%`}
                </Text>
              </View>
            </View>
          )}
        />
      )}
    </View>
  );
}

const s = StyleSheet.create({
  root:    { flex:1, backgroundColor: C.bg0 },
  hdr: {
    flexDirection:'row', alignItems:'center',
    padding:14, paddingTop:50,
    backgroundColor: C.bg1,
    borderBottomWidth:1, borderColor: C.bdr,
  },
  hdrTitle: { fontSize:18, fontWeight:'800', color: C.t0 },
  hdrSub:   { fontSize:12, color: C.acc, marginTop:2 },
  tabs: {
    flexDirection:'row', gap:8, padding:12,
    borderBottomWidth:1, borderColor: C.bdr,
    backgroundColor: C.bg1,
  },
  tabBtn: {
    flex:1, padding:9, borderRadius:8, alignItems:'center',
    backgroundColor: C.bg3, borderWidth:1, borderColor: C.bdrHi,
  },
  tabBtnActive: { backgroundColor: C.acc, borderColor: C.acc },
  tabBtnTxt:    { fontSize:12, fontWeight:'600', color: C.t1 },
  sendWrap:     { flex:1, padding:16 },
  targetCard: {
    backgroundColor: C.bg2, borderRadius:12,
    borderWidth:1, borderColor: C.bdrHi,
    padding:14, marginBottom:16,
  },
  targetLabel: { fontSize:10, fontWeight:'700', textTransform:'uppercase',
    letterSpacing:.5, color: C.t2, marginBottom:10 },
  targetRow:  { flexDirection:'row', alignItems:'center', gap:12 },
  targetAv: {
    width:38, height:38, borderRadius:19,
    backgroundColor: C.acc,
    alignItems:'center', justifyContent:'center',
  },
  targetName: { fontSize:15, fontWeight:'700', color: C.t0 },
  targetIp:   { fontSize:11, color: C.t1, fontFamily:'monospace' },
  noTarget: {
    backgroundColor: C.bg2, borderRadius:12, borderWidth:1,
    borderColor: C.bdr, padding:16, marginBottom:16, alignItems:'center',
  },
  pickBtn: {
    flex:1, backgroundColor: C.bg2,
    borderRadius:16, borderWidth:2, borderColor: C.bdrHi,
    borderStyle:'dashed', alignItems:'center', justifyContent:'center',
    gap:10, padding:30,
  },
  pickBtnTxt:  { color: C.t0, fontSize:17, fontWeight:'700' },
  pickBtnSub:  { color: C.t1, fontSize:13 },
  progBar: {
    width:'100%', height:4, backgroundColor: C.bdr,
    borderRadius:2, overflow:'hidden',
  },
  progFill: { height:'100%', backgroundColor: C.acc, borderRadius:2 },
  empty:   { alignItems:'center', paddingTop:60, gap:10 },
  emptyTxt:{ color: C.t1, fontSize:15, fontWeight:'600' },
  fi: {
    flexDirection:'row', alignItems:'center', gap:12,
    backgroundColor: C.bg2, borderRadius:10,
    borderWidth:1, borderColor: C.bdr, padding:12,
  },
  fiName:  { fontSize:13, fontWeight:'500', color: C.t0 },
  fiMeta:  { fontSize:11, color: C.t1, marginTop:2 },
  delBtn:  { padding:8 },
  statusBadge: { paddingHorizontal:10, paddingVertical:4, borderRadius:100 },
});
