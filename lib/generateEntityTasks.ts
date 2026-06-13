// Generates per-entity tasks. For each library task scoped to a specific entity type
// (child / pet / car / ageing_parent / sports_hobbies), this creates one user_task row per
// matching entity the user has added (e.g. one "vet visit" task per pet). Re-runnable: it
// clears the user's existing entity-linked tasks first, so adding/removing an entity stays
// in sync without creating duplicates.
import { supabase } from '@/lib/supabase';

type EntityMap = { id: string; name: string }[];

export async function generateEntityTasks(userId: string): Promise<void> {
    const { data: libraryTasks, error: libError } = await supabase
        .from('task_library')
        .select('task_id, task_name, category_name, quadrant, default_frequency, applies_to, notes_default')
        .in('applies_to', ['child', 'pet', 'car', 'ageing_parent', 'sports_hobbies']);
    if (libError) throw libError;
    if (!libraryTasks || libraryTasks.length === 0) return;

    const [childrenRes, petsRes, carsRes, parentsRes, sportsRes, partnerRes] = await Promise.all([
        supabase.from('children').select('id, name').eq('user_id', userId),
        supabase.from('pets').select('id, name').eq('user_id', userId),
        supabase.from('cars').select('id, make').eq('user_id', userId),
        supabase.from('ageing_parents').select('id, name').eq('user_id', userId),
        supabase.from('sport').select('id, sport_name, applies_to_id').eq('user_id', userId),
        supabase.from('partner').select('id').eq('user_id', userId),
    ]);

    // Guard: if any entity query failed, abort before deleting existing tasks
    const entityQueryErrors: string[] = [];
    if (childrenRes.error) entityQueryErrors.push(`children: ${childrenRes.error.message}`);
    if (petsRes.error)     entityQueryErrors.push(`pets: ${petsRes.error.message}`);
    if (carsRes.error)     entityQueryErrors.push(`cars: ${carsRes.error.message}`);
    if (parentsRes.error)  entityQueryErrors.push(`ageing_parents: ${parentsRes.error.message}`);
    if (sportsRes.error)   entityQueryErrors.push(`sport: ${sportsRes.error.message}`);
    if (partnerRes.error)  entityQueryErrors.push(`partner: ${partnerRes.error.message}`);
    if (entityQueryErrors.length > 0) {
        throw new Error(`Entity query failed — ${entityQueryErrors.join('; ')}`);
    }

    // Sports can be assigned to the user, a child, or a partner.
    // Filter out any sport records whose applies_to_id no longer exists.
    const validEntityIds = new Set([
        userId,
        ...(childrenRes.data ?? []).filter(e => e.id != null).map(e => e.id),
        ...(partnerRes.data  ?? []).filter(e => e.id != null).map(e => e.id),
    ]);
    const validSports = (sportsRes.data ?? []).filter(s => s.id != null && validEntityIds.has(s.applies_to_id));

    const entities: Record<string, EntityMap> = {
        child:          (childrenRes.data ?? []).filter(e => e.id != null).map(e => ({ id: String(e.id), name: e.name ?? '' })),
        pet:            (petsRes.data     ?? []).filter(e => e.id != null).map(e => ({ id: String(e.id), name: e.name ?? '' })),
        car:            (carsRes.data     ?? []).filter(e => e.id != null).map(e => ({ id: String(e.id), name: e.make ?? '' })),
        ageing_parent:  (parentsRes.data  ?? []).filter(e => e.id != null).map(e => ({ id: String(e.id), name: e.name ?? '' })),
        sports_hobbies: validSports.map(e => ({ id: String(e.id), name: e.sport_name ?? '' })),
    };

    // Delete all existing entity-linked tasks — safe to call multiple times
    const { error: deleteError } = await supabase
        .from('user_tasks')
        .delete()
        .eq('user_id', userId)
        .not('entity_id', 'is', null);
    if (deleteError) throw deleteError;

    // One row per entity per applicable library task
    const rows = libraryTasks.flatMap(task => {
        const entityList = entities[task.applies_to] ?? [];
        return entityList.map(entity => ({
            user_id:         userId,
            library_task_id: task.task_id,
            title:           `${task.task_name} – ${entity.name}`,
            notes:           task.notes_default ?? null,
            category_name:   task.category_name,
            quadrant:        task.quadrant,
            frequency:       task.default_frequency,
            applies_to:      task.applies_to,
            entity_type:     task.applies_to,
            entity_id:       entity.id,
            is_dismissed:    false,
        }));
    });

    if (rows.length === 0) return;

    const { error: insertError } = await supabase.from('user_tasks').insert(rows);
    if (insertError) throw insertError;
}
