import { useOnboarding } from '@/lib/onboarding-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import { ActivityIndicator, Alert, ScrollView, StyleSheet, Text, TextInput, TouchableOpacity, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

export default function Q8() {
    const router = useRouter();
    const { data, setField, saveToSupabase } = useOnboarding();
    const [loading, setLoading] = useState(false);

    async function handleNext() {
        setLoading(true);
        try {
            await saveToSupabase();
            //router.push('../tasks/dashboard'); //TODO: Change this to dashboard or whatever page we want to direct users to after login.
            router.push('/personal')
        } catch {
            Alert.alert('Error', 'Failed to save your answers. Please try again.');
        } finally {
            setLoading(false);
        }
    }

    return (
        <SafeAreaView style={styles.container}>

        <ScrollView contentContainerStyle={{ paddingBottom: 16 }} showsVerticalScrollIndicator={false}>

        {/* Back */}
        <TouchableOpacity style={styles.backButton} onPress={() => router.back()}>
            <Ionicons name="arrow-back" size={24} color="#1A2A42" />
        </TouchableOpacity>

        {/* Progress */}
        <Text style={styles.progress}>Question 8 of 8</Text>
        <View style={styles.progressBarBg}>
            <View style={styles.progressBarFill} />
        </View>

        {/* Question */}
        <Text style={styles.question}>
            8. Is there anything else you're carrying that you'd like support with?
        </Text>
        <Text style={styles.hint}>
            Even if we can't help yet, it helps us understand what matters to you and helps shape future improvements of the app.
        </Text>

        {/* Text input */}
        <TextInput
            style={styles.textArea}
            placeholder="Optional. Write anything that is on your mind."
            placeholderTextColor="#9E9E9E"
            multiline
            numberOfLines={6}
            textAlignVertical="top"
            value={data.additionalNotes ?? ''}
            onChangeText={text => setField('additionalNotes', text)}
        />

        </ScrollView>

        <View style={styles.buttonContainer}>
            <TouchableOpacity style={styles.nextButton} onPress={handleNext} disabled={loading}>
                {loading
                    ? <ActivityIndicator color="#FAFAFA" />
                    : <Text style={styles.nextButtonText}>Next</Text>
                }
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
        width: '100%', // 8 of 8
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
        marginBottom: 24,
    },
    textArea: {
        backgroundColor: '#FFFFFF',
        borderRadius: 16,
        borderWidth: 1,
        borderColor: '#E0E0E0',
        padding: 16,
        fontSize: 15,
        color: '#1A2A42',
        minHeight: 160,
        marginBottom: 40,
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 2 },
        shadowOpacity: 0.06,
        shadowRadius: 4,
        elevation: 2,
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
