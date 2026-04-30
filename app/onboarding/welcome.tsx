import { supabase } from '@/lib/supabase';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

// TODO: This is temporary until the login/sign up is connected to the database
// Delete this when merging with main login/signup, this is a placeholder for user creation + onboarding flow.  

export default function Welcome() {
    const router = useRouter();
    const [loading, setLoading] = useState(false);

    async function handleGetStarted() {
        setLoading(true);
        const { error } = await supabase.auth.signInAnonymously();
        if (error) {
            Alert.alert('Error', 'Could not create a session. Please try again.');
            setLoading(false);
            return;
        }
        router.push('/onboarding/q1');
        setLoading(false);
    }

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.title}>Load Lifter</Text>
            <Text style={styles.subtitle}>Let's get you set up.</Text>
            <TouchableOpacity style={styles.button} onPress={handleGetStarted} disabled={loading}>
                {loading
                    ? <ActivityIndicator color="#FAFAFA" />
                    : <Text style={styles.buttonText}>Get Started</Text>
                }
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
        paddingHorizontal: 24,
        justifyContent: 'center',
        gap: 16,
    },
    title: {
        fontSize: 32,
        fontWeight: '700',
        color: '#1A2A42',
        textAlign: 'center',
    },
    subtitle: {
        fontSize: 16,
        color: '#4A4A4A',
        textAlign: 'center',
        marginBottom: 24,
    },
    button: {
        backgroundColor: '#1A2A42',
        paddingVertical: 18,
        borderRadius: 20,
        alignItems: 'center',
        alignSelf: 'center',
        width: '90%',
    },
    buttonText: {
        color: '#FAFAFA',
        fontSize: 16,
        fontWeight: '600',
    },
});
