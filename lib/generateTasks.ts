import { supabase } from '@/lib/supabase';
import type { OnboardingData } from '@/lib/onboarding-context';

export async function generateUserTasks(data: OnboardingData): Promise<void> {
    const { data: { session } } = await supabase.auth.getSession();
    if (!session) throw new Error('No active session');

    const hasChildren = data.mentalLoadFor.includes('children');
    const hasPets = data.mentalLoadFor.includes('pets');
    const hasAgeingParents = data.mentalLoadFor.includes('ageing_parents');
    const hasCar = data.hasCar === 'yes' || data.hasCar === 'yes_multiple';
    const isHomeowner = data.homeOwnership === 'own_mortgage';
    const isRenter = data.homeOwnership === 'rent';
    const isUnitOwner = data.homeType === 'unit';
    const hasPool = data.homeType === 'house_with_pool';
    const isFemale = data.gender === 'female';
    const isMale = data.gender === 'male';

    const filters = ['always_show.eq.true'];
    if (hasChildren) filters.push('show_if_children.eq.true');
    if (hasPets) filters.push('show_if_pets.eq.true');
    if (hasAgeingParents) filters.push('show_if_ageing_parents.eq.true');
    if (hasCar) filters.push('show_if_cars.eq.true');
    if (isHomeowner) filters.push('show_if_homeowner.eq.true');
    if (isRenter) filters.push('show_if_renter.eq.true');
    if (isUnitOwner) filters.push('show_if_unitowner.eq.true');
    if (hasPool) filters.push('show_if_pool.eq.true');
    if (isFemale) filters.push('show_if_female.eq.true');
    if (isMale) filters.push('show_if_male.eq.true');

    const { data: tasks, error: fetchError } = await supabase
        .from('task_library')
        .select('task_id, task_name, category_name, quadrant, default_frequency, applies_to, notes_default')
        .or(filters.join(','));

    if (fetchError) throw fetchError;
    if (!tasks || tasks.length === 0) return;

    // Clear any previously generated tasks so re-running onboarding doesn't create duplicates
    const { error: deleteError } = await supabase
        .from('user_tasks')
        .delete()
        .eq('user_id', session.user.id);

    if (deleteError) throw deleteError;

    const userTasks = tasks.map(task => ({
        user_id: session.user.id,
        library_task_id: task.task_id,
        title: task.task_name,
        notes: task.notes_default ?? null,
        category_name: task.category_name,
        quadrant: task.quadrant,
        frequency: task.default_frequency,
        applies_to: task.applies_to,
        is_dismissed: false,
    }));

    const { error: insertError } = await supabase
        .from('user_tasks')
        .insert(userTasks);

    if (insertError) throw insertError;
}
