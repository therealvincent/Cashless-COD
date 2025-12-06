import React, { useContext, useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { OrdersContext } from '../context/OrdersContext';

export default function DashboardScreen({ navigation }) {
    const { getStats, orders } = useContext(OrdersContext);
    const [stats, setStats] = useState({ totalCollected: 0, cashTotal: 0, qrTotal: 0, completedCount: 0 });

    useEffect(() => {
        setStats(getStats());
    }, [orders]);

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
                        // Reset navigation stack so user can't go 'back' to the dashboard
                        navigation.reset({
                            index: 0,
                            routes: [{ name: 'Login' }],
                        });
                    }
                }
            ]
        );
    };

    return (
        // Removed 'top' from edges list, as the system header now provides padding.
        <SafeAreaView style={styles.container} edges={['right', 'bottom', 'left']}> 
            <ScrollView style={styles.scrollView}>
                <View style={styles.content}>
                    
                    {/* REMOVED: CustomHeaderBar component */}

                    {/* This is now the main content title */}
                    <Text style={styles.header}>Daily Earnings Report</Text>
                    <Text style={styles.date}>{new Date().toDateString()}</Text>

                    <View style={styles.mainCard}>
                        <Text style={styles.mainLabel}>Total Collected</Text>
                        <Text style={styles.mainValue}>₱ {stats.totalCollected.toFixed(2)}</Text>
                        <Text style={styles.subLabel}>{stats.completedCount} Deliveries Completed</Text>
                    </View>

                    <View style={styles.row}>
                        <View style={[styles.statBox, { backgroundColor: '#e3f2fd' }]}>
                            <Text style={styles.boxLabel}>QRPH (Remitted)</Text>
                            <Text style={[styles.boxValue, { color: '#1E90FF' }]}>₱ {stats.qrTotal.toFixed(2)}</Text>
                            <Text style={styles.note}>Auto-Settled ✅</Text>
                        </View>

                        <View style={[styles.statBox, { backgroundColor: '#fff3e0' }]}>
                            <Text style={styles.boxLabel}>Cash (On Hand)</Text>
                            <Text style={[styles.boxValue, { color: '#ef6c00' }]}>₱ {stats.cashTotal.toFixed(2)}</Text>
                            <Text style={styles.note}>Remit to Hub ⚠️</Text>
                        </View>
                    </View>
                    
                    {/* REMOVED: Back to Order Queue button */}

                    {/* --- LOG OUT BUTTON --- */}
                    <TouchableOpacity 
                        style={[styles.backBtn, { marginTop: 20, borderColor: '#d9534f', backgroundColor: '#fff5f5' }]} 
                        onPress={handleLogout}
                    >
                        <Text style={{ color: '#d9534f', fontWeight: 'bold' }}>🚪 Log Out</Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#f4f4f8' },
    scrollView: { flex: 1 },
    // Removed specific top padding here as the system header manages it
    content: { paddingHorizontal: 20, paddingTop: 10 }, 
    header: { fontSize: 28, fontWeight: 'bold', color: '#333' },
    date: { fontSize: 16, color: '#666', marginBottom: 20 },
    mainCard: { backgroundColor: '#4B0082', borderRadius: 15, padding: 25, alignItems: 'center', marginBottom: 20 },
    mainLabel: { color: 'rgba(255,255,255,0.8)', fontSize: 16 },
    mainValue: { color: '#fff', fontSize: 42, fontWeight: 'bold' },
    subLabel: { color: 'rgba(255,255,255,0.6)', marginTop: 10 },
    row: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 30 },
    statBox: { width: '48%', padding: 15, borderRadius: 12, alignItems: 'center' },
    boxLabel: { fontSize: 14, color: '#555', marginBottom: 8, fontWeight: '600' },
    boxValue: { fontSize: 22, fontWeight: 'bold', marginBottom: 5 },
    note: { fontSize: 12, color: '#777', fontStyle: 'italic' },
    backBtn: { backgroundColor: '#fff', padding: 15, borderRadius: 10, alignItems: 'center', borderWidth: 1, borderColor: '#ddd' }, 
    btnText: { color: '#333', fontWeight: 'bold' }
});