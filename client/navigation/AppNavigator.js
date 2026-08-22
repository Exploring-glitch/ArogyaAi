import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import SplashScreen from '../screens/SplashScreen';
import HomeScreen from '../screens/HomeScreen';
import FoodRoutineAgentScreen from '../screens/FoodRoutineAgentScreen';
import ScannerScreen from '../screens/ScannerScreen';
import CompareScreen from '../screens/CompareScreen';
import ProfileScreen from '../screens/ProfileScreen';
import ProductAnalysisScreen from '../screens/ProductAnalysisScreen';
import IllnessGuidanceScreen from '../screens/IllnessGuidanceScreen';
import { COLORS, FONTS } from '../utils/theme';

const Stack = createNativeStackNavigator();
const Tab = createBottomTabNavigator();

// Bottom Tab Navigator
function MainTabsNavigator() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        tabBarIcon: ({ focused, color, size }) => {
          let iconName;

          if (route.name === 'Home') {
            iconName = focused ? 'home' : 'home-outline';
          } else if (route.name === 'DietAgent') {
            iconName = focused ? 'restaurant' : 'restaurant-outline';
          } else if (route.name === 'Scanner') {
            iconName = focused ? 'scan' : 'scan-outline';
          } else if (route.name === 'Compare') {
            iconName = focused ? 'git-compare' : 'git-compare-outline';
          } else if (route.name === 'Profile') {
            iconName = focused ? 'person' : 'person-outline';
          }

          return <Ionicons name={iconName} size={size} color={color} />;
        },
        tabBarActiveTintColor: COLORS.primary,
        tabBarInactiveTintColor: COLORS.textSecondary,
        tabBarStyle: {
          backgroundColor: '#FFFFFF',
          borderTopWidth: 1,
          borderTopColor: COLORS.border,
          height: 60,
          paddingBottom: 8,
          paddingTop: 8,
        },
        tabBarLabelStyle: {
          fontSize: 11,
          fontWeight: FONTS.semibold,
        },
        headerStyle: {
          backgroundColor: '#FFFFFF',
          shadowColor: 'transparent',
          elevation: 0,
          borderBottomWidth: 1,
          borderBottomColor: COLORS.border,
        },
        headerShadowVisible: false,
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontWeight: FONTS.bold,
          fontSize: 18,
        },
        headerTitleAlign: 'center',
      })}
    >
      <Tab.Screen 
        name="Home" 
        component={HomeScreen} 
        options={{ title: '🥗 ArogyaAi' }}
      />
      <Tab.Screen 
        name="DietAgent" 
        component={FoodRoutineAgentScreen} 
        options={{ title: '🤖 Diet AI Agent' }}
      />
      <Tab.Screen 
        name="Scanner" 
        component={ScannerScreen} 
        options={{ title: '📸 AI Scanner' }}
      />
      <Tab.Screen 
        name="Compare" 
        component={CompareScreen} 
        options={{ title: '⚖️ Product Compare' }}
      />
      <Tab.Screen 
        name="Profile" 
        component={ProfileScreen} 
        options={{ title: '⚙️ My Profile' }}
      />
    </Tab.Navigator>
  );
}

// Root Stack Navigator
export default function AppNavigator() {
  return (
    <Stack.Navigator
      initialRouteName="Splash"
      screenOptions={{
        headerStyle: {
          backgroundColor: '#FFFFFF',
        },
        headerShadowVisible: false,
        headerTintColor: COLORS.text,
        headerTitleStyle: {
          fontWeight: FONTS.bold,
          fontSize: 18,
        },
        contentStyle: {
          backgroundColor: COLORS.background,
        },
      }}
    >
      <Stack.Screen 
        name="Splash" 
        component={SplashScreen} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="MainTabs" 
        component={MainTabsNavigator} 
        options={{ headerShown: false }}
      />
      <Stack.Screen 
        name="ProductAnalysis" 
        component={ProductAnalysisScreen} 
        options={{ title: '🔍 Analysis Details', headerBackTitle: 'Back' }}
      />
      <Stack.Screen 
        name="IllnessGuidance" 
        component={IllnessGuidanceScreen} 
        options={{ title: '🤒 Illness Diet Advisor', headerBackTitle: 'Back' }}
      />
    </Stack.Navigator>
  );
}
