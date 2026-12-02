/**
 * WELNACEUTICALS ERP/ADMIN APP
 * Saroni Wellness
 * 
 * React Native App for:
 * - Order Management
 * - Inventory Management
 * - Customer Management
 * - Sales Analytics
 * - Call Center Operations
 * - Delivery Management
 */

import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { createDrawerNavigator } from '@react-navigation/drawer';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import AsyncStorage from '@react-native-async-storage/async-storage';
import messaging from '@react-native-firebase/messaging';

import { AuthProvider, useAuth } from './src/context/AuthContext';

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();
const Drawer = createDrawerNavigator();
const queryClient = new QueryClient();

// Placeholder screens
const DashboardScreen = () => null;
const OrdersScreen = () => null;
const InventoryScreen = () => null;
const CustomersScreen = () => null;
const AnalyticsScreen = () => null;
const CallCenterScreen = () => null;
const DeliveryScreen = () => null;
const SettingsScreen = () => null;
const LoginScreen = () => null;

// Role-based navigation
function AdminTabs() {
  return (
    <Tab.Navigator
      screenOptions={{
        tabBarActiveTintColor: '#1976D2',
        tabBarInactiveTintColor: '#757575',
        headerShown: false,
      }}
    >
      <Tab.Screen name="Dashboard" component={DashboardScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
      <Tab.Screen name="Inventory" component={InventoryScreen} />
      <Tab.Screen name="Customers" component={CustomersScreen} />
      <Tab.Screen name="Analytics" component={AnalyticsScreen} />
    </Tab.Navigator>
  );
}

function SupportTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="CallCenter" component={CallCenterScreen} />
      <Tab.Screen name="Customers" component={CustomersScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
    </Tab.Navigator>
  );
}

function DeliveryTabs() {
  return (
    <Tab.Navigator screenOptions={{ headerShown: false }}>
      <Tab.Screen name="Deliveries" component={DeliveryScreen} />
      <Tab.Screen name="Orders" component={OrdersScreen} />
    </Tab.Navigator>
  );
}

function DrawerNavigator() {
  const { user } = useAuth();
  const role = user?.role || 'ADMIN';

  const getTabsByRole = () => {
    switch (role) {
      case 'SUPPORT': return SupportTabs;
      case 'DELIVERY': return DeliveryTabs;
      default: return AdminTabs;
    }
  };

  return (
    <Drawer.Navigator>
      <Drawer.Screen name="Home" component={getTabsByRole()} />
      <Drawer.Screen name="Settings" component={SettingsScreen} />
    </Drawer.Navigator>
  );
}

function AppNavigator() {
  const { isAuthenticated } = useAuth();

  return (
    <Stack.Navigator screenOptions={{ headerShown: false }}>
      {isAuthenticated ? (
        <Stack.Screen name="Main" component={DrawerNavigator} />
      ) : (
        <Stack.Screen name="Login" component={LoginScreen} />
      )}
    </Stack.Navigator>
  );
}

export default function App() {
  const [isReady, setIsReady] = useState(false);

  useEffect(() => {
    initializeApp();
  }, []);

  const initializeApp = async () => {
    try {
      await messaging().requestPermission();
      const token = await messaging().getToken();
      await AsyncStorage.setItem('fcmToken', token);
      setIsReady(true);
    } catch (error) {
      console.error('Init error:', error);
      setIsReady(true);
    }
  };

  if (!isReady) return null;

  return (
    <SafeAreaProvider>
      <QueryClientProvider client={queryClient}>
        <AuthProvider>
          <NavigationContainer>
            <AppNavigator />
          </NavigationContainer>
        </AuthProvider>
      </QueryClientProvider>
    </SafeAreaProvider>
  );
}

/*
ERP APP MODULES:

1. DASHBOARD
   - Today's orders, revenue
   - Low stock alerts
   - Pending callbacks
   - Quick actions

2. ORDER MANAGEMENT
   - Order list with filters
   - Order details
   - Update order status
   - Print invoice
   - Assign delivery

3. INVENTORY
   - Stock levels
   - Add/update stock
   - Low stock alerts
   - Stock history
   - Batch tracking

4. CUSTOMERS
   - Customer list
   - Customer details
   - Order history
   - Contact customer
   - Add notes

5. CALL CENTER
   - Callback queue
   - Click-to-call
   - Call logs
   - Customer lookup
   - Create ticket

6. DELIVERY
   - Assigned deliveries
   - Update delivery status
   - Proof of delivery
   - Route optimization
   - Cash collection

7. ANALYTICS
   - Sales reports
   - Product performance
   - Customer insights
   - Campaign performance

8. SETTINGS
   - User management
   - Notifications
   - Preferences

ROLE-BASED ACCESS:
- SUPER_ADMIN: Full access
- ADMIN: All except user management
- MANAGER: Orders, inventory, analytics
- SUPPORT: Customers, call center
- SALES: Orders, customers
- DELIVERY: Deliveries only
- WAREHOUSE: Inventory only
*/
