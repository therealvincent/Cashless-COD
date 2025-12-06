import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, ScrollView, Modal, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { doc, setDoc } from "firebase/firestore"; 
import { db } from "../firebaseConfig";
import { CameraView, Camera, useCameraPermissions } from 'expo-camera'; 

export default function AddOrderScreen({ navigation }) {
    const [name, setName] = useState('');
    const [address, setAddress] = useState('');
    const [amount, setAmount] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);
    
    // Camera State
    const [isScanning, setIsScanning] = useState(false);
    const [permission, requestPermission] = useCameraPermissions();

    const handleCreateOrder = async () => {
        if (!name || !address || !amount) {
            Alert.alert("Missing Info", "Please fill in all fields.");
            return;
        }

        setIsSubmitting(true);

        const newOrderId = "ORD-" + Math.floor(1000 + Math.random() * 9000);
        const timeString = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

        try {
            await setDoc(doc(db, "orders", newOrderId), {
                id: newOrderId,
                name: name,
                address: address,
                amount: parseFloat(amount),
                status: 'PENDING',
                time: timeString,
                paymentMethod: null
            });

            Alert.alert("Success", `Order ${newOrderId} Created!`);
            navigation.goBack();
        } catch (error) {
            Alert.alert("Error", "Could not save order: " + error.message);
        } finally {
            setIsSubmitting(false);
        }
    };

    // --- QR SCANNING LOGIC ---
    const startScan = async () => {
        if (!permission || !permission.granted) {
            const result = await requestPermission();
            if (!result.granted) {
                Alert.alert("Permission Required", "Camera access is needed to scan QR codes.");
                return;
            }
        }
        setIsScanning(true);
    };

    const handleBarCodeScanned = ({ data }) => {
        // FIX: Immediately set scanning to false to prevent multiple read attempts
        setIsScanning(false);
        
        try {
            // Attempt to parse the JSON data
            const parsedData = JSON.parse(data);
            
            if (parsedData.name) setName(parsedData.name);
            if (parsedData.address) setAddress(parsedData.address);
            if (parsedData.amount) setAmount(parsedData.amount.toString());
            
            Alert.alert("Success", "Order details autofilled from QR!");
        } catch (error) {
            Alert.alert("Invalid QR", "This QR code does not contain valid order JSON data.");
        }
    };

    return (
        <SafeAreaView style={styles.container} edges={['bottom', 'left', 'right']}>
            
            {/* CAMERA MODAL */}
            <Modal visible={isScanning} animationType="slide" onRequestClose={() => setIsScanning(false)}>
                <SafeAreaView style={styles.cameraContainer}>
                    {isScanning && (
                        <CameraView 
                            style={styles.camera} 
                            facing="back"
                            onBarcodeScanned={handleBarCodeScanned}
                        >
                            <View style={styles.overlay}>
                                <Text style={styles.overlayText}>Scan Order QR Code</Text>
                                <View style={styles.scannerBox} />
                                <TouchableOpacity style={styles.closeBtn} onPress={() => setIsScanning(false)}>
                                    <Text style={styles.closeText}>Cancel Scan</Text>
                                </TouchableOpacity>
                            </View>
                        </CameraView>
                    )}
                </SafeAreaView>
            </Modal>

            <ScrollView contentContainerStyle={styles.content}>
                <Text style={styles.title}>Create New Order</Text>

                {/* SCAN BUTTON */}
                <TouchableOpacity style={styles.scanBtn} onPress={startScan}>
                    <Text style={styles.scanBtnText}>📷 Scan QR to Autofill</Text>
                </TouchableOpacity>

                <Text style={styles.label}>Customer Name</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="e.g. Maria Clara" 
                    value={name}
                    onChangeText={setName}
                />

                <Text style={styles.label}>Delivery Address</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="e.g. 123 Rizal St, Manila" 
                    value={address}
                    onChangeText={setAddress}
                />

                <Text style={styles.label}>COD Amount (₱)</Text>
                <TextInput 
                    style={styles.input} 
                    placeholder="e.g. 500.00" 
                    keyboardType="numeric"
                    value={amount}
                    onChangeText={setAmount}
                />

                <TouchableOpacity 
                    style={[styles.btn, isSubmitting && styles.btnDisabled]} 
                    onPress={handleCreateOrder}
                    disabled={isSubmitting}
                >
                    {isSubmitting ? (
                        <ActivityIndicator color="#fff" />
                    ) : (
                        <Text style={styles.btnText}>Submit Order</Text>
                    )}
                </TouchableOpacity>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#fff' },
    content: { padding: 25 },
    title: { fontSize: 24, fontWeight: 'bold', color: '#4B0082', marginBottom: 20 },
    
    // Scanner Styles
    // Changed cameraContainer to SafeAreaView in JSX, so update style accordingly
    cameraContainer: { flex: 1, backgroundColor: 'black' }, 
    camera: { flex: 1 },
    overlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'center', alignItems: 'center' },
    overlayText: { color: 'white', fontSize: 20, fontWeight: 'bold', marginBottom: 20, position: 'absolute', top: 60 },
    scannerBox: { width: 250, height: 250, borderWidth: 2, borderColor: '#00FF00', backgroundColor: 'transparent' },
    closeBtn: { position: 'absolute', bottom: 50, backgroundColor: 'white', padding: 15, borderRadius: 30 },
    closeText: { color: 'black', fontWeight: 'bold' },

    scanBtn: { backgroundColor: '#e3f2fd', padding: 12, borderRadius: 10, alignItems: 'center', marginBottom: 20, borderWidth: 1, borderColor: '#4B0082' },
    scanBtnText: { color: '#4B0082', fontWeight: 'bold', fontSize: 16 },

    label: { fontSize: 16, fontWeight: '600', color: '#333', marginBottom: 5, marginTop: 10 },
    input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 15, fontSize: 16 },
    btn: { backgroundColor: '#4B0082', padding: 18, borderRadius: 12, alignItems: 'center', marginTop: 30 },
    btnDisabled: { backgroundColor: '#ccc' },
    btnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});