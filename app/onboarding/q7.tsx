// Onboarding Q7: age bracket (sets ageBracket; collected but not currently used in task logic).
import { useOnboarding } from '@/lib/onboarding-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OPTIONS = [
    { id: 'age_less_than_21', label: '<21 years' },
    { id: 'age_21_30', label: '21-30 years' },
    { id: 'age_31_45', label: '31-45 years' },
    { id: 'age_46_60', label: '46-60 years' },
    { id: 'age_60_plus', label: '60+ years' },
    { id: 'prefer_not_to_say', label: 'Prefer not to say' },
];

export default function Q7() {
    const router = useRouter();
    const { data, setField } = useOnboarding();
    const selected = data.ageBracket;

    const toggle = (id: string) => {
        setField('ageBracket', selected === id ? null : id);
    };

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1A2A42" />
        </TouchableOpacity>

        {/* Progress */}
        <Text style={styles.progress}>Question 7 of 8</Text>
        <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
        </View>

        {/* Question */}
        <Text style={styles.question}>
            7. What is your age bracket?
        </Text>
        <Text style={styles.hint}>
            This helps us surface age-relevant health and life admin tasks.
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
            <TouchableOpacity style={styles.nextButton} onPress={() => router.push('/onboarding/q8')}>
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
        width: '87.5%', // 7 of 8
        backgroundColor: '#1A2A42',
        borderRadius: 3,
    },
    question: {
        fontSize: 20,
        fontWeight: '600',
        color: '#1A2A42',
        marginBottom: 8,
    },
    subtext: {
        fontSize: 15,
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
});