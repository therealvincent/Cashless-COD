import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { SafeAreaProvider } from 'react-native-safe-area-context';

// Import Screens
import OrderQueueScreen from './src/screens/OrderQueueScreen';
import DeliveryDetailScreen from './src/screens/DeliveryDetailScreen';
import LoginScreen from './src/screens/LoginScreen';
import ProofOfDeliveryScreen from './src/screens/ProofOfDeliveryScreen';
import DashboardScreen from './src/screens/DashboardScreen';
import AddOrderScreen from './src/screens/AddOrderScreen';

// Import Custom Components
import OfflineNotice from './src/components/OfflineNotice';

// Import the Context (The Brain)
import { OrdersProvider } from './src/context/OrdersContext';

const Stack = createStackNavigator();

export default function App() {
  return (
    <SafeAreaProvider>
      {/* Wrap the app with the Data Provider */}
      <OrdersProvider>
        
        {/* Place the Offline Notice here so it overlays everything */}
        <OfflineNotice /> 
        
        <NavigationContainer>
          <Stack.Navigator 
            initialRouteName="Login"
            screenOptions={{
              // Global Header Styling
              headerStyle: { backgroundColor: '#4B0082' },
              headerTintColor: '#fff',
              headerTitleStyle: { fontWeight: 'bold' },
            }}
          >
            <Stack.Screen 
              name="Login" 
              component={LoginScreen} 
              options={{ headerShown: false }} 
            />
            <Stack.Screen 
              name="OrderQueue" 
              component={OrderQueueScreen} 
              options={{ 
                // FIX: Set title to a space to hide text on the main screen
                title: ' ', 
                headerBackTitleVisible: false 
              }} 
            />
            <Stack.Screen 
              name="DeliveryDetail" 
              component={DeliveryDetailScreen} 
              options={{ title: 'Order Details' }} 
            />
            <Stack.Screen 
              name="ProofOfDelivery" 
              component={ProofOfDeliveryScreen} 
              options={{ 
                title: 'Capture Proof',
                headerStyle: { backgroundColor: '#000' },
              }} 
            />
            <Stack.Screen 
              name="Dashboard" 
              component={DashboardScreen} 
              // FIX: RESTORE HEADER and set explicit title
              options={{ 
                headerShown: true,
                title: 'My Earnings' 
              }} 
            />
            <Stack.Screen 
              name="AddOrder" 
              component={AddOrderScreen} 
              options={{ title: 'Create New Order' }} 
            />
          </Stack.Navigator>
        </NavigationContainer>
      </OrdersProvider>
    </SafeAreaProvider>
  );
}