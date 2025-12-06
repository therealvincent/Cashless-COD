import React, { useContext, useEffect } from 'react';
import { View, FlatList, Text, TouchableOpacity, StyleSheet, Alert, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersContext } from '../context/OrdersContext';

const getStatusStyles = (status) => {
    switch (status) {
        case 'PENDING': return { text: 'Pending', color: '#1E90FF' };
        case 'EN_ROUTE': return { text: 'En Route', color: '#FFA500' };
        case 'ARRIVED': return { text: 'Arrived', color: '#00CED1' };
        case 'PAYMENT': return { text: 'Payment', color: '#8A2BE2' };
        case 'PAID': return { text: 'Paid', color: '#3CB371' };
        case 'COMPLETED': return { text: 'Completed', color: 'green' };
        default: return { text: 'Unknown', color: '#A9A9A9' };
    }
};

const OrderCard = ({ order, navigation }) => {
    const statusStyle = getStatusStyles(order.status);
    return (
        <TouchableOpacity
            style={styles.card}
            onPress={() => navigation.navigate('DeliveryDetail', { orderId: order.id })}
        >
            <View style={styles.cardHeader}>
                <Text style={styles.amountText}>₱ {order.amount.toFixed(2)}</Text>
                <Text style={[styles.statusChip, { backgroundColor: statusStyle.color }]}>{statusStyle.text}</Text>
            </View>
            <Text style={styles.nameText}>{order.name}</Text>
            <Text style={styles.addressText}>{order.address}</Text>
        </TouchableOpacity>
    );
};

export default function OrderQueueScreen({ navigation }) {
    const { orders, isLoading } = useContext(OrdersContext);

    // --- FIX: REMOVE BACK BUTTON ENTIRELY from the Order Queue Screen Header ---
    useEffect(() => {
        navigation.setOptions({
            headerLeft: () => null, // Removes the visual back button
            gestureEnabled: false,   // Disables the swipe-to-go-back gesture
            // 💡 FIX FOR TEXT OVERLAP ON NEXT SCREEN: Ensure title is not displayed next to the arrow
            headerBackTitleVisible: false 
        });
    }, [navigation]);

    // --- LOG OUT FUNCTION ---
    const handleLogout = () => {
        Alert.alert(
            "Log Out",
            "Are you sure you want to sign out?",
            [
                { text: "Cancel", style: "cancel" },
                { 
                    text: "Log Out", 
                    style: 'destructive',
                    onPress: () => {
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }
                }
            ]
        );
    };

    if (isLoading) {
        return (
            <View style={styles.loadingContainer}>
                <ActivityIndicator size="large" color="#4B0082" />
                <Text style={{ marginTop: 10 }}>Loading Live Deliveries...</Text>
            </View>
        );
    }

    return (
        <SafeAreaView style={styles.fullContainer} edges={['right', 'bottom', 'left']}>
            <View style={styles.headerContainer}>
                {/* Dashboard Button */}
                <TouchableOpacity style={styles.dashBtn} onPress={() => navigation.navigate('Dashboard')}>
                    <Text style={styles.dashText}>📊 View Earnings</Text>
                </TouchableOpacity>

                {/* Add Order Button */}
                <TouchableOpacity 
                    style={[styles.dashBtn, { marginTop: 10, backgroundColor: '#28a745' }]} 
                    onPress={() => navigation.navigate('AddOrder')}
                >
                    <Text style={styles.dashText}>➕ New Order</Text>
                </TouchableOpacity>
            </View>

            <FlatList
                data={orders}
                keyExtractor={(item) => item.id}
                renderItem={({ item }) => <OrderCard order={item} navigation={navigation} />}
                contentContainerStyle={styles.listContent}
            />

            {/* --- LOG OUT BUTTON MOVED TO FOOTER --- */}
            <View style={styles.footerContainer}>
                <TouchableOpacity 
                    style={[styles.dashBtn, { backgroundColor: '#fff5f5', borderWidth: 1, borderColor: '#d9534f' }]} 
                    onPress={handleLogout}
                >
                    <Text style={[styles.dashText, { color: '#d9534f' }]}>🚪 Log Out</Text>
                </TouchableOpacity>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    fullContainer: { flex: 1, backgroundColor: '#f4f4f8' },
    loadingContainer: { flex: 1, justifyContent: 'center', alignItems: 'center' },
    headerContainer: { padding: 15, backgroundColor: '#fff', borderBottomWidth: 1, borderBottomColor: '#eee' },
    footerContainer: { padding: 15, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#eee' },
    
    dashBtn: { backgroundColor: '#4B0082', padding: 12, borderRadius: 8, alignItems: 'center' },
    dashText: { color: '#fff', fontWeight: 'bold', fontSize: 16 },
    
    listContent: { padding: 10 },
    card: { backgroundColor: '#fff', padding: 18, borderRadius: 10, marginBottom: 10, elevation: 3 },
    cardHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 },
    amountText: { fontSize: 24, fontWeight: '900', color: '#4B0082' },
    statusChip: { fontSize: 14, fontWeight: 'bold', color: '#fff', paddingHorizontal: 12, paddingVertical: 5, borderRadius: 20, overflow: 'hidden' },
    nameText: { fontSize: 18, fontWeight: '600', marginBottom: 2 },
    addressText: { fontSize: 14, color: '#666' },
});