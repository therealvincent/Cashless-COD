import React, { useState, useContext, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView, Alert, ActivityIndicator, Linking, Platform } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import QRCode from 'react-native-qrcode-svg';
import * as Location from 'expo-location';
import { OrdersContext } from '../context/OrdersContext';

export default function DeliveryDetailScreen({ route, navigation }) {
    const { orderId } = route.params;
    const { orders, updateOrderStatus } = useContext(OrdersContext);
    
    // Find the order in the live database
    const order = orders.find(o => o.id === orderId);
    
    const [paymentMethod, setPaymentMethod] = useState('QRPH');
    const [isQrLoading, setIsQrLoading] = useState(false);
    const [qrValue, setQrValue] = useState(null);
    const [location, setLocation] = useState(null);
    const [isLocating, setIsLocating] = useState(false);

    // If order is not loaded yet
    if (!order) return <Text style={{padding:20}}>Loading Order...</Text>;

    // --- FIXED MAP FUNCTION ---
    const openMaps = () => {
        // We encode the address to make it URL-safe (e.g., spaces become %20)
        const addressQuery = encodeURIComponent(order.address);
        
        const scheme = Platform.select({ ios: 'maps:0,0?q=', android: 'geo:0,0?q=' });
        const url = `${scheme}${addressQuery}`;

        Linking.openURL(url);
    };

    const captureLocation = async () => {
        setIsLocating(true);
        try {
            let { status } = await Location.requestForegroundPermissionsAsync();
            if (status !== 'granted') {
                Alert.alert("Permission Denied", "We need location access to verify arrival.");
                setIsLocating(false);
                return null;
            }

            let loc = await Location.getCurrentPositionAsync({});
            setLocation(loc.coords);
            setIsLocating(false);
            return loc.coords;
        } catch (error) {
            Alert.alert("GPS Error", "Could not fetch location.");
            setIsLocating(false);
            return null;
        }
    };

    const handleNextStep = async () => {
        const currentStatus = order.status;
        if (currentStatus === 'PENDING') {
            updateOrderStatus(orderId, 'EN_ROUTE');
        } 
        else if (currentStatus === 'EN_ROUTE') {
            const coords = await captureLocation();
            if (coords) {
                updateOrderStatus(orderId, 'ARRIVED');
                Alert.alert("📍 Arrival Verified", "GPS Location Captured.");
            }
        } 
        else if (currentStatus === 'ARRIVED') {
            updateOrderStatus(orderId, 'PAYMENT');
        } 
        else if (currentStatus === 'PAID') {
            navigation.navigate('ProofOfDelivery', { orderId: orderId });
        }
    };

    const generateQrCode = () => {
        setIsQrLoading(true);
        setTimeout(() => {
            setQrValue(JSON.stringify({ app: 'Inspire', id: orderId, amt: order.amount }));
            setIsQrLoading(false);
        }, 1500);
    };

    const simulateWebhookSuccess = () => {
        Alert.alert("Payment Success", "PayRex confirmed payment.");
        updateOrderStatus(orderId, 'PAID', 'QRPH'); 
    };

    const confirmCash = () => {
        updateOrderStatus(orderId, 'PAID', 'CASH');
    };

    const renderActionArea = () => {
        const status = order.status;

        if (status === 'COMPLETED') {
            return (
                <View style={styles.completedBox}>
                    <Text style={styles.completedText}>Delivery Completed ✅</Text>
                </View>
            );
        }

        if (status === 'PAYMENT') {
            return (
                <View style={styles.paymentContainer}>
                    <Text style={styles.sectionTitle}>Collect Payment: ₱ {order.amount.toFixed(2)}</Text>
                    
                    <View style={styles.toggleContainer}>
                        <TouchableOpacity style={[styles.toggleBtn, paymentMethod === 'QRPH' && styles.toggleBtnActive]} onPress={() => setPaymentMethod('QRPH')}>
                            <Text style={[styles.toggleText, paymentMethod === 'QRPH' && styles.toggleTextActive]}>PayRex QR</Text>
                        </TouchableOpacity>
                        <TouchableOpacity style={[styles.toggleBtn, paymentMethod === 'CASH' && styles.toggleBtnActive]} onPress={() => setPaymentMethod('CASH')}>
                            <Text style={[styles.toggleText, paymentMethod === 'CASH' && styles.toggleTextActive]}>Cash</Text>
                        </TouchableOpacity>
                    </View>

                    {paymentMethod === 'QRPH' ? (
                        <View style={styles.qrArea}>
                            {!qrValue ? (
                                <TouchableOpacity style={styles.generateBtn} onPress={generateQrCode}>
                                    {isQrLoading ? <ActivityIndicator color="#fff" /> : <Text style={styles.btnText}>Generate QR Code</Text>}
                                </TouchableOpacity>
                            ) : (
                                <View style={styles.qrDisplay}>
                                    <View style={styles.qrBorder}><QRCode value={qrValue} size={180} /></View>
                                    <TouchableOpacity style={styles.simBtn} onPress={simulateWebhookSuccess}>
                                        <Text style={styles.simBtnText}>[DEV] Simulate Customer Paid</Text>
                                    </TouchableOpacity>
                                </View>
                            )}
                        </View>
                    ) : (
                        <View style={styles.cashArea}>
                            <TouchableOpacity style={styles.generateBtn} onPress={confirmCash}>
                                <Text style={styles.btnText}>Confirm Cash Received</Text>
                            </TouchableOpacity>
                        </View>
                    )}
                </View>
            );
        }

        let btnText = "Start Delivery";
        let btnColor = "#1E90FF";
        
        if (status === 'EN_ROUTE') { 
            btnText = isLocating ? "Verifying GPS..." : "Arrived at Location"; 
            btnColor = "#FFA500"; 
        }
        else if (status === 'ARRIVED') { btnText = "Proceed to Payment"; btnColor = "#8A2BE2"; }
        else if (status === 'PAID') { btnText = "Capture Proof of Delivery"; btnColor = "#3CB371"; }

        return (
            <TouchableOpacity 
                style={[styles.mainBtn, { backgroundColor: btnColor, opacity: isLocating ? 0.7 : 1 }]} 
                onPress={handleNextStep}
                disabled={isLocating}
            >
                {isLocating ? <ActivityIndicator color="#fff" /> : <Text style={styles.mainBtnText}>{btnText}</Text>}
            </TouchableOpacity>
        );
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom']}>
            <ScrollView contentContainerStyle={styles.scrollContent}>
                <View style={styles.headerCard}>
                    <Text style={styles.orderId}>Order #{orderId}</Text>
                    <Text style={styles.statusBadge}>{order.status}</Text>
                </View>
                <View style={styles.infoSection}>
                    <Text style={styles.label}>Customer</Text><Text style={styles.value}>{order.name}</Text>
                    
                    <Text style={styles.label}>Address (Tap to Navigate)</Text>
                    <TouchableOpacity onPress={openMaps}>
                        <Text style={[styles.value, { color: '#1E90FF', textDecorationLine: 'underline' }]}>
                            {order.address} 🗺️
                        </Text>
                    </TouchableOpacity>

                    <Text style={styles.label}>Amount</Text><Text style={styles.amount}>₱ {order.amount.toFixed(2)}</Text>
                </View>
                {renderActionArea()}
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f4f8' },
    scrollContent: { padding: 20 },
    headerCard: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 20 },
    orderId: { fontSize: 22, fontWeight: 'bold' },
    statusBadge: { fontWeight: 'bold', padding: 6, backgroundColor: '#e0e0e0', borderRadius: 4 },
    infoSection: { backgroundColor: '#fff', padding: 20, borderRadius: 12, marginBottom: 20 },
    label: { color: '#888', marginTop: 10 },
    value: { fontSize: 18, fontWeight: '500' },
    amount: { fontSize: 28, fontWeight: 'bold', color: '#4B0082' },
    mainBtn: { padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 10 },
    mainBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    paymentContainer: { backgroundColor: '#fff', padding: 20, borderRadius: 12 },
    toggleContainer: { flexDirection: 'row', marginBottom: 20, backgroundColor: '#f0f0f0', borderRadius: 8, padding: 4 },
    toggleBtn: { flex: 1, padding: 10, alignItems: 'center', borderRadius: 6 },
    toggleBtnActive: { backgroundColor: '#fff' },
    toggleText: { color: '#666' },
    toggleTextActive: { fontWeight: 'bold', color: '#000' },
    generateBtn: { backgroundColor: '#4B0082', padding: 15, borderRadius: 8, alignItems: 'center', width: '100%' },
    btnText: { color: '#fff', fontWeight: 'bold' },
    qrDisplay: { alignItems: 'center', width: '100%' },
    qrBorder: { padding: 10, backgroundColor: '#fff', marginBottom: 10 },
    simBtn: { padding: 10, backgroundColor: '#eee', borderRadius: 5, marginTop: 10 },
    completedBox: { padding: 20, backgroundColor: '#d4edda', alignItems: 'center', borderRadius: 10 },
    completedText: { color: '#155724', fontWeight: 'bold', fontSize: 18 }
});