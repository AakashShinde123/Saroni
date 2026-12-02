/**
 * WELNACEUTICALS CUSTOMER APP
 * Saroni Wellness
 * 
 * React Native App with:
 * - Product Browsing & Search
 * - Shopping Cart & Checkout
 * - Order Tracking
 * - AI Health Consultant
 * - Medical Reports
 * - Push Notifications
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';
import { GestureHandlerRootView } from 'react-native-gesture-handler';

import { AuthProvider } from './src/context/AuthContext';
import { CartProvider } from './src/context/CartContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const queryClient = new QueryClient();

// Placeholder screens
const HomeScreen = () => null;
const ShopScreen = () => null;
const CartScreen = () => null;
const AIConsultantScreen = () => null;
const AccountScreen = () => null;

function HomeTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#2E7D32',
        tabBarInactiveTintColor: '#9E9E9E',
        headerShown: false,
      }}
    >
      <Tab.Screen name="Home" component={HomeScreen} />
      <Tab.Screen name="Shop" component={ShopScreen} />
      <Tab.Screen name="Cart" component={CartScreen} />
      <Tab.Screen name="AI Health" component={AIConsultantScreen} />
      <Tab.Screen name="Account" component={AccountScreen} />
    </Tab.Navigator>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      const authStatus = await messaging().requestPermission();
      if (authStatus === messaging.AuthorizationStatus.AUTHORIZED) {
        const token = await messaging().getToken();
        await AsyncStorage.setItem('fcmToken', token);
      }
      setIsReady(true);
    } catch (error) {
      console.error('Init error:', error);
      setIsReady(true);
    }
  };

  if (!isReady) return null;

  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <QueryClientProvider client={queryClient}>
          <AuthProvider>
            <CartProvider>
              <NavigationContainer>
                <Stack.Navigator>
                  <Stack.Screen name="Main" component={HomeTabs} options={{ headerShown: false }} />
                </Stack.Navigator>
              </NavigationContainer>
            </CartProvider>
          </AuthProvider>
        </QueryClientProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}

/*
SCREENS TO IMPLEMENT:
- HomeScreen: Featured products, categories, banners
- ShopScreen: Product listing with filters
- ProductDetailScreen: Full product info, reviews
- CartScreen: Cart management
- CheckoutScreen: Address, payment selection
- OrdersScreen: Order history
- OrderDetailScreen: Order tracking
- AIConsultantScreen: Chat with AI
- SkinDiagnosisScreen: Camera for skin analysis
- MedicalReportsScreen: Upload & view reports
- DoshaQuizScreen: Ayurvedic assessment
- ProfileScreen: User profile
- AddressScreen: Manage addresses
- SupportScreen: Help & FAQ
*/
