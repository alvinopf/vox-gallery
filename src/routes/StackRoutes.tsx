import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { RootStackParamList } from '../types/navigation';
import { TabRoutes } from './TabRoutes';
import { SwipeScreen } from '../screens/SwipeScreen';
import { PhotoCollectionScreen } from '../screens/PhotoCollectionScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function StackRoutes() {
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: '#0F2942' },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: { fontWeight: 'bold' },
      }}
    >
      <Stack.Screen name="MainTabs" component={TabRoutes} options={{ headerShown: false }} />
      <Stack.Screen name="Album" component={PhotoCollectionScreen} options={({ route }) => ({ title: route.params.folderName })} />
      <Stack.Screen name="AssignTag" component={PhotoCollectionScreen} options={{ title: 'Escolher fotos' }} />
      <Stack.Screen
        name="Swipe"
        component={SwipeScreen}
        options={{
          presentation: 'card',
          headerShown: false,
        }}
      />
    </Stack.Navigator>
  );
}

