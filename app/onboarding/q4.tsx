import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
// Onboarding Q4: own vs rent (sets homeOwnership -> drives show_if_homeowner / show_if_renter).
import { useOnboarding } from '@/lib/onboarding-context';

const OPTIONS = [
    { id: 'own_mortgage', label: 'Own / Mortgage' },
    { id: 'rent', label: 'Rent' },
];

export default function Q4() {
    const router = useRouter();
    const { data, setField } = useOnboarding();
    const selected = data.homeOwnership;
    const canProceed = selected !== null;

    const toggle = (id: string) => {
        setField('homeOwnership', selected === id ? null : id);
    };

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1A2A42" />
        </TouchableOpacity>

        {/* Progress */}
        <Text style={styles.progress}>Question 4 of 8</Text>
        <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
        </View>

        {/* Question */}
        <Text style={styles.question}>
            4. Do you own or rent your home?
        </Text>
        <Text style={styles.hint}>
            Ownership changes what you're responsible for. We'll adjust accordingly.
        </Text>

        {/* Options */}
        <View style={styles.options}>
            {OPTIONS.map(opt => (
            <TouchableOpacity
                key={opt.id}
                style={[styles.option, selected === opt.id && styles.optionSelected]}
                onPress={() => toggle(opt.id)}
            >
                <Text style={[styles.optionText, selected === opt.id && styles.optionTextSelected]}>
                {opt.label}
                </Text>
            </TouchableOpacity>
            ))}
        </View>

        </ScrollView>

        <View style={styles.buttonContainer}>
            <TouchableOpacity
                style={[styles.nextButton, !canProceed && styles.nextButtonDisabled]}
                onPress={() => router.push('/onboarding/q5')}
                disabled={!canProceed}
            >
                <Text style={styles.nextButtonText}>Next</Text>
            </TouchableOpacity>
        </View>
        </SafeAreaView>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        backgroundColor: '#FAFAFA',
        paddingHorizontal: 24,
        paddingTop: 16,
    },
    progress: {
        fontSize: 14,
        color: '#4A4A4A',
        marginBottom: 8,
        textAlign: 'center',
    },
    progressBarBg: {
        height: 10,
        backgroundColor: '#EDEDED',
        borderRadius: 3,
        marginBottom: 32,
    },
    progressBarFill: {
        height: 10,
        width: '50%', // 4 of 8
        backgroundColor: '#1A2A42',
        borderRadius: 3,
    },
    question: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1A2A42',
        marginBottom: 8,
    },
    hint: {
        fontSize: 14,
        fontStyle: 'italic',
        color: '#4A4A4A',
        marginBottom: 40,
    },
    options: {
        gap: 15,
        marginBottom: 50,
    },
    option: {
        backgroundColor: '#5AB9A8',
        paddingVertical: 12,
        paddingHorizontal: 20,
        borderRadius: 20,
        alignItems: 'center',
        alignSelf: 'center',
        width: '90%',
    },
    optionSelected: {
        backgroundColor: '#3b756b',
    },
    optionText: {
        color: '#FAFAFA',
        fontSize: 16,
        fontWeight: '600',
    },
    optionTextSelected: {
        color: '#FAFAFA',
    },
    backButton: {
        alignSelf: 'flex-start',
        padding: 8,
        marginBottom: 8,
        marginLeft: -8,
    },
    buttonContainer: {
        paddingHorizontal: 24,
        paddingTop: 12,
        paddingBottom: 0,
        marginHorizontal: -24,
        borderTopWidth: 1,
        borderTopColor: '#C8C8C8',
    },
    nextButton: {
        backgroundColor: '#1A2A42',
        paddingVertical: 18,
        borderRadius: 20,
        alignItems: 'center',
    },
    nextButtonText: {
        color: '#FAFAFA',
        fontSize: 16,
        fontWeight: '600',
    },
    nextButtonDisabled: {
        opacity: 0.4,
    },
});
