// Task generation from the task library. Each user's task list is derived from the
// shared `task_library` table by matching its visibility flags (show_if_*) against the
// user's situation. Two entry points:
//   - generateUserTasks: runs from onboarding answers (OnboardingData).
//   - generateTasksForUser: regenerates from a saved profile row (e.g. after Tailor My Tasks).
import { supabase } from '@/lib/supabase';
import type { OnboardingData } from '@/lib/onboarding-context';

// Builds the task list straight from onboarding answers, then replaces any existing
// generated tasks for the user.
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

    // Translate the user's situation into a set of OR'd column filters. A library task is
    // matched if it is always shown or any flag the user qualifies for is true.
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

// Regenerates tasks from the user's saved `profiles` row. Unlike generateUserTasks this
// keeps existing tasks and only inserts library tasks the user doesn't already have
// (deduped against user_tasks), so re-running it after a profile change is non-destructive.
export async function generateTasksForUser(userId: string): Promise<void> {
    const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', userId)
        .single();

    if (profileError || !profile) throw new Error('No profile found for user');

    const { data: allTasks, error: tasksError } = await supabase
        .from('task_library')
        .select('*');

    if (tasksError) throw tasksError;
    if (!allTasks || allTasks.length === 0) return;

    const hasChildren = profile.carries_load_for?.includes('children');
    const hasPets     = profile.carries_load_for?.includes('pets');
    const hasAgeing   = profile.carries_load_for?.includes('ageing_parents');
    const hasCars     = profile.has_cars !== 'no';
    const isHomeowner = profile.owns_or_rents === 'own';
    const isRenter    = profile.owns_or_rents === 'rent';
    const hasPool     = profile.home_type === 'house_with_pool';
    const isUnit      = profile.home_type === 'unit';
    const isFemale    = profile.gender === 'female';
    const isMale      = profile.gender === 'male';

    const matchingTasks = allTasks.filter((task: any) => {
        if (task.always_show)                               return true;
        if (task.show_if_children        && hasChildren)   return true;
        if (task.show_if_pets            && hasPets)       return true;
        if (task.show_if_cars            && hasCars)       return true;
        if (task.show_if_homeowner       && isHomeowner)   return true;
        if (task.show_if_renter          && isRenter)      return true;
        if (task.show_if_pool            && hasPool)       return true;
        if (task.show_if_ageing_parents  && hasAgeing)     return true;
        if (task.show_if_female          && isFemale)      return true;
        if (task.show_if_male            && isMale)        return true;
        if (task.show_if_unitowner       && isUnit && isHomeowner) return true;
        return false;
    });

    const { data: existingTasks } = await supabase
        .from('user_tasks')
        .select('library_task_id')
        .eq('user_id', userId);

    const existingIds = new Set(existingTasks?.map((t: any) => t.library_task_id) ?? []);

    const toInsert = matchingTasks
        .filter((task: any) => !existingIds.has(task.task_id))
        .map((task: any) => ({
            user_id: userId,
            library_task_id: task.task_id,
            title: task.task_name,
            category_name: task.category_name,
            quadrant: task.quadrant,
            frequency: task.default_frequency,
            applies_to: task.applies_to,
            notes: task.notes_default ?? null,
        }));

    if (toInsert.length === 0) return;

    const { error: insertError } = await supabase.from('user_tasks').insert(toInsert);
    if (insertError) throw insertError;
}
