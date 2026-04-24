import { createContext, useContext, useState } from 'react';

type OnboardingData = {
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

    return (
        <OnboardingContext.Provider value={{ data, setField }}>
            {children}
        </OnboardingContext.Provider>
    );
}

export function useOnboarding() {
    const ctx = useContext(OnboardingContext);
    if (!ctx) throw new Error('useOnboarding must be used within OnboardingProvider');
    return ctx;
}
