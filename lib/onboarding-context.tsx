import { supabase } from '@/lib/supabase';
import { createContext, useContext, useState } from 'react';

export type OnboardingData = {
    mentalLoadFor: string[];
    hasCar: string | null;
    homeType: string | null;
    homeOwnership: string | null;
    livesInAustralia: string | null;
    gender: string | null;
    ageBracket: string | null;
    additionalNotes: string | null;
};

type OnboardingContextType = {
    data: OnboardingData;
    setField: <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => void;
    saveToSupabase: () => Promise<void>;
};

const OnboardingContext = createContext<OnboardingContextType | null>(null);

export function OnboardingProvider({ children }: { children: React.ReactNode }) {
    const [data, setData] = useState<OnboardingData>({
        mentalLoadFor: [],
        hasCar: null,
        homeType: null,
        homeOwnership: null,
        livesInAustralia: null,
        gender: null,
        ageBracket: null,
        additionalNotes: null,
    });

    const setField = <K extends keyof OnboardingData>(key: K, value: OnboardingData[K]) => {
        setData(prev => ({ ...prev, [key]: value }));
    };

    const saveToSupabase = async () => {
        const { data: { session } } = await supabase.auth.getSession();
        if (!session) throw new Error('No active session');

        const { error } = await supabase.from('profiles').upsert({
            id: session.user.id,
            carries_load_for: data.mentalLoadFor,
            has_cars: data.hasCar,
            home_type: data.homeType,
            owns_or_rents: data.homeOwnership,
            is_australia: data.livesInAustralia === 'yes',
            gender: data.gender,
            age_bracket: data.ageBracket,
            free_text: data.additionalNotes,
            onboarding_complete: true,
        });

        if (error) throw error;
    };

    return (
        <OnboardingContext.Provider value={{ data, setField, saveToSupabase }}>
            {children}
        </OnboardingContext.Provider>
    );
}

export function useOnboarding() {
    const ctx = useContext(OnboardingContext);
    if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
    return ctx;
}


