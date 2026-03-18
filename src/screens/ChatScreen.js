import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  View, Text, TextInput, TouchableOpacity, FlatList,
  StyleSheet, KeyboardAvoidingView, Platform, StatusBar,
} from 'react-native';
import axios from 'axios';
import { useApp } from '../context/AppContext';
import { fmtTime } from '../utils/helpers';
import { C } from '../utils/theme';

export default function ChatScreen({ route, navigation }) {
  const { peer } = route.params;
  const { self, msgs, socket, clearUnread, API } = useApp();

  const [input,   setInput]   = useState('');
  const [sending, setSending] = useState(false);
  const [typing,  setTyping]  = useState(false);
  const flatRef = useRef(null);
  const ttimer  = useRef(null);

  const thread = msgs[peer.ip] || [];

  useEffect(() => { clearUnread(peer.ip); }, []);

  useEffect(() => {
    if (!socket) return;
    const h = d => {
      if (d.from === peer.ip) {
        setTyping(true);
        clearTimeout(ttimer.current);
        ttimer.current = setTimeout(() => setTyping(false), 2500);
      }
    };
    socket.on('peerTyping', h);
    return () => socket.off('peerTyping', h);
  }, [socket, peer.ip]);

  const emitTyping = useCallback(() => {
    if (socket) socket.emit('typing', { from: self?.ip, to: peer.ip });
  }, [socket, self, peer]);

  useEffect(() => {
    setTimeout(() => flatRef.current?.scrollToEnd({ animated: true }), 100);
  }, [thread.length, typing]);

  const send = async () => {
    const text = input.trim();
    if (!text || sending) return;
    setInput(''); setSending(true);
    try {
      await axios.post(`${API}/api/send-message`, {
        targetIp:   peer.ip,
        targetPort: peer.port || 5000,
        message:    text,
        fromId:     self?.ip   || API,
        fromName:   self?.name || 'Mobile User',
      });
    } catch { setInput(text); }
    setSending(false);
  };

  const renderMsg = ({ item: m }) => {
    const sent = m.direction === 'sent';
    if (m.type === 'file') return (
      <View style={[s.bubble, sent ? s.bSent : s.bRecv, s.bFile]}>
        <View style={s.fileRow}>
          <Text style={{ fontSize:22 }}>📎</Text>
          <View style={{ flex:1 }}>
            <Text style={s.fileName} numberOfLines={1}>{m.fileName}</Text>
          </View>
        </View>
        <Text style={s.bTime}>{fmtTime(m.timestamp)}</Text>
      </View>
    );
    return (
      <View style={[s.bubble, sent ? s.bSent : s.bRecv]}>
        <Text style={s.bTxt}>{m.content}</Text>
        <Text style={s.bTime}>{fmtTime(m.timestamp)}</Text>
      </View>
    );
  };

  return (
    <View style={s.root}>
      <StatusBar barStyle="light-content" backgroundColor={C.bg0}/>

      {/* Custom header */}
      <View style={s.hdr}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={s.back}>
          <Text style={{ color: C.acc, fontSize:24 }}>‹</Text>
        </TouchableOpacity>
        <View style={s.hdrAv}>
          <Text style={s.hdrAvTxt}>{peer.name.slice(0,2).toUpperCase()}</Text>
        </View>
        <View style={{ flex:1 }}>
          <Text style={s.hdrName}>{peer.name}</Text>
          <Text style={s.hdrSub}>
            <Text style={{ color: C.grn }}>● </Text>{peer.ip}
          </Text>
        </View>
        <TouchableOpacity
          style={s.fileBtn}
          onPress={() => navigation.navigate('Files', { peer })}>
          <Text style={{ color: C.acc, fontWeight:'600' }}>📁 Files</Text>
        </TouchableOpacity>
      </View>

      <KeyboardAvoidingView
        style={{ flex:1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={0}>

        <FlatList
          ref={flatRef}
          data={[...thread, ...(typing ? [{ id:'typing', _typing:true }] : [])]}
          keyExtractor={(_, i) => i.toString()}
          contentContainerStyle={s.msgList}
          ListEmptyComponent={
            <Text style={s.emptyTxt}>No messages yet. Say hello! 👋</Text>
          }
          renderItem={({ item: m }) => {
            if (m._typing) return (
              <View style={[s.bubble, s.bRecv, { padding:12 }]}>
                <Text style={{ color: C.t1, fontSize:18, letterSpacing:3 }}>• • •</Text>
              </View>
            );
            return renderMsg({ item: m });
          }}
        />

        <View style={s.bar}>
          <TextInput
            style={s.input}
            placeholder={`Message ${peer.name}…`}
            placeholderTextColor={C.t2}
            value={input}
            onChangeText={t => { setInput(t); emitTyping(); }}
            onSubmitEditing={send}
            returnKeyType="send"
            multiline
          />
          <TouchableOpacity
            style={[s.sendBtn, (!input.trim() || sending) && { opacity:0.4 }]}
            onPress={send} disabled={!input.trim() || sending}>
            <Text style={{ color:'#fff', fontSize:18 }}>➤</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </View>
  );
}

const s = StyleSheet.create({
  root:    { flex:1, backgroundColor: C.bg0 },
  hdr: {
    flexDirection:'row', alignItems:'center', gap:10,
    padding:14, paddingTop:50,
    backgroundColor: C.bg1,
    borderBottomWidth:1, borderColor: C.bdr,
  },
  back:    { padding:4 },
  hdrAv: {
    width:38, height:38, borderRadius:19,
    backgroundColor: C.acc,
    alignItems:'center', justifyContent:'center',
  },
  hdrAvTxt: { color:'#fff', fontWeight:'700', fontSize:14 },
  hdrName:  { fontSize:15, fontWeight:'700', color: C.t0 },
  hdrSub:   { fontSize:11, color: C.t1, marginTop:1 },
  fileBtn:  { padding:8 },
  msgList:  { padding:16, gap:8, flexGrow:1 },
  emptyTxt: { textAlign:'center', color: C.t2, marginTop:60, fontSize:14 },
  bubble: {
    maxWidth:'75%', padding:11,
    borderRadius:14,
  },
  bSent: {
    alignSelf:'flex-end',
    backgroundColor:'rgba(123,111,255,.22)',
    borderWidth:1, borderColor:'rgba(123,111,255,.34)',
    borderBottomRightRadius:4,
  },
  bRecv: {
    alignSelf:'flex-start',
    backgroundColor: C.bg2,
    borderWidth:1, borderColor: C.bdr,
    borderBottomLeftRadius:4,
  },
  bFile: {
    backgroundColor: C.grnD,
    borderColor:'rgba(0,223,168,.24)',
  },
  bTxt:     { color: C.t0, fontSize:14, lineHeight:20 },
  bTime:    { color: C.t2, fontSize:10, marginTop:4, textAlign:'right' },
  fileRow:  { flexDirection:'row', alignItems:'center', gap:10 },
  fileName: { color: C.t0, fontSize:13, fontWeight:'500' },
  bar: {
    flexDirection:'row', alignItems:'flex-end', gap:9,
    padding:10, backgroundColor: C.bg1,
    borderTopWidth:1, borderColor: C.bdr,
  },
  input: {
    flex:1, backgroundColor: C.bg0,
    borderWidth:1, borderColor: C.bdr,
    borderRadius:22, paddingHorizontal:15,
    paddingVertical:10, color: C.t0,
    maxHeight:100, lineHeight:20,
  },
  sendBtn: {
    width:42, height:42, borderRadius:21,
    backgroundColor: C.acc,
    alignItems:'center', justifyContent:'center',
  },
});
