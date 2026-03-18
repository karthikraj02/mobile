import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator }    from '@react-navigation/stack';
import { createBottomTabNavigator} from '@react-navigation/bottom-tabs';
import { Text, View } from 'react-native';
import { AppProvider, useApp } from './src/context/AppContext';
import { useSocketInit } from './src/hooks/useSocketInit';
import { C } from './src/utils/theme';

import SetupScreen   from './src/screens/SetupScreen';
import DevicesScreen from './src/screens/DevicesScreen';
import ChatScreen    from './src/screens/ChatScreen';
import FilesScreen   from './src/screens/FilesScreen';
import SettingsScreen from './src/screens/SettingsScreen';

const Stack = createStackNavigator();
const Tab   = createBottomTabNavigator();

const tabIcon = (name, focused) => {
  const icons = {
    Devices:  focused ? '📡' : '📡',
    Chat:     focused ? '💬' : '💬',
    Files:    focused ? '📁' : '📁',
    Settings: focused ? '⚙️' : '⚙️',
  };
  return <Text style={{ fontSize: 20 }}>{icons[name] || '●'}</Text>;
};

function TabNav() {
  useSocketInit();    // initialise socket once we have serverIp
  const { totalUnread } = useApp();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarIcon:  ({ focused }) => tabIcon(route.name, focused),
        tabBarStyle: {
          backgroundColor: C.bg1, borderTopColor: C.bdr, height: 58,
          paddingBottom: 6,
        },
        tabBarActiveTintColor:   C.acc,
        tabBarInactiveTintColor: C.t2,
        tabBarLabelStyle: { fontSize: 10, fontWeight: '600' },
      })}>
      <Tab.Screen name="Devices"  component={DevicesScreen}/>
      <Tab.Screen name="Settings" component={SettingsScreen}/>
    </Tab.Navigator>
  );
}

function RootNav() {
  const { serverIp } = useApp();
  return (
    <NavigationContainer>
      <Stack.Navigator screenOptions={{ headerShown: false }}>
        {!serverIp ? (
          <Stack.Screen name="Setup" component={SetupScreen}/>
        ) : (
          <>
            <Stack.Screen name="Main"  component={TabNav}/>
            <Stack.Screen name="Chat"  component={ChatScreen}
              options={{ headerShown: false }}/>
            <Stack.Screen name="Files" component={FilesScreen}
              options={{ headerShown: false }}/>
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function App() {
  return (
    <AppProvider>
      <RootNav/>
    </AppProvider>
  );
}
