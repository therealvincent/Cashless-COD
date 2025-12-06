import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform, ActivityIndicator } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import * as LocalAuthentication from 'expo-local-authentication';

export default function LoginScreen({ navigation }) {
    const [riderId, setRiderId] = useState('');
    const [password, setPassword] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const [isBiometricSupported, setIsBiometricSupported] = useState(false);

    // 🔒 STRICT CREDENTIALS
    const VALID_ID = "rider1";
    const VALID_PASS = "1234";

    useEffect(() => {
        (async () => {
            const compatible = await LocalAuthentication.hasHardwareAsync();
            const enrolled = await LocalAuthentication.isEnrolledAsync();
            setIsBiometricSupported(compatible && enrolled);
        })();
    }, []);

    const handleLogin = () => {
        // 1. STRICT INPUT VALIDATION
        if (!riderId || !password) {
            Alert.alert("Input Required", "Please enter both Rider ID and Password.");
            return;
        }

        setIsLoading(true);

        setTimeout(() => {
            setIsLoading(false);

            // 2. STRICT CREDENTIAL CHECK
            if (riderId.trim() === VALID_ID && password.trim() === VALID_PASS) {
                navigation.replace('OrderQueue');
            } else {
                Alert.alert("Access Denied", "Incorrect Rider ID or Password.");
            }
        }, 1000);
    };

    const handleBiometric = async () => {
        try {
            const result = await LocalAuthentication.authenticateAsync({
                promptMessage: 'Login to Inspire Rider',
                // ✅ CHANGED: Set to FALSE to allow Phone Passcode/PIN as backup
                disableDeviceFallback: false, 
                cancelLabel: 'Cancel'
            });

            if (result.success) {
                navigation.replace('OrderQueue');
            } else {
                // If user cancels or it fails
                Alert.alert("Authentication Failed", "Could not verify identity.");
            }
        } catch (error) {
            // 3. HANDLE EXPO GO LIMITATION
            if (error.message.includes("NSFaceIDUsageDescription")) {
                Alert.alert(
                    "Expo Go Limitation", 
                    "FaceID permissions are restricted in Expo Go. \n\nSince we enabled fallback, please try tapping the button again and wait for the 'Enter Password' prompt."
                );
            } else {
                Alert.alert("Biometric Error", error.message);
            }
        }
    };

    return (
        <SafeAreaView style={styles.container}>
            <KeyboardAvoidingView 
                behavior={Platform.OS === "ios" ? "padding" : "height"}
                style={styles.keyboardView}
            >
                <View style={styles.logoContainer}>
                    <View style={styles.logoPlaceholder}>
                        <Text style={styles.logoText}>🚀</Text>
                    </View>
                    <Text style={styles.title}>Inspire Rider</Text>
                    <Text style={styles.subtitle}>Strict Secure Login</Text>
                </View>

                <View style={styles.formContainer}>
                    <Text style={styles.label}>Rider ID</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="Enter Rider ID"
                        placeholderTextColor="#aaa"
                        value={riderId}
                        onChangeText={setRiderId}
                        autoCapitalize="none"
                        autoCorrect={false}
                    />

                    <Text style={styles.label}>Password</Text>
                    <TextInput 
                        style={styles.input} 
                        placeholder="••••••"
                        placeholderTextColor="#aaa"
                        secureTextEntry
                        value={password}
                        onChangeText={setPassword}
                    />

                    <TouchableOpacity style={styles.loginBtn} onPress={handleLogin} disabled={isLoading}>
                        {isLoading ? (
                            <ActivityIndicator color="#fff" />
                        ) : (
                            <Text style={styles.loginBtnText}>Login</Text>
                        )}
                    </TouchableOpacity>

                    {/* Button text updated to reflect that Passcode is now an option */}
                    <TouchableOpacity style={styles.biometricBtn} onPress={handleBiometric}>
                        <Text style={styles.biometricText}>Use FaceID / Passcode</Text>
                    </TouchableOpacity>
                </View>

                <View style={styles.footer}>
                    <Text style={styles.footerText}>Powered by PayRex & InstaPay</Text>
                </View>
            </KeyboardAvoidingView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#4B0082' },
    keyboardView: { flex: 1, justifyContent: 'center', padding: 25 },
    logoContainer: { alignItems: 'center', marginBottom: 40 },
    logoPlaceholder: { width: 80, height: 80, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 40, justifyContent: 'center', alignItems: 'center', marginBottom: 15 },
    logoText: { fontSize: 40 },
    title: { fontSize: 32, fontWeight: 'bold', color: '#fff' },
    subtitle: { fontSize: 16, color: '#e0e0e0', marginTop: 5 },
    formContainer: { backgroundColor: '#fff', borderRadius: 20, padding: 25, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 10, elevation: 5 },
    label: { fontSize: 14, fontWeight: '600', color: '#333', marginBottom: 5, marginTop: 10 },
    input: { backgroundColor: '#f9f9f9', borderWidth: 1, borderColor: '#eee', borderRadius: 10, padding: 15, fontSize: 16, color: '#333' },
    loginBtn: { backgroundColor: '#4B0082', padding: 18, borderRadius: 10, alignItems: 'center', marginTop: 30 },
    loginBtnText: { color: '#fff', fontSize: 18, fontWeight: 'bold' },
    biometricBtn: { marginTop: 20, alignItems: 'center' },
    biometricText: { color: '#4B0082', fontWeight: '600' },
    footer: { alignItems: 'center', marginTop: 40 },
    footerText: { color: 'rgba(255,255,255,0.6)', fontSize: 12 }
});