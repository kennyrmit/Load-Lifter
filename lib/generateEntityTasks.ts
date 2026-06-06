import { supabase } from '@/lib/supabase';

type EntityMap = { id: string; name: string }[];

export async function generateEntityTasks(userId: string): Promise<void> {
    const { data: libraryTasks, error: libError } = await supabase
        .from('task_library')
        .select('task_id, task_name, category_name, quadrant, default_frequency, applies_to, notes_default')
        .in('applies_to', ['child', 'pet', 'car', 'ageing_parent']);
    if (libError) throw libError;
    if (!libraryTasks || libraryTasks.length === 0) return;

    const [childrenRes, petsRes, carsRes, parentsRes] = await Promise.all([
        supabase.from('children').select('id, name').eq('user_id', userId),
        supabase.from('pets').select('id, name').eq('user_id', userId),
        supabase.from('cars').select('id, make').eq('user_id', userId),
        supabase.from('ageing_parents').select('id, name').eq('user_id', userId),
    ]);

    const entities: Record<string, EntityMap> = {
        child:         (childrenRes.data ?? []).map(e => ({ id: e.id, name: e.name })),
        pet:           (petsRes.data     ?? []).map(e => ({ id: e.id, name: e.name })),
        car:           (carsRes.data     ?? []).map(e => ({ id: e.id, name: e.make })),
        ageing_parent: (parentsRes.data  ?? []).map(e => ({ id: e.id, name: e.name })),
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
