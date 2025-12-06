import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, Dimensions } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { SafeAreaView } from 'react-native-safe-area-context';

const { width } = Dimensions.get('window');

export default function OfflineNotice() {
    const [isConnected, setIsConnected] = useState(true);

    useEffect(() => {
        // Subscribe to network state updates
        const unsubscribe = NetInfo.addEventListener(state => {
            setIsConnected(state.isConnected);
        });

        return () => unsubscribe();
    }, []);

    if (isConnected) {
        return null; // Don't show anything if online
    }

    return (
        <SafeAreaView edges={['top']} style={styles.offlineContainer}>
            <View style={styles.banner}>
                <Text style={styles.offlineText}>⚠️ No Internet Connection</Text>
            </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    offlineContainer: {
        backgroundColor: '#b52424',
        width: width,
        position: 'absolute', // Float on top of everything
        top: 0,
        zIndex: 999, // Ensure it stays on top
    },
    banner: {
        padding: 10,
        alignItems: 'center',
        justifyContent: 'center',
    },
    offlineText: { 
        color: '#fff', 
        fontWeight: 'bold',
        fontSize: 14 
    }
});