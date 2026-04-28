// call this after the user completes onboarding or updates lets make it personal page

import { supabase } from './supabase'

export async function generateTasksForUser(userId) {
  const { data: profile, error: profileError } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .single()

  if (profileError || !profile) {
    console.error('No profile found for user', userId)
    return
  }

  const { data: allTasks } = await supabase
    .from('task_library')
    .select('*')

  const hasChildren  = profile.carries_load_for?.includes('children')
  const hasPets      = profile.carries_load_for?.includes('pets')
  const hasPartner   = profile.carries_load_for?.includes('partner')
  const hasAgeing    = profile.carries_load_for?.includes('ageing_parents')
  const hasCars      = profile.has_cars !== 'no'
  const isHomeowner  = profile.owns_or_rents === 'own'
  const isRenter     = profile.owns_or_rents === 'rent'
  const hasPool      = profile.home_type === 'house_with_pool'
  const isUnit       = profile.home_type === 'unit'
  const isFemale     = profile.gender === 'female'
  const isMale       = profile.gender === 'male'

  const matchingTasks = allTasks.filter(task => {
    if (task.always_show)               return true
    if (task.show_if_children          && hasChildren)  return true
    if (task.show_if_pets              && hasPets)      return true
    if (task.show_if_cars              && hasCars)      return true
    if (task.show_if_homeowner         && isHomeowner)  return true
    if (task.show_if_renter            && isRenter)     return true
    if (task.show_if_pool              && hasPool)      return true
    if (task.show_if_ageing_parents    && hasAgeing)    return true
    if (task.show_if_female            && isFemale)     return true
    if (task.show_if_male              && isMale)       return true
    if (task.show_if_unitowner         && isUnit && isHomeowner) return true
    return false
  })

  const { data: existingTasks } = await supabase
    .from('user_tasks')
    .select('library_task_id')
    .eq('user_id', userId)

  const existingIds = new Set(existingTasks?.map(t => t.library_task_id) ?? [])

  const toInsert = matchingTasks
    .filter(task => !existingIds.has(task.task_id))
    .map(task => ({
      user_id: userId,
      library_task_id: task.task_id,
      title: task.task_name,
      category_name: task.category_name,
      quadrant: task.quadrant,
      frequency: task.default_frequency,
      applies_to: task.applies_to,
      notes: task.notes_default ?? null,
    }))

  if (toInsert.length === 0) {
    console.log('No new tasks to add')
    return
  }

  const { error } = await supabase.from('user_tasks').insert(toInsert)
  if (error) console.error('Error inserting tasks:', error)
  else console.log(`Added ${toInsert.length} tasks for user`)
}


//Save data from the "Let's Make It Personal" screen.
export async function savePersonalDetails(userId, { children, pets, cars, ageingParents }) {
  if (children?.length) {
    await supabase.from('children').delete().eq('user_id', userId)
    await supabase.from('children').insert(
      children.map(c => ({ user_id: userId, name: c.name, birthdate: c.birthdate }))
    )
  }

  if (pets?.length) {
    await supabase.from('pets').delete().eq('user_id', userId)
    await supabase.from('pets').insert(
      pets.map(p => ({ user_id: userId, name: p.name, type: p.type }))
    )
  }

  if (cars?.length) {
    await supabase.from('cars').delete().eq('user_id', userId)
    await supabase.from('cars').insert(
      cars.map(c => ({ user_id: userId, make: c.make, registration_due: c.registrationDue }))
    )
  }

  if (ageingParents?.length) {
    await supabase.from('ageing_parents').delete().eq('user_id', userId)
    await supabase.from('ageing_parents').insert(
      ageingParents.map(p => ({ user_id: userId, name: p.name, living_situation: p.livingSituation }))
    )
  }

  await generateTasksForUser(userId)
}