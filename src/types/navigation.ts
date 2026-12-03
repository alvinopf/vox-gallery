import { RouteProp } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { BottomTabNavigationProp } from '@react-navigation/bottom-tabs';

export type RootStackParamList = {
  MainTabs: undefined;
  Album: {
    folderId: string;
    folderName: string;
  };
  AssignTag: {
    tagName: string;
  };
  UntaggedPhotos: undefined;
  Swipe: {
    folderName: string;
    initialPhotoId: string;
    folderId?: string;
    filterTags?: string[];
    withoutTags?: boolean;
  };
};

export type TabParamList = {
  Pastas: { simulateErrorId?: number } | undefined;
  Tags: undefined;
  Buscar: undefined;
  Sobre: undefined;
};

export type RootStackNavigationProp = NativeStackNavigationProp<RootStackParamList>;

export type SwipeScreenRouteProp = RouteProp<RootStackParamList, 'Swipe'>;

export type TabNavProp = BottomTabNavigationProp<TabParamList>;

