// Onboarding welcome screen: intro shown before the question flow begins.
import { useRouter } from 'expo-router';
import { Image, StyleSheet, Text, TouchableOpacity } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Welcome() {
    const router = useRouter();

    return (
        <SafeAreaView style={styles.container}>
            <Image
                source={require('../../assets/images/Load Lifter colour_full.png')}
                style={styles.logo}
                resizeMode="contain"
            />
            <Text style={styles.title}>Load Lifter</Text>
            <Text style={styles.subtitle}>Let's get you set up.</Text>
            <TouchableOpacity style={styles.button} onPress={() => router.push('/onboarding/q1')}>
                <Text style={styles.buttonText}>Get Started</Text>
            </TouchableOpacity>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    logo: {
        width: 280,
        height: 280,
        alignSelf: 'center',
    },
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
