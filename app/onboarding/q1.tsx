// Onboarding Q1: who the user carries the mental load for (sets mentalLoadFor -> drives the
// show_if_children / show_if_pets / show_if_ageing_parents visibility flags).
import { useOnboarding } from '@/lib/onboarding-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

const OPTIONS = [
    { id: 'me',             label: 'Me',             icon: 'person-outline' },
    { id: 'partner',        label: 'Partner',        icon: 'heart-outline' },
    { id: 'children',       label: 'Children',       icon: 'people-outline' },
    { id: 'pets',           label: 'Pets',           icon: 'paw-outline' },
    { id: 'household',      label: 'Household',      icon: 'home-outline' },
    { id: 'ageing_parents', label: 'Ageing Parents', icon: 'walk-outline' },
];

export default function Q1() {
    const router = useRouter();
    const { data, setField } = useOnboarding();
    const selected = data.mentalLoadFor;
    const canProceed = selected.length > 0;

    const toggle = (id: string) => {
        const next = selected.includes(id)
            ? selected.filter(i => i !== id)
            : [...selected, id];
        setField('mentalLoadFor', next);
    };

    return (
        <SafeAreaView style={styles.container}>
        <ScrollView contentContainerStyle={{ paddingBottom: 32 }} showsVerticalScrollIndicator={false}>

        {/* Progress */}
        <Text style={styles.progress}>Question 1 of 8</Text>
        <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
        </View>

        {/* Question */}
        <Text style={[styles.subtext, { marginBottom: 20 }]}>
            Let's start with a few questions to understand who you carry the load for so we can support you where it counts.
        </Text>

        <Text style={styles.question}>
            1. Who do you carry the mental load for?
        </Text>
        <Text style={styles.subtext}>Select all that apply.</Text>
        <Text style={styles.hint}>
            This helps us understand who and what you support emotionally and logistically, not just who lives with you.
        </Text>

        {/* Options */}
        <View style={styles.options}>
            {OPTIONS.map(opt => (
            <TouchableOpacity
                key={opt.id}
                style={[styles.option, selected.includes(opt.id) && styles.optionSelected]}
                onPress={() => toggle(opt.id)}
            >
                <Text style={[styles.optionText, selected.includes(opt.id) && styles.optionTextSelected]}>
                    {opt.label}
                </Text>
                <Ionicons
                    name={opt.icon as any}
                    size={20}
                    color="#FAFAFA"
                />
            </TouchableOpacity>
            ))}
        </View>

        </ScrollView>

        <View style={styles.buttonContainer}>
            <TouchableOpacity
                style={[styles.nextButton, !canProceed && styles.nextButtonDisabled]}
                onPress={() => router.push('/onboarding/q2')}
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
        width: '12.5%', // 1 of 8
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
        flexDirection: 'row',
        alignItems: 'center',
        justifyContent: 'space-between',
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