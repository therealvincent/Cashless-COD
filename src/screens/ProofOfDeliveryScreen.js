// src/screens/ProofOfDeliveryScreen.js

import React, { useState, useRef, useContext } from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Image, Alert } from 'react-native';
import { CameraView, useCameraPermissions } from 'expo-camera';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersContext } from '../context/OrdersContext'; // 1. Import Context

export default function ProofOfDeliveryScreen({ route, navigation }) {
    const { orderId } = route.params;
    const [permission, requestPermission] = useCameraPermissions();
    const [photo, setPhoto] = useState(null);
    const cameraRef = useRef(null);

    // Get the updater from Context
    const { updateOrderStatus } = useContext(OrdersContext); 

    // 1. Handle Permissions
    if (!permission) {
        return <View />; // Loading
    }
    if (!permission.granted) {
        return (
            <View style={styles.centerContainer}>
                <Text style={styles.text}>We need your camera permission to capture Proof of Delivery.</Text>
                <TouchableOpacity style={styles.btn} onPress={requestPermission}>
                    <Text style={styles.btnText}>Grant Permission</Text>
                </TouchableOpacity>
            </View>
        );
    }

    // 2. Take Picture Function
    const takePicture = async () => {
        if (cameraRef.current) {
            try {
                const photoData = await cameraRef.current.takePictureAsync({
                    quality: 0.5, // Compress image for faster upload
                    base64: true,
                });
                setPhoto(photoData.uri);
            } catch (error) {
                Alert.alert("Error", "Failed to capture photo.");
            }
        }
    };

    // 3. Confirm Delivery
    const handleConfirm = () => {
        // Here we would upload the photo to the backend
        
        // Update Global State to COMPLETED
        updateOrderStatus(orderId, 'COMPLETED'); // <-- New Context Call
        
        Alert.alert("Delivery Complete!", "Photo uploaded and order finalized.");
        
        // Navigate back to the Queue (popToTop goes to the first screen)
        navigation.popToTop(); 
    };

    // 4. Retake Photo
    const handleRetake = () => {
        setPhoto(null);
    };

    // --- RENDER ---
    if (photo) {
        // Preview Screen
        return (
            <SafeAreaView style={styles.container}>
                <Text style={styles.header}>Confirm Proof of Delivery</Text>
                <Image source={{ uri: photo }} style={styles.previewImage} />
                
                <View style={styles.actionRow}>
                    <TouchableOpacity style={[styles.actionBtn, styles.retakeBtn]} onPress={handleRetake}>
                        <Text style={styles.retakeText}>Retake</Text>
                    </TouchableOpacity>
                    <TouchableOpacity style={[styles.actionBtn, styles.confirmBtn]} onPress={handleConfirm}>
                        <Text style={styles.confirmText}>Submit & Finish</Text>
                    </TouchableOpacity>
                </View>
            </SafeAreaView>
        );
    }

    // Camera Screen
    return (
        <View style={styles.container}>
            <CameraView style={styles.camera} facing="back" ref={cameraRef}>
                <View style={styles.overlay}>
                    <Text style={styles.overlayText}>Order #{orderId}</Text>
                    <Text style={styles.subText}>Take a photo of the package at the door</Text>
                </View>
                <View style={styles.controls}>
                    <TouchableOpacity style={styles.captureBtn} onPress={takePicture}>
                        <View style={styles.captureInner} />
                    </TouchableOpacity>
                </View>
            </CameraView>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#000' },
    centerContainer: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 20 },
    text: { color: '#fff', textAlign: 'center', marginBottom: 20 },
    btn: { backgroundColor: '#4B0082', padding: 15, borderRadius: 8 },
    btnText: { color: '#fff', fontWeight: 'bold' },
    
    // Camera Styles
    camera: { flex: 1 },
    overlay: { position: 'absolute', top: 50, left: 0, right: 0, alignItems: 'center', padding: 10, backgroundColor: 'rgba(0,0,0,0.4)' },
    overlayText: { color: '#fff', fontSize: 20, fontWeight: 'bold' },
    subText: { color: '#ddd', fontSize: 14 },
    controls: { position: 'absolute', bottom: 40, left: 0, right: 0, alignItems: 'center' },
    captureBtn: { width: 80, height: 80, borderRadius: 40, backgroundColor: '#fff', justifyContent: 'center', alignItems: 'center' },
    captureInner: { width: 70, height: 70, borderRadius: 35, borderWidth: 2, borderColor: '#000' },

    // Preview Styles
    header: { fontSize: 20, color: '#fff', textAlign: 'center', marginVertical: 10, fontWeight: 'bold' },
    previewImage: { flex: 1, borderRadius: 10, margin: 10 },
    actionRow: { flexDirection: 'row', justifyContent: 'space-around', padding: 20 },
    actionBtn: { paddingVertical: 15, paddingHorizontal: 30, borderRadius: 8 },
    retakeBtn: { backgroundColor: '#444' },
    confirmBtn: { backgroundColor: '#3CB371' },
    retakeText: { color: '#fff', fontWeight: '600' },
    confirmText: { color: '#fff', fontWeight: 'bold' }
});