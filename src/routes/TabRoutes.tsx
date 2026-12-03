import { Ionicons } from '@react-native-vector-icons/ionicons';
import React from 'react';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { TabParamList } from '../types/navigation';
import { FoldersScreen } from '../screens/FoldersScreen';
import { TagsScreen } from '../screens/TagsScreen';
import { FilterScreen } from '../screens/FilterScreen';
import { AboutScreen } from '../screens/AboutScreen';
import { colors } from '../theme';

const Tab = createBottomTabNavigator<TabParamList>();
const tabIcons = {
  Pastas: 'images-outline',
  Tags: 'pricetag-outline',
  Buscar: 'search-outline',
  Sobre: 'information-circle-outline',
} as const;

export function TabRoutes() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerStyle: {
          backgroundColor: colors.blueDark,
        },
        headerTintColor: '#FFFFFF',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
        tabBarActiveTintColor: colors.blue,
        tabBarInactiveTintColor: '#718096',
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopColor: '#E2E8F0',
        },
        tabBarIcon: ({ color, size }) => <Ionicons name={tabIcons[route.name]} size={size} color={color} />,
      })}
    >
      <Tab.Screen
        name="Pastas"
        component={FoldersScreen}
        options={{ title: 'Galeria' }}
      />
      <Tab.Screen
        name="Tags"
        component={TagsScreen}
        options={{ title: 'Tags' }}
      />
      <Tab.Screen
        name="Buscar"
        component={FilterScreen}
        options={{ title: 'Filtro' }}
      />
      <Tab.Screen
        name="Sobre"
        component={AboutScreen}
        options={{ title: 'Sobre' }}
      />
    </Tab.Navigator>
  );
}

