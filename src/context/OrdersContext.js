import React, { createContext, useState, useEffect } from 'react';
import { db } from '../firebaseConfig'; 
import { collection, onSnapshot, doc, updateDoc, query, orderBy } from 'firebase/firestore';

export const OrdersContext = createContext();

export const OrdersProvider = ({ children }) => {
    const [orders, setOrders] = useState([]);
    const [isLoading, setIsLoading] = useState(true);

    // Listen to Real-Time Updates from Firebase
    useEffect(() => {
        const q = query(collection(db, "orders"), orderBy("time", "asc"));

        const unsubscribe = onSnapshot(q, (snapshot) => {
            const liveOrders = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data()
            }));
            setOrders(liveOrders);
            setIsLoading(false);
        }, (error) => {
            console.error("Firebase Error:", error);
            setIsLoading(false);
        });

        // Cleanup listener when app closes
        return () => unsubscribe();
    }, []);

    // Update Status on the Server
    const updateOrderStatus = async (orderId, newStatus, method = null) => {
        const orderRef = doc(db, "orders", orderId);
        const updateData = { status: newStatus };
        
        if (method) {
            updateData.paymentMethod = method;
        }

        try {
            await updateDoc(orderRef, updateData);
            console.log("Updated on Server!");
        } catch (e) {
            console.error("Error updating order:", e.message);
            Alert.alert("Sync Error", `Could not update order ${orderId}. Check Firebase ID (must match document name).`);
        }
    };

    const getStats = () => {
        let totalCollected = 0;
        let cashTotal = 0;
        let qrTotal = 0;
        let completedCount = 0;

        orders.forEach(o => {
            if (o.status === 'COMPLETED' || o.status === 'PAID') {
                totalCollected += o.amount || 0;
                completedCount++;
                if (o.paymentMethod === 'CASH') cashTotal += o.amount || 0;
                if (o.paymentMethod === 'QRPH') qrTotal += o.amount || 0;
            }
        });

        return { totalCollected, cashTotal, qrTotal, completedCount };
    };

    return (
        <OrdersContext.Provider value={{ orders, updateOrderStatus, getStats, isLoading }}>
            {children}
        </OrdersContext.Provider>
    );
};