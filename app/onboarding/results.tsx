// TODO: This page is for testing only and verifies that onboarding selections are captured correctly.
// Delete once onboarding is fully integrated.
import { useRouter } from 'expo-router';
import { StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useOnboarding } from '@/lib/onboarding-context';

export default function Results() {
    const router = useRouter();
    const { data } = useOnboarding();

    return (
        <SafeAreaView style={styles.container}>
            <Text style={styles.heading}>Onboarding Results</Text>

            <Text style={styles.label}>Q1 — Mental load for:</Text>
            <Text style={styles.value}>
                {data.mentalLoadFor.length > 0 ? data.mentalLoadFor.join(', ') : '(none)'}
            </Text>

            <Text style={styles.label}>Q2 — Has car:</Text>
            <Text style={styles.value}>{data.hasCar ?? '(none)'}</Text>

            <Text style={styles.label}>Q3 — Home type:</Text>
            <Text style={styles.value}>{data.homeType ?? '(none)'}</Text>

            <Text style={styles.label}>Q4 — Home ownership:</Text>
            <Text style={styles.value}>{data.homeOwnership ?? '(none)'}</Text>

            <Text style={styles.label}>Q5 — Lives in Australia:</Text>
            <Text style={styles.value}>{data.livesInAustralia ?? '(none)'}</Text>

            <Text style={styles.label}>Q6 — Gender:</Text>
            <Text style={styles.value}>{data.gender ?? '(none)'}</Text>

            <Text style={styles.label}>Q7 — Age bracket:</Text>
            <Text style={styles.value}>{data.ageBracket ?? '(none)'}</Text>

            <Text style={styles.label}>Q8 — Additional notes:</Text>
            <Text style={styles.value}>{data.additionalNotes || '(none)'}</Text>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
        paddingHorizontal: 24,
        paddingTop: 40,
        gap: 8,
    },
    heading: {
        fontSize: 22,
        fontWeight: '700',
        color: '#1A2A42',
        marginBottom: 24,
    },
    label: {
        fontSize: 14,
        color: '#4A4A4A',
        fontStyle: 'italic',
    },
    value: {
        fontSize: 16,
        color: '#1A2A42',
        fontWeight: '600',
        marginBottom: 16,
    },
});
