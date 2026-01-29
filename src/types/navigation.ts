import type { NavigatorScreenParams } from '@react-navigation/native';

export type RootStackParamList = {
  '(auth)': NavigatorScreenParams<AuthStackParamList>;
  '(tabs)': NavigatorScreenParams<TabParamList>;
  meals: {
    screen?: 'index' | 'add' | 'add-ai';
    params?: { id?: string };
  };
  exercises: {
    screen?: 'index' | 'add' | 'add-ai';
    params?: { id?: string };
  };
};

export type AuthStackParamList = {
  login: undefined;
  register: undefined;
};

export type TabParamList = {
  index: undefined;
  statistics: undefined;
  profile: undefined;
  chat: undefined;
};
